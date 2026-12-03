/**
 * Validación de una candidatura con las reglas que cada pregunta define en
 * Directus: obligatoria, mínimo y máximo, formato de email y teléfono, tipos y
 * tamaño del archivo, y la opción «Otro» del desplegable.
 *
 * La misma función corre en el navegador (para avisar antes de enviar) y en el
 * servidor (que es la que manda: la web antigua solo validaba en el cliente).
 * Los mensajes son siempre los de la web, en el idioma de la página: los que
 * guarda Directus por pregunta se ignoran porque muchos no cuadran con la
 * regla real (límites y tamaños antiguos, textos mezclados).
 */
import {
  JOBS_MAX_ANSWER_LENGTH,
  JOBS_MAX_FILE_BYTES,
  offerQuestions,
  type JobOffer,
  type JobQuestion,
} from "./model";

export type JobFileMeta = { name: string; size: number; type: string };

export type JobApplicationValues = {
  /** Valor de texto de cada pregunta, por id (y `<id>__other` para «Otro»). */
  values: Record<string, string>;
  /** Archivo elegido en cada pregunta de tipo archivo, por id. */
  files: Record<string, JobFileMeta | null>;
  privacyAccepted: boolean;
};

export type JobFieldErrors = Record<string, string>;

export const PRIVACY_FIELD = "privacyAccepted";
export const otherFieldKey = (questionId: string) => `${questionId}__other`;

/** Mensajes de error de cada regla, por idioma. */
const FALLBACK = {
  es: {
    required: "Este campo es obligatorio.",
    min: (min: number, numeric: boolean) =>
      numeric
        ? `El valor no puede ser menor que ${min}.`
        : `Escribe al menos ${min} caracteres.`,
    max: (max: number, numeric: boolean) =>
      numeric
        ? `El valor no puede ser mayor que ${max}.`
        : `Escribe como máximo ${max} caracteres.`,
    number: "Escribe un número.",
    email: "Escribe un correo electrónico válido.",
    tel: "Escribe un teléfono válido, con prefijo si es de fuera de España.",
    option: "Elige una de las opciones.",
    extension: (types: string) => `El archivo tiene que ser ${types}.`,
    maxBytes: (size: string) => `El archivo no puede superar ${size}.`,
    totalBytes: (size: string) =>
      `Entre todos, los archivos no pueden superar ${size}.`,
    privacy:
      "Necesitamos que aceptes la política de privacidad para tramitar tu candidatura.",
  },
  en: {
    required: "This field is required.",
    min: (min: number, numeric: boolean) =>
      numeric
        ? `The value can't be lower than ${min}.`
        : `Write at least ${min} characters.`,
    max: (max: number, numeric: boolean) =>
      numeric
        ? `The value can't be higher than ${max}.`
        : `Write ${max} characters at most.`,
    number: "Enter a number.",
    email: "Enter a valid email address.",
    tel: "Enter a valid phone number, with the country code if outside Spain.",
    option: "Choose one of the options.",
    extension: (types: string) => `The file must be ${types}.`,
    maxBytes: (size: string) => `The file can't be larger than ${size}.`,
    totalBytes: (size: string) =>
      `Together, the files can't be larger than ${size}.`,
    privacy:
      "Please accept the privacy policy so we can process your application.",
  },
  ca: {
    required: "Aquest camp és obligatori.",
    min: (min: number, numeric: boolean) =>
      numeric
        ? `El valor no pot ser inferior a ${min}.`
        : `Escriu com a mínim ${min} caràcters.`,
    max: (max: number, numeric: boolean) =>
      numeric
        ? `El valor no pot ser superior a ${max}.`
        : `Escriu com a màxim ${max} caràcters.`,
    number: "Escriu un número.",
    email: "Escriu una adreça electrònica vàlida.",
    tel: "Escriu un telèfon vàlid, amb prefix si és de fora d’Espanya.",
    option: "Tria una de les opcions.",
    extension: (types: string) => `El fitxer ha de ser ${types}.`,
    maxBytes: (size: string) => `El fitxer no pot superar ${size}.`,
    totalBytes: (size: string) =>
      `Entre tots, els fitxers no poden superar ${size}.`,
    privacy:
      "Necessitem que acceptis la política de privacitat per tramitar la teva candidatura.",
  },
  gl: {
    required: "Este campo é obrigatorio.",
    min: (min: number, numeric: boolean) =>
      numeric
        ? `O valor non pode ser inferior a ${min}.`
        : `Escribe polo menos ${min} caracteres.`,
    max: (max: number, numeric: boolean) =>
      numeric
        ? `O valor non pode ser superior a ${max}.`
        : `Escribe como máximo ${max} caracteres.`,
    number: "Escribe un número.",
    email: "Escribe un enderezo de correo electrónico válido.",
    tel: "Escribe un teléfono válido, con prefixo se é de fóra de España.",
    option: "Escolle unha das opcións.",
    extension: (types: string) => `O ficheiro ten que ser ${types}.`,
    maxBytes: (size: string) => `O ficheiro non pode superar ${size}.`,
    totalBytes: (size: string) =>
      `Entre todos, os ficheiros non poden superar ${size}.`,
    privacy:
      "Necesitamos que aceptes a política de privacidade para tramitar a túa candidatura.",
  },
  eu: {
    required: "Eremu hau derrigorrezkoa da.",
    min: (min: number, numeric: boolean) =>
      numeric
        ? `Balioa ezin da ${min} baino txikiagoa izan.`
        : `Idatzi gutxienez ${min} karaktere.`,
    max: (max: number, numeric: boolean) =>
      numeric
        ? `Balioa ezin da ${max} baino handiagoa izan.`
        : `Idatzi gehienez ${max} karaktere.`,
    number: "Idatzi zenbaki bat.",
    email: "Idatzi baliozko helbide elektroniko bat.",
    tel: "Idatzi baliozko telefono bat, aurrezenbakiarekin Espainiatik kanpokoa bada.",
    option: "Aukeratu aukeretako bat.",
    extension: (types: string) => `Fitxategiak ${types} motakoa izan behar du.`,
    maxBytes: (size: string) => `Fitxategiak ezin du ${size} gainditu.`,
    totalBytes: (size: string) =>
      `Fitxategiek, guztira, ezin dute ${size} gainditu.`,
    privacy:
      "Pribatutasun-politika onartu behar duzu zure hautagaitza izapidetzeko.",
  },
} as const;

