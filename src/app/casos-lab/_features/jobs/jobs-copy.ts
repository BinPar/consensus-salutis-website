/**
 * Textos generales de la sección de empleo. Sustituyen a los singletons
 * `jobsConfig` y `offerConfig` de Directus, que no se traen: al llevarlo a
 * producción pasan a `messages/<idioma>/jobs.json`.
 *
 * Voz: binpar-brand-voice (tú al candidato, nosotros con acciones comprobables,
 * botones en infinitivo, titulares de exhibición con punto).
 */
export const JOBS_TALENT_EMAIL = "talent@binpar.com";

const es = {
  hero: {
    eyebrow: "Equipo de BinPar · Empleo",
    cta: "Ver las ofertas",
    featured: "Oferta destacada",
    title: "Trabaja",
    titleAccent: "con nosotros.",
    lede: "El conocimiento tiene valor cuando llega a quien lo necesita. Si quieres ayudarnos a que llegue, estas son nuestras ofertas abiertas.",
  },
  heroGap: {
    eyebrow: "Equipo de BinPar · Empleo",
    title: "Nos falta alguien.",
    titleAccent: "Puede que seas tú.",
    lede: "Somos un equipo de producto, diseño, ingeniería y conocimiento clínico. Cada casilla libre es una oferta abierta: mira quién trabaja ya aquí y qué sitio queda por ocupar.",
    cta: "Ver las ofertas",
    you: "Tú",
    mosaicLabel: "El equipo de BinPar y sus puestos abiertos",
  },
  heroBuild: {
    eyebrow: "Equipo de BinPar · Empleo",
    title: "De la guía a la consulta.",
    titleAccent: "Constrúyelo con nosotros.",
    lede: "La plataforma recoge guías y protocolos, los ordena y devuelve cada respuesta con su fuente. Cada paso lo construye un equipo. Aquí ves cuál tiene un sitio para ti.",
    cta: "Ver las ofertas",
    flowLabel: "Cómo funciona la plataforma y qué equipo construye cada paso",
    open: "Oferta abierta",
    steps: [
      {
        key: "ingest",
        title: "Entra una guía",
        body: "Guías, protocolos y corpus médico de cada institución.",
        team: "Ingeniería",
      },
      {
        key: "order",
        title: "Se ordena y se versiona",
        body: "Cada documento queda trazable hasta el fragmento que respalda una respuesta.",
        team: "Ingeniería",
      },
      {
        key: "consult",
        title: "Se consulta",
        body: "El profesional pregunta y ve la respuesta con su fuente al lado.",
        team: "Producto y diseño",
      },
      {
        key: "deploy",
        title: "Llega a la institución",
        body: "Acompañamos a cada hospital en el despliegue y en el uso diario.",
        team: "Cuentas técnicas",
      },
    ],
  },
  list: {
    eyebrow: "Ofertas abiertas",
    label: "Ofertas de empleo",
    count: (count: number) =>
      count === 1 ? "1 oferta abierta" : `${count} ofertas abiertas`,
    view: "Ver oferta",
    more: "Ver más",
    less: "Ver menos",
    emptyTitle: "Ahora no hay ofertas abiertas.",
    emptyBody:
      "Si quieres que te tengamos en cuenta para próximos procesos, escríbenos a",
    unavailableTitle: "No hemos podido cargar las ofertas.",
    unavailableBody: "Vuelve a intentarlo en unos minutos o escríbenos a",
  },
  offer: {
    back: "Volver a las ofertas",
    allOffers: "Ver todas las ofertas",
    contents: "Contenido",
    details: "Datos de la oferta",
    published: "Publicada",
    updated: "Actualizada",
    questionsCount: (count: number) =>
      count === 1 ? "1 pregunta" : `${count} preguntas`,
    eyebrow: "Oferta de empleo",
    apply: "Inscribirme en la oferta",
    onThisPage: "En esta oferta",
    questions: "¿Dudas sobre la oferta?",
    writeUs: "Escríbenos a",
    application: "Candidatura",
    fallbackNotice: "Esta oferta solo está disponible en castellano.",
  },
  form: {
    eyebrow: "Candidatura",
    title: "Inscríbete en la oferta",
    lede: "Rellena tus datos y adjunta tu CV. Los campos con * son obligatorios.",
    required: "obligatorio",
    other: "Escribe tu respuesta",
    select: "Selecciona una opción",
    fileDrop: "Arrastra tu archivo aquí o",
    fileChoose: "selecciónalo",
    fileReplace: "Cambiar archivo",
    fileRemove: "Quitar archivo",
    fileHint: (types: string, size: string | null) =>
      size ? `${types} · Máximo ${size}` : types,
    privacy:
      "He leído la {link} y acepto que BinPar trate mis datos para gestionar esta candidatura.",
    privacyLink: "política de privacidad",
    privacyHelp: `Guardamos tu candidatura para este proceso de selección. Puedes pedir que la borremos en cualquier momento escribiendo a ${JOBS_TALENT_EMAIL}.`,
    honeypot: "Deja este campo vacío",
    submit: "Enviar candidatura",
    submitting: "Enviando…",
    steps: {
      personal: "Datos personales",
      professional: "Información profesional",
      experience: "Tu experiencia",
      extras: "Extras",
    },
    stepLabels: {
      personal: "Personal",
      professional: "Profesional",
      experience: "Experiencia",
      extras: "Extras",
    },
    next: "Siguiente",
    previous: "Anterior",
    step: (current: number, total: number) =>
      `Paso ${String(current).padStart(2, "0")} de ${String(total).padStart(2, "0")}`,
    goToStep: (title: string) => `Ir a «${title}»`,
    stepComplete: "completo",
    stepPending: "con campos pendientes",
    summary: (count: number) =>
      count === 1
        ? "Revisa 1 campo antes de seguir:"
        : `Revisa ${count} campos antes de seguir:`,
    unavailable:
      "No hemos podido enviar tu candidatura. Vuelve a intentarlo en unos minutos.",
    offerNotFound: "Esta oferta ya no está publicada.",
  },
  success: {
    eyebrow: "Candidatura recibida",
    title: (name: string) => (name ? `Gracias, ${name}.` : "Gracias."),
    body: (vacancy: string) =>
      `Hemos recibido tu candidatura para ${vacancy}. Te enviamos un correo de confirmación y, si tu perfil encaja, te escribimos para el siguiente paso.`,
    again: "Volver a la oferta",
  },
  lab: {
    previewTitle: "Envío de prueba",
    previewBody:
      "El servidor ha validado la candidatura con las reglas de Directus. No se ha guardado nada ni se ha enviado ningún aviso. Esto es lo que haría el envío real:",
    candidacy: "Candidatura en Directus (candidacies)",
    answers: (count: number) => `Respuestas en Directus (answers): ${count}`,
    discord: "Aviso en Discord",
    discordSkipped: "Sin aviso en Discord: el correo es de @binpar.com.",
    email: "Correo al candidato",
    file: "archivo",
    futureUrl: "URL en producción",
  },
  email: {
    subject: "Gracias por interesarte por nosotros",
  },
};

