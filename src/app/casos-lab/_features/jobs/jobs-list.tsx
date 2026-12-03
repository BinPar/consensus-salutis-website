"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { BlogReveal } from "~/app/_components/blog/blog-reveal";
import { PlaybackControls } from "~/app/_components/clinical-process-player";
import { useStuck } from "~/app/_components/blog/sticky-band";
import { useBlogHydrated } from "~/app/_components/blog/use-blog-hydrated";
import { FixedSignalLayer } from "~/app/_components/horizontal-home";
import {
  HomeMotionBackground,
  SignalField,
} from "~/app/_components/motion-system";
import { ProductSignalLeft } from "~/app/_components/product-signal-left";
import { teamMembers, type TeamMember } from "~/app/_components/team/team-data";
import { TeamPortrait } from "~/app/_components/team/team-portrait";

import { jobsCopy, JOBS_TALENT_EMAIL } from "./jobs-copy";
import {
  JobsAiHero,
  JobsAskHero,
  JobsBoardHero,
  JobsVideoHero,
} from "./jobs-heroes-extra";
import type { JobsDirection } from "./jobs-directions";
import { JobsWhy } from "./jobs-why";
import type { JobOffer } from "./jobs-model";
import {
  formatJobDate,
  jobNumber,
  jobsAccent,
  jobsContentWidth,
  jobsDisplayTitle,
  jobsEyebrow,
  jobsLabel,
  jobsPrimaryButton,
  jobsSmallButton,
  jobsStickyBand,
  jobsTextLink,
} from "./jobs-ui";

type Status = "ok" | "missingConfig" | "unavailable";
type Open = (offer: JobOffer) => void;
type LinkProps = (offer: JobOffer) => {
  href: string;
  onClick: (event: MouseEvent) => void;
};
type HeroKind = "featured" | "gap" | "build";

const GALLERY_ID = "jobs-page-gallery";

/** Enlace que baja a la sección de ofertas. */
const galleryLink = (reduced: boolean) => ({
  href: `#${GALLERY_ID}`,
  onClick: (event: MouseEvent) => {
    const target = document.getElementById(GALLERY_ID);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "start",
    });
    target.focus({ preventScroll: true });
  },
});
const ease = [0.22, 1, 0.36, 1] as const;

/** Enlace real (se puede abrir en otra pestaña) que en clic normal navega dentro del laboratorio. */
function offerHref(offer: JobOffer, direction: JobsDirection, locale: string) {
  const params = new URLSearchParams({
    lab: "jobs",
    jobsVariant: direction,
    jobsLang: locale,
    jobsOffer: offer.slug,
  });
  return `/casos-lab?${params.toString()}`;
}

function interceptClick(event: MouseEvent, open: () => void) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  open();
}

/**
 * Portada y listado de ofertas. Misma composición que el blog: portada a pantalla
 * completa con el texto a la izquierda y la ficha destacada a la derecha, banda
 * fija con el título del listado y filas numeradas (o fichas).
 */
