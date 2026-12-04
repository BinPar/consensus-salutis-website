/**
 * Modelo de las ofertas de empleo tal como las guarda Directus (backoffice de la
 * web antigua) y su forma normalizada para pintarlas.
 *
 * De Directus solo se traen las ofertas (`Offers`), sus listas (requisitos,
 * «se valorará», «qué ofrecemos») y los grupos de preguntas que forman el
 * formulario de cada una. Los textos generales de la sección (cabecera, botones,
 * RGPD, éxito) son propios de la web nueva: viven en `messages/<idioma>/jobs.json`.
 *
 * Es código puro, sin red: lo usan el servidor, el cliente y los tests.
 */

/** Correo del equipo de selección: dudas, bajas de candidaturas y remitente del correo al candidato. */
export const JOBS_TALENT_EMAIL = "talent@binpar.com";

/**
 * Tamaño máximo de un archivo adjunto. Vercel corta las peticiones a una
 * función a partir de 4,5 MB, y el CV viaja entero en la del envío: aunque
 * Directus admita más (12 MB), aquí no cabe.
 */
export const JOBS_MAX_FILE_BYTES = 4_000_000;

/**
 * Longitud máxima de una respuesta: `answers.value` es un texto de 255
 * caracteres en Directus, y uno más largo hace fallar la candidatura entera.
 */
export const JOBS_MAX_ANSWER_LENGTH = 255;

/** Máximo de una pregunta de texto, recortado a lo que cabe en Directus. */
function answerMax(type: JobQuestionType, max: number | null) {
  if (type === "number") return max;
  return Math.min(max && max > 0 ? max : Infinity, JOBS_MAX_ANSWER_LENGTH);
}

/** Idiomas con contenido propio en Directus que la web nueva muestra. */
export const JOBS_CONTENT_LOCALES = ["es", "en", "ca", "gl", "eu"] as const;
export type JobsContentLocale = (typeof JOBS_CONTENT_LOCALES)[number];

/** Idioma de reserva: una oferta sin traducir a un idioma se muestra en castellano, con aviso. */
export const JOBS_FALLBACK_LOCALE: JobsContentLocale = "es";

export function jobsContentLocale(locale: string): JobsContentLocale {
  return (JOBS_CONTENT_LOCALES as readonly string[]).includes(locale)
    ? (locale as JobsContentLocale)
    : JOBS_FALLBACK_LOCALE;
}

/* ------------------------------------------------------------------ */
/* Forma cruda de Directus (solo los campos que se piden).             */
/* ------------------------------------------------------------------ */

type Translated<T> = T & { languages_code?: string | null };

export type RawQuestionTranslation = Translated<{
  statement?: string | null;
  inputType?: string | null;
  placeholder?: string | null;
  dropdownItems?: string | null;
  min?: number | null;
  max?: number | null;
  extensionsAllowed?: string | null;
  maxBytesAllowed?: number | string | null;
  required?: boolean | null;
  errorWhenNull?: string | null;
  errorWhenMin?: string | null;
  errorWhenMax?: string | null;
  errorWhenExtensionNotAllowed?: string | null;
  errorWhenMobile?: string | null;
  errorWhenEmail?: string | null;
  errorWhenMaxBytesBigger?: string | null;
  dropdownOtherText?: string | null;
  dropdownFieldText?: string | null;
}>;

export type RawQuestion = {
  id: string;
  name?: string | null;
  translations?: RawQuestionTranslation[] | null;
};

export type RawGroup = {
  id?: string | null;
  translations?:
    Translated<{ title?: string | null; content?: string | null }>[] | null;
  questions?:
    | { sort?: number | null; experienceQuestions_id?: RawQuestion | null }[]
    | null;
};

type RawListItem<K extends string, F extends string> = {
  sort?: number | null;
} & Partial<
  Record<
    K,
    {
      id?: number | string | null;
      translations?: Translated<Partial<Record<F, string | null>>>[] | null;
    } | null
  >
>;

