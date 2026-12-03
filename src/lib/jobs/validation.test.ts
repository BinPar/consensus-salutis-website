import { describe, expect, it } from "vitest";

import type { JobOffer, JobQuestion } from "./model";
import { discordFields, shouldNotifyDiscord } from "./notifications";
import {
  applicationAnswers,
  applicationCandidate,
  otherFieldKey,
  PRIVACY_FIELD,
  validateApplication,
  type JobApplicationValues,
} from "./validation";

const question = (overrides: Partial<JobQuestion>): JobQuestion => ({
  id: overrides.name ?? "q",
  name: "q",
  type: "text",
  label: "Pregunta",
  placeholder: "",
  required: true,
  min: null,
  max: null,
  accept: [],
  maxBytes: null,
  options: [],
  otherOption: null,
  otherLabel: null,
  ...overrides,
});

const offer: Pick<JobOffer, "groups"> = {
  groups: [
    {
      id: "g",
      title: "Datos",
      content: null,
      questions: [
        question({
          id: "name",
          name: "name",
          min: 2,
          max: 40,
        }),
        question({
          id: "email",
          name: "email",
          type: "email",
        }),
        question({ id: "phone", name: "phone", type: "tel", min: 1, max: 20 }),
        question({
          id: "years",
          name: "Nodejs",
          type: "number",
          min: 0,
          max: 99,
        }),
        question({
          id: "lang2",
          name: "2ndLanguage",
          required: false,
          min: 2,
          max: 200,
        }),
        question({
          id: "cv",
          name: "cv",
          type: "file",
          accept: ["application/pdf", "application/msword"],
          maxBytes: 12_000_000,
        }),
        question({
          id: "meet",
          name: "meet",
          type: "dropdown",
          required: false,
          max: 10,
          options: ["Linkedin", "Web"],
          otherOption: "Otro",
        }),
      ],
    },
  ],
};

const valid: JobApplicationValues = {
  values: {
    name: "Ana",
    email: "ana@example.com",
    phone: "+34 600 000 000",
    years: "3",
    lang2: "",
    meet: "Linkedin",
  },
  files: { cv: { name: "cv.pdf", size: 1_000, type: "application/pdf" } },
  privacyAccepted: true,
};

const withValues = (
  values: Record<string, string>,
  extra: Partial<JobApplicationValues> = {},
) => ({
  ...valid,
  ...extra,
  values: { ...valid.values, ...values },
});