export function JobsList({
  direction,
  offers,
  status,
  locale,
  onOpen,
}: {
  direction: JobsDirection;
  offers: JobOffer[];
  status: Status;
  locale: string;
  onOpen: Open;
}) {
  const copy = jobsCopy(locale);
  const bandRef = useRef<HTMLDivElement>(null);
  const stuck = useStuck(bandRef);
  const hasOffers = status === "ok" && offers.length > 0;
  const linkProps = (offer: JobOffer) => ({
    href: offerHref(offer, direction, locale),
    onClick: (event: MouseEvent) => interceptClick(event, () => onOpen(offer)),
  });

  return (
    <>
      {direction === "ai" ? (
        <JobsAiHero
          offers={hasOffers ? offers : []}
          locale={locale}
          targetId={GALLERY_ID}
        />
      ) : direction === "video" ? (
        <JobsVideoHero locale={locale} targetId={GALLERY_ID} />
      ) : direction === "ask" || direction === "board" ? (
        direction === "ask" ? (
          <JobsAskHero
            offers={hasOffers ? offers : []}
            locale={locale}
            linkProps={linkProps}
            targetId={GALLERY_ID}
          />
        ) : (
          <JobsBoardHero
            offers={hasOffers ? offers : []}
            locale={locale}
            linkProps={linkProps}
            targetId={GALLERY_ID}
          />
        )
      ) : (
        <JobsHero
          kind={
            direction === "index" ||
            direction === "cards" ||
            direction === "cards2"
              ? "featured"
              : direction
          }
          offers={hasOffers ? offers : []}
          locale={locale}
          linkProps={linkProps}
        />
      )}
      {direction === "cards2" ? <JobsWhy locale={locale} /> : null}
      <section
        id={GALLERY_ID}
        tabIndex={-1}
        aria-label={copy.list.label}
        className="scroll-mt-[calc(var(--jobs-header-height,64px)+16px)] bg-[#fbfdff] pb-20 focus:outline-none lg:pb-24 dark:bg-[#06111f]"
      >
        <div
          ref={bandRef}
          data-stuck={stuck}
          className={`sticky top-[var(--jobs-header-height,64px)] z-30 ${jobsStickyBand}`}
        >
          <BlogReveal
            className={`${jobsContentWidth} dark:border-primary-dark/15 flex min-h-13 items-center gap-6 border-b border-cyan-800/15 py-2`}
          >
            <h2 className="font-display text-navy text-base font-semibold tracking-tight dark:text-slate-100">
              {copy.list.eyebrow}
            </h2>
            {hasOffers ? (
              <p className="font-body ml-auto text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {copy.list.count(offers.length)}
              </p>
            ) : null}
          </BlogReveal>
        </div>
        <div className={jobsContentWidth}>
          {!hasOffers ? (
            <EmptyState status={status} locale={locale} />
          ) : direction !== "index" ? (
            <ul className="mt-6 grid list-none gap-x-6 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer, index) => (
                <li key={offer.id} className="flex">
                  <BlogReveal className="flex w-full">
                    <OfferCard
                      offer={offer}
                      label={jobNumber(index + 1, locale)}
                      locale={locale}
                      {...linkProps(offer)}
                    />
                  </BlogReveal>
                </li>
              ))}
            </ul>
          ) : (
            <OfferRows offers={offers} locale={locale} linkProps={linkProps} />
          )}
        </div>
      </section>
    </>
  );
}

