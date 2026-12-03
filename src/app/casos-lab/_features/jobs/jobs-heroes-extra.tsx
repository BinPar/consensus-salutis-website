"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, FileText } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { useBlogHydrated } from "~/app/_components/blog/use-blog-hydrated";
import {
  HomeMotionBackground,
  SignalField,
} from "~/app/_components/motion-system";

import type { JobOffer } from "./jobs-model";
import {
  jobNumber,
  jobsAccent,
  jobsContentWidth,
  jobsDisplayTitle,
  jobsEyebrow,
  jobsLabel,
  jobsPrimaryButton,
} from "./jobs-ui";

type LinkProps = (offer: JobOffer) => {
  href: string;
  onClick: (event: MouseEvent) => void;
};

const ease = [0.22, 1, 0.36, 1] as const;

/** Perfil de cada oferta por los 8 primeros caracteres del id (en producción, campos en Directus). */
const PROFILES: Record<
  string,
  Record<"es" | "en", { chip: string; question: string; team: string }>
> = {
  "12fce0a1": {
    es: {
      chip: "Programo",
      question: "Programo en TypeScript y React. ¿Tenéis sitio para mí?",
      team: "Ingeniería",
    },
    en: {
      chip: "I code",
      question: "I code in TypeScript and React. Do you have room for me?",
      team: "Engineering",
    },
  },
  "0f62cf70": {
    es: {
      chip: "Diseño",
      question: "Diseño producto digital. ¿Buscáis a alguien como yo?",
      team: "Diseño",
    },
    en: {
      chip: "I design",
      question:
        "I design digital products. Are you looking for someone like me?",
      team: "Design",
    },
  },
  "2f14fcb3": {
    es: {
      chip: "Trato con clientes",
      question: "Acompaño a clientes en proyectos técnicos. ¿Encajo?",
      team: "Cuentas",
    },
    en: {
      chip: "I work with clients",
      question: "I support clients through technical projects. Do I fit?",
      team: "Accounts",
    },
  },
};

const COPY = {
  es: {
    ask: {
      eyebrow: "Equipo de BinPar · Empleo",
      title: "Pregúntanos.",
      titleAccent: "Te respondemos con fuentes.",
      lede: "Cuéntanos a qué te dedicas y te enseñamos qué oferta encaja, con lo que pedimos citado de la propia oferta.",
      profile: "Me dedico a…",
      answer: (title: string) => `Sí. Tenemos abierta la oferta ${title}.`,
      quote: "Lo que pedimos",
      source: "Fuente",
      open: "Ver la oferta completa",
      all: "Ver todas las ofertas",
    },
    video: {
      eyebrow: "Equipo de BinPar · Empleo",
      title: "Escribe el código.",
      titleAccent: "Que llega a consulta.",
      lede: "Ingeniería, diseño y conocimiento clínico en la misma mesa. Así construimos BinPar. Mira las ofertas abiertas y cuéntanos qué te gustaría construir con nosotros.",
      cta: "Ver las ofertas",
      pending: "Vídeo pendiente",
      pendingBody: "Equipo programando, en bucle y sin sonido. Se carga desde",
    },
    board: {
      eyebrow: "Equipo de BinPar · Empleo",
      title: "Próximas incorporaciones.",
      titleAccent: "Puede que la tuya.",
      lede: "Estas son las plazas abiertas ahora mismo en el equipo. Elige una y embarca.",
      columns: ["Nº", "Puesto", "Equipo", "Estado"],
      open: "Abierta",
      you: "Tu candidatura",
      waiting: "Esperando",
      label: "Tablero de ofertas abiertas",
      cta: "Ver las ofertas",
    },
  },
  en: {
    ask: {
      eyebrow: "BinPar team · Careers",
      title: "Ask us.",
      titleAccent: "We answer with sources.",
      lede: "Tell us what you do and we'll show you which opening fits, with what we ask for quoted from the opening itself.",
      profile: "I…",
      answer: (title: string) => `Yes. We have an opening for ${title}.`,
      quote: "What we ask for",
      source: "Source",
      open: "See the full opening",
      all: "See all openings",
    },
    video: {
      eyebrow: "BinPar team · Careers",
      title: "Write the code.",
      titleAccent: "That reaches the clinic.",
      lede: "Engineering, design and clinical knowledge at the same table. That's how we build BinPar. See the open positions and tell us what you'd like to build with us.",
      cta: "See the openings",
      pending: "Video pending",
      pendingBody: "Team at work, looping and muted. Loaded from",
    },
    board: {
      eyebrow: "BinPar team · Careers",
      title: "Next arrivals.",
      titleAccent: "Maybe yours.",
      lede: "These are the seats open in the team right now. Pick one and board.",
      columns: ["No.", "Position", "Team", "Status"],
      open: "Open",
      you: "Your application",
      waiting: "Waiting",
      label: "Board of open positions",
      cta: "See the openings",
    },
  },
} as const;

