"use client";

import { ArrowDown, ArrowLeft, Calendar } from "lucide-react";
import type { MouseEvent } from "react";

import { Eyebrow } from "~/app/_components/eyebrow";
import {
  HomeMotionBackground,
  SignalField,
} from "~/app/_components/motion-system";
import { ProductSignalLeft } from "~/app/_components/product-signal-left";

import { jobsCopy, JOBS_TALENT_EMAIL } from "./jobs-copy";
import { JobsApplicationForm } from "./jobs-form";
import type { JobOffer } from "./jobs-model";
import {
  formatJobDate,
  jobsAccent,
  jobsBodyClassName,
  jobsContentWidth,
  jobsSmallButton,
} from "./jobs-ui";

/** Mismo ancho de contenido que el listado y el resto de la web. */
const container = jobsContentWidth;

const APPLICATION_ID = "candidatura";

/**
 * Página de una oferta con la misma composición que un artículo del blog:
 * antetítulo con la vuelta al listado, titular, entradilla y fecha, y cuerpo
 * con la tipografía de los artículos, al ancho de contenido de la web.
 */
export function JobsOfferView({
  offer,
  locale,
  backHref,
  onBack,
}: {
  offer: JobOffer;
  locale: string;
  backHref: string;
  onBack: () => void;
}) {
  const copy = jobsCopy(locale);
  const showsFallback = offer.contentLocale !== locale;

  const back = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    onBack();
  };

  return (
    <main className="relative isolate bg-[#fbfdff] dark:bg-[#06111f]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip [clip-path:inset(0)]"
      >
        <HomeMotionBackground />
        <div className="fixed inset-0 -right-50">
          <SignalField
            className="-top-48 h-[calc(100%+12rem)]"
            intensity="hero"
            opacity={0.72}
          />
        </div>
        <ProductSignalLeft className="fixed -bottom-80 -left-155 w-250 rotate-20" />
      </div>
      <article
        className={`${container} relative pt-8 pb-20 sm:pt-12 lg:pt-16 lg:pb-24`}
      >
        <Eyebrow>
          <a
            href={backHref}
            onClick={back}
            className="focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.8} />
            {copy.offer.back}
          </a>
        </Eyebrow>
        <div className="mt-5 min-[1440px]:grid-cols-[minmax(0,1fr)_minmax(0,544px)] lg:grid lg:items-start lg:gap-12 lg:max-[1440px]:grid-cols-[minmax(0,1fr)_minmax(0,384px)] xl:gap-16">
          {/* Velo blanco bajo toda la columna (titular, entradilla y cuerpo) para que se lea sobre el fondo animado. */}
          <div className="relative isolate min-w-0 before:pointer-events-none before:absolute before:-inset-x-4 before:-inset-y-6 before:-z-10 before:rounded-3xl before:bg-white/85 before:blur-xl sm:before:-inset-x-6 dark:before:bg-[#06111f]/90">
            <header>
              <h1 className="font-display text-navy max-w-4xl text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl dark:text-slate-50">
                <TwoToneTitle title={offer.title} />
              </h1>
              <div className="mt-4 lg:mt-5">
                <OfferMetadata offer={offer} locale={locale} />
              </div>
              {/* En móvil el formulario queda tras toda la oferta: acceso directo a él. */}
              <a
                href={`#${APPLICATION_ID}`}
                className={`${jobsSmallButton} mt-5 gap-2 px-4 py-2 lg:hidden`}
              >
                {copy.offer.apply}
                <ArrowDown aria-hidden="true" size={15} strokeWidth={1.8} />
              </a>
              {offer.description ? (
                <p className="font-body mt-4 max-w-3xl text-base leading-7 text-slate-600 lg:mt-6 lg:text-lg lg:leading-8 dark:text-slate-400">
                  {offer.description}
                </p>
              ) : null}
              {showsFallback ? (
                <p className="font-body mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {copy.offer.fallbackNotice}
                </p>
              ) : null}
            </header>
            <div
              data-article-body=""
              className={`${jobsBodyClassName} mt-8 lg:mt-12`}
            >
              {offer.sections.map((section) => (
                <OfferSection
                  key={section.key}
                  title={section.title}
                  items={
                    section.key === "requirements"
                      ? withNote(section.items, offer.salaryText)
                      : section.items
                  }
                />
              ))}
              <p>
                {copy.offer.questions} {copy.offer.writeUs}{" "}
                <a href={`mailto:${JOBS_TALENT_EMAIL}`}>{JOBS_TALENT_EMAIL}</a>.
              </p>
            </div>
          </div>
          <div
            id={APPLICATION_ID}
            className="mt-12 w-full scroll-mt-24 lg:sticky lg:top-24 lg:mt-0"
          >
            <JobsApplicationForm offer={offer} locale={locale} />
          </div>
        </div>
      </article>
    </main>
  );
}

function OfferSection({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      {/* Sección de primer nivel: mismo estilo que las secciones (h2) de los artículos del blog. */}
      <h2>{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

/** Fecha de la última actualización o, si no la hay, la de publicación. */
function OfferMetadata({ offer, locale }: { offer: JobOffer; locale: string }) {
  const copy = jobsCopy(locale);
  const updated = formatJobDate(offer.dateUpdated, locale);
  const date = updated
    ? { label: copy.offer.updated, value: offer.dateUpdated, text: updated }
    : {
        label: copy.offer.published,
        value: offer.datePosted,
        text: formatJobDate(offer.datePosted, locale),
      };
  if (!date.text) return null;
  return (
    <section
      aria-label={copy.offer.details}
      className="font-body text-navy text-sm leading-6 font-semibold dark:text-slate-100"
    >
      {/* Dato relevante para el candidato: bajo el titular, más presente que la fecha del blog. */}
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <Calendar
          aria-hidden="true"
          size={18}
          strokeWidth={1.8}
          className="text-primary-light dark:text-primary-dark"
        />
        <span>
          {date.label}{" "}
          <time dateTime={date.value ?? undefined}>{date.text}</time>
        </span>
      </span>
    </section>
  );
}

/** Titular a dos tonos, como el resto de la web: primera mitad navy, segunda teal. */
function TwoToneTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return <>{title}</>;
  const cut = Math.ceil(words.length / 2);
  return (
    <>
      {words.slice(0, cut).join(" ")}{" "}
      {/* La parte en teal no se parte (salvo en móvil, donde podría no caber): baja entera, como «Full Stack». */}
      <span className={`${jobsAccent} sm:whitespace-nowrap`}>
        {words.slice(cut).join(" ")}
      </span>
    </>
  );
}

/** La nota de Directus («Nota: Indispensable incluir Github») se suma como un requisito más. */
function withNote(items: string[], note: string | null) {
  const text = note
    ?.replace(/[*_`]/g, "")
    .replace(/^\s*nota\s*:\s*/i, "")
    .trim();
  if (!text) return items;
  return [...items, text.charAt(0).toUpperCase() + text.slice(1)];
}
