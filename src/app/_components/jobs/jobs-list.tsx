"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Banknote,
  Briefcase,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { BlogReveal } from "~/app/_components/blog/blog-reveal";
import { stickyBandClass, useStuck } from "~/app/_components/blog/sticky-band";
import { useBlogHydrated } from "~/app/_components/blog/use-blog-hydrated";
import { PlaybackControls } from "~/app/_components/clinical-process-player";
import { FixedSignalLayer } from "~/app/_components/horizontal-home";
import {
  HomeMotionBackground,
  SignalField,
} from "~/app/_components/motion-system";
import { ProductSignalLeft } from "~/app/_components/product-signal-left";
import { Link } from "~/i18n/navigation";
import {
  JOBS_TALENT_EMAIL,
  type JobOffer,
  type JobOffersResult,
  type JobSummaryItem,
} from "~/lib/jobs/model";

import { JobsWhy } from "./jobs-why";
import {
  jobsAccent,
  jobsContentWidth,
  jobsDisplayTitle,
  jobsEyebrow,
  jobsLabel,
  jobsSmallButton,
  jobsTextLink,
} from "./jobs-ui";

const GALLERY_ID = "jobs-page-gallery";
const ease = [0.22, 1, 0.36, 1] as const;
const pad = (value: number) => String(value).padStart(2, "0");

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

/**
 * Portada y listado de ofertas. Misma composición que el blog: portada a pantalla
 * completa con el texto a la izquierda y la oferta destacada a la derecha,
 * cabecera «Por qué BinPar», banda fija con el título del listado y fichas.
 */
export function JobsList({ offers, status }: JobOffersResult) {
  const t = useTranslations("jobs.list");
  const bandRef = useRef<HTMLDivElement>(null);
  const stuck = useStuck(bandRef);
  const hasOffers = status === "ok" && offers.length > 0;

  return (
    <>
      <JobsHero offers={hasOffers ? offers : []} />
      <JobsWhy />
      <section
        id={GALLERY_ID}
        tabIndex={-1}
        aria-label={t("label")}
        className="scroll-mt-[calc(var(--blog-header-height,64px)+16px)] bg-[#fbfdff] pb-20 focus:outline-none lg:pb-24 dark:bg-[#06111f]"
      >
        <div
          ref={bandRef}
          data-stuck={stuck}
          className={`sticky top-[var(--blog-header-height,64px)] z-30 ${stickyBandClass}`}
        >
          <BlogReveal
            className={`${jobsContentWidth} dark:border-primary-dark/15 flex min-h-13 items-center gap-6 border-b border-cyan-800/15 py-2`}
          >
            <h2 className="font-display text-navy text-base font-semibold tracking-tight dark:text-slate-100">
              {t("eyebrow")}
            </h2>
            {hasOffers ? (
              <p className="font-body ml-auto text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {t("count", { count: offers.length })}
              </p>
            ) : null}
          </BlogReveal>
        </div>
        <div className={jobsContentWidth}>
          {hasOffers ? (
            <ul className="mt-6 grid list-none gap-x-6 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer, index) => (
                /* Subgrid: las fichas de una misma fila comparten las tres filas
                   (texto, resumen y botón), así el resumen y el botón empiezan a la
                   misma altura aunque una descripción o un dato ocupe más. */
                <li
                  key={offer.id}
                  className="row-span-3 grid grid-rows-subgrid gap-y-0"
                >
                  <BlogReveal className="row-span-3 grid grid-rows-subgrid gap-y-0">
                    <OfferCard
                      offer={offer}
                      label={t("number", { number: pad(index + 1) })}
                    />
                  </BlogReveal>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState failed={status !== "ok"} />
          )}
        </div>
      </section>
    </>
  );
}