function JobsHero({
  kind,
  offers,
  locale,
  linkProps,
}: {
  kind: HeroKind;
  offers: JobOffer[];
  locale: string;
  linkProps: LinkProps;
}) {
  const all = jobsCopy(locale);
  const hero =
    kind === "gap" ? all.heroGap : kind === "build" ? all.heroBuild : all.hero;
  const featured = kind === "featured" ? offers[0] : undefined;
  const root = useRef<HTMLElement>(null);
  const visible = useInView(root, { once: true, amount: 0.15 });
  const hydrated = useBlogHydrated();
  const motionPreference = useReducedMotion();
  const reduced = hydrated && !!motionPreference;
  const split = kind !== "featured" || !!featured;
  const panel = {
    initial: reduced ? false : { opacity: 0, y: 28 },
    animate: visible ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: reduced ? 0 : 0.7, ease },
  } as const;

  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--jobs-header-height,64px))] items-center overflow-hidden bg-[#fbfdff] [clip-path:inset(0)] dark:bg-[#06111f]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_calc(100%_-_280px),#000c_calc(100%_-_180px),#0004_calc(100%_-_70px),transparent)]"
      >
        <HomeMotionBackground />
        <div className="hidden lg:block">
          <FixedSignalLayer />
        </div>
        <div className="lg:hidden">
          <SignalField intensity="hero" opacity={0.72} className="fixed" />
        </div>
        <ProductSignalLeft className="fixed -bottom-80 -left-200 w-250 rotate-20 sm:-left-155" />
      </div>
      <div
        className={`${jobsContentWidth} relative z-10 py-20 ${split ? "grid items-center gap-8 max-[900px]:py-16 min-[900px]:grid-cols-[1fr_1fr] min-[900px]:gap-12" : ""}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{
            duration: reduced ? 0 : 0.9,
            delay: reduced ? 0 : 0.35,
            ease,
          }}
          className={`relative z-10 ${split ? "min-w-0 max-[900px]:text-center" : "mx-auto max-w-[720px] text-center"}`}
        >
          <p className={jobsEyebrow}>{hero.eyebrow}</p>
          <h1
            id="jobs-page-title"
            className={`${jobsDisplayTitle} mt-5 max-w-4xl`}
          >
            {hero.title}
            <br />
            <span className={jobsAccent}>{hero.titleAccent}</span>
          </h1>
          <p
            className={`font-body mt-5 max-w-2xl text-sm leading-6 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-400 ${split ? "max-[900px]:mx-auto" : "mx-auto"}`}
          >
            {hero.lede}
          </p>
          {/* Con la destacada, el botón de la tarjeta ya baja a las ofertas. */}
          {kind === "featured" ? null : (
            <a
              {...galleryLink(reduced)}
              className={`${jobsPrimaryButton} mt-7`}
            >
              {hero.cta}{" "}
              <ArrowDown size={17} strokeWidth={1.8} aria-hidden="true" />
            </a>
          )}
        </motion.div>
        {kind === "gap" ? (
          <motion.div
            {...panel}
            className="relative w-full min-w-0 max-[900px]:mx-auto max-[900px]:max-w-[480px]"
          >
            <TeamGap offers={offers} locale={locale} linkProps={linkProps} />
          </motion.div>
        ) : kind === "build" ? (
          <motion.div
            {...panel}
            className="relative w-full min-w-0 max-[900px]:mx-auto max-[900px]:max-w-[480px]"
          >
            <BuildFlow
              offers={offers}
              locale={locale}
              linkProps={linkProps}
              reduced={reduced}
            />
          </motion.div>
        ) : featured ? (
          <motion.div
            {...panel}
            className="relative w-full min-w-0 max-[900px]:mx-auto max-[900px]:max-w-[420px]"
          >
            <FeaturedSlider
              offers={offers}
              locale={locale}
              label={all.hero.featured}
              reduced={reduced}
            />
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

/** Ofertas de la portada: se alternan solas (se paran al pasar el ratón o con el foco). */
/**
 * Ancla la destacada a la retícula de la página, como el reproductor de la web
 * (`clinical-process-player.tsx`): el borde izquierdo y el superior caen en una
 * línea de 44 px y el derecho se queda en el del contenido, el mismo ancho que
 * el resto de la página.
 */
function useGridAnchor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    const column = element?.parentElement;
    const homeGrid = document.querySelector<HTMLElement>("[data-home-grid]");
    if (!element || !column || !homeGrid) return;
    let request = 0;
    let offsetX = 0;
    let offsetY = 0;
    const align = () => {
      request = 0;
      const bounds = element.getBoundingClientRect();
      const available = column.getBoundingClientRect().width;
      if (!bounds.width || !available) return;
      if (document.documentElement.clientWidth < 900) {
        offsetX = 0;
        offsetY = 0;
        element.style.removeProperty("left");
        element.style.removeProperty("top");
        element.style.removeProperty("width");
        return;
      }
      const position =
        homeGrid.style.getPropertyValue("--home-grid-position") || "0px 0px";
      const [originX = 0, originY = 0] = position
        .trim()
        .split(/\s+/)
        .map((value) => parseFloat(value));
      /* Por offsets y no por el rectángulo: la entrada anima `y` y falsearía la medida. */
      let left = -offsetX;
      let top = -offsetY;
      for (
        let node: HTMLElement | null = element;
        node;
        node = node.offsetParent as HTMLElement | null
      ) {
        left += node.offsetLeft;
        top += node.offsetTop;
      }
      offsetX = originX + Math.round((left - originX) / 44) * 44 - left;
      offsetY = originY + Math.round((top - originY) / 44) * 44 - top;
      element.style.left = `${offsetX}px`;
      element.style.top = `${offsetY}px`;
      element.style.width = `${available - offsetX}px`;
    };
    const schedule = () => {
      if (!request) request = requestAnimationFrame(align);
    };
    align();
    const resize = new ResizeObserver(schedule);
    resize.observe(column);
    resize.observe(document.documentElement);
    window.addEventListener("resize", schedule);
    document.fonts.addEventListener("loadingdone", schedule);
    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      window.removeEventListener("resize", schedule);
      document.fonts.removeEventListener("loadingdone", schedule);
    };
  }, []);
  return ref;
}

function FeaturedSlider({
  offers,
  locale,
  label,
  reduced,
}: {
  offers: JobOffer[];
  locale: string;
  label: string;
  reduced: boolean;
}) {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [run, setRun] = useState(0);
  const progress = useMotionValue(0);
  const anchor = useGridAnchor();
  const current = offers[active] ?? offers[0];
  const n = offers.length;

  /* Igual que el reproductor de la web: la barra del número activo avanza y, al llenarse, pasa a la siguiente. */
  useEffect(() => {
    if (reduced || hold || n < 2) return;
    const controls = animate(progress, 1, {
      duration: 5 * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        progress.set(0);
        setActive((index) => (index + 1) % n);
      },
    });
    return () => controls.stop();
  }, [active, run, reduced, hold, n, progress]);

  const select = (index: number) => {
    progress.set(0);
    setActive(index);
    setRun((value) => value + 1);
  };

  if (!current) return null;
  return (
    <div
      ref={anchor}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      role="region"
      aria-roledescription="carrusel"
      className="relative"
      aria-label={label}
    >
      {/* Todas apiladas en la misma celda: la altura es la de la más alta y no salta. */}
      <div className="grid">
        {offers.map((offer, index) => {
          const on = index === active;
          return (
            <div
              key={offer.id}
              aria-hidden={!on}
              inert={!on}
              className={`flex transition-opacity duration-700 ease-in-out [grid-area:1/1] motion-reduce:transition-none ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <OfferCard
                offer={offer}
                label={`${label} · ${String(index + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`}
                locale={locale}
                featured
                {...galleryLink(reduced)}
              />
            </div>
          );
        })}
      </div>
      <PlaybackControls
        steps={offers.map((offer, index) => ({
          number: String(index + 1).padStart(2, "0"),
          title: offer.title,
        }))}
        index={active}
        progress={progress}
        /* Solo los números: sin velocidad, pausa ni reinicio, que aquí no aportan. */
        reduced
        paused={false}
        onSelect={select}
        onTogglePause={() => undefined}
        navigationLabel={label}
        playbackLabel={label}
        className="[&>div]:justify-end"
      />
    </div>
  );
}

