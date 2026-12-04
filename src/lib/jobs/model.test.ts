import { describe, expect, it } from "vitest";

import {
  findOfferBySlug,
  jobsContentLocale,
  normalizeOffer,
  normalizeOffers,
  offerSlug,
  slugifyTitle,
  wizardSteps,
  type JobGroup,
  type JobQuestion,
  type RawOffer,
} from "./model";

const raw: RawOffer = {
  id: "12fce0a1-d845-4780-9267-2bd8f95fb323",
  status: "published",
  sort: 2,
  date_created: "2023-11-06T12:45:19.799Z",
  translations: [
    {
      languages_code: "en",
      title: "Full Stack Analyst Programmer",
      description: "EN",
      requerimentsTitle: "Requirements",
    },
    {
      languages_code: "es",
      title: "Programador/a Analista Full Stack ",
      description: "ES",
      requerimentsTitle: "Requisitos",
      willValueTitle: "Se valorará",
      weOfferTitle: "¿Qué ofrecemos?",
      salaryText: "  ",
      note: "Escríbenos",
    },
  ],
  requeriments: [
    {
      sort: 2,
      requeriments_id: {
        translations: [{ languages_code: "es", requerimentText: "Segundo" }],
      },
    },
    {
      sort: 1,
      requeriments_id: {
        translations: [{ languages_code: "es", requerimentText: "Primero" }],
      },
    },
  ],
  willValue: [],
  weOffer: [
    {
      sort: 1,
      weOffer_id: {
        translations: [{ languages_code: "es", weOfferText: "Remoto" }],
      },
    },
  ],
  groups: [
    {
      sort: 2,
      groups_id: {
        id: "g2",
        translations: [{ languages_code: "es", title: "Extras" }],
        questions: [
          {
            sort: 1,
            experienceQuestions_id: {
              id: "q-meet",
              name: "meet",
              translations: [
                {
                  languages_code: "es",
                  statement: "¿Cómo nos conociste?",
                  inputType: "dropdown",
                  dropdownItems: "Linkedin, De un amigo ,",
                  dropdownFieldText: "Otro",
                  dropdownOtherText: "¿Dónde?",
                },
              ],
            },
          },
        ],
      },
    },
    {
      sort: 1,
      groups_id: {
        id: "g1",
        translations: [{ languages_code: "es", title: "Datos personales" }],
        questions: [
          {
            sort: 2,
            experienceQuestions_id: {
              id: "q-cv",
              name: "cv",
              translations: [
                {
                  languages_code: "es",
                  statement: "CV",
                  inputType: "file",
                  extensionsAllowed: "application/pdf,image/png",
                  maxBytesAllowed: "12000000",
                  required: true,
                },
              ],
            },
          },
          {
            sort: 1,
            experienceQuestions_id: {
              id: "q-portfolio",
              name: "Portafolio",
              translations: [
                {
                  languages_code: "es",
                  statement: "Portafolio",
                  inputType: null,
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

describe("slugs", () => {
  it("quita tildes, la marca de género y signos", () => {
    expect(slugifyTitle("Programador/a Analista Full Stack ")).toBe(
      "programador-analista-full-stack",
    );
    expect(slugifyTitle("Diseñador/a")).toBe("disenador");
    expect(slugifyTitle("UX & UI")).toBe("ux-y-ui");
  });

  it("añade el código corto del id", () => {
    expect(
      offerSlug("Diseñador/a", "0f62cf70-6f96-470f-8a9b-a50ed07ae49c"),
    ).toBe("disenador-0f62cf70");
  });

  it("encuentra la oferta por el código aunque cambie el título, y por el UUID antiguo", () => {
    const offers = normalizeOffers([raw], "es");
    expect(
      findOfferBySlug(offers, "programador-analista-full-stack-12fce0a1")?.id,
    ).toBe(raw.id);
    expect(findOfferBySlug(offers, "otro-titulo-12fce0a1")?.id).toBe(raw.id);
    expect(findOfferBySlug(offers, raw.id)?.id).toBe(raw.id);
    expect(
      findOfferBySlug(offers, "programador-analista-full-stack"),
    ).toBeNull();
    expect(findOfferBySlug(offers, "x-ffffffff")).toBeNull();
  });
});

describe("idiomas", () => {
  it("los cinco idiomas de la web tienen contenido propio", () => {
    expect(jobsContentLocale("en")).toBe("en");
    expect(jobsContentLocale("ca")).toBe("ca");
    expect(jobsContentLocale("eu")).toBe("eu");
  });

  it("usa la traducción del idioma y, si falta, la de castellano", () => {
    const en = normalizeOffer(raw, "en")!;
    expect(en.title).toBe("Full Stack Analyst Programmer");
    expect(en.contentLocale).toBe("en");
    expect(en.sections[0]?.items).toEqual(["Primero", "Segundo"]);
    const gl = normalizeOffer(raw, "gl")!;
    expect(gl.title).toBe("Programador/a Analista Full Stack");
    expect(gl.contentLocale).toBe("es");
  });
});

describe("normalización", () => {
  const offer = normalizeOffer(raw, "es")!;

  it("ordena listas y grupos por `sort` y omite las listas vacías", () => {
    expect(offer.sections.map((section) => section.key)).toEqual([
      "requirements",
      "weOffer",
    ]);
    expect(offer.groups.map((group) => group.id)).toEqual(["g1", "g2"]);
    expect(offer.groups[0]!.questions.map((question) => question.id)).toEqual([
      "q-portfolio",
      "q-cv",
    ]);
  });

  it("trata como texto las preguntas sin tipo y parsea archivos y desplegables", () => {
    const [portfolio, cv] = offer.groups[0]!.questions;
    expect(portfolio!.type).toBe("text");
    // Sin máximo en Directus: el de `answers.value` (255).
    expect(portfolio!.max).toBe(255);
    expect(cv!.accept).toEqual(["application/pdf", "image/png"]);
    expect(cv!.maxBytes).toBe(4_000_000);
    const meet = offer.groups[1]!.questions[0]!;
    expect(meet.options).toEqual(["Linkedin", "De un amigo"]);
    expect(meet.otherOption).toBe("Otro");
  });

  it("limpia textos vacíos", () => {
    expect(offer.salaryText).toBeNull();
    expect(offer.note).toBe("Escríbenos");
  });

  it("resumen de la tarjeta: solo los datos rellenos, en orden fijo", () => {
    expect(offer.summary).toEqual([]);
    const [en, es] = raw.translations!;
    const withSummary = normalizeOffer(
      {
        ...raw,
        translations: [
          en!,
          {
            ...es!,
            summaryExperience: " +3 años ",
            summaryModality: "",
            summarySalary: "26.000 – 30.000 €",
          },
        ],
      },
      "es",
    );
    expect(withSummary!.summary).toEqual([
      { key: "salary", text: "26.000 – 30.000 €" },
      { key: "experience", text: "+3 años" },
    ]);
  });

  it("solo publica las ofertas `published`", () => {
    expect(normalizeOffers([{ ...raw, status: "draft" }], "es")).toEqual([]);
  });
});

describe("wizardSteps", () => {
  const question = (name: string, type: JobQuestion["type"] = "text") =>
    ({ id: name, name, type }) as JobQuestion;
  const group = (id: string, questions: JobQuestion[]): JobGroup => ({
    id,
    title: id,
    content: null,
    questions,
  });
  const titles = {
    personal: "Datos personales",
    professional: "Información profesional",
    experience: "Tu experiencia",
    extras: "Extras",
  };
  const personal = group("personal", [question("name")]);
  const extras = group("extras", [question("meet")]);
  const cv = group("cv", [question("Education"), question("cv", "file")]);
  const github = group("github", [question("GitHub")]);
  const skills = group("skills", [question("React")]);

  it("keeps the same four steps whatever order Directus uses", () => {
    const steps = wizardSteps([personal, skills, cv, extras], titles);
    expect(steps.map((step) => step.title)).toEqual(Object.values(titles));
    expect(steps[1]?.questions.map((item) => item.name)).toEqual([
      "Education",
      "cv",
    ]);
  });

  it("merges the other middle groups into the experience step", () => {
    const steps = wizardSteps([personal, cv, github, skills, extras], titles);
    expect(steps).toHaveLength(4);
    expect(steps[2]?.questions.map((item) => item.name)).toEqual([
      "GitHub",
      "React",
    ]);
  });
});