type JobsCopy = typeof es;

const en: JobsCopy = {
  hero: {
    eyebrow: "BinPar team · Careers",
    cta: "See the openings",
    featured: "Featured opening",
    title: "Work",
    titleAccent: "with us.",
    lede: "Knowledge is only valuable when it reaches the people who need it. If you want to help us get it there, these are our open positions.",
  },
  heroGap: {
    eyebrow: "BinPar team · Careers",
    title: "Someone is missing.",
    titleAccent: "It might be you.",
    lede: "We are a team of product, design, engineering and clinical knowledge. Each empty tile is an open position: see who already works here and which seat is still free.",
    cta: "See the openings",
    you: "You",
    mosaicLabel: "The BinPar team and its open positions",
  },
  heroBuild: {
    eyebrow: "BinPar team · Careers",
    title: "From guideline to consultation.",
    titleAccent: "Build it with us.",
    lede: "The platform gathers guidelines and protocols, organises them and returns every answer with its source. A team builds each step. Here you can see which one has a seat for you.",
    cta: "See the openings",
    flowLabel: "How the platform works and which team builds each step",
    open: "Open position",
    steps: [
      {
        key: "ingest",
        title: "A guideline comes in",
        body: "Guidelines, protocols and medical corpus from each institution.",
        team: "Engineering",
      },
      {
        key: "order",
        title: "It is organised and versioned",
        body: "Every document stays traceable down to the passage behind an answer.",
        team: "Engineering",
      },
      {
        key: "consult",
        title: "It is consulted",
        body: "The professional asks and sees the answer with its source alongside.",
        team: "Product and design",
      },
      {
        key: "deploy",
        title: "It reaches the institution",
        body: "We support each hospital through deployment and day-to-day use.",
        team: "Technical accounts",
      },
    ],
  },
  list: {
    eyebrow: "Open positions",
    label: "Job openings",
    count: (count: number) =>
      count === 1 ? "1 open position" : `${count} open positions`,
    view: "View position",
    more: "Read more",
    less: "Read less",
    emptyTitle: "There are no open positions right now.",
    emptyBody:
      "If you'd like us to keep you in mind for future openings, write to",
    unavailableTitle: "We couldn't load the open positions.",
    unavailableBody: "Try again in a few minutes or write to",
  },
  offer: {
    back: "Back to openings",
    allOffers: "See all openings",
    contents: "Contents",
    details: "Position details",
    published: "Published",
    updated: "Updated",
    questionsCount: (count: number) =>
      count === 1 ? "1 question" : `${count} questions`,
    eyebrow: "Open position",
    apply: "Apply for this position",
    onThisPage: "In this position",
    questions: "Questions about the position?",
    writeUs: "Write to us at",
    application: "Application",
    fallbackNotice: "This position is only available in Spanish.",
  },
  form: {
    eyebrow: "Application",
    title: "Apply for this position",
    lede: "Fill in your details and attach your CV. Fields marked * are required.",
    required: "required",
    other: "Type your answer",
    select: "Select an option",
    fileDrop: "Drag your file here or",
    fileChoose: "browse",
    fileReplace: "Change file",
    fileRemove: "Remove file",
    fileHint: (types: string, size: string | null) =>
      size ? `${types} · Up to ${size}` : types,
    privacy:
      "I have read the {link} and agree that BinPar may process my data to manage this application.",
    privacyLink: "privacy policy",
    privacyHelp: `We keep your application for this selection process. You can ask us to delete it at any time by writing to ${JOBS_TALENT_EMAIL}.`,
    honeypot: "Leave this field empty",
    submit: "Send application",
    submitting: "Sending…",
    steps: {
      personal: "Personal details",
      professional: "Professional information",
      experience: "Your experience",
      extras: "Extras",
    },
    stepLabels: {
      personal: "Personal",
      professional: "Professional",
      experience: "Experience",
      extras: "Extras",
    },
    next: "Next",
    previous: "Back",
    step: (current: number, total: number) =>
      `Step ${String(current).padStart(2, "0")} of ${String(total).padStart(2, "0")}`,
    goToStep: (title: string) => `Go to “${title}”`,
    stepComplete: "complete",
    stepPending: "has missing fields",
    summary: (count: number) =>
      count === 1
        ? "Check 1 field before continuing:"
        : `Check ${count} fields before continuing:`,
    unavailable:
      "We couldn't send your application. Try again in a few minutes.",
    offerNotFound: "This position is no longer published.",
  },
  success: {
    eyebrow: "Application received",
    title: (name: string) => (name ? `Thank you, ${name}.` : "Thank you."),
    body: (vacancy: string) =>
      `We have received your application for ${vacancy}. We'll send you a confirmation email and, if your profile fits, we'll write to you about the next step.`,
    again: "Back to the position",
  },
  lab: {
    previewTitle: "Test submission",
    previewBody:
      "The server has validated the application against the Directus rules. Nothing has been stored and no notification has been sent. This is what the real submission would do:",
    candidacy: "Application in Directus (candidacies)",
    answers: (count: number) => `Answers in Directus (answers): ${count}`,
    discord: "Discord notification",
    discordSkipped:
      "No Discord notification: the email is a @binpar.com address.",
    email: "Email to the candidate",
    file: "file",
    futureUrl: "Production URL",
  },
  email: {
    subject: "Thank you for your interest in us",
  },
};

const COPY = { es, en } as const;

export type JobsCopyLocale = keyof typeof COPY;

export function jobsCopy(locale: string): JobsCopy {
  return COPY[(locale in COPY ? locale : "es") as JobsCopyLocale];
}

export function candidateEmailSubject(locale: string) {
  return jobsCopy(locale).email.subject;
}

/** Ruta pública de cada idioma (se añadirá a `routing.pathnames`). */
export const JOBS_PATHNAMES = {
  es: "/empleo",
  en: "/en/careers",
} as const;