function JobsHero({ offers }: { offers: JobOffer[] }) {
  const t = useTranslations("jobs.hero");
  const featured = offers[0];
  const root = useRef<HTMLElement>(null);
  const visible = useInView(root, { once: true, amount: 0.15 });
  const hydrated = useBlogHydrated();
  const motionPreference = useReducedMotion();
  const reduced = hydrated && !!motionPreference;
  const split = !!featured;

  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--blog-header-height,64px)+64px)] items-center overflow-hidden bg-[#fbfdff] pt-16 [clip-path:inset(0)] dark:bg-[#06111f]"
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
          <p className={jobsEyebrow}>{t("eyebrow")}</p>
          <h1
            id="jobs-page-title"
            className={`${jobsDisplayTitle} mt-5 max-w-4xl`}
          >
            {t("title")}
            <br />
            <span className={jobsAccent}>{t("titleAccent")}</span>
          </h1>
          <p
            className={`font-body mt-5 max-w-2xl text-sm leading-6 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-400 ${split ? "max-[900px]:mx-auto" : "mx-auto"}`}
          >
            {t("lede")}
          </p>
        </motion.div>
        {featured ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: reduced ? 0 : 0.7, ease }}
            className="relative w-full min-w-0 max-[900px]:mx-auto max-[900px]:max-w-[420px]"
          >
            <FeaturedSlider
              offers={offers}
              label={t("featured")}
              roleDescription={t("carousel")}
              reduced={reduced}
            />
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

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

/** Ofertas de la portada: se alternan solas (se paran al pasar el ratón). */
function FeaturedSlider({
  offers,
  label,
  roleDescription,
  reduced,
}: {
  offers: JobOffer[];
  label: string;
  roleDescription: string;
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
      aria-roledescription={roleDescription}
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
              <FeaturedCard
                offer={offer}
                label={`${label} · ${pad(index + 1)} / ${pad(n)}`}
                reduced={reduced}
              />
            </div>
          );
        })}
      </div>
      <PlaybackControls
        steps={offers.map((offer, index) => ({
          number: pad(index + 1),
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

/**
 * Ficha de las ofertas abiertas y de la destacada: la del blog, sin portada ni
 * tecleo. `cardSurface` es solo el aspecto; la maquetación la pone cada ficha.
 */
const cardSurface =
  "shadow-big-blocks outline-primary-light dark:outline-primary-dark dark:border-primary-dark/15 relative isolate overflow-hidden rounded-3xl border border-cyan-800/15 bg-white/80 outline-offset-4 backdrop-blur-sm transition-[translate] duration-300 ease-out motion-reduce:translate-none! motion-reduce:transition-none dark:bg-[#06111f]";
const cardClassName = `${cardSurface} flex w-full flex-col`;

/** La destacada de la portada: su botón baja a las ofertas abiertas. */
function FeaturedCard({
  offer,
  label,
  reduced,
}: {
  offer: JobOffer;
  label: string;
  reduced: boolean;
}) {
  const t = useTranslations("jobs.list");

  return (
    <div
      className={`${cardClassName} min-h-[308px] justify-center p-7 sm:px-8`}
    >
      {/* Retícula de 44 px de la web, con un velo que la apaga hacia el texto. */}
      <span
        aria-hidden="true"
        style={{ backgroundPosition: "var(--home-grid-position, 0px 0px)" }}
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(8,145,178,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(8,145,178,0.1)_1px,transparent_1px)] bg-size-[44px_44px] bg-fixed dark:bg-[linear-gradient(color-mix(in_srgb,var(--color-primary-dark)_4.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-primary-dark)_4.5%,transparent)_1px,transparent_1px)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_75%_at_45%_50%,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.6)_55%,rgba(255,255,255,0.1)_100%)] dark:bg-[radial-gradient(ellipse_70%_75%_at_45%_50%,rgba(6,17,31,0.92)_0%,rgba(6,17,31,0.6)_55%,rgba(6,17,31,0.1)_100%)]"
      />
      <span className={jobsLabel}>{label}</span>
      <h2 className="font-display text-navy mt-3 text-xl leading-[1.35] font-semibold tracking-tight dark:text-slate-50">
        {offer.title}
      </h2>
      <span className="font-body mt-2 line-clamp-3 text-[13px] leading-5.5 text-slate-600 dark:text-slate-400">
        {offer.description}
      </span>
      <a
        {...galleryLink(reduced)}
        className={`${jobsSmallButton} mt-6 self-start`}
      >
        {t("view")}
        <ArrowDown aria-hidden="true" size={14} strokeWidth={1.8} />
      </a>
    </div>
  );
}

/** Ficha del listado: la ficha entera abre la oferta. */
/** Icono de cada dato del resumen de la tarjeta. */
const SUMMARY_ICONS: Record<JobSummaryItem["key"], LucideIcon> = {
  salary: Banknote,
  modality: MapPin,
  experience: Briefcase,
};

