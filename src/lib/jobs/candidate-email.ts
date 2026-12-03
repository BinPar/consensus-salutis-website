/**
 * Correo de agradecimiento al candidato, con el lenguaje de la firma de correo
 * «Abierta» (`mail-generator/signature-templates.ts`): antetítulo, titular a
 * dos tonos y la oferta en una tarjeta con su botón; al pie, el equipo de
 * talento con sus datos y la banda del logotipo sobre la retícula de la firma.
 *
 * Tablas y estilos en línea, sin <style> ni SVG, para Gmail, Outlook y Apple
 * Mail. Sin superficie propia salvo la tarjeta: en modo oscuro los clientes
 * aclaran los textos y el correo sigue legible. Las imágenes son las de la
 * firma, publicadas en binpar.com.
 */
import { SIGNATURE_ASSET_ORIGIN } from "~/app/_components/mail-generator/signature-assets";
import {
  company,
  signatureBand,
} from "~/app/_components/mail-generator/signature-templates";

import { JOBS_TALENT_EMAIL } from "./model";

export type CandidateEmail = {
  to: string;
  lang: string;
  subject: string;
  preheader: string;
  eyebrow: string;
  /** Titular: la primera parte en navy y la segunda (el nombre) en teal. */
  title: [string, string];
  paragraphs: string[];
  offer: { label: string; title: string; url: string; cta: string };
  team: { eyebrow: string; name: string };
  privacy: string;
};

const display = "Sora,'Segoe UI',Helvetica,Arial,sans-serif";
const body = "'Plus Jakarta Sans','Segoe UI',Helvetica,Arial,sans-serif";
const color = {
  page: "#F4F9FC",
  /* Navy de los titulares de la web; la segunda parte del titular va en teal. */
  headline: "#05215E",
  accent: "#006D79",
  text: "#1D293D",
  secondary: "#62748E",
  card: "#FFFFFF",
  hairline: "#D9E7EB",
};
/*
  Las imágenes se piden a www directamente: binpar.com redirige (308) y el
  proxy de imágenes de Outlook no siempre sigue la redirección.
*/
const base = SIGNATURE_ASSET_ORIGIN.replace(
  "://binpar.com",
  "://www.binpar.com",
);
const asset = (file: string) => `${base}/email-signature/${file}`;

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character] ?? character,
  );
}

const table = (style = "") =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;mso-table-lspace:0pt;mso-table-rspace:0pt;${style}">`;

const type = (family: string, size: number, lineHeight: number, rest: string) =>
  `font-family:${family};font-size:${size}px;line-height:${lineHeight}px;mso-line-height-rule:exactly;${rest}`;

const image = (src: string, width: number, height: number, alt: string) =>
  `<img src="${escapeHtml(src)}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" style="display:block;width:${width}px;min-width:${width}px;max-width:none;height:${height}px;border:0;outline:none;text-decoration:none;">`;

const spacer = (height: number) =>
  `<tr><td style="height:${height}px;line-height:${height}px;font-size:0;">&nbsp;</td></tr>`;

const eyebrow = (text: string) =>
  `<div style="${type(display, 11, 16, `font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:${color.accent};`)}">${escapeHtml(text)}</div>`;

/** Enlaza el correo de talento dentro de un texto ya escapado. */
const linkTalent = (html: string, linkColor: string) =>
  html.replace(
    JOBS_TALENT_EMAIL,
    `<a href="mailto:${JOBS_TALENT_EMAIL}" style="color:${linkColor};text-decoration:underline;">${JOBS_TALENT_EMAIL}</a>`,
  );

function offerCard(offer: CandidateEmail["offer"]) {
  return `${table(`width:100%;background-color:${color.card};border:1px solid ${color.hairline};border-radius:16px;`)}<tr><td bgcolor="${color.card}" style="background-color:${color.card};border-radius:16px;padding:22px 24px;">${eyebrow(offer.label)}<div style="padding-top:8px;${type(display, 18, 26, `font-weight:600;color:${color.headline};`)}">${escapeHtml(offer.title)}</div><div style="padding-top:18px;">${table()}<tr><td bgcolor="${color.accent}" style="background-color:${color.accent};border-radius:999px;"><a href="${escapeHtml(offer.url)}" style="display:inline-block;padding:11px 22px;${type(body, 14, 20, "font-weight:600;color:#FFFFFF;text-decoration:none;")}">${escapeHtml(offer.cta)}</a></td></tr></table></div></td></tr></table>`;
}

