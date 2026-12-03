import { afterEach, describe, expect, it, vi } from "vitest";

import type { JobOffer } from "./model";

vi.mock("~/env", () => ({ env: {} }));

const { recentCandidacies, saveApplication } = await import("./submit");

const config = { base: "https://directus.test", token: "t" };

const offer = {
  id: "offer-1",
  title: "Diseñador/a",
  groups: [
    {
      id: "g",
      title: "Datos",
      content: null,
      questions: [
        { id: "q-name", name: "name", type: "text" },
        { id: "q-email", name: "email", type: "email" },
      ],
    },
  ],
} as unknown as JobOffer;

const input = {
  values: { "q-name": "Ana", "q-email": "Ana@Example.com" },
  files: {},
  privacyAccepted: true,
};

type Call = { method: string; url: URL; body: unknown };

function mockDirectus(handler: (call: Call) => Response | Promise<Response>) {
  const calls: Call[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const call = {
        method: init.method ?? "GET",
        url: new URL(input),
        body: (typeof init.body === "string"
          ? JSON.parse(init.body)
          : null) as unknown,
      };
      calls.push(call);
      return handler(call);
    }),
  );
  return calls;
}

const data = (value: unknown) => Response.json({ data: value });

afterEach(() => vi.unstubAllGlobals());

describe("recentCandidacies", () => {
  it("cuenta por correo en 24 horas y en total en la última hora", async () => {
    const calls = mockDirectus(({ url }) =>
      data([
        {
          count: { id: url.searchParams.has("filter[email][_eq]") ? "2" : "7" },
        },
      ]),
    );
    await expect(recentCandidacies(config, "ana@example.com")).resolves.toEqual(
      { byEmail: 2, lastHour: 7 },
    );
    const byEmail = calls.find((c) =>
      c.url.searchParams.has("filter[email][_eq]"),
    )!;
    expect(byEmail.url.searchParams.get("filter[email][_eq]")).toBe(
      "ana@example.com",
    );
    expect(byEmail.url.searchParams.get("filter[date_created][_gte]")).toBe(
      "$NOW(-24 hours)",
    );
  });
});

describe("saveApplication: deshacer", () => {
  it("si Directus crea la candidatura pero la respuesta no llega, la busca y la borra con sus respuestas", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const calls = mockDirectus(({ method, url }) => {
      const path = url.pathname;
      if (method === "POST" && path === "/items/candidacies")
        throw new DOMException("timeout", "TimeoutError");
      if (method === "GET" && path === "/items/candidacies")
        return data([{ id: "cand-1" }]);
      if (method === "GET" && path === "/items/answers")
        return data([{ id: "a-1" }, { id: "a-2" }]);
      return new Response(null, { status: 204 });
    });

    await expect(saveApplication(config, offer, input, [])).rejects.toThrow();

    const lookup = calls.find(
      (c) => c.method === "GET" && c.url.pathname === "/items/candidacies",
    )!;
    expect(lookup.url.searchParams.get("filter[email][_eq]")).toBe(
      "ana@example.com",
    );
    const answersLookup = calls.find(
      (c) => c.method === "GET" && c.url.pathname === "/items/answers",
    )!;
    expect(answersLookup.url.searchParams.get("filter[candidacies][_eq]")).toBe(
      "cand-1",
    );
    expect(
      calls.find(
        (c) => c.method === "DELETE" && c.url.pathname === "/items/answers",
      )?.body,
    ).toEqual(["a-1", "a-2"]);
    expect(
      calls.some(
        (c) =>
          c.method === "DELETE" &&
          c.url.pathname === "/items/candidacies/cand-1",
      ),
    ).toBe(true);
  });

  it("si fallan las respuestas, borra también las que Directus llegó a crear", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const calls = mockDirectus(({ method, url }) => {
      const path = url.pathname;
      if (method === "POST" && path === "/items/candidacies")
        return data({ id: "cand-2" });
      if (method === "POST" && path === "/items/answers")
        throw new DOMException("timeout", "TimeoutError");
      if (method === "GET" && path === "/items/answers")
        return data([{ id: "a-9" }]);
      return new Response(null, { status: 204 });
    });

    await expect(saveApplication(config, offer, input, [])).rejects.toThrow();

    expect(
      calls.find(
        (c) => c.method === "DELETE" && c.url.pathname === "/items/answers",
      )?.body,
    ).toEqual(["a-9"]);
    expect(
      calls.some(
        (c) =>
          c.method === "DELETE" &&
          c.url.pathname === "/items/candidacies/cand-2",
      ),
    ).toBe(true);
  });
});
