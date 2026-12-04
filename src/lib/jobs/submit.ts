/**
 * Envío real de una candidatura: lo que hace `POST /api/empleo` después de
 * validar. Solo servidor.
 *
 * Guarda en Directus lo mismo que la web antigua (`jobs.create` y `jobs.setFile`
 * de t3-binpar-web): el CV en `/files`, la candidatura en `candidacies` y una
 * respuesta por pregunta en `answers`. Si un paso falla, borra lo que ya había
 * creado, para que no queden candidaturas a medias en el backoffice.
 *
 * Después avisa en Discord y escribe al candidato. Esos dos avisos no deshacen
 * nada: la candidatura ya está guardada y es lo que importa.
 */
import { env } from "~/env";

import {
  candidateEmailHtml,
  candidateEmailText,
  type CandidateEmail,
} from "./candidate-email";
import { JOBS_TALENT_EMAIL, offerQuestions, type JobOffer } from "./model";
import {
  DISCORD_AUTHOR,
  DISCORD_COLOR,
  DISCORD_TITLE,
  discordFields,
} from "./notifications";
import {
  applicationAnswers,
  applicationCandidate,
  type JobApplicationValues,
} from "./validation";

const TIMEOUT_MS = 10_000;
const UPLOAD_TIMEOUT_MS = 30_000;

/* ----------------------------- Límites ----------------------------- */

/**
 * El formulario es público y su efecto es escribir desde talent@binpar.com a la
 * dirección que ponga quien lo rellena. Sin límite, serviría para llenar el
 * buzón de un tercero o para mandar correos en nombre de BinPar a cualquiera.
 *
 * El contador es el propio Directus: las candidaturas ya guardan el correo y la
 * fecha, así que no hace falta otro almacén. Tres por correo y día deja que
 * alguien se apunte a varias ofertas; el tope por hora es más del triple del
 * mayor pico real (9 en una hora, en 2026) y, si se supera, la candidatura se
 * guarda igual pero no se escribe a nadie.
 *
 * El límite por IP no está aquí: Directus no guarda la IP y un contador en la
 * memoria de una función no cuenta nada. Va en el firewall de Vercel.
 */
export const JOBS_DAILY_LIMIT_PER_EMAIL = 3;
export const JOBS_HOURLY_NOTICE_LIMIT = 30;

/* ----------------------------- Archivos ----------------------------- */

const startsWith = (bytes: Uint8Array, signature: number[]) =>
  signature.every((byte, index) => bytes[index] === byte);

/**
 * Comprueba que el contenido del archivo es del tipo que dice ser, por sus
 * primeros bytes. El tipo del navegador y la extensión los pone quien envía.
 */
export function fileMatchesType(bytes: Uint8Array, type: string) {
  switch (type) {
    case "application/pdf":
      return startsWith(bytes, [0x25, 0x50, 0x44, 0x46]); // %PDF
    case "image/jpeg":
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]);
    case "application/msword":
      return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0]); // OLE2
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.oasis.opendocument.text":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]); // ZIP
    case "text/plain":
      return !bytes.includes(0);
    default:
      return false;
  }
}

/* ----------------------------- Directus ----------------------------- */

type DirectusConfig = { base: string; token: string };

export function directusConfig(): DirectusConfig | null {
  if (!env.DIRECTUS_URL || !env.DIRECTUS_TOKEN) return null;
  return {
    base: env.DIRECTUS_URL.replace(/\/$/, ""),
    token: env.DIRECTUS_TOKEN,
  };
}

