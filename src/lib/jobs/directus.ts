/**
 * Lectura de las ofertas publicadas en Directus, el backoffice de la web
 * antigua. Solo servidor y solo lectura.
 *
 * Va por `fetch` con la caché de datos de Next: una consulta sirve a todas las
 * páginas de empleo durante `JOBS_REVALIDATE_SECONDS` y, pasado ese tiempo, la
 * siguiente visita recibe la copia guardada mientras se pide la nueva. Una
 * oferta publicada, cambiada o retirada en Directus llega a la web en ese plazo.
 *
 * Variables (en `.env.local`, fuera de git): `DIRECTUS_URL` y `DIRECTUS_TOKEN`.
 * Son las mismas que usa la web antigua. Sin ellas, el listado muestra el
 * estado vacío con el correo de talento.
 */
import { cache } from "react";

import { env } from "~/env";
import type { LocalizedVersions } from "~/i18n/metadata";
import { routing, type Locale } from "~/i18n/routing";

import {
  normalizeOffers,
  type JobOffer,
  type JobOffersResult,
  type RawOffer,
} from "./model";

/** Cada cuánto se vuelve a preguntar a Directus. */
export const JOBS_REVALIDATE_SECONDS = 300;

/** Etiqueta de la caché, por si hace falta invalidarla a mano (`revalidateTag`). */
export const JOBS_CACHE_TAG = "jobs-offers";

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
  "translations.summarySalary",
  "translations.summaryModality",
  "translations.summaryExperience",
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

export type JobsSourceResult =
  | { ok: true; offers: RawOffer[] }
  | { ok: false; reason: "missingConfig" | "unavailable" };

/**
 * Ofertas publicadas, ordenadas como en Directus. `cache` junta en una sola las
 * lecturas de un mismo render (metadatos, página y JSON-LD). Con `fresh` se
 * salta la caché de datos: lo usa el envío de una candidatura, que tiene que
 * validar contra la oferta tal como está ahora (si sigue publicada y con qué
 * preguntas), no contra la de hace unos minutos.
 */
export const readPublishedOffers = cache(
  async (fresh = false): Promise<JobsSourceResult> => {
    const base = env.DIRECTUS_URL;
    const token = env.DIRECTUS_TOKEN;

    if (!base || !token) return { ok: false, reason: "missingConfig" };

    const url = new URL("items/Offers", base.endsWith("/") ? base : `${base}/`);

    url.searchParams.set("fields", OFFER_FIELDS);
    url.searchParams.set("filter[status][_eq]", "published");
    url.searchParams.set("sort", "sort");
    url.searchParams.set("limit", "50");

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8_000),
        ...(fresh
          ? { cache: "no-store" as const }
          : {
              next: {
                revalidate: JOBS_REVALIDATE_SECONDS,
                tags: [JOBS_CACHE_TAG],
              },
            }),
      });

      if (!response.ok) throw new Error(`Directus ${response.status}`);

      const json = (await response.json()) as { data?: unknown };

      return {
        ok: true,
        offers: Array.isArray(json.data) ? (json.data as RawOffer[]) : [],
      };
    } catch (error) {
      console.error("[jobs] No se han podido leer las ofertas", error);

      return { ok: false, reason: "unavailable" };
    }
  },
);

/** Ofertas listas para pintar en un idioma (ca, gl y eu, con el contenido en castellano). */
export async function getJobOffers(
  locale: string,
  { fresh = false }: { fresh?: boolean } = {},
): Promise<JobOffersResult> {
  const source = await readPublishedOffers(fresh);

  return source.ok
    ? { status: "ok", offers: normalizeOffers(source.offers, locale) }
    : { status: source.reason, offers: [] };
}

/** Las ofertas de cada idioma, para el hreflang y el sitemap. */
export async function getJobOffersByLocale(): Promise<
  Record<Locale, JobOffer[]>
> {
  const entries = await Promise.all(
    routing.locales.map(
      async (locale) => [locale, (await getJobOffers(locale)).offers] as const,
    ),
  );

  return Object.fromEntries(entries) as Record<Locale, JobOffer[]>;
}

/**
 * La URL de una oferta en cada idioma en que existe. El slug sale del título en
 * el idioma de su contenido: el inglés tiene el suyo y catalán, gallego y
 * euskera repiten el del castellano.
 */
export function jobOfferVersions(
  id: string,
  byLocale: Record<Locale, JobOffer[]>,
): LocalizedVersions {
  const versions: LocalizedVersions = {};

  for (const locale of routing.locales) {
    const offer = byLocale[locale].find((item) => item.id === id);

    if (offer) {
      versions[locale] = {
        pathname: "/empleo/[slug]",
        params: { slug: offer.slug },
      };
    }
  }

  return versions;
}
