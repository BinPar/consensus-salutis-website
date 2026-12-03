import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { after, type NextRequest, NextResponse } from "next/server";

import { localizedUrl } from "~/i18n/metadata";
import { routing } from "~/i18n/routing";
import { getJobOffers } from "~/lib/jobs/directus";
import { greetingName } from "~/lib/jobs/candidate-email";
import { JOBS_TALENT_EMAIL } from "~/lib/jobs/model";
import { shouldNotifyDiscord } from "~/lib/jobs/notifications";
import {
  directusConfig,
  fileMatchesType,
  fileQuestionIds,
  JOBS_DAILY_LIMIT_PER_EMAIL,
  JOBS_HOURLY_NOTICE_LIMIT,
  notifyDiscord,
  recentCandidacies,
  saveApplication,
  sendCandidateEmail,
  type JobUpload,
} from "~/lib/jobs/submit";
import {
  applicationAnswers,
  applicationCandidate,
  fileMimeType,
  validateApplication,
  type JobFileMeta,
} from "~/lib/jobs/validation";
import {
  FILE_FIELD_PREFIX,
  type JobApplicationResponse,
} from "~/lib/jobs/submit-types";

export const runtime = "nodejs";

/* Vercel corta en 4,5 MB el cuerpo de una petición a una función. */
const MAX_BODY_BYTES = 4_500_000;
const MAX_VALUE_LENGTH = 5_000;

function json(body: JobApplicationResponse, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const forwardedHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !forwardedHost) return false;
  try {
    return new URL(origin).host === forwardedHost;
  } catch {
    return false;
  }
}

type Payload = {
  offerId: string;
  locale: string;
  values: Record<string, string>;
  privacyAccepted: boolean;
  website: string;
};

function parsePayload(raw: unknown): Payload | null {
  if (typeof raw !== "object" || raw === null) return null;
  const data = raw as Record<string, unknown>;
  if (typeof data.offerId !== "string" || typeof data.locale !== "string")
    return null;
  const values: Record<string, string> = {};
  if (typeof data.values === "object" && data.values !== null) {
    for (const [key, value] of Object.entries(
      data.values as Record<string, unknown>,
    )) {
      if (typeof value === "string")
        values[key] = value.slice(0, MAX_VALUE_LENGTH);
    }
  }
  return {
    offerId: data.offerId,
    locale: data.locale,
    values,
    privacyAccepted: data.privacyAccepted === true,
    website: typeof data.website === "string" ? data.website : "",
  };
}

/**
 * Candidatura a una oferta de `/empleo/[slug]`. Llega como `multipart/form-data`:
 * `payload` (JSON con la oferta, el idioma y las respuestas) y un archivo por
 * pregunta de tipo archivo, en `file:<id de la pregunta>`.
 *
 * Vuelve a leer la oferta de Directus y valida con sus reglas (la validación
 * del navegador solo avisa antes). Guarda la candidatura, y después avisa en
 * Discord y escribe al candidato sin hacerle esperar.
 */