export type RawOffer = {
  id: string;
  status?: string | null;
  sort?: number | null;
  date_created?: string | null;
  date_updated?: string | null;
  translations?:
    | Translated<{
        title?: string | null;
        description?: string | null;
        requerimentsTitle?: string | null;
        willValueTitle?: string | null;
        weOfferTitle?: string | null;
        salaryText?: string | null;
        note?: string | null;
        summarySalary?: string | null;
        summaryModality?: string | null;
        summaryExperience?: string | null;
      }>[]
    | null;
  requeriments?: RawListItem<"requeriments_id", "requerimentText">[] | null;
  willValue?: RawListItem<"willValue_id", "willValueText">[] | null;
  weOffer?: RawListItem<"weOffer_id", "weOfferText">[] | null;
  groups?: { sort?: number | null; groups_id?: RawGroup | null }[] | null;
};

/* ------------------------------------------------------------------ */
/* Forma normalizada.                                                  */
/* ------------------------------------------------------------------ */

export type JobQuestionType =
  "text" | "number" | "file" | "dropdown" | "tel" | "email";

export type JobQuestion = {
  /** Id de la pregunta en Directus; es también la clave del campo del formulario. */
  id: string;
  /** Nombre interno en Directus (`name`, `email`, `cv`, `meet`…). */
  name: string;
  type: JobQuestionType;
  label: string;
  placeholder: string;
  required: boolean;
  min: number | null;
  max: number | null;
  /** Tipos MIME admitidos (solo archivos). */
  accept: string[];
  /** Tamaño máximo en bytes (solo archivos). */
  maxBytes: number | null;
  /** Opciones del desplegable. */
  options: string[];
  /** Texto de la opción «Otro» del desplegable, si la tiene. */
  otherOption: string | null;
  /** Etiqueta del campo libre que aparece al elegir «Otro». */
  otherLabel: string | null;
};

export type JobGroup = {
  id: string;
  title: string;
  content: string | null;
  questions: JobQuestion[];
};

export type JobSection = {
  key: "requirements" | "willValue" | "weOffer";
  title: string;
  items: string[];
};

/** Un dato del resumen de la tarjeta. */
export type JobSummaryItem = {
  key: "salary" | "modality" | "experience";
  text: string;
};

export type JobOffer = {
  id: string;
  /** Primeros 8 caracteres del id: el final de la URL. */
  shortId: string;
  slug: string;
  /** Idioma del contenido que se muestra (puede ser el de reserva). */
  contentLocale: string;
  title: string;
  description: string;
  sections: JobSection[];
  salaryText: string | null;
  note: string | null;
  /**
   * Resumen de la tarjeta del listado (grupo «Resumen de la tarjeta» en
   * Directus): solo los datos rellenos, en este orden. Vacío si no hay ninguno.
   */
  summary: JobSummaryItem[];
  datePosted: string | null;
  dateUpdated: string | null;
  groups: JobGroup[];
};

/* ------------------------------------------------------------------ */

const clean = (value: string | null | undefined) => {
  const text = value?.trim();
  return text?.length ? text : null;
};

const bySort = <T extends { sort?: number | null }>(items: T[]) =>
  [...items].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));

/**
 * Traducción del idioma pedido; si no existe, la de castellano; si tampoco, la
 * primera que haya. Directus guarda códigos cortos (`es`, `en`, `pt`).
 */
export function pickTranslation<T extends { languages_code?: string | null }>(
  translations: T[] | null | undefined,
  locale: string,
): T | null {
  const list = translations ?? [];
  const short = (code?: string | null) => code?.split("-")[0]?.toLowerCase();
  return (
    list.find((item) => short(item.languages_code) === locale) ??
    list.find((item) => short(item.languages_code) === JOBS_FALLBACK_LOCALE) ??
    list[0] ??
    null
  );
}

/**
 * Parte legible de la URL: el título sin tildes ni la marca de género
 * («Programador/a» → «programador»), en minúsculas y con guiones.
 */
export function slugifyTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\/(?:a|as|o|os|e|es)\b/gi, "")
    .toLowerCase()
    .replace(/&/g, " y ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function offerShortId(id: string) {
  return id.replace(/-/g, "").slice(0, 8).toLowerCase();
}

