import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";

import { JobsOfferView } from "~/app/_components/jobs/jobs-offer";
import { LocaleAlternates } from "~/app/_components/locale-alternates";
import { PageShell } from "~/app/_components/site";
import { localizedMetadata, localizedUrl } from "~/i18n/metadata";
import { getPathname } from "~/i18n/navigation";
import { LOCALE_TAGS, type Locale } from "~/i18n/routing";
import { resolveLocale } from "~/i18n/server";
import {
  getJobOffers,
  getJobOffersByLocale,
  jobOfferVersions,
} from "~/lib/jobs/directus";
import { findOfferBySlug, type JobOffer } from "~/lib/jobs/model";
import { absoluteUrl } from "~/lib/site";

type OfferPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

/*
  La página se pinta en cada visita, sin prerenderizar. El layout de `[locale]`
  pone `dynamicParams = false`, y Next lo aplica a toda la ruta: una oferta
  publicada después del build, un título cambiado o la URL antigua
  `/empleo/<id>` darían 404 en vez de generarse. Las ofertas siguen saliendo de
  la caché de datos (`readPublishedOffers`, 5 minutos), así que Directus no
  recibe una petición por visita.
*/
export const dynamic = "force-dynamic";

async function findOffer(locale: Locale, slug: string) {
  const { offers } = await getJobOffers(locale);

  return findOfferBySlug(offers, decodeURIComponent(slug));
}

/** Descripción para buscadores y redes: la entradilla, cortada en una palabra. */
function summary(text: string, max = 160) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);

  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
}

export async function generateMetadata({
  params,
}: OfferPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const offer = await findOffer(locale, slug);

  if (!offer) {
    const t = await getTranslations({ locale, namespace: "jobs.meta" });

    return { title: t("offerNotFound") };
  }

  const href = {
    pathname: "/empleo/[slug]",
    params: { slug: offer.slug },
  } as const;
  const versions = jobOfferVersions(offer.id, await getJobOffersByLocale());
  const localized = localizedMetadata(locale, href, versions);
  const description = summary(offer.description);

  return {
    title: offer.title,
    description,
    alternates: localized.alternates,
    openGraph: { ...localized.openGraph, title: offer.title, description },
  };
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * `schema.org/JobPosting` en línea, para que la oferta aparezca en la búsqueda
 * de empleo de Google. La descripción es el HTML de la página: entradilla y
 * listas de requisitos, «se valorará» y «qué ofrecemos».
 */
function JobPostingJsonLd({
  offer,
  locale,
}: {
  offer: JobOffer;
  locale: Locale;
}) {
  const url = localizedUrl(locale, {
    pathname: "/empleo/[slug]",
    params: { slug: offer.slug },
  });
  const description = [
    offer.description ? `<p>${escapeHtml(offer.description)}</p>` : "",
    ...offer.sections.map(
      (section) =>
        `<h2>${escapeHtml(section.title)}</h2><ul>${section.items
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("")}</ul>`,
    ),
  ].join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: offer.title,
    description,
    identifier: {
      "@type": "PropertyValue",
      name: "BinPar",
      value: offer.id,
    },
    datePosted: offer.datePosted ?? undefined,
    inLanguage: LOCALE_TAGS[offer.contentLocale as Locale] ?? undefined,
    url,
    directApply: true,
    hiringOrganization: {
      "@type": "Organization",
      name: "BinPar",
      sameAs: absoluteUrl("/"),
      logo: absoluteUrl("/favicon.svg"),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Madrid",
        addressRegion: "Madrid",
        addressCountry: "ES",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      /* Texto de Directus escapado y serializado: `<` sale como `<` y no puede cerrar el script. */
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default async function OfferPage({ params }: OfferPageProps) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const offer = await findOffer(locale, slug);

  if (!offer) notFound();

  /* Un slug antiguo (el título cambió) o el UUID de la web antigua: a la URL actual. */
  if (offer.slug !== decodeURIComponent(slug)) {
    permanentRedirect(
      getPathname({
        locale,
        href: { pathname: "/empleo/[slug]", params: { slug: offer.slug } },
      }),
    );
  }

  const versions = jobOfferVersions(offer.id, await getJobOffersByLocale());

  return (
    /* El selector de idioma lleva a la oferta en el otro idioma, o al listado si no está. */
    <LocaleAlternates versions={versions} fallback="/empleo">
      <PageShell>
        <JobPostingJsonLd offer={offer} locale={locale} />
        <JobsOfferView offer={offer} />
      </PageShell>
    </LocaleAlternates>
  );
}
