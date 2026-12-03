import { describe, expect, it } from "vitest";

import {
  candidateEmailHtml,
  candidateEmailText,
  greetingName,
  type CandidateEmail,
} from "./candidate-email";

describe("greetingName", () => {
  it("usa solo el nombre de pila, con mayúscula", () => {
    expect(greetingName("pipet garcía")).toBe("Pipet");
    expect(greetingName("  josé de la fuente ")).toBe("José");
    expect(greetingName("Anne-Marie O’Neill")).toBe("Anne-Marie");
    expect(greetingName("Íñigo")).toBe("Íñigo");
  });

  it("no deja pasar texto libre al correo", () => {
    expect(greetingName("visita-example.com")).toBe("");
    expect(greetingName("https://example.com")).toBe("");
    expect(greetingName("<b>Ana</b>")).toBe("");
    expect(greetingName("Ana123")).toBe("");
    expect(greetingName("a".repeat(31))).toBe("");
    expect(greetingName("")).toBe("");
  });
});

describe("saludo sin nombre", () => {
  const email: CandidateEmail = {
    to: "ana@example.com",
    lang: "es",
    subject: "Asunto",
    preheader: "Pre",
    eyebrow: "Candidatura",
    title: ["Gracias,", ""],
    paragraphs: ["Hola."],
    offer: {
      label: "Oferta",
      title: "Diseñador/a",
      url: "https://www.binpar.com/empleo/x",
      cta: "Ver",
    },
    team: { eyebrow: "Talento", name: "Equipo" },
    privacy: "Privacidad",
  };

  it("cierra con punto en vez de coma", () => {
    expect(candidateEmailText(email).startsWith("Gracias.")).toBe(true);
    expect(candidateEmailHtml(email)).toContain("Gracias.</h1>");
  });
});