/** `programador-analista-full-stack-12fce0a1` */
export function offerSlug(title: string, id: string) {
  const base = slugifyTitle(title);
  return base ? `${base}-${offerShortId(id)}` : offerShortId(id);
}

/**
 * Busca una oferta por su URL. Solo cuenta el código final: si el título cambia,
 * el enlace antiguo sigue llevando a la oferta (y quien la pinta redirige al
 * slug actual). Acepta también el UUID completo de las URLs de la web antigua.
 */
export function findOfferBySlug<T extends { id: string; shortId: string }>(
  offers: T[],
  slug: string | null | undefined,
): T | null {
  if (!slug) return null;
  const value = slug.trim().toLowerCase();
  const exact = offers.find((offer) => offer.id.toLowerCase() === value);
  if (exact) return exact;
  const match = /(?:^|-)([0-9a-f]{8})$/.exec(value);
  if (!match) return null;
  return offers.find((offer) => offer.shortId === match[1]) ?? null;
}

const QUESTION_TYPES = new Set<JobQuestionType>([
  "text",
  "number",
  "file",
  "dropdown",
  "tel",
  "email",
]);

function normalizeQuestion(
  raw: RawQuestion,
  locale: string,
): JobQuestion | null {
  const translation = pickTranslation(raw.translations, locale);
  if (!translation) return null;
  const rawType = translation.inputType as JobQuestionType | null | undefined;
  // La web antigua pintaba como texto las preguntas sin tipo (p. ej. «Portafolio»).
  const type: JobQuestionType =
    rawType && QUESTION_TYPES.has(rawType) ? rawType : "text";
  const maxBytes = Number(translation.maxBytesAllowed);
  return {
    id: raw.id,
    name: clean(raw.name) ?? raw.id,
    type,
    label: clean(translation.statement) ?? clean(raw.name) ?? "",
    placeholder: clean(translation.placeholder) ?? "",
    required: Boolean(translation.required),
    min: typeof translation.min === "number" ? translation.min : null,
    max: answerMax(
      type,
      typeof translation.max === "number" ? translation.max : null,
    ),
    accept:
      type === "file"
        ? (translation.extensionsAllowed ?? "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
    /* El límite de Directus, recortado a lo que cabe en una petición a Vercel. */
    maxBytes:
      type === "file"
        ? Math.min(
            Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : Infinity,
            JOBS_MAX_FILE_BYTES,
          )
        : null,
    options:
      type === "dropdown"
        ? (translation.dropdownItems ?? "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
    otherOption:
      type === "dropdown" ? clean(translation.dropdownFieldText) : null,
    otherLabel:
      type === "dropdown" ? clean(translation.dropdownOtherText) : null,
  };
}

function listTexts<K extends string, F extends string>(
  items: RawListItem<K, F>[] | null | undefined,
  key: K,
  field: F,
  locale: string,
) {
  return bySort(items ?? [])
    .map((item) => {
      const translation = pickTranslation(item[key]?.translations, locale);
      return clean(translation?.[field]);
    })
    .filter((text): text is string => Boolean(text));
}

/**
 * Normaliza una oferta para un idioma. Devuelve `null` si no tiene traducción
 * utilizable (la web antigua respondía 404 en ese caso).
 */
export function normalizeOffer(
  raw: RawOffer,
  requestedLocale: string,
): JobOffer | null {
  const locale = jobsContentLocale(requestedLocale);
  const translation = pickTranslation(raw.translations, locale);
  const title = clean(translation?.title);
  if (!translation || !title) return null;

  const sections: JobSection[] = (
    [
      {
        key: "requirements",
        title: clean(translation.requerimentsTitle),
        items: listTexts(
          raw.requeriments,
          "requeriments_id",
          "requerimentText",
          locale,
        ),
      },
      {
        key: "willValue",
        title: clean(translation.willValueTitle),
        items: listTexts(
          raw.willValue,
          "willValue_id",
          "willValueText",
          locale,
        ),
      },
      {
        key: "weOffer",
        title: clean(translation.weOfferTitle),
        items: listTexts(raw.weOffer, "weOffer_id", "weOfferText", locale),
      },
    ] as const
  )
    .filter((section) => section.items.length > 0)
    .map((section) => ({ ...section, title: section.title ?? "" }));

  const groups: JobGroup[] = bySort(raw.groups ?? [])
    .map((entry, index) => {
      const group = entry.groups_id;
      if (!group) return null;
      const groupTranslation = pickTranslation(group.translations, locale);
      const questions = bySort(group.questions ?? [])
        .map((item) => item.experienceQuestions_id)
        .filter((item): item is RawQuestion => Boolean(item))
        .map((item) => normalizeQuestion(item, locale))
        .filter((item): item is JobQuestion => Boolean(item));
      if (!groupTranslation || questions.length === 0) return null;
      return {
        id: group.id ?? `group-${index}`,
        title: clean(groupTranslation.title) ?? "",
        content: clean(groupTranslation.content),
        questions,
      };
    })
    .filter((group): group is JobGroup => Boolean(group));

  return {
    id: raw.id,
    shortId: offerShortId(raw.id),
    slug: offerSlug(title, raw.id),
    contentLocale: translation.languages_code?.split("-")[0] ?? locale,
    title,
    description: clean(translation.description) ?? "",
    sections,
    salaryText: clean(translation.salaryText),
    note: clean(translation.note),
    summary: (
      [
        ["salary", translation.summarySalary],
        ["modality", translation.summaryModality],
        ["experience", translation.summaryExperience],
      ] as const
    ).flatMap(([key, value]) => {
      const text = clean(value);
      return text ? [{ key, text }] : [];
    }),
    datePosted: raw.date_created ?? null,
    dateUpdated: raw.date_updated ?? null,
    groups,
  };
}

/** Ofertas de una página y si se han podido leer. */
export type JobOffersResult = {
  status: "ok" | "missingConfig" | "unavailable";
  offers: JobOffer[];
};

export function normalizeOffers(raw: RawOffer[], locale: string): JobOffer[] {
  return bySort(raw.filter((offer) => offer.status === "published"))
    .map((offer) => normalizeOffer(offer, locale))
    .filter((offer): offer is JobOffer => Boolean(offer));
}

/** Todas las preguntas de una oferta, en el orden del formulario. */
export function offerQuestions(offer: Pick<JobOffer, "groups">) {
  return offer.groups.flatMap((group) => group.questions);
}

export type WizardStepTitles = {
  personal: string;
  professional: string;
  experience: string;
  extras: string;
};

/**
 * Pasos del asistente, iguales en todas las ofertas aunque Directus agrupe
 * distinto: el primer grupo (datos personales, compartido) abre, el último
 * (extras, compartido) cierra, el grupo con el CV es la información
 * profesional y el resto de grupos se junta en «Tu experiencia», en su orden.
 * Una pregunta nueva sigue a su grupo, sin listas que mantener.
 */
export type WizardStep = JobGroup & { label: string };

export function wizardSteps(
  groups: JobGroup[],
  titles: WizardStepTitles,
  labels: WizardStepTitles = titles,
): WizardStep[] {
  if (groups.length < 3)
    return groups.map((group) => ({ ...group, label: group.title }));
  const [first, ...rest] = groups;
  const last = rest.pop()!;
  const middle = rest;
  const hasFile = (group: JobGroup) =>
    group.questions.some((question) => question.type === "file");
  const professional = middle.filter(hasFile);
  const experience = middle.filter((group) => !hasFile(group));
  const merge = (
    id: string,
    title: string,
    label: string,
    parts: JobGroup[],
  ): WizardStep | null =>
    parts.length
      ? {
          id,
          title,
          label,
          content:
            parts
              .map((group) => group.content)
              .filter(Boolean)
              .join(" ") || null,
          questions: parts.flatMap((group) => group.questions),
        }
      : null;
  return [
    { ...first, title: titles.personal, label: labels.personal },
    merge(
      "professional",
      titles.professional,
      labels.professional,
      professional,
    ),
    merge("experience", titles.experience, labels.experience, experience),
    { ...last, title: titles.extras, label: labels.extras },
  ].filter((group): group is WizardStep => Boolean(group));
}