function OfferCard({ offer, label }: { offer: JobOffer; label: string }) {
  const t = useTranslations("jobs.list");
  const description = useClampedText();
  const descriptionId = `${offer.id}-description`;

  /* Enlace extendido desde el título (su ::after cubre la ficha), para que
     «Ver más» pueda ser un botón propio encima. */
  return (
    <div
      className={`group ${cardSurface} row-span-3 grid w-full grid-rows-subgrid gap-y-0 p-6 hover:-translate-y-1.5 has-[a:focus-visible]:-translate-y-1.5 has-[a:focus-visible]:outline-2`}
    >
      <span className="flex flex-col">
        <span className={jobsLabel}>{label}</span>
        <h3 className="font-display text-navy group-hover:text-primary-light dark:group-hover:text-primary-dark mt-3 text-lg leading-[1.35] font-semibold tracking-tight transition-colors dark:text-slate-50">
          <Link
            href={{ pathname: "/empleo/[slug]", params: { slug: offer.slug } }}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none"
          >
            {offer.title}
          </Link>
        </h3>
        <span
          ref={description.ref}
          id={descriptionId}
          className={`font-body mt-2 block text-[13px] leading-5.5 text-slate-600 dark:text-slate-400 ${description.open ? "" : "max-sm:line-clamp-4"}`}
        >
          {offer.description}
        </span>
        {/* En móvil la descripción se recorta a 4 líneas; en escritorio se ve entera. */}
        {description.clamped ? (
          <button
            type="button"
            aria-expanded={description.open}
            aria-controls={descriptionId}
            onClick={description.toggle}
            className={`${jobsTextLink} relative z-10 mt-2 self-start text-[13px] sm:hidden`}
          >
            {description.open ? t("less") : t("more")}
          </button>
        ) : null}
      </span>
      {/* Resumen y enlace: cada uno en su fila del subgrid, alineados entre fichas. */}
      <span className="block pt-5">
        {offer.summary.length > 0 ? (
          <span className="font-body grid gap-2 border-t border-cyan-800/15 pt-4 text-[13px] leading-5 text-slate-700 dark:border-cyan-300/15 dark:text-slate-300">
            {offer.summary.map((item) => {
              const Icon = SUMMARY_ICONS[item.key];

              return (
                <span key={item.key} className="flex items-start gap-2.5">
                  <Icon
                    aria-hidden="true"
                    size={16}
                    strokeWidth={1.8}
                    className="text-primary-light dark:text-primary-dark mt-0.5 shrink-0"
                  />
                  <span>
                    <span className="sr-only">
                      {t(`summary.${item.key}`)}:{" "}
                    </span>
                    {item.text}
                  </span>
                </span>
              );
            })}
          </span>
        ) : null}
      </span>
      {/* Botón del CTA principal en pequeño; es un span porque la ficha entera ya es el enlace. */}
      <span className="flex items-end pt-5">
        <span
          className={`${jobsSmallButton} dark:group-hover:bg-primary-dark/85 gap-2 px-4 py-2 group-hover:bg-cyan-800`}
        >
          {t("view")}
          <ArrowUpRight
            aria-hidden="true"
            size={15}
            strokeWidth={1.8}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
          />
        </span>
      </span>
    </div>
  );
}

/** Descripción recortable en móvil: sabe si el texto se corta para mostrar «Ver más» solo cuando hace falta. */
function useClampedText() {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const check = () => {
      if (!open) setClamped(element.scrollHeight > element.clientHeight + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);
  return { ref, open, clamped, toggle: () => setOpen((value) => !value) };
}

/** Estado vacío del blog (`blog-gallery.tsx`), con el correo de talento. */
function EmptyState({ failed }: { failed: boolean }) {
  const t = useTranslations("jobs.list");
  return (
    <div role="status" className="font-body py-16 text-center">
      <p className="text-navy text-base font-medium dark:text-slate-100">
        {failed ? t("unavailableTitle") : t("emptyTitle")}
      </p>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        {failed ? t("unavailableBody") : t("emptyBody")}{" "}
        <a href={`mailto:${JOBS_TALENT_EMAIL}`} className={jobsTextLink}>
          {JOBS_TALENT_EMAIL}
        </a>
        .
      </p>
    </div>
  );
}