export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES)
    return json({ ok: false, error: "tooLarge" }, 413);

  if (!isSameOrigin(request))
    return json({ ok: false, error: "forbidden" }, 403);

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("multipart/form-data")
  )
    return json({ ok: false, error: "invalid" }, 415);

  let form: FormData;
  let payload: Payload | null;
  try {
    form = await request.formData();
    const raw = form.get("payload");
    payload = typeof raw === "string" ? parsePayload(JSON.parse(raw)) : null;
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  if (!payload || !hasLocale(routing.locales, payload.locale))
    return json({ ok: false, error: "invalid" }, 400);
  const { locale } = payload;

  // Trampa para bots: como en contacto, se responde bien y no se guarda nada.
  if (payload.website) return json({ ok: true }, 200);

  const config = directusConfig();
  const source = await getJobOffers(locale, { fresh: true });
  if (!config || source.status !== "ok")
    return json({ ok: false, error: "unavailable" }, 503);

  const offer = source.offers.find((item) => item.id === payload.offerId);
  if (!offer) return json({ ok: false, error: "offerNotFound" }, 404);

  /* Solo se aceptan archivos de las preguntas de tipo archivo de esta oferta. */
  const fileQuestions = fileQuestionIds(offer);
  const uploads: JobUpload[] = [];
  const files: Record<string, JobFileMeta | null> = {};
  for (const [key, value] of form.entries()) {
    if (!key.startsWith(FILE_FIELD_PREFIX) || typeof value === "string")
      continue;
    const questionId = key.slice(FILE_FIELD_PREFIX.length);
    if (!fileQuestions.has(questionId) || files[questionId]) continue;
    const type = fileMimeType(value);
    files[questionId] = {
      name: value.name.slice(0, 255),
      size: value.size,
      type,
    };
    uploads.push({ questionId, file: value });
  }

  const input = {
    values: payload.values,
    files,
    privacyAccepted: payload.privacyAccepted,
  };
  const fieldErrors = validateApplication(offer, input, locale);

  /* El contenido tiene que ser del tipo que dice el nombre: un .pdf que no es un PDF no pasa. */
  for (const upload of uploads) {
    if (fieldErrors[upload.questionId]) continue;
    const head = new Uint8Array(await upload.file.slice(0, 8).arrayBuffer());
    if (!fileMatchesType(head, files[upload.questionId]!.type)) {
      const t = await getTranslations({ locale, namespace: "jobs.form" });
      fieldErrors[upload.questionId] = t("fileInvalid");
    }
  }

  if (Object.keys(fieldErrors).length > 0)
    return json({ ok: false, error: "fieldErrors", fieldErrors }, 400);

  const candidate = applicationCandidate(applicationAnswers(offer, input));
  let recent: Awaited<ReturnType<typeof recentCandidacies>>;
  try {
    recent = await recentCandidacies(config, candidate.email);
  } catch (error) {
    console.error("Job application limits could not be checked", error);
    return json({ ok: false, error: "unavailable" }, 503);
  }
  if (recent.byEmail >= JOBS_DAILY_LIMIT_PER_EMAIL)
    return json({ ok: false, error: "tooMany" }, 429);

  try {
    await saveApplication(config, offer, input, uploads);
  } catch (error) {
    console.error("Job application could not be saved", error);
    return json({ ok: false, error: "unavailable" }, 503);
  }

  /* Por encima del tope por hora la candidatura queda guardada, pero no se avisa a nadie. */
  if (recent.lastHour >= JOBS_HOURLY_NOTICE_LIMIT) {
    console.error(
      `Job application notices skipped: ${recent.lastHour} candidacies in the last hour`,
    );
    return json({ ok: true }, 200);
  }

  const t = await getTranslations({ locale, namespace: "jobs.email" });
  const privacy = await getTranslations({ locale, namespace: "jobs.form" });
  const vacancy = offer.title;

  /* Los avisos van después de responder: si fallan, la candidatura ya está guardada. */
  after(async () => {
    const results = await Promise.allSettled([
      shouldNotifyDiscord(candidate.email)
        ? notifyDiscord(offer, input)
        : Promise.resolve(true),
      sendCandidateEmail({
        to: candidate.email,
        lang: locale,
        subject: t("subject"),
        preheader: t("preheader", { vacancy }),
        eyebrow: t("eyebrow"),
        title: [t("titleLead"), greetingName(candidate.name)],
        paragraphs: [
          `${t("received")} ${t("timing")}`,
          t("questions", { email: JOBS_TALENT_EMAIL }),
        ],
        offer: {
          label: t("offerLabel"),
          title: vacancy,
          url: localizedUrl(locale, {
            pathname: "/empleo/[slug]",
            params: { slug: offer.slug },
          }),
          cta: t("offerCta"),
        },
        team: { eyebrow: t("teamEyebrow"), name: t("teamName") },
        privacy: privacy("privacyHelp", { email: JOBS_TALENT_EMAIL }),
      }),
    ]);
    results.forEach((result, index) => {
      const name = index === 0 ? "Discord" : "candidate email";
      if (result.status === "rejected")
        console.error(`Job application ${name} failed`, result.reason);
      else if (!result.value)
        console.error(`Job application ${name} was not sent`);
    });
  });

  return json({ ok: true }, 200);
}