/** Conjunción «o» de las listas de formatos, por idioma. */
const OR: Record<string, string> = {
  es: "o",
  en: "or",
  ca: "o",
  gl: "ou",
  eu: "edo",
};

type FallbackLocale = keyof typeof FALLBACK;
const fallbackFor = (locale: string) =>
  FALLBACK[(locale in FALLBACK ? locale : "es") as FallbackLocale];

/** Extensión legible de cada tipo MIME admitido. */
const MIME_LABELS: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "DOCX",
  "application/vnd.oasis.opendocument.text": "ODT",
  "text/plain": "TXT",
};

const MIME_EXTENSIONS: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.oasis.opendocument.text": [".odt"],
  "text/plain": [".txt"],
};

export function acceptLabels(accept: string[]) {
  return accept.map(
    (type) => MIME_LABELS[type] ?? type.split("/").pop()?.toUpperCase() ?? type,
  );
}

/** Valor del atributo `accept`: tipos MIME y sus extensiones, para el selector del sistema. */
export function acceptAttribute(accept: string[]) {
  return [
    ...accept,
    ...accept.flatMap((type) => MIME_EXTENSIONS[type] ?? []),
  ].join(",");
}

export function formatBytes(bytes: number, locale: string) {
  const format = (value: number, digits: number) =>
    new Intl.NumberFormat(locale === "en" ? "en-GB" : "es-ES", {
      maximumFractionDigits: digits,
    }).format(value);
  if (bytes < 1_000_000) return `${format(Math.max(bytes / 1_000, 1), 0)} KB`;
  const megabytes = bytes / 1_000_000;
  return `${format(megabytes, megabytes < 10 ? 1 : 0)} MB`;
}

function joinList(items: string[], locale: string) {
  if (items.length <= 1) return items.join("");
  const last = items[items.length - 1]!;
  return `${items.slice(0, -1).join(", ")} ${OR[locale] ?? OR.es} ${last}`;
}

/**
 * Tipo de un archivo: el que declara el navegador o, si viene vacío (pasa con
 * algunos `.doc` en Windows), el que corresponde a su extensión.
 */