describe("validateApplication", () => {
  it("acepta una candidatura completa", () => {
    expect(validateApplication(offer, valid, "es")).toEqual({});
  });

  it("usa los mensajes de la web para cada regla, en el idioma de la página", () => {
    const errors = validateApplication(
      offer,
      withValues({ name: "A", email: "ana@", years: "120" }),
      "es",
    );
    expect(errors).toMatchObject({
      name: "Escribe al menos 2 caracteres.",
      email: "Escribe un correo electrónico válido.",
      years: "El valor no puede ser mayor que 99.",
    });
    expect(
      validateApplication(offer, withValues({ name: "A" }), "eu").name,
    ).toBe("Idatzi gutxienez 2 karaktere.");
  });

  it("exige los obligatorios y la privacidad, pero no los opcionales vacíos", () => {
    const errors = validateApplication(
      offer,
      { values: {}, files: {}, privacyAccepted: false },
      "es",
    );
    expect(Object.keys(errors).sort()).toEqual(
      ["cv", "email", "name", "phone", PRIVACY_FIELD, "years"].sort(),
    );
    expect(errors.cv).toBe("Este campo es obligatorio.");
  });

  it("valida el opcional cuando tiene valor", () => {
    expect(
      validateApplication(offer, withValues({ lang2: "A" }), "es").lang2,
    ).toBeDefined();
  });

  it("comprueba formato y tamaño del archivo, también por extensión si el tipo viene vacío", () => {
    const wrongType = {
      ...valid,
      files: { cv: { name: "cv.png", size: 10, type: "image/png" } },
    };
    expect(validateApplication(offer, wrongType, "es").cv).toBe(
      "El archivo tiene que ser PDF o DOC.",
    );
    const tooBig = {
      ...valid,
      files: {
        cv: { name: "cv.pdf", size: 13_000_000, type: "application/pdf" },
      },
    };
    expect(validateApplication(offer, tooBig, "es").cv).toBe(
      "El archivo no puede superar 12 MB.",
    );
    const noType = {
      ...valid,
      files: { cv: { name: "CV.DOC", size: 10, type: "" } },
    };
    expect(validateApplication(offer, noType, "es").cv).toBeUndefined();
  });

  it("teléfono: entre 5 y 20 caracteres con prefijo opcional", () => {
    expect(
      validateApplication(offer, withValues({ phone: "123" }), "es").phone,
    ).toBeDefined();
    expect(
      validateApplication(offer, withValues({ phone: "abc12345" }), "es").phone,
    ).toBeDefined();
    expect(
      validateApplication(
        offer,
        withValues({ phone: "+34 600 000 000 000 00" }),
        "es",
      ).phone,
    ).toBeDefined();
  });

  it("desplegable: solo sus opciones u «Otro», con máximo en el texto libre", () => {
    expect(
      validateApplication(offer, withValues({ meet: "Inventada" }), "es").meet,
    ).toBeDefined();
    const other = withValues({
      meet: "Otro",
      [otherFieldKey("meet")]: "Una feria de empleo",
    });
    expect(
      validateApplication(offer, other, "es")[otherFieldKey("meet")],
    ).toBeDefined();
  });

  it("usa mensajes genéricos en inglés si Directus no trae el suyo", () => {
    expect(
      validateApplication(offer, withValues({ phone: "1" }), "en").phone,
    ).toMatch(/phone/);
  });

  it("archivos: entre todos no pasan del tope de la petición", () => {
    const twoFiles: Pick<JobOffer, "groups"> = {
      groups: [
        {
          ...offer.groups[0]!,
          questions: [
            ...offer.groups[0]!.questions,
            question({
              id: "portfolio",
              name: "portfolio",
              type: "file",
              required: false,
              accept: ["application/pdf"],
              maxBytes: 12_000_000,
            }),
          ],
        },
      ],
    };
    const file = (name: string) => ({
      name,
      size: 2_500_000,
      type: "application/pdf",
    });
    const errors = validateApplication(
      twoFiles,
      { ...valid, files: { cv: file("cv.pdf"), portfolio: file("p.pdf") } },
      "es",
    );
    expect(errors.cv).toBeUndefined();
    expect(errors.portfolio).toBe(
      "Entre todos, los archivos no pueden superar 4 MB.",
    );
    expect(
      validateApplication(
        twoFiles,
        { ...valid, files: { cv: file("cv.pdf"), portfolio: null } },
        "es",
      ).portfolio,
    ).toBeUndefined();
  });
});

describe("lo que se guardaría y se avisaría", () => {
  const input = withValues({ meet: "Otro", [otherFieldKey("meet")]: "Feria" });

  it("respuestas: una por pregunta con valor; «Otro» se sustituye por el texto libre", () => {
    const answers = applicationAnswers(offer, input);
    expect(answers.find((answer) => answer.name === "meet")?.value).toBe(
      "Feria",
    );
    expect(answers.find((answer) => answer.name === "cv")?.file?.name).toBe(
      "cv.pdf",
    );
    expect(answers.some((answer) => answer.name === "2ndLanguage")).toBe(false);
  });

  it("candidatura: nombre, apellidos, email y teléfono por nombre de pregunta", () => {
    expect(applicationCandidate(applicationAnswers(offer, valid))).toEqual({
      name: "Ana",
      surname: "",
      email: "ana@example.com",
      phone: "+34 600 000 000",
    });
  });

  it("Discord: un campo por pregunta, sin CV, con `<nombre>_other`", () => {
    const fields = discordFields(offer, input);
    expect(fields.map((field) => field.name)).toEqual([
      "name",
      "email",
      "phone",
      "Nodejs",
      "2ndLanguage",
      "meet",
      "meet_other",
    ]);
    expect(shouldNotifyDiscord("persona@binpar.com")).toBe(false);
    expect(shouldNotifyDiscord("ana@example.com")).toBe(true);
  });
});
