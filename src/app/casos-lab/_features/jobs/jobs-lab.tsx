"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { VerticalFooter } from "~/app/_components/site-footer";
import { SideLinkedInLink } from "~/app/_components/side-linkedin-link";

import { jobsCopy, JOBS_PATHNAMES } from "./jobs-copy";
import type { JobsDirection, JobsLabLocale } from "./jobs-directions";
import { parseJobsLocale } from "./jobs-directions";
import { findOfferBySlug, type JobOffer } from "./jobs-model";
import { JobsList } from "./jobs-list";
import { JobsOfferView } from "./jobs-offer";

export type JobsLabData =
  | { status: "ok"; offers: Record<JobsLabLocale, JobOffer[]> }
  | {
      status: "missingConfig" | "unavailable";
      offers: Record<JobsLabLocale, JobOffer[]>;
    };

/**
 * Sección de empleo en el laboratorio: listado y página de cada oferta con los
 * datos reales de Directus. La oferta abierta y el idioma viven en la URL
 * (`jobsOffer`, `jobsLang`), así que se pueden compartir y Atrás funciona.
 */
export function JobsLab({
  direction,
  data,
  initialOffer,
  initialLocale,
}: {
  direction: JobsDirection;
  data: JobsLabData;
  initialOffer?: string;
  initialLocale: JobsLabLocale;
}) {
  const [locale, setLocale] = useState<JobsLabLocale>(initialLocale);
  const [slug, setSlug] = useState<string | null>(initialOffer ?? null);
  const root = useRef<HTMLDivElement>(null);
  const offers = data.offers[locale];
  const offer = findOfferBySlug(offers, slug);

  /* Si la URL trae un slug antiguo (o el UUID), se corrige al actual. */
  useEffect(() => {
    if (!offer || offer.slug === slug) return;
    const url = new URL(window.location.href);
    url.searchParams.set("jobsOffer", offer.slug);
    window.history.replaceState(null, "", url);
    setSlug(offer.slug);
  }, [offer, slug]);

  /* La barra del laboratorio ocupa el lugar del header: su alto fija las bandas pegajosas. */
  useEffect(() => {
    const toolbar = document.querySelector("[data-cases-lab-header]");
    const element = root.current;
    if (!toolbar || !element) return;
    const update = () =>
      element.style.setProperty(
        "--jobs-header-height",
        `${toolbar.getBoundingClientRect().height}px`,
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("lab") !== "jobs") return;
      setSlug(params.get("jobsOffer"));
      setLocale(parseJobsLocale(params.get("jobsLang")));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((next: string | null, hash?: string) => {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("jobsOffer", next);
    else url.searchParams.delete("jobsOffer");
    url.hash = hash ?? "jobs-preview";
    window.history.pushState(null, "", url);
    setSlug(next);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(hash ?? "jobs-preview");
      const toolbar = document.querySelector("[data-cases-lab-header]");
      if (!target) return;
      window.scrollTo({
        top:
          window.scrollY +
          target.getBoundingClientRect().top -
          (toolbar?.getBoundingClientRect().height ?? 0),
        behavior: "instant",
      });
      target.focus({ preventScroll: true });
    });
  }, []);

  const changeLocale = (next: JobsLabLocale) => {
    if (next === locale) return;
    const url = new URL(window.location.href);
    url.searchParams.set("jobsLang", next);
    const nextOffer = findOfferBySlug(data.offers[next], slug);
    if (nextOffer) url.searchParams.set("jobsOffer", nextOffer.slug);
    window.history.replaceState(null, "", url);
    setLocale(next);
    if (nextOffer) setSlug(nextOffer.slug);
  };

  const copy = jobsCopy(locale);
  const futurePath = `${JOBS_PATHNAMES[locale]}${offer ? `/${offer.slug}` : ""}`;
  const listHref = `/casos-lab?${new URLSearchParams({ lab: "jobs", jobsVariant: direction, jobsLang: locale }).toString()}`;

  return (
    <div
      ref={root}
      className="font-body relative bg-[#fbfdff] text-slate-700 dark:bg-[#06111f] dark:text-slate-300"
    >
      <SideLinkedInLink />
      <div
        id="jobs-preview"
        tabIndex={-1}
        className="scroll-mt-20 focus:outline-none"
      >
        {offer ? (
          <JobsOfferView
            key={`${offer.id}-${locale}`}
            offer={offer}
            locale={locale}
            backHref={listHref}
            onBack={() => navigate(null)}
          />
        ) : (
          <main className="relative bg-[#fbfdff] dark:bg-[#06111f]">
            <JobsList
              direction={direction}
              offers={offers}
              status={data.status}
              locale={locale}
              onOpen={(next) => navigate(next.slug)}
            />
          </main>
        )}
      </div>
      <VerticalFooter />

      {/* Controles del laboratorio: no forman parte de la página. */}
      <div className="font-body fixed bottom-4 left-4 z-40 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-3 rounded-full border border-amber-500/30 bg-amber-50/95 p-1.5 text-xs text-amber-950 shadow-lg backdrop-blur sm:pr-4 dark:border-amber-300/25 dark:bg-[#1d1a10]/95 dark:text-amber-100">
        <div
          role="group"
          aria-label="Idioma del contenido"
          className="inline-flex rounded-full bg-white/70 p-0.5 dark:bg-black/20"
        >
          {(["es", "en"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={locale === item}
              onClick={() => changeLocale(item)}
              className={`min-h-7 rounded-full px-3 font-semibold uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${locale === item ? "bg-amber-500 text-white dark:bg-amber-300 dark:text-[#1d1a10]" : "hover:bg-amber-100 dark:hover:bg-white/5"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="hidden truncate sm:inline">
          {copy.lab.futureUrl}:{" "}
          <code className="font-mono text-[11px]">{futurePath}</code>
        </span>
      </div>
    </div>
  );
}
