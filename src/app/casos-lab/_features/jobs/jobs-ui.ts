/**
 * Clases de la sección de empleo. No se inventan: son las de la web, copiadas de
 * donde salen para que empleo se vea igual que el blog y que contacto.
 */
export { blogContentWidth as jobsContentWidth } from "~/app/_components/blog/blog-layout";
export {
  articleBodyClassName as jobsBodyClassName,
  articleLabelClassName as jobsLabel,
} from "~/app/_components/blog/blog-article-styles";
export { stickyBandClass as jobsStickyBand } from "~/app/_components/blog/sticky-band";

/** Antetítulo de la portada (`blog-hero.tsx`). */
export const jobsEyebrow =
  "font-display text-primary-light dark:text-primary-dark text-xs font-bold tracking-[0.22em] uppercase";

/** Titular de portada y de artículo (`blog-hero.tsx`, `blog-article-view.tsx`). */
export const jobsDisplayTitle =
  "font-display text-navy text-[32px] leading-[1.08] font-extrabold tracking-tight sm:text-[40px] lg:text-[54px] dark:text-slate-50";

export const jobsAccent = "text-primary-light dark:text-primary-dark";

/** Botón principal de portada (`blog-hero.tsx`). */
export const jobsPrimaryButton =
  "font-body bg-primary-light dark:bg-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark dark:hover:bg-primary-dark/85 inline-flex min-h-11 items-center justify-center gap-3 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60 dark:text-[#04111e]";

/** Enlace de texto del lateral del artículo («Explorar el blog»). */
export const jobsSideLink =
  "font-body text-primary-light dark:text-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex items-center gap-2 rounded-full text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-4";

export const jobsTextLink =
  "text-primary-light dark:text-primary-dark underline underline-offset-4 hover:text-cyan-800 dark:hover:text-primary-dark";

/* ---------- Formulario: los de `contact-form.tsx` ---------- */

export const jobsFormCard =
  "shadow-big-blocks dark:border-primary-dark/20 min-w-0 rounded-3xl border border-cyan-800/20 bg-white/80 backdrop-blur-sm dark:bg-[#152230e6]/90 dark:shadow-2xl dark:shadow-cyan-950/30";

export const jobsSuccessCard =
  "dark:border-primary-dark/20 min-w-0 rounded-3xl border border-cyan-800/20 bg-white/75 shadow-2xl shadow-slate-900/10 backdrop-blur-sm dark:bg-white/3 dark:shadow-cyan-950/30";

/** `fieldClassName` de contacto, más el estado de error. */
export const jobsField =
  "font-body w-full rounded-lg border border-cyan-800/15 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-primary-light/55 focus:bg-white focus:ring-2 focus:ring-primary-light/10 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-rose-600/50 dark:border-primary-dark/10 dark:bg-[#04111e]/68 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-dark/55 dark:focus:bg-[#061a2a] dark:focus:ring-primary-dark/10 dark:aria-invalid:border-rose-400/50";

export const jobsFieldLabel =
  "font-body mb-2 block text-sm font-medium text-slate-900 dark:text-slate-100";

export const jobsError =
  "font-body mt-1.5 text-xs text-rose-700 dark:text-rose-300";

export const jobsSubmitButton =
  "font-body bg-primary-light dark:bg-primary-dark dark:hover:bg-primary-dark/85 focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark flex min-h-10 w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60 dark:text-[#04111e]";

/** Botón secundario del éxito de contacto («Enviar otro mensaje»). */
export const jobsSecondaryButton =
  "font-body bg-primary-light/10 hover:bg-primary-light/18 dark:bg-primary-dark/10 dark:border-primary-dark/20 dark:hover:bg-primary-dark/18 focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex items-center gap-2 rounded-md border border-cyan-800/20 px-4 py-2 text-sm font-semibold text-cyan-800 transition focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-slate-100";

/** Filete de separación del lateral del artículo. */
export const jobsRule =
  "dark:border-primary-dark/15 border-t border-cyan-800/15";

/** `2026-04-07T…` → «7 de abril de 2026». */
export function formatJobDate(value: string | null, locale: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** «Nº 01» / «No. 01», como la numeración del blog. */
export const jobNumber = (position: number, locale: string) =>
  `${locale === "en" ? "No." : "Nº"} ${String(position).padStart(2, "0")}`;

/** El botón principal de portada en pequeño, para la esquina de la oferta destacada. */
export const jobsSmallButton =
  "font-body bg-primary-light dark:bg-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark dark:hover:bg-primary-dark/85 inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-[#04111e]";