async function directus<T>(
  config: DirectusConfig,
  path: string,
  init: RequestInit & { timeout?: number } = {},
): Promise<T> {
  const { timeout = TIMEOUT_MS, headers, ...rest } = init;
  const response = await fetch(`${config.base}${path}`, {
    ...rest,
    headers: { Authorization: `Bearer ${config.token}`, ...headers },
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) {
    throw new Error(
      `Directus ${init.method ?? "GET"} ${path}: ${response.status}`,
    );
  }
  if (response.status === 204) return undefined as T;
  return ((await response.json()) as { data: T }).data;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

async function countCandidacies(
  config: DirectusConfig,
  filter: Record<string, string>,
) {
  const params = new URLSearchParams({ "aggregate[count]": "id", ...filter });
  const rows = await directus<{ count: { id: string | number } }[]>(
    config,
    `/items/candidacies?${params}`,
  );
  return Number(rows[0]?.count.id ?? 0);
}

/** Candidaturas de este correo en las últimas 24 horas y de todos en la última hora. */
export async function recentCandidacies(config: DirectusConfig, email: string) {
  const [byEmail, lastHour] = await Promise.all([
    countCandidacies(config, {
      "filter[email][_eq]": email,
      "filter[date_created][_gte]": "$NOW(-24 hours)",
    }),
    countCandidacies(config, {
      "filter[date_created][_gte]": "$NOW(-1 hours)",
    }),
  ]);
  return { byEmail, lastHour };
}

async function findIds(config: DirectusConfig, path: string) {
  const rows = await directus<{ id: string }[]>(config, path);
  return rows.map((row) => row.id);
}

export type JobUpload = { questionId: string; file: File };

/**
 * Guarda la candidatura en Directus. Devuelve su id. Si algo falla, deja
 * Directus como estaba y relanza el error.
 */
export async function saveApplication(
  config: DirectusConfig,
  offer: JobOffer,
  input: JobApplicationValues,
  uploads: JobUpload[],
) {
  const created: Created = {
    files: [],
    candidacy: null,
    answers: [],
    // Un minuto de margen por si el reloj de Directus no va con el nuestro.
    startedAt: new Date(Date.now() - 60_000).toISOString(),
    email: "",
  };

  try {
    const fileIds = new Map<string, string>();
    for (const upload of uploads) {
      const form = new FormData();
      form.append("title", upload.file.name);
      form.append("file", upload.file, upload.file.name);
      const file = await directus<{ id: string }>(config, "/files", {
        method: "POST",
        body: form,
        timeout: UPLOAD_TIMEOUT_MS,
      });
      created.files.push(file.id);
      fileIds.set(upload.questionId, file.id);
    }

    const answers = applicationAnswers(offer, input);
    const candidate = applicationCandidate(answers);
    created.email = candidate.email;
    const candidacy = await directus<{ id: string }>(
      config,
      "/items/candidacies?fields=id",
      jsonInit("POST", {
        offer: offer.id,
        ...candidate,
        createdAt: new Date().toISOString(),
        status: "unread",
      }),
    );
    created.candidacy = candidacy.id;

    if (answers.length > 0) {
      const rows = await directus<{ id: string }[]>(
        config,
        "/items/answers?fields=id",
        jsonInit(
          "POST",
          answers.map((answer) => ({
            value: answer.value,
            questions: answer.questionId,
            candidacies: candidacy.id,
            fileValue: fileIds.get(answer.questionId) ?? null,
          })),
        ),
      );
      created.answers = rows.map((row) => row.id);
    }

    return candidacy.id;
  } catch (error) {
    await rollback(config, created);
    throw error;
  }
}

type Created = {
  files: string[];
  candidacy: string | null;
  answers: string[];
  /** Para encontrar la candidatura si Directus la creó y la respuesta no llegó. */
  startedAt: string;
  email: string;
};

/**
 * Borra, del último al primero, lo que se llegó a crear. No se fía solo de los
 * ids recibidos: si una petición agota el tiempo, Directus puede haberla
 * completado igualmente, así que busca la candidatura y sus respuestas.
 */
async function rollback(config: DirectusConfig, created: Created) {
  const run = async (name: string, step: () => Promise<unknown>) => {
    try {
      await step();
    } catch (error) {
      // Queda algo en Directus: el log dice qué, para borrarlo a mano.
      console.error(`Jobs rollback failed (${name})`, created, error);
    }
  };

  if (!created.candidacy && created.email) {
    await run("find candidacy", async () => {
      const params = new URLSearchParams({
        "filter[email][_eq]": created.email,
        "filter[date_created][_gte]": created.startedAt,
        fields: "id",
        limit: "1",
      });
      const [id] = await findIds(config, `/items/candidacies?${params}`);
      created.candidacy = id ?? null;
    });
  }

  if (created.candidacy) {
    const id = created.candidacy;
    await run("answers", async () => {
      const params = new URLSearchParams({
        "filter[candidacies][_eq]": id,
        fields: "id",
        limit: "-1",
      });
      const ids = new Set([
        ...created.answers,
        ...(await findIds(config, `/items/answers?${params}`)),
      ]);
      if (ids.size > 0)
        await directus(config, "/items/answers", jsonInit("DELETE", [...ids]));
    });
    await run("candidacy", () =>
      directus(config, `/items/candidacies/${id}`, { method: "DELETE" }),
    );
  } else if (created.answers.length > 0) {
    await run("answers", () =>
      directus(config, "/items/answers", jsonInit("DELETE", created.answers)),
    );
  }

  if (created.files.length > 0)
    await run("files", () =>
      directus(config, "/files", jsonInit("DELETE", created.files)),
    );
}

/* ----------------------------- Avisos ----------------------------- */

/** Mensaje en Discord con el mismo formato que la web antigua. */
export async function notifyDiscord(
  offer: JobOffer,
  input: JobApplicationValues,
) {
  if (!env.DISCORD_JOBS_WEBHOOK_URL) return false;
  const fields = discordFields(offer, input).map((field) => ({
    name: field.name.slice(0, 256),
    // Discord rechaza campos vacíos y de más de 1024 caracteres.
    value: (field.value || "—").slice(0, 1024),
  }));
  const response = await fetch(env.DISCORD_JOBS_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: DISCORD_TITLE,
          description: offer.title,
          color: DISCORD_COLOR,
          author: { name: DISCORD_AUTHOR },
          fields: fields.slice(0, 25),
          timestamp: new Date().toISOString(),
        },
      ],
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    /* El motivo que da Discord (sin la URL del webhook), para poder diagnosticarlo en los registros. */
    const reason = await response.text().catch(() => "");
    console.error(
      `Discord webhook answered ${response.status}: ${reason.slice(0, 500)}`,
    );
  }
  return response.ok;
}

/** Correo de agradecimiento al candidato, desde talent@binpar.com. */
export async function sendCandidateEmail(email: CandidateEmail) {
  if (!env.RESEND_API_KEY) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `BinPar <${JOBS_TALENT_EMAIL}>`,
      to: [email.to],
      reply_to: JOBS_TALENT_EMAIL,
      subject: email.subject,
      text: candidateEmailText(email),
      html: candidateEmailHtml(email),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return response.ok;
}

/** Preguntas de tipo archivo de la oferta, por id. */
export function fileQuestionIds(offer: JobOffer) {
  return new Set(
    offerQuestions(offer)
      .filter((question) => question.type === "file")
      .map((question) => question.id),
  );
}