/* ---------- 03 · El hueco en el equipo ---------- */

/** Posiciones del mosaico en las que se abren las casillas de las ofertas. */
const GAP_SLOTS = [5, 10, 14, 17];

type GapCell =
  | { kind: "member"; member: TeamMember }
  | { kind: "offer"; offer: JobOffer }
  | { kind: "blank"; key: string };

function gapCells(offers: JobOffer[]): GapCell[] {
  const vacancies = [...offers];
  const cells: GapCell[] = [];
  let member = 0;
  while (member < teamMembers.length || vacancies.length) {
    const vacancy =
      vacancies.length &&
      (GAP_SLOTS.includes(cells.length) || member >= teamMembers.length)
        ? vacancies.shift()
        : undefined;
    if (vacancy) cells.push({ kind: "offer", offer: vacancy });
    else cells.push({ kind: "member", member: teamMembers[member++]! });
  }
  /* Filas completas a 4 y a 5 columnas. */
  while (cells.length % 20)
    cells.push({ kind: "blank", key: `blank-${cells.length}` });
  return cells;
}

function TeamGap({
  offers,
  locale,
  linkProps,
}: {
  offers: JobOffer[];
  locale: string;
  linkProps: LinkProps;
}) {
  const copy = jobsCopy(locale).heroGap;
  return (
    <ul
      aria-label={copy.mosaicLabel}
      className="grid list-none grid-cols-4 gap-2 p-0 sm:grid-cols-5 sm:gap-2.5"
    >
      {gapCells(offers).map((cell) =>
        cell.kind === "member" ? (
          <li
            key={cell.member.slug}
            className="relative aspect-square overflow-hidden rounded-[14%] bg-[#e8f2f7] dark:bg-[#0b2030]"
          >
            <TeamPortrait person={cell.member} sizes="110px" />
          </li>
        ) : cell.kind === "blank" ? (
          <li
            key={cell.key}
            aria-hidden="true"
            className="aspect-square rounded-[14%] bg-[#e8f2f7]/60 dark:bg-[#0b2030]/60"
          />
        ) : (
          <li key={cell.offer.id} className="aspect-square">
            <a
              {...linkProps(cell.offer)}
              className="group border-primary-light/55 bg-primary-light/6 hover:bg-primary-light/12 focus-visible:outline-primary-light dark:border-primary-dark/55 dark:bg-primary-dark/6 dark:hover:bg-primary-dark/12 dark:focus-visible:outline-primary-dark relative flex h-full w-full flex-col justify-between rounded-[14%] border-[1.5px] border-dashed p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-2.5"
            >
              <span className="flex items-start justify-between">
                <span className="font-display text-primary-light dark:text-primary-dark text-sm leading-none font-bold">
                  {copy.you}
                </span>
                <Plus
                  aria-hidden="true"
                  size={14}
                  strokeWidth={1.8}
                  className="text-primary-light dark:text-primary-dark transition-transform duration-200 group-hover:rotate-90 motion-reduce:transition-none"
                />
              </span>
              <span className="font-body text-navy line-clamp-3 text-[10px] leading-[1.3] font-semibold dark:text-slate-100">
                {cell.offer.title}
              </span>
            </a>
          </li>
        ),
      )}
    </ul>
  );
}

