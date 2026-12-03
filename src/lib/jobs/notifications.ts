/**
 * Avisos que dispara una candidatura, igual que en la web antigua
 * (`src/utils/sendMessages.ts` de t3-binpar-web):
 *
 * - Discord: mensaje «Nuevo formulario de la sección de jobs» con un campo por
 *   pregunta (clave = nombre de la pregunta en Directus), sin el CV ni la
 *   casilla RGPD. No se envía si el correo del candidato es de `@binpar.com`.
 * - Correo de agradecimiento al candidato desde `talent@binpar.com`.
 *
 * Aquí se construye el contenido; el envío está en `submit.ts`.
 */
import { JOBS_TALENT_EMAIL, offerQuestions, type JobOffer } from "./model";
import { otherFieldKey, type JobApplicationValues } from "./validation";

export const DISCORD_TITLE = "Nuevo formulario de la sección de jobs";
export const DISCORD_AUTHOR = "BinPar Web";
/** Amarillo de la web antigua (`0xf3ba10`). */
export const DISCORD_COLOR = 0xf3ba10;
export const CANDIDATE_EMAIL_FROM = JOBS_TALENT_EMAIL;

export function discordFields(
  offer: Pick<JobOffer, "groups">,
  input: JobApplicationValues,
) {
  const fields: { name: string; value: string }[] = [];
  for (const question of offerQuestions(offer)) {
    if (question.type === "file" || question.name === "cv") continue;
    const value = (input.values[question.id] ?? "").trim();
    fields.push({ name: question.name, value });
    if (
      question.type === "dropdown" &&
      question.otherOption &&
      value === question.otherOption
    ) {
      fields.push({
        name: `${question.name}_other`,
        value: (input.values[otherFieldKey(question.id)] ?? "").trim(),
      });
    }
  }
  return fields;
}

export function shouldNotifyDiscord(email: string) {
  return !email.toLowerCase().includes("@binpar.com");
}
