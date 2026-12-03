"use server";

/**
 * Envío de prueba de una candidatura en el laboratorio.
 *
 * Hace en el servidor todo lo que hará el envío real salvo escribir: vuelve a
 * leer la oferta de Directus, valida las respuestas con las reglas de cada
 * pregunta y la trampa para bots, y devuelve lo que se guardaría (candidatura y
 * respuestas) y lo que se avisaría (Discord y correo al candidato).
 *
 * No crea nada en Directus, no sube archivos y no envía mensajes. Del archivo
 * solo llegan nombre, tipo y tamaño: el envío real lo recibirá entero en una
 * ruta propia, fuera del límite de tamaño de las Server Actions.
 */
import { readPublishedOffers } from "./jobs-directus";
import { candidateEmailSubject } from "./jobs-copy";
import { normalizeOffers } from "./jobs-model";
import {
  CANDIDATE_EMAIL_FROM,
  DISCORD_TITLE,
  discordFields,
  shouldNotifyDiscord,
} from "./jobs-notifications";
import {
  applicationAnswers,
  applicationCandidate,
  validateApplication,
  type JobApplicationValues,
  type JobFieldErrors,
  type JobFileMeta,
} from "./jobs-validation";

export type JobApplicationPreview = {
  candidacy: {
    offer: string;
    name: string;
    surname: string;
    email: string;
    phone: string;
    status: "unread";
  };
  answers: {
    questionId: string;
    name: string;
    value: string;
    file?: JobFileMeta;
  }[];
  discord: { title: string; fields: { name: string; value: string }[] } | null;
  email: { from: string; to: string; subject: string };
};

export type JobApplicationResult =
  | { ok: true; preview: JobApplicationPreview }
  | { ok: false; error: "fieldErrors"; fieldErrors: JobFieldErrors }
  | { ok: false; error: "offerNotFound" | "unavailable" | "invalid" };

const MAX_VALUE_LENGTH = 5_000;

function sanitize(
  input: unknown,
): (JobApplicationValues & { website: string }) | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const values: Record<string, string> = {};
  if (typeof raw.values === "object" && raw.values !== null) {
    for (const [key, value] of Object.entries(
      raw.values as Record<string, unknown>,
    )) {
      if (typeof value === "string")
        values[key] = value.slice(0, MAX_VALUE_LENGTH);
    }
  }
  const files: Record<string, JobFileMeta | null> = {};
  if (typeof raw.files === "object" && raw.files !== null) {
    for (const [key, value] of Object.entries(
      raw.files as Record<string, unknown>,
    )) {
      const file = value as Partial<JobFileMeta> | null;
      files[key] =
        file &&
        typeof file.name === "string" &&
        typeof file.size === "number" &&
        typeof file.type === "string"
          ? {
              name: file.name.slice(0, 255),
              size: file.size,
              type: file.type.slice(0, 120),
            }
          : null;
    }
  }
  return {
    values,
    files,
    privacyAccepted: raw.privacyAccepted === true,
    website: typeof raw.website === "string" ? raw.website : "",
  };
}

export async function previewJobApplication(
  offerId: string,
  locale: string,
  payload: unknown,
): Promise<JobApplicationResult> {
  const input = sanitize(payload);
  if (!input || typeof offerId !== "string")
    return { ok: false, error: "invalid" };

  const source = await readPublishedOffers();
  if (!source.ok) return { ok: false, error: "unavailable" };

  const offer = normalizeOffers(source.offers, locale).find(
    (item) => item.id === offerId,
  );
  if (!offer) return { ok: false, error: "offerNotFound" };

  const fieldErrors = validateApplication(offer, input, locale);
  if (Object.keys(fieldErrors).length > 0)
    return { ok: false, error: "fieldErrors", fieldErrors };

  const answers = applicationAnswers(offer, input);
  const candidate = applicationCandidate(answers);

  return {
    ok: true,
    preview: {
      candidacy: { offer: offer.id, ...candidate, status: "unread" },
      answers,
      discord:
        // Trampa para bots: como en contacto, se responde bien y no se avisa a nadie.
        input.website || !shouldNotifyDiscord(candidate.email)
          ? null
          : { title: DISCORD_TITLE, fields: discordFields(offer, input) },
      email: {
        from: CANDIDATE_EMAIL_FROM,
        to: candidate.email,
        subject: candidateEmailSubject(locale),
      },
    },
  };
}