export function fileMimeType(file: Pick<JobFileMeta, "name" | "type">) {
  if (file.type) return file.type;
  const extension = /\.[a-z0-9]+$/.exec(file.name.toLowerCase())?.[0];
  if (!extension) return "";
  return (
    Object.entries(MIME_EXTENSIONS).find(([, extensions]) =>
      extensions.includes(extension),
    )?.[0] ?? ""
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^\+?[\d\s().-]+$/;

/** Error de una pregunta, o `null` si es válida. */
export function validateQuestion(
  question: JobQuestion,
  input: JobApplicationValues,
  locale: string,
): string | null {
  const fallback = fallbackFor(locale);
  const required = fallback.required;

  if (question.type === "file") {
    const file = input.files[question.id] ?? null;
    if (!file) return question.required ? required : null;
    if (
      question.accept.length > 0 &&
      !question.accept.includes(fileMimeType(file))
    )
      return fallback.extension(
        joinList(acceptLabels(question.accept), locale),
      );
    if (question.maxBytes && file.size > question.maxBytes)
      return fallback.maxBytes(formatBytes(question.maxBytes, locale));
    return null;
  }

  const value = (input.values[question.id] ?? "").trim();
  if (!value) return question.required ? required : null;

  switch (question.type) {
    case "number": {
      const number = Number(value.replace(",", "."));
      if (!Number.isFinite(number)) return fallback.number;
      if (question.min !== null && number < question.min)
        return fallback.min(question.min, true);
      if (question.max !== null && number > question.max)
        return fallback.max(question.max, true);
      return null;
    }
    case "email":
      if (value.length > 254 || !EMAIL.test(value)) return fallback.email;
      return null;
    case "tel": {
      // Como en la web antigua: entre 5 y 20 caracteres, con prefijo opcional.
      const digits = value.replace(/\D/g, "");
      if (!PHONE_CHARS.test(value) || digits.length < 5) return fallback.tel;
      if (value.length > 20) return fallback.tel;
      return null;
    }
    case "dropdown": {
      const isOther =
        question.otherOption !== null && value === question.otherOption;
      if (!isOther && !question.options.includes(value)) return fallback.option;
      return null;
    }
    default: {
      if (
        question.min !== null &&
        question.min > 0 &&
        value.length < question.min
      )
        return fallback.min(question.min, false);
      if (
        question.max !== null &&
        question.max > 0 &&
        value.length > question.max
      )
        return fallback.max(question.max, false);
      return null;
    }
  }
}

/** Error del campo libre de «Otro», si está elegido y se pasa del máximo. */
function validateOther(
  question: JobQuestion,
  input: JobApplicationValues,
  locale: string,
) {
  if (question.type !== "dropdown" || !question.otherOption) return null;
  if ((input.values[question.id] ?? "").trim() !== question.otherOption)
    return null;
  const other = (input.values[otherFieldKey(question.id)] ?? "").trim();
  if (question.max && other.length > question.max)
    return fallbackFor(locale).max(question.max, false);
  return null;
}

/** Todos los errores de una candidatura, por clave de campo. Vacío si es válida. */
export function validateApplication(
  offer: Pick<JobOffer, "groups">,
  input: JobApplicationValues,
  locale: string,
): JobFieldErrors {
  const errors: JobFieldErrors = {};
  for (const question of offerQuestions(offer)) {
    const error = validateQuestion(question, input, locale);
    if (error) errors[question.id] = error;
    const otherError = validateOther(question, input, locale);
    if (otherError) errors[otherFieldKey(question.id)] = otherError;
  }
  /* Todos los archivos viajan en la misma petición, que tiene su propio tope. */
  const attached = offerQuestions(offer).filter(
    (question) => question.type === "file" && input.files[question.id],
  );
  const total = attached.reduce(
    (sum, question) => sum + (input.files[question.id]?.size ?? 0),
    0,
  );
  const last = attached.at(-1);
  if (last && total > JOBS_MAX_FILE_BYTES && !errors[last.id])
    errors[last.id] = fallbackFor(locale).totalBytes(
      formatBytes(JOBS_MAX_FILE_BYTES, locale),
    );
  if (!input.privacyAccepted)
    errors[PRIVACY_FIELD] = fallbackFor(locale).privacy;
  return errors;
}

/**
 * Respuestas tal como se guardarían en Directus (`answers`): una por pregunta
 * con valor; en el desplegable con «Otro», el texto libre sustituye a «Otro».
 * Reproduce lo que hacía `jobs.setAnswers` en la web antigua.
 */
export function applicationAnswers(
  offer: Pick<JobOffer, "groups">,
  input: JobApplicationValues,
): { questionId: string; name: string; value: string; file?: JobFileMeta }[] {
  return offerQuestions(offer).flatMap((question) => {
    if (question.type === "file") {
      const file = input.files[question.id];
      return file
        ? [
            {
              questionId: question.id,
              name: question.name,
              value: file.name.slice(0, JOBS_MAX_ANSWER_LENGTH),
              file,
            },
          ]
        : [];
    }
    let value = (input.values[question.id] ?? "").trim();
    if (
      question.type === "dropdown" &&
      question.otherOption &&
      value === question.otherOption
    ) {
      value = (input.values[otherFieldKey(question.id)] ?? "").trim() || value;
    }
    return value
      ? [
          {
            questionId: question.id,
            name: question.name,
            // Red de seguridad: la validación ya limita al máximo de Directus.
            value: value.slice(0, JOBS_MAX_ANSWER_LENGTH),
          },
        ]
      : [];
  });
}

/** Datos de la candidatura (`candidacies`): salen de las preguntas con esos nombres. */
export function applicationCandidate(
  answers: { name: string; value: string }[],
) {
  const pick = (name: string) =>
    answers.find((answer) => answer.name === name)?.value ?? "";
  return {
    name: pick("name"),
    surname: pick("surname"),
    email: pick("email").toLowerCase(),
    phone: pick("phone"),
  };
}
