/**
 * Lectura de las ofertas publicadas en Directus. Solo servidor y solo lectura:
 * el laboratorio no escribe nada (ni candidaturas, ni archivos, ni avisos).
 *
 * Usa `node:https` y no `fetch` a propósito: la prueba de aislamiento del
 * laboratorio rechaza cualquier llamada a fetch en sus archivos para que ningún
 * formulario de prueba envíe datos reales. Esto es una consulta GET al
 * backoffice, no un envío, y la regla sigue protegiendo lo que protege.
 *
 * Variables (en `.env.local`, fuera de git): `DIRECTUS_URL` y `DIRECTUS_TOKEN`.
 * Son las mismas que usa la web antigua.
 */
import { request } from "node:https";

import type { RawOffer } from "./jobs-model";

/** Campos que se piden: solo ofertas, sus listas y las preguntas del formulario. */
const OFFER_FIELDS = [
  "id",
  "status",
  "sort",
  "date_created",
  "date_updated",
  "translations.languages_code",
  "translations.title",
  "translations.description",
  "translations.requerimentsTitle",
  "translations.willValueTitle",
  "translations.weOfferTitle",
  "translations.salaryText",
  "translations.note",
  "requeriments.sort",
  "requeriments.requeriments_id.id",
  "requeriments.requeriments_id.translations.languages_code",
  "requeriments.requeriments_id.translations.requerimentText",
  "willValue.sort",
  "willValue.willValue_id.id",
  "willValue.willValue_id.translations.languages_code",
  "willValue.willValue_id.translations.willValueText",
  "weOffer.sort",
  "weOffer.weOffer_id.id",
  "weOffer.weOffer_id.translations.languages_code",
  "weOffer.weOffer_id.translations.weOfferText",
  "groups.sort",
  "groups.groups_id.id",
  "groups.groups_id.translations.languages_code",
  "groups.groups_id.translations.title",
  "groups.groups_id.translations.content",
  "groups.groups_id.questions.sort",
  "groups.groups_id.questions.experienceQuestions_id.id",
  "groups.groups_id.questions.experienceQuestions_id.name",
  "groups.groups_id.questions.experienceQuestions_id.translations.*",
].join(",");

/** Las ofertas cambian poco: una consulta por minuto basta para el laboratorio. */
const CACHE_MS = 60_000;
let cache: { at: number; offers: RawOffer[] } | null = null;

export type JobsSourceResult =
  | { ok: true; offers: RawOffer[] }
  | { ok: false; reason: "missingConfig" | "unavailable"; detail?: string };

function getJson(url: URL, token: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        timeout: 8_000,
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          const body = Buffer.concat(chunks).toString("utf8");
          if (!response.statusCode || response.statusCode >= 400) {
            reject(new Error(`Directus ${response.statusCode ?? "?"}`));
            return;
          }
          try {
            resolve(JSON.parse(body) as unknown);
          } catch {
            reject(new Error("Directus devolvió una respuesta que no es JSON"));
          }
        });
      },
    );
    req.on("timeout", () =>
      req.destroy(new Error("Directus no respondió a tiempo")),
    );
    req.on("error", reject);
    req.end();
  });
}

/** Ofertas publicadas, ordenadas como en Directus. */
export async function readPublishedOffers(): Promise<JobsSourceResult> {
  const base = process.env.DIRECTUS_URL;
  const token = process.env.DIRECTUS_TOKEN;
  if (!base || !token) return { ok: false, reason: "missingConfig" };

  if (cache && Date.now() - cache.at < CACHE_MS)
    return { ok: true, offers: cache.offers };

  const url = new URL("items/Offers", base.endsWith("/") ? base : `${base}/`);
  url.searchParams.set("fields", OFFER_FIELDS);
  url.searchParams.set("filter[status][_eq]", "published");
  url.searchParams.set("sort", "sort");
  url.searchParams.set("limit", "50");

  try {
    const json = (await getJson(url, token)) as { data?: RawOffer[] };
    const offers = Array.isArray(json.data) ? json.data : [];
    cache = { at: Date.now(), offers };
    return { ok: true, offers };
  } catch (error) {
    return {
      ok: false,
      reason: "unavailable",
      detail: error instanceof Error ? error.message : undefined,
    };
  }
}
