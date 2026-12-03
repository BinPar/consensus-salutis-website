"use client";

import { BlogReveal } from "~/app/_components/blog/blog-reveal";
import { Eyebrow } from "~/app/_components/eyebrow";

import { jobsAccent, jobsContentWidth } from "./jobs-ui";

/** «Por qué BinPar» (09 Fichas 2): texto propio del laboratorio, sin Directus. */
const COPY = {
  es: {
    eyebrow: "Por qué BinPar",
    title: "Un buen sitio",
    titleAccent: "para crecer.",
    lede: "Llevamos más de quince años creando tecnología para profesionales sanitarios. Trabajamos con las herramientas más actuales y con inteligencia artificial aplicada a la medicina, en un equipo diverso que combina el trabajo en remoto, en híbrido y en nuestra oficina de Madrid.",
  },
  en: {
    eyebrow: "Why BinPar",
    title: "A good place",
    titleAccent: "to grow.",
    lede: "We have been building technology for healthcare professionals for more than fifteen years. We work with the most current tools and with artificial intelligence applied to medicine, in a diverse team that combines remote, hybrid and on-site work at our Madrid office.",
  },
} as const;

/** Cabecera centrada de las ofertas abiertas: antetítulo, titular y entradilla. */
export function JobsWhy({ locale }: { locale: string }) {
  const copy = locale === "en" ? COPY.en : COPY.es;
  return (
    <section
      aria-labelledby="jobs-why-title"
      className="relative z-10 -mt-24 bg-[linear-gradient(to_bottom,transparent,#fbfdff_160px)] pb-4 lg:-mt-28 lg:pb-6 dark:bg-[linear-gradient(to_bottom,transparent,#06111f_160px)]"
    >
      <div className={jobsContentWidth}>
        <BlogReveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2
            id="jobs-why-title"
            className="font-display text-navy mt-5 text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl dark:text-slate-50"
          >
            {copy.title} <span className={jobsAccent}>{copy.titleAccent}</span>
          </h2>
          <p className="font-body mt-5 max-w-2xl text-base leading-7 text-slate-600 md:text-lg md:leading-8 dark:text-slate-400">
            {copy.lede}
          </p>
        </BlogReveal>
      </div>
    </section>
  );
}
