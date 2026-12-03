export const jobsDirections = [
  {
    id: "index",
    number: "01",
    label: "Índice",
    description:
      "Portada del blog con la oferta destacada y listado en filas numeradas, como los artículos. La oferta usa la página de artículo y el formulario de contacto.",
  },
  {
    id: "cards",
    number: "02",
    label: "Fichas",
    description:
      "Misma portada y misma página de oferta; el listado pasa a fichas, tres por fila, con el recuento de cada bloque de la oferta.",
  },
  {
    id: "gap",
    number: "03",
    label: "El hueco en el equipo",
    description:
      "La entrada es el equipo real en mosaico con una casilla vacía por oferta abierta: la vacante se ve como un sitio libre entre personas. Listado en fichas.",
  },
  {
    id: "build",
    number: "04",
    label: "Lo que construirías",
    description:
      "La entrada recorre el camino de la plataforma, de la guía a la consulta, y marca qué equipo construye cada paso y qué oferta está abierta ahí. Listado en fichas.",
  },
  {
    id: "ask",
    number: "05",
    label: "Pregunta abierta",
    description:
      "La entrada es una consulta: eliges a qué te dedicas y la respuesta cita la oferta que encaja como fuente, con sus requisitos entre comillas. Listado en fichas.",
  },
  {
    id: "board",
    number: "06",
    label: "Tablero",
    description:
      "La entrada es un tablero de paletas con las plazas abiertas, su equipo y su estado; la última fila es tu candidatura, esperando. Listado en fichas.",
  },
  {
    id: "video",
    number: "07",
    label: "Vídeo",
    description:
      "Texto a la izquierda y, a la derecha, un vídeo grande del equipo trabajando en bucle, sin sonido. Mientras no haya vídeo se ve el hueco reservado. Listado en fichas.",
  },
  {
    id: "ai",
    number: "08",
    label: "Editor con IA",
    description:
      "Texto a la izquierda y, a la derecha, una escena animada en bucle: una petición a la IA, el cambio propuesto en el código, la revisión y la ficha de oferta resultante. Sin vídeo. Listado en fichas.",
  },
  {
    id: "cards2",
    number: "09",
    label: "Fichas 2",
    description:
      "Como 02 Fichas, con una cabecera «Por qué BinPar» sobre las ofertas abiertas.",
  },
] as const;

export type JobsDirection = (typeof jobsDirections)[number]["id"];

export function parseJobsDirection(value?: string | null): JobsDirection {
  return jobsDirections.find((item) => item.id === value)?.id ?? "index";
}

export const JOBS_LAB_LOCALES = ["es", "en"] as const;
export type JobsLabLocale = (typeof JOBS_LAB_LOCALES)[number];

export function parseJobsLocale(value?: string | null): JobsLabLocale {
  return value === "en" ? "en" : "es";
}