const copyFor = (locale: string) => COPY[locale === "en" ? "en" : "es"];
const profileFor = (offer: JobOffer, locale: string) =>
  PROFILES[offer.shortId]?.[locale === "en" ? "en" : "es"] ?? {
    chip: offer.title,
    question: offer.title,
    team: "BinPar",
  };

function useEntrance() {
  const root = useRef<HTMLElement>(null);
  const visible = useInView(root, { once: true, amount: 0.15 });
  const hydrated = useBlogHydrated();
  const preference = useReducedMotion();
  return { root, visible, reduced: hydrated && !!preference };
}

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_calc(100%_-_280px),transparent)]"
    >
      <HomeMotionBackground />
      <SignalField intensity="hero" opacity={0.5} className="fixed" />
    </div>
  );
}

function ScrollButton({
  targetId,
  label,
  reduced,
}: {
  targetId: string;
  label: string;
  reduced: boolean;
}) {
  return (
    <a
      href={`#${targetId}`}
      onClick={(event) => {
        const target = document.getElementById(targetId);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({
          behavior: reduced ? "instant" : "smooth",
          block: "start",
        });
        target.focus({ preventScroll: true });
      }}
      className={jobsPrimaryButton}
    >
      {label} <ArrowDown size={17} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
}

/* ---------- 05 · Pregunta abierta ---------- */

/** La entrada es una consulta: eliges tu perfil y la respuesta cita la oferta como fuente. */
export function JobsAskHero({
  offers,
  locale,
  linkProps,
  targetId,
}: {
  offers: JobOffer[];
  locale: string;
  linkProps: LinkProps;
  targetId: string;
}) {
  const copy = copyFor(locale).ask;
  const { root, visible, reduced } = useEntrance();
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const [typed, setTyped] = useState(0);
  const offer = offers[index];
  const position = offers.indexOf(offer!) + 1;
  const question = offer ? profileFor(offer, locale).question : "";
  const done = reduced || typed >= question.length;

  /* Pregunta tecleada; sin interacción, pasa sola al siguiente perfil. */
  useEffect(() => {
    if (reduced || !visible) return;
    setTyped(0);
    const timer = window.setInterval(
      () => setTyped((current) => current + 1),
      28,
    );
    return () => window.clearInterval(timer);
  }, [index, reduced, visible]);

  useEffect(() => {
    if (touched || reduced || !done || offers.length < 2) return;
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % offers.length),
      5200,
    );
    return () => window.clearTimeout(timer);
  }, [done, touched, reduced, offers.length]);

  const section = offer?.sections[0];

  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--jobs-header-height,64px))] items-center overflow-hidden bg-[#fbfdff] [clip-path:inset(0)] dark:bg-[#06111f]"
    >
      <Backdrop />
      <div
        className={`${jobsContentWidth} relative z-10 mx-auto flex max-w-3xl flex-col items-center py-16 text-center`}
      >
        <p className={jobsEyebrow}>{copy.eyebrow}</p>
        <h1 id="jobs-page-title" className={`${jobsDisplayTitle} mt-5`}>
          {copy.title}
          <br />
          <span className={jobsAccent}>{copy.titleAccent}</span>
        </h1>
        <p className="font-body mt-5 max-w-xl text-sm leading-6 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-400">
          {copy.lede}
        </p>

        {offer ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: reduced ? 0 : 0.7, delay: 0.2, ease }}
            className="mt-9 w-full max-w-[680px] text-left"
          >
            <div
              role="group"
              aria-label={copy.profile}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <span className="font-body mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {copy.profile}
              </span>
              {offers.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={itemIndex === index}
                  onClick={() => {
                    setTouched(true);
                    setIndex(itemIndex);
                  }}
                  className={`font-body focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark min-h-9 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${itemIndex === index ? "bg-primary-light border-primary-light dark:bg-primary-dark dark:border-primary-dark text-white dark:text-[#04111e]" : "hover:border-primary-light/50 dark:hover:border-primary-dark/50 dark:border-primary-dark/20 border-cyan-800/20 bg-white/70 text-slate-700 dark:bg-[#152230]/60 dark:text-slate-200"}`}
                >
                  {profileFor(item, locale).chip}
                </button>
              ))}
            </div>

            <div className="shadow-big-blocks dark:border-primary-dark/20 mt-5 rounded-3xl border border-cyan-800/20 bg-white/85 p-5 backdrop-blur-sm sm:p-6 dark:bg-[#152230e6]/90">
              <p className="font-body bg-primary-light/10 dark:bg-primary-dark/12 text-navy ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-6 dark:text-slate-100">
                <span className="sr-only">{question}</span>
                <span aria-hidden="true">
                  {done ? question : question.slice(0, typed)}
                  {done ? null : (
                    <span className="bg-primary-light dark:bg-primary-dark ml-0.5 inline-block h-4 w-px animate-pulse align-middle" />
                  )}
                </span>
              </p>

              <motion.div
                key={offer.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: reduced ? 0 : 0.45, ease }}
                aria-live="polite"
                className="mt-4"
              >
                <p className="font-body text-navy text-[15px] leading-7 font-semibold dark:text-slate-50">
                  {copy.answer(offer.title)}
                  <sup className="text-primary-light dark:text-primary-dark ml-0.5 text-[10px]">
                    [{position}]
                  </sup>
                </p>
                {section ? (
                  <div className="border-primary-light dark:border-primary-dark bg-primary-light/6 dark:bg-primary-dark/8 mt-3 rounded-r-xl border-l-[3px] py-3 pr-4 pl-4">
                    <p className={jobsLabel}>{copy.quote}</p>
                    <ul className="font-body mt-2 grid gap-1 text-[13px] leading-5.5 text-slate-700 dark:text-slate-300">
                      {section.items.slice(0, 3).map((item) => (
                        <li key={item}>«{item}»</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <a
                    {...linkProps(offer)}
                    className="font-body border-primary-light/25 dark:border-primary-dark/25 hover:border-primary-light dark:hover:border-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex min-w-0 items-center gap-2 rounded-lg border bg-white/70 px-3 py-2 text-xs text-slate-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-[#04111e]/60 dark:text-slate-300"
                  >
                    <FileText
                      aria-hidden="true"
                      size={14}
                      strokeWidth={1.8}
                      className="text-primary-light dark:text-primary-dark shrink-0"
                    />
                    <span className="truncate">
                      [{position}] {copy.source} · {jobNumber(position, locale)}{" "}
                      · {section?.title ?? offer.title}
                    </span>
                  </a>
                  <a
                    {...linkProps(offer)}
                    className="font-body text-primary-light dark:text-primary-dark inline-flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {copy.open}
                    <ArrowUpRight
                      aria-hidden="true"
                      size={14}
                      strokeWidth={1.8}
                    />
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : null}

        <div className="mt-8">
          <ScrollButton
            targetId={targetId}
            label={copy.all}
            reduced={reduced}
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- 06 · Tablero de incorporaciones ---------- */

const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÑ0123456789/·";

/** Texto de paletas: cada letra gira por caracteres al azar hasta quedarse en la suya. */
function FlapText({
  text,
  run,
  delay,
  className = "",
}: {
  text: string;
  run: boolean;
  delay: number;
  className?: string;
}) {
  const target = text.toUpperCase();
  const [frame, setFrame] = useState<number | null>(null);

  useEffect(() => {
    if (!run) return;
    let tick = 0;
    let timer = 0;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        tick += 1;
        setFrame(tick);
        if (tick > target.length + 14) window.clearInterval(timer);
      }, 45);
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [run, delay, target.length]);

  const shown = [...target].map((char, index) => {
    if (char === " " || frame === null || frame > index + 12) return char;
    return FLAP_CHARS[(index * 7 + frame * 13) % FLAP_CHARS.length]!;
  });

  return (
    <span
      aria-label={text}
      className={`inline-flex flex-wrap gap-y-1 ${className}`}
    >
      {target.split(" ").map((word, wordIndex, words) => {
        const offset =
          words.slice(0, wordIndex).join(" ").length + (wordIndex ? 1 : 0);
        return (
          <span
            key={`${word}-${wordIndex}`}
            aria-hidden="true"
            className="mr-[0.45em] inline-flex gap-[2px]"
          >
            {[...word].map((_, charIndex) => (
              <span
                key={charIndex}
                className="relative grid h-[1.6em] w-[1.12em] place-items-center rounded-[3px] bg-[#0b2a4f] leading-none after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-black/45 dark:bg-[#102a3d]"
              >
                {shown[offset + charIndex]}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** La entrada es un tablero de salidas: cada plaza abierta es una fila de paletas. */
export function JobsBoardHero({
  offers,
  locale,
  linkProps,
  targetId,
}: {
  offers: JobOffer[];
  locale: string;
  linkProps: LinkProps;
  targetId: string;
}) {
  const copy = copyFor(locale).board;
  const { root, visible, reduced } = useEntrance();
  const run = visible && !reduced;
  const cols =
    "grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[3.5rem_minmax(0,1fr)_9rem_7rem] md:gap-x-6";

  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--jobs-header-height,64px))] items-center overflow-hidden bg-[#fbfdff] [clip-path:inset(0)] dark:bg-[#06111f]"
    >
      <Backdrop />
      <div className={`${jobsContentWidth} relative z-10 py-16`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className={jobsEyebrow}>{copy.eyebrow}</p>
            <h1 id="jobs-page-title" className={`${jobsDisplayTitle} mt-5`}>
              {copy.title}
              <br />
              <span className={jobsAccent}>{copy.titleAccent}</span>
            </h1>
            <p className="font-body mt-5 max-w-xl text-sm leading-6 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-400">
              {copy.lede}
            </p>
          </div>
          <ScrollButton
            targetId={targetId}
            label={copy.cta}
            reduced={reduced}
          />
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 28 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: reduced ? 0 : 0.7, delay: 0.15, ease }}
          className="shadow-big-blocks mt-10 overflow-hidden rounded-3xl bg-[#05215e] p-4 text-white sm:p-6 dark:bg-[#0a1a2b] dark:ring-1 dark:ring-cyan-300/15"
          aria-label={copy.label}
          role="region"
        >
          <div
            className={`${cols} font-display border-b border-white/15 pb-3 text-[10px] font-bold tracking-[0.22em] text-cyan-200/80 uppercase`}
          >
            {copy.columns.map((column, index) => (
              <span key={column} className={index > 1 ? "hidden md:block" : ""}>
                {column}
              </span>
            ))}
          </div>
          <ul className="list-none divide-y divide-white/10 p-0">
            {offers.map((offer, index) => (
              <li key={offer.id}>
                <a
                  {...linkProps(offer)}
                  className={`${cols} group focus-visible:outline-primary-dark font-display items-center py-3.5 text-[13px] font-semibold transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:text-sm`}
                >
                  <span className="text-cyan-200 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <FlapText
                      text={offer.title.trim()}
                      run={run}
                      delay={index * 260}
                    />
                    <span className="font-body mt-1 block text-[11px] font-medium text-cyan-100/70 md:hidden">
                      {profileFor(offer, locale).team} · {copy.open}
                    </span>
                  </span>
                  <span className="hidden md:block">
                    <FlapText
                      text={profileFor(offer, locale).team}
                      run={run}
                      delay={index * 260 + 500}
                    />
                  </span>
                  <span className="hidden items-center gap-2 md:flex">
                    <span className="bg-primary-dark size-2 rounded-full shadow-[0_0_10px_var(--color-primary-dark)]" />
                    <span className="text-primary-dark text-xs tracking-[0.12em] uppercase">
                      {copy.open}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={15}
                      strokeWidth={1.8}
                      className="ml-auto text-cyan-200 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                </a>
              </li>
            ))}
            <li
              className={`${cols} items-center py-3.5 text-[13px] text-white/45 sm:text-sm`}
            >
              <span className="font-display tabular-nums">
                {String(offers.length + 1).padStart(2, "0")}
              </span>
              <span className="font-display font-semibold tracking-[0.08em] uppercase">
                {copy.you}
              </span>
              <span className="hidden md:block">—</span>
              <span className="font-display hidden items-center gap-2 text-xs tracking-[0.12em] uppercase md:flex">
                <span className="size-2 animate-pulse rounded-full bg-white/60 motion-reduce:animate-none" />
                {copy.waiting}
              </span>
            </li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- 07 · Vídeo ---------- */

/** Vídeo del equipo (en bucle, sin sonido). Mientras no exista, se ve el hueco reservado. */
const JOBS_VIDEO = "/video/jobs/equipo.mp4";

export function JobsVideoHero({
  locale,
  targetId,
}: {
  locale: string;
  targetId: string;
}) {
  const copy = copyFor(locale).video;
  const { root, visible, reduced } = useEntrance();
  const video = useRef<HTMLVideoElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    // El error puede llegar antes de hidratar: se comprueba también aquí.
    if (element.error || element.networkState === element.NETWORK_NO_SOURCE) {
      setMissing(true);
      return;
    }
    if (reduced) element.pause();
    else void element.play().catch(() => undefined);
  }, [reduced]);

  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--jobs-header-height,64px))] items-center overflow-hidden bg-[#fbfdff] [clip-path:inset(0)] dark:bg-[#06111f]"
    >
      <Backdrop />
      <div
        className={`${jobsContentWidth} relative z-10 grid items-center gap-10 py-12 min-[900px]:grid-cols-[0.9fr_1.1fr] min-[900px]:gap-14`}
      >
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{
            duration: reduced ? 0 : 0.9,
            delay: reduced ? 0 : 0.2,
            ease,
          }}
          className="min-w-0 max-[900px]:text-center"
        >
          <p className={jobsEyebrow}>{copy.eyebrow}</p>
          <h1 id="jobs-page-title" className={`${jobsDisplayTitle} mt-5`}>
            {copy.title}
            <br />
            <span className={jobsAccent}>{copy.titleAccent}</span>
          </h1>
          <p className="font-body mt-5 max-w-xl text-sm leading-6 text-slate-600 max-[900px]:mx-auto sm:text-lg sm:leading-8 dark:text-slate-400">
            {copy.lede}
          </p>
          <div className="mt-7">
            <ScrollButton
              targetId={targetId}
              label={copy.cta}
              reduced={reduced}
            />
          </div>
        </motion.div>
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.97 }}
          animate={visible ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: reduced ? 0 : 0.9, ease }}
          className="shadow-big-blocks relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-[#e8f2f7] max-[900px]:mx-auto max-[900px]:max-w-[480px] min-[900px]:aspect-[5/6] dark:bg-[#0b2030]"
        >
          {missing ? (
            <div className="border-primary-light/40 dark:border-primary-dark/40 absolute inset-3 grid place-items-center rounded-[1.25rem] border-2 border-dashed p-6 text-center">
              <div>
                <p className={jobsLabel}>{copy.pending}</p>
                <p className="font-body mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {copy.pendingBody}{" "}
                  <code className="font-mono text-xs">public{JOBS_VIDEO}</code>
                </p>
              </div>
            </div>
          ) : (
            <video
              ref={video}
              src={JOBS_VIDEO}
              autoPlay={!reduced}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              onError={() => setMissing(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- 08 · Editor con IA ---------- */

const AI_COPY = {
  es: {
    eyebrow: "Equipo de BinPar · Empleo",
    title: "Programamos con IA.",
    titleAccent: "Decidimos con criterio.",
    lede: "Ingeniería, diseño y conocimiento clínico en la misma mesa, con la IA como herramienta de cada día. Mira las ofertas abiertas y cuéntanos qué te gustaría construir con nosotros.",
    cta: "Ver las ofertas",
    sceneLabel:
      "Escena: una petición a la IA, el cambio propuesto en el código y la ficha resultante",
    prompt: "Añade a la oferta una ficha con el recuento de cada bloque.",
    proposal: "3 cambios propuestos",
    accepted: "Revisado y aceptado",
    preview: "Vista previa",
    view: "Ver oferta",
  },
  en: {
    eyebrow: "BinPar team · Careers",
    title: "We code with AI.",
    titleAccent: "We decide with judgement.",
    lede: "Engineering, design and clinical knowledge at the same table, with AI as an everyday tool. See the open positions and tell us what you'd like to build with us.",
    cta: "See the openings",
    sceneLabel:
      "Scene: a request to the AI, the proposed code change and the resulting card",
    prompt: "Add a card to the opening with a count for each block.",
    proposal: "3 changes proposed",
    accepted: "Reviewed and accepted",
    preview: "Preview",
    view: "View position",
  },
} as const;

type Token = [string, "kw" | "tag" | "attr" | "str" | "txt" | "fn"];
const CODE: { add: boolean; indent: number; tokens: Token[] }[] = [
  {
    add: false,
    indent: 0,
    tokens: [
      ["export function ", "kw"],
      ["OfferCard", "fn"],
      ["({ offer }: Props) {", "txt"],
    ],
  },
  { add: false, indent: 1, tokens: [["return (", "kw"]] },
  {
    add: true,
    indent: 2,
    tokens: [
      ["<a ", "tag"],
      ["className", "attr"],
      ["=", "txt"],
      ['"rounded-3xl border p-6"', "str"],
      [">", "tag"],
    ],
  },
  {
    add: true,
    indent: 3,
    tokens: [
      ["<h3 ", "tag"],
      ["className", "attr"],
      ["=", "txt"],
      ['"font-display"', "str"],
      [">", "tag"],
      ["{offer.title}", "txt"],
      ["</h3>", "tag"],
    ],
  },
  {
    add: true,
    indent: 3,
    tokens: [
      ["<Counts ", "tag"],
      ["sections", "attr"],
      ["={offer.sections} ", "txt"],
      ["/>", "tag"],
    ],
  },
  { add: false, indent: 2, tokens: [["</a>", "tag"]] },
  { add: false, indent: 1, tokens: [[");", "txt"]] },
  { add: false, indent: 0, tokens: [["}", "txt"]] },
];
const TOKEN_CLASS: Record<Token[1], string> = {
  kw: "text-primary-light dark:text-primary-dark",
  fn: "text-navy font-semibold dark:text-slate-50",
  tag: "text-[#0b5a8a] dark:text-sky-300",
  attr: "text-[#7a4fb5] dark:text-violet-300",
  str: "text-[#a0522d] dark:text-amber-200",
  txt: "text-slate-600 dark:text-slate-300",
};

/** Escena en bucle: petición, cambio propuesto línea a línea, revisión y ficha resultante. */
function AiScene({ offer, locale }: { offer?: JobOffer; locale: string }) {
  const copy = AI_COPY[locale === "en" ? "en" : "es"];
  const { root, visible, reduced } = useEntrance();
  const [t, setT] = useState(0);
  const TOTAL = 130;

  useEffect(() => {
    if (reduced || !visible) return;
    const timer = window.setInterval(
      () => setT((current) => (current + 1) % TOTAL),
      100,
    );
    return () => window.clearInterval(timer);
  }, [reduced, visible]);

  const time = reduced ? TOTAL - 10 : t;
  const typed = Math.min(copy.prompt.length, Math.floor(time * 2.4));
  const added = CODE.filter((line) => line.add).length;
  const shownAdds = Math.max(0, Math.min(added, Math.floor((time - 30) / 7)));
  const accepted = time >= 62;
  const card = time >= 70;
  const fading = time >= TOTAL - 6;
  let addIndex = 0;

  return (
    <section
      ref={root}
      aria-label={copy.sceneLabel}
      className={`shadow-big-blocks dark:border-primary-dark/15 relative flex h-full flex-col gap-3 overflow-hidden rounded-3xl border border-cyan-800/15 bg-white/85 p-4 backdrop-blur-sm transition-opacity duration-500 sm:p-5 dark:bg-[#0a1726] ${fading ? "opacity-40" : "opacity-100"}`}
    >
      {/* Petición */}
      <div className="font-body dark:border-primary-dark/20 flex items-start gap-3 rounded-2xl border border-cyan-800/15 bg-[#f4f9fc] px-3.5 py-3 text-[13px] leading-5 text-slate-700 dark:bg-[#04111e] dark:text-slate-200">
        <span className="bg-primary-light/12 text-primary-light dark:bg-primary-dark/15 dark:text-primary-dark mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-bold">
          IA
        </span>
        <span className="min-h-10">
          {copy.prompt.slice(0, typed)}
          {typed < copy.prompt.length ? (
            <span className="bg-primary-light dark:bg-primary-dark ml-0.5 inline-block h-3.5 w-px animate-pulse align-middle" />
          ) : null}
        </span>
      </div>

      {/* Editor */}
      <div className="dark:border-primary-dark/15 overflow-hidden rounded-2xl border border-cyan-800/12 bg-white dark:bg-[#06111f]">
        <div className="flex items-center justify-between border-b border-cyan-800/10 px-3.5 py-2 dark:border-cyan-300/10">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            jobs-list.tsx
          </span>
          <span
            className={`font-body inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors duration-300 ${accepted ? "bg-primary-light/12 text-primary-light dark:bg-primary-dark/15 dark:text-primary-dark" : shownAdds > 0 ? "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400" : "opacity-0"}`}
          >
            {accepted ? `✓ ${copy.accepted}` : copy.proposal}
          </span>
        </div>
        <pre className="overflow-hidden px-0 py-2.5 font-mono text-[10.5px] leading-[1.75] sm:text-[11.5px]">
          {CODE.map((line, index) => {
            if (line.add) addIndex += 1;
            const show = !line.add || addIndex <= shownAdds;
            return (
              <div
                key={index}
                className={`grid grid-cols-[2rem_1rem_minmax(0,1fr)] transition-[opacity,background-color] duration-300 ${show ? "opacity-100" : "h-0 opacity-0"} ${line.add && show ? (accepted ? "bg-primary-light/6 dark:bg-primary-dark/8" : "bg-emerald-500/10") : ""}`}
              >
                <span className="pr-2 text-right text-slate-400 select-none dark:text-slate-600">
                  {index + 1}
                </span>
                <span className="text-emerald-600 select-none dark:text-emerald-400">
                  {line.add ? "+" : ""}
                </span>
                <span
                  className="truncate"
                  style={{ paddingLeft: `${line.indent * 1.1}em` }}
                >
                  {line.tokens.map(([text, kind], tokenIndex) => (
                    <span key={tokenIndex} className={TOKEN_CLASS[kind]}>
                      {text}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {/* Resultado */}
      <div className="relative mt-auto">
        <p
          className={`${jobsLabel} mb-2 transition-opacity duration-300 ${card ? "opacity-100" : "opacity-0"}`}
        >
          {copy.preview}
        </p>
        <motion.div
          initial={false}
          animate={card ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: reduced ? 0 : 0.5, ease }}
          className="dark:border-primary-dark/15 rounded-2xl border border-cyan-800/15 bg-white p-4 dark:bg-[#0b1c2c]"
        >
          <p className="font-display text-navy text-[15px] leading-5 font-semibold tracking-tight dark:text-slate-50">
            {offer?.title ?? "Programador/a Analista Full Stack"}
          </p>
          <div className="font-body mt-3 grid gap-1 text-[11px] leading-4 text-slate-600 dark:text-slate-400">
            {(offer?.sections ?? []).map((section) => (
              <span key={section.key} className="flex items-baseline gap-2">
                <span>{section.title}</span>
                <span className="min-w-4 flex-1 border-b border-dotted border-cyan-800/25 dark:border-cyan-300/20" />
                <span className="text-primary-light dark:text-primary-dark font-semibold tabular-nums">
                  {section.items.length}
                </span>
              </span>
            ))}
          </div>
          <span className="font-body text-primary-light dark:text-primary-dark mt-3 flex items-center justify-between text-[11px] font-semibold">
            {copy.view}
            <ArrowUpRight aria-hidden="true" size={13} strokeWidth={1.8} />
          </span>
        </motion.div>
      </div>
    </section>
  );
}

export function JobsAiHero({
  offers,
  locale,
  targetId,
}: {
  offers: JobOffer[];
  locale: string;
  targetId: string;
}) {
  const copy = AI_COPY[locale === "en" ? "en" : "es"];
  const { root, visible, reduced } = useEntrance();
  return (
    <section
      ref={root}
      aria-labelledby="jobs-page-title"
      className="relative isolate flex min-h-[calc(100svh-var(--jobs-header-height,64px))] items-center overflow-hidden bg-[#fbfdff] [clip-path:inset(0)] dark:bg-[#06111f]"
    >
      <Backdrop />
      <div
        className={`${jobsContentWidth} relative z-10 grid items-center gap-10 py-12 min-[900px]:grid-cols-[0.95fr_1.05fr] min-[900px]:gap-14`}
      >
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{
            duration: reduced ? 0 : 0.9,
            delay: reduced ? 0 : 0.2,
            ease,
          }}
          className="min-w-0 max-[900px]:text-center"
        >
          <p className={jobsEyebrow}>{copy.eyebrow}</p>
          <h1 id="jobs-page-title" className={`${jobsDisplayTitle} mt-5`}>
            {copy.title}
            <br />
            <span className={jobsAccent}>{copy.titleAccent}</span>
          </h1>
          <p className="font-body mt-5 max-w-xl text-sm leading-6 text-slate-600 max-[900px]:mx-auto sm:text-lg sm:leading-8 dark:text-slate-400">
            {copy.lede}
          </p>
          <div className="mt-7">
            <ScrollButton
              targetId={targetId}
              label={copy.cta}
              reduced={reduced}
            />
          </div>
        </motion.div>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 28 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: reduced ? 0 : 0.8, ease }}
          className="w-full min-w-0 max-[900px]:mx-auto max-[900px]:max-w-[480px] min-[900px]:h-[min(620px,calc(100svh-200px))]"
        >
          <AiScene offer={offers[0]} locale={locale} />
        </motion.div>
      </div>
    </section>
  );
}