/* ---------- 04 · Lo que construirías ---------- */

/** Oferta de cada paso, por los 8 primeros caracteres del id (en producción, un campo en Directus). */
const BUILD_OFFERS: Record<string, string> = {
  ingest: "12fce0a1",
  consult: "0f62cf70",
  deploy: "2f14fcb3",
};

function BuildFlow({
  offers,
  locale,
  linkProps,
  reduced,
}: {
  offers: JobOffer[];
  locale: string;
  linkProps: LinkProps;
  reduced: boolean;
}) {
  const copy = jobsCopy(locale).heroBuild;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % copy.steps.length),
      2600,
    );
    return () => window.clearInterval(timer);
  }, [reduced, paused, copy.steps.length]);

  return (
    <ol
      aria-label={copy.flowLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="shadow-big-blocks dark:border-primary-dark/15 relative list-none rounded-3xl border border-cyan-800/15 bg-white/80 p-5 backdrop-blur-sm sm:p-6 dark:bg-[#06111f]"
    >
      <span
        aria-hidden="true"
        className="bg-primary-light/20 dark:bg-primary-dark/20 absolute top-9 bottom-9 left-[calc(1.25rem+11px)] w-px sm:left-[calc(1.5rem+11px)]"
      />
      {copy.steps.map((step, index) => {
        const offer = offers.find(
          (item) => item.shortId === BUILD_OFFERS[step.key],
        );
        const on = index === active;
        return (
          <li
            key={step.key}
            onMouseEnter={() => setActive(index)}
            className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-4 py-3"
          >
            <span
              aria-hidden="true"
              className={`font-body relative z-1 mt-0.5 grid size-6 place-items-center rounded-full border-[1.5px] text-[10px] font-bold tabular-nums transition-colors duration-300 motion-reduce:transition-none ${on ? "bg-primary-light border-primary-light dark:bg-primary-dark dark:border-primary-dark text-white dark:text-[#04111e]" : "border-primary-light/35 dark:border-primary-dark/35 text-primary-light dark:text-primary-dark bg-white dark:bg-[#06111f]"}`}
            >
              {on && !reduced ? (
                <motion.span
                  className="border-primary-light dark:border-primary-dark absolute inset-0 rounded-full border"
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{
                    duration: 1.3,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              ) : null}
              {index + 1}
            </span>
            <div
              className={`min-w-0 transition-opacity duration-300 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-55"}`}
            >
              <h3 className="font-display text-navy text-[15px] leading-6 font-semibold tracking-tight dark:text-slate-50">
                {step.title}
              </h3>
              <p className="font-body mt-0.5 text-[13px] leading-5.5 text-slate-600 dark:text-slate-400">
                {step.body}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className={jobsLabel}>{step.team}</span>
                {offer ? (
                  <a
                    {...linkProps(offer)}
                    onFocus={() => setActive(index)}
                    className="font-body border-primary-light/30 hover:border-primary-light text-primary-light dark:border-primary-dark/30 dark:hover:border-primary-dark dark:text-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex max-w-full items-center gap-1.5 rounded-full border bg-white/70 px-2.5 py-1 text-[11px] leading-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-[#152230]/60"
                  >
                    <span className="truncate">
                      {copy.open}: {offer.title}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={12}
                      strokeWidth={1.8}
                      className="shrink-0"
                    />
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Ficha de oferta: la de la portada del blog, sin portada ni tecleo. */
function OfferCard({
  offer,
  label,
  locale,
  featured = false,
  href,
  onClick,
}: {
  offer: JobOffer;
  label: string;
  locale: string;
  featured?: boolean;
  href: string;
  onClick: (event: MouseEvent) => void;
}) {
  const copy = jobsCopy(locale);
  const Title = featured ? "h2" : "h3";
  const description = useClampedText(!featured);
  /* La ficha entera abre la oferta con un enlace extendido desde el título (su ::after cubre la ficha),
     para que «Ver más» pueda ser un botón propio encima. La destacada se abre desde su botón. */
  return (
    <div
      className={`${featured ? "" : "group has-[a:focus-visible]:-translate-y-1.5 has-[a:focus-visible]:outline-2"} shadow-big-blocks outline-primary-light dark:outline-primary-dark dark:border-primary-dark/15 relative isolate flex w-full flex-col overflow-hidden rounded-3xl border border-cyan-800/15 bg-white/80 outline-offset-4 backdrop-blur-sm transition-[translate] duration-300 ease-out motion-reduce:translate-none! motion-reduce:transition-none dark:bg-[#06111f] ${featured ? "min-h-[308px] justify-center p-7 sm:px-8" : "p-6 hover:-translate-y-1.5"}`}
    >
      {featured ? (
        <>
          {/* Retícula de 44 px de la web, con un velo que la apaga hacia el texto. */}
          <span
            aria-hidden="true"
            style={{
              backgroundPosition: "var(--home-grid-position, 0px 0px)",
            }}
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(8,145,178,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(8,145,178,0.1)_1px,transparent_1px)] bg-size-[44px_44px] bg-fixed dark:bg-[linear-gradient(color-mix(in_srgb,var(--color-primary-dark)_4.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-primary-dark)_4.5%,transparent)_1px,transparent_1px)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_75%_at_45%_50%,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.6)_55%,rgba(255,255,255,0.1)_100%)] dark:bg-[radial-gradient(ellipse_70%_75%_at_45%_50%,rgba(6,17,31,0.92)_0%,rgba(6,17,31,0.6)_55%,rgba(6,17,31,0.1)_100%)]"
          />
        </>
      ) : null}
      <span className={jobsLabel}>{label}</span>
      <Title
        className={`font-display text-navy group-hover:text-primary-light dark:group-hover:text-primary-dark mt-3 leading-[1.35] font-semibold tracking-tight transition-colors dark:text-slate-50 ${featured ? "text-xl" : "text-lg"}`}
      >
        {featured ? (
          offer.title
        ) : (
          <a
            href={href}
            onClick={onClick}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none"
          >
            {offer.title}
          </a>
        )}
      </Title>
      <span
        ref={description.ref}
        id={featured ? undefined : `${offer.id}-description`}
        className={`font-body mt-2 text-[13px] leading-5.5 text-slate-600 dark:text-slate-400 ${featured ? "line-clamp-3" : `block ${description.open ? "" : "max-sm:line-clamp-4"}`}`}
      >
        {offer.description}
      </span>
      {/* En móvil la descripción se recorta a 4 líneas; en escritorio se ve entera. */}
      {!featured && description.clamped ? (
        <button
          type="button"
          aria-expanded={description.open}
          aria-controls={`${offer.id}-description`}
          onClick={description.toggle}
          className={`${jobsTextLink} relative z-10 mt-2 self-start text-[13px] sm:hidden`}
        >
          {description.open ? copy.list.less : copy.list.more}
        </button>
      ) : null}
      {featured ? (
        <a
          href={href}
          onClick={onClick}
          className={`${jobsSmallButton} mt-6 self-start`}
        >
          {copy.list.view}
          <ArrowDown aria-hidden="true" size={14} strokeWidth={1.8} />
        </a>
      ) : null}
      {/* Recuentos y enlace al pie: alineados entre fichas aunque las descripciones midan distinto. */}
      {featured ? null : (
        <span className="mt-auto block pt-5">
          {!featured && offer.sections.length > 0 ? (
            <span className="font-body grid gap-1.5 border-t border-cyan-800/15 pt-4 text-xs leading-5 text-slate-600 dark:border-cyan-300/15 dark:text-slate-400">
              {offer.sections.map((section) => (
                <span key={section.key} className="flex items-baseline gap-3">
                  <span>{section.title}</span>
                  <span
                    aria-hidden="true"
                    className="min-w-6 flex-1 border-b border-dotted border-cyan-800/25 dark:border-cyan-300/20"
                  />
                  <span className="text-primary-light dark:text-primary-dark font-semibold tabular-nums">
                    {section.items.length}
                  </span>
                </span>
              ))}
            </span>
          ) : null}
          {/* Botón del CTA principal en pequeño; es un span porque la ficha entera ya es el enlace. */}
          <span className="mt-5 flex">
            <span
              className={`${jobsSmallButton} dark:group-hover:bg-primary-dark/85 gap-2 px-4 py-2 group-hover:bg-cyan-800`}
            >
              {copy.list.view}
              <ArrowUpRight
                aria-hidden="true"
                size={15}
                strokeWidth={1.8}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              />
            </span>
          </span>
        </span>
      )}
    </div>
  );
}

/** Filas del listado del blog (`blog-article-list.tsx`). */
/** Descripción recortable en móvil: sabe si el texto se corta para mostrar «Ver más» solo cuando hace falta. */
function useClampedText(enabled: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    const check = () => {
      if (!open) setClamped(element.scrollHeight > element.clientHeight + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, open]);
  return { ref, open, clamped, toggle: () => setOpen((value) => !value) };
}

function OfferRows({
  offers,
  locale,
  linkProps,
}: {
  offers: JobOffer[];
  locale: string;
  linkProps: (offer: JobOffer) => {
    href: string;
    onClick: (event: MouseEvent) => void;
  };
}) {
  const copy = jobsCopy(locale);
  return (
    <ul aria-label={copy.list.label} className="mt-10 list-none p-0">
      {offers.map((offer, index) => {
        const date = formatJobDate(offer.datePosted, locale);
        return (
          <li key={offer.id}>
            <BlogReveal>
              <a
                {...linkProps(offer)}
                className="group focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 rounded-lg py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 md:grid-cols-[max-content_minmax(0,1fr)_max-content_17px]"
              >
                <span className="font-body text-primary-light dark:text-primary-dark self-baseline text-[13px] leading-6 font-bold tracking-[0.04em] whitespace-nowrap tabular-nums sm:text-sm">
                  {jobNumber(index + 1, locale)}
                </span>
                <div className="min-w-0 self-baseline">
                  <div className="flex items-baseline gap-4">
                    <h3 className="font-display group-hover:text-primary-light dark:group-hover:text-primary-dark text-navy min-w-0 text-base leading-[1.45] font-semibold tracking-tight transition-colors sm:text-[19px] dark:text-slate-50">
                      {offer.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="group-hover:border-primary-light/50 dark:group-hover:border-primary-dark/50 dark:border-primary-dark/20 hidden min-w-8 flex-1 border-b border-dotted border-cyan-800/25 transition-colors md:block"
                    />
                  </div>
                  <p className="font-body mt-2 line-clamp-2 max-w-[640px] text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-400">
                    {offer.description}
                  </p>
                  <div className="font-body mt-3 flex items-center justify-between gap-3 text-[11px] leading-5 text-slate-500 md:hidden dark:text-slate-400">
                    <span>{date}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={15}
                      strokeWidth={1.8}
                      className="text-primary-light dark:text-primary-dark shrink-0"
                    />
                  </div>
                </div>
                <div className="font-body hidden pt-0.5 text-right md:block">
                  <p className="text-primary-light dark:text-primary-dark text-xs leading-6 font-medium">
                    {copy.list.view}
                  </p>
                  {date ? (
                    <time
                      dateTime={offer.datePosted ?? undefined}
                      className="mt-1.5 block text-[11px] leading-6 text-slate-500 dark:text-slate-400"
                    >
                      {date}
                    </time>
                  ) : null}
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  size={17}
                  strokeWidth={1.8}
                  className="text-primary-light dark:text-primary-dark mt-1.5 hidden md:block"
                />
              </a>
            </BlogReveal>
          </li>
        );
      })}
    </ul>
  );
}

/** Estado vacío del blog (`blog-gallery.tsx`), con el correo de talento. */
function EmptyState({ status, locale }: { status: Status; locale: string }) {
  const copy = jobsCopy(locale);
  const failed = status !== "ok";
  return (
    <div role="status" className="font-body py-16 text-center">
      <p className="text-navy text-base font-medium dark:text-slate-100">
        {failed ? copy.list.unavailableTitle : copy.list.emptyTitle}
      </p>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        {failed ? copy.list.unavailableBody : copy.list.emptyBody}{" "}
        <a href={`mailto:${JOBS_TALENT_EMAIL}`} className={jobsTextLink}>
          {JOBS_TALENT_EMAIL}
        </a>
        .
      </p>
      {status === "missingConfig" ? (
        <p className="mx-auto mt-6 w-fit rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-400/10 dark:text-amber-200">
          Laboratorio: faltan DIRECTUS_URL y DIRECTUS_TOKEN en .env.local.
        </p>
      ) : null}
    </div>
  );
}
