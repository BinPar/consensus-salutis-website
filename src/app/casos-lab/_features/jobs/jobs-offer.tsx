"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowLeft, Calendar } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";

import { useArticleIndex } from "~/app/_components/blog/use-blog-article-index";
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
  jobsLabel,
  jobsPrimaryButton,
  jobsRule,
  jobsTextLink,
} from "./jobs-ui";

/** Columna del artículo del blog (`blog-article-view.tsx`). */
const container =
  "mx-auto w-[calc(100%-40px)] max-w-[832px] sm:w-[calc(100%-64px)] lg:w-[calc(100%-80px)] lg:max-w-[1152px]";

const APPLICATION_ID = "candidatura";

type Index = ReturnType<typeof useArticleIndex>;

/**
 * Página de una oferta con la misma composición que un artículo del blog:
 * antetítulo con la vuelta al listado, titular, entradilla, cuerpo con la
 * tipografía de los artículos y lateral fijo con los datos y el índice.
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
  const index = useArticleIndex(`${offer.id}-${locale}`);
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
        <div className="relative mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_232px] lg:items-stretch lg:gap-8 xl:grid-cols-[minmax(0,1fr)_264px] xl:gap-14">
          <div className="min-w-0">
            <header className="lg:max-w-[832px]">
              <h1 className="font-display text-navy max-w-4xl text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl dark:text-slate-50">
                <TwoToneTitle title={offer.title} />
              </h1>
              {offer.description ? (
                <p className="font-body mt-4 text-base leading-7 text-slate-600 lg:mt-6 lg:text-lg lg:leading-8 dark:text-slate-400">
                  {offer.description}
                </p>
              ) : null}
              {showsFallback ? (
                <p className="font-body mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {copy.offer.fallbackNotice}
                </p>
              ) : null}
            </header>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-5 lg:hidden">
              <OfferMetadata offer={offer} locale={locale} />
              <ApplyButton index={index} label={copy.offer.apply} />
            </div>
            <div
              ref={index.bodyRef}
              data-article-body=""
              className={`${jobsBodyClassName} relative isolate mt-8 before:pointer-events-none before:absolute before:-inset-x-4 before:-inset-y-6 before:-z-10 before:rounded-3xl before:bg-white/85 before:blur-xl sm:before:-inset-x-6 lg:mt-12 dark:before:bg-[#06111f]/90 [&>h2]:scroll-mt-24 [&>h3]:scroll-mt-24`}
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
              <h2 id={APPLICATION_ID}>{copy.form.title}</h2>
              <p>{copy.form.lede}</p>
              <div className="mt-7">
                <JobsApplicationForm offer={offer} locale={locale} />
              </div>
            </div>
          </div>
          <aside
            aria-label={copy.offer.details}
            className="hidden min-w-0 lg:block"
          >
            <div className="shadow-big-blocks dark:border-primary-dark/20 sticky top-22 max-h-[calc(100svh-112px)] [scrollbar-width:thin] overflow-y-auto overscroll-contain rounded-2xl border border-cyan-800/15 bg-white/70 p-6 backdrop-blur-md dark:bg-[#152230]/80">
              <div className="pb-5">
                <OfferMetadata offer={offer} locale={locale} />
              </div>
              <section className={`${jobsRule} py-5`}>
                <h2 className={`${jobsLabel} mb-2`}>{copy.offer.contents}</h2>
                <div className="-mb-1.5">
                  <OfferIndex index={index} label={copy.offer.contents} />
                </div>
              </section>
              <div className={`${jobsRule} pt-6`}>
                <ApplyButton index={index} label={copy.offer.apply} block />
                <p className="font-body mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {copy.offer.questions}
                  <br />
                  <a
                    href={`mailto:${JOBS_TALENT_EMAIL}`}
                    className={jobsTextLink}
                  >
                    {JOBS_TALENT_EMAIL}
                  </a>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </main>
  );
}

function OfferSection({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

/** Fecha y número de preguntas, como el autor y la lectura en los artículos. */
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
      className="font-body text-xs leading-[1.5] font-semibold text-slate-500 dark:text-[#a9bacb]"
    >
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <Calendar aria-hidden="true" size={14} strokeWidth={2} />
        <span>
          {date.label}{" "}
          <time dateTime={date.value ?? undefined}>{date.text}</time>
        </span>
      </span>
    </section>
  );
}

function ApplyButton({
  index,
  label,
  block = false,
}: {
  index: Index;
  label: string;
  block?: boolean;
}) {
  return (
    <a
      href={`#${APPLICATION_ID}`}
      onClick={(event) => index.navigate(event, APPLICATION_ID)}
      className={`${jobsPrimaryButton} ${block ? "w-full gap-2 px-3 text-sm whitespace-nowrap" : ""}`}
    >
      {label}
    </a>
  );
}

/** Índice con marca de progreso del lateral de los artículos (`blog-article-reading-layout.tsx`). */
function OfferIndex({ index, label }: { index: Index; label: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();
  const indicatorY = useMotionValue(7);
  const smoothIndicatorY = useSpring(indicatorY, {
    stiffness: 400,
    damping: 38,
    mass: 0.5,
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let initialized = false;
    const update = () => {
      if (!list.getBoundingClientRect().width) return;
      const links = [...list.querySelectorAll("a")];
      const progress = index.readingProgress.get();
      const current = Math.min(Math.floor(progress), links.length - 1);
      const from = links[current];
      const to = links[current + 1] ?? from;
      if (!from || !to) return;
      const start = from.offsetTop + from.offsetHeight / 2 - 11;
      const end = to.offsetTop + to.offsetHeight / 2 - 11;
      const position = start + (end - start) * (progress - current);
      if (!initialized) {
        indicatorY.jump(position);
        smoothIndicatorY.jump(position);
        initialized = true;
      } else indicatorY.set(position);
    };
    update();
    const unsubscribe = index.readingProgress.on("change", update);
    const observer = new ResizeObserver(update);
    observer.observe(list);
    document.fonts.addEventListener("loadingdone", update);
    return () => {
      unsubscribe();
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", update);
    };
  }, [index.headings, index.readingProgress, indicatorY, smoothIndicatorY]);

  if (!index.headings.length) return null;
  return (
    <nav aria-label={label} className="font-body">
      <div className="before:bg-primary-light/16 dark:before:bg-primary-dark/20 relative before:absolute before:inset-y-0 before:left-[3px] before:w-px">
        <ol ref={listRef}>
          {index.headings.map((heading) => {
            const active = heading.id === index.activeId;
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  aria-current={active ? "location" : undefined}
                  title={heading.title}
                  onClick={(event) => index.navigate(event, heading.id)}
                  className={`focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark relative flex min-h-9 items-center rounded-md py-1.5 pr-1 pl-5 text-xs leading-[1.5] transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none ${active ? "text-primary-light dark:text-primary-dark font-bold" : "hover:text-primary-light dark:hover:text-primary-dark font-semibold text-slate-500 dark:text-[#a9bacb]"}`}
                >
                  <span className="line-clamp-1 min-w-0 flex-1">
                    {heading.title}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
        <motion.span
          aria-hidden="true"
          className="bg-primary-light dark:bg-primary-dark pointer-events-none absolute top-0 left-[2px] h-[22px] w-[3px] rounded-full"
          style={{ y: reducedMotion ? indicatorY : smoothIndicatorY }}
        />
      </div>
    </nav>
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
      <span className={jobsAccent}>{words.slice(cut).join(" ")}</span>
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