/** Datos del equipo de talento, con los iconos en tesela de la firma. */
function contact(team: CandidateEmail["team"]) {
  const rows = [
    {
      icon: "mail",
      label: JOBS_TALENT_EMAIL,
      href: `mailto:${JOBS_TALENT_EMAIL}`,
    },
    { icon: "globe", label: "binpar.com", href: company.web },
    { icon: "map-pin", label: company.office, href: company.map },
  ];
  return `${eyebrow(team.eyebrow)}<div style="padding-top:6px;${type(display, 20, 25, `font-weight:800;letter-spacing:-0.4px;color:${color.headline};`)}">${escapeHtml(team.name)}</div><div style="padding-top:16px;">${table()}${rows
    .map(
      (row, index) =>
        `<tr><td valign="middle" style="vertical-align:middle;padding-top:${index ? 6 : 0}px;width:24px;">${image(asset(`icon-${row.icon}-tile@3x.png`), 24, 24, "")}</td><td valign="middle" style="vertical-align:middle;padding:${index ? 6 : 0}px 0 0 10px;${type(body, 13, 16, `color:${color.text};`)}"><a href="${escapeHtml(row.href)}" style="color:${color.text};text-decoration:none;">${escapeHtml(row.label)}</a></td></tr>`,
    )
    .join("")}</table></div>`;
}

/**
 * Nombre para el saludo del correo: «pipet garcía» → «Pipet». Solo el nombre de
 * pila y solo si son letras: el correo puede llegar a una dirección que no es de
 * quien rellenó el formulario, así que no puede llevar texto libre (un enlace,
 * una frase) escrito por él. Si no cumple, el saludo va sin nombre.
 */
export function greetingName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!/^[\p{L}\p{M}][\p{L}\p{M}'’-]{0,29}$/u.test(first)) return "";
  return first.charAt(0).toLocaleUpperCase("es") + first.slice(1);
}

/** «Gracias,» sin nombre queda «Gracias.»: la coma solo tiene sentido con él. */
const bareLead = (lead: string) => lead.replace(/,\s*$/, ".");

export function candidateEmailHtml(email: CandidateEmail) {
  const grid = asset("signature-grid.png");
  const [lead, name] = email.title;
  const paragraphs = email.paragraphs
    .map(
      (text) =>
        `<p style="margin:0 0 16px;${type(body, 16, 26, `color:${color.text};`)}">${linkTalent(escapeHtml(text), color.accent)}</p>`,
    )
    .join("");

  const content = `${table("width:100%;")}<tr><td>${eyebrow(email.eyebrow)}<h1 style="margin:0;padding-top:12px;${type(display, 32, 38, `font-weight:800;letter-spacing:-0.8px;color:${color.headline};`)}">${escapeHtml(name ? lead : bareLead(lead))}${name ? ` <span style="color:${color.accent};">${escapeHtml(name)}.</span>` : ""}</h1></td></tr>${spacer(20)}<tr><td>${paragraphs}</td></tr>${spacer(8)}<tr><td>${offerCard(email.offer)}</td></tr>${spacer(36)}<tr><td background="${escapeHtml(grid)}" style="background-image:url('${escapeHtml(grid)}');background-position:center top;background-repeat:no-repeat;">${table("width:100%;")}<tr><td>${contact(email.team)}</td></tr>${spacer(24)}<tr><td>${signatureBand(base)}</td></tr></table></td></tr><tr><td style="padding-top:18px;${type(body, 11, 17, `color:${color.secondary};`)}">${linkTalent(escapeHtml(email.privacy), color.secondary)}</td></tr></table>`;

  return `<!doctype html><html lang="${escapeHtml(email.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${escapeHtml(email.subject)}</title></head><body style="margin:0;padding:0;background-color:${color.page};"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(email.preheader)}</div>${table(`width:100%;background-color:${color.page};`)}<tr><td align="center" bgcolor="${color.page}" style="padding:32px 16px;background-color:${color.page};">${table("width:100%;max-width:600px;")}<tr><td style="padding:8px 0 0;">${content}</td></tr></table></td></tr></table></body></html>`;
}

export function candidateEmailText(email: CandidateEmail) {
  return [
    email.title[1]
      ? `${email.title[0]} ${email.title[1]}.`
      : bareLead(email.title[0]),
    ...email.paragraphs,
    `${email.offer.label}: ${email.offer.title}\n${email.offer.url}`,
    `${email.team.name}\n${JOBS_TALENT_EMAIL} · binpar.com`,
    email.privacy,
  ].join("\n\n");
}
