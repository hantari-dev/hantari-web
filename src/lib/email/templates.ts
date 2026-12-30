import type { LeadInput } from "../leadSchema";
import type { FormOption } from "../services";
import type { CallbackRequest } from "../callback/shared";

type Lang = "en" | "ro" | "es" | "de";

const SERVICE_NAMES: Record<Lang, Record<FormOption, string>> = {
  en: {
    websites: "Websites & web design",
    branding: "Branding & visual identity",
    apps: "Booking & business apps",
    search: "Google & AI search",
    ai: "AI & automation",
    unsure: "Not sure yet",
  },
  ro: {
    websites: "Site-uri & web design",
    branding: "Branding & identitate vizuală",
    apps: "Programări & aplicații",
    search: "Căutare Google & AI",
    ai: "AI & automatizare",
    unsure: "Nu știu încă",
  },
  es: {
    websites: "Sitios y diseño web",
    branding: "Marca e identidad visual",
    apps: "Reservas y aplicaciones",
    search: "Google y búsqueda con IA",
    ai: "IA y automatización",
    unsure: "Todavía no lo sé",
  },
  de: {
    websites: "Websites & Webdesign",
    branding: "Branding & visuelle Identität",
    apps: "Buchungen & Apps",
    search: "Google & KI-Suche",
    ai: "KI & Automatisierung",
    unsure: "Noch nicht sicher",
  },
};

/** Budget ranges as Ben reads them in the notification email. */
const BUDGET_LABELS: Record<string, string> = { unsure: "Not sure yet", small: "Under €5,000", medium: "€5,000 – €15,000", large: "Over €15,000" };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const nl2br = (s: string) => esc(s).replace(/\n/g, "<br>");

function layout(inner: string, preheader: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#F4F2ED;font-family:Helvetica,Arial,sans-serif;color:#191A1C">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2ED;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #D6D2C8;border-radius:14px">
<tr><td style="padding:28px 32px 8px;font-size:13px;font-weight:bold;letter-spacing:0.22em">HANTARI</td></tr>
<tr><td style="padding:8px 32px 32px;font-size:15px;line-height:1.6">${inner}</td></tr>
</table>
<p style="font-size:12px;color:#5B5E63;margin:20px 0 0">Hantari · Software &amp; AI · From Timișoara, for anywhere · <a href="https://hantari.ro" style="color:#5B5E63">hantari.ro</a></p>
</td></tr></table></body></html>`;
}

function row(label: string, value?: string) {
  if (!value) return "";
  return `<tr><td style="padding:10px 0;border-top:1px solid #E6E2D9;color:#5B5E63;width:150px;vertical-align:top">${esc(label)}</td><td style="padding:10px 0;border-top:1px solid #E6E2D9">${nl2br(value)}</td></tr>`;
}

/** Internal notification to Hantari — always in English. */
export function ownerEmail(lead: LeadInput, reference: string, locale: string) {
  const services = lead.services.map((s) => SERVICE_NAMES.en[s]).join(", ");
  const subject = `New project request ${reference} — ${lead.name}${lead.company ? ` (${lead.company})` : ""}`;
  const html = layout(
    `<h1 style="font-size:22px;font-weight:normal;margin:0 0 16px">New project request <span style="font-family:monospace">${reference}</span></h1>
<p style="margin:0 0 16px">Hit reply to answer ${esc(lead.name)} directly.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
${row("Name", lead.name)}${row("Email", lead.email)}${row("Company", lead.company)}${row("Phone", lead.phone)}
${row("Services", services)}${row("Description", lead.description)}${row("Tools today", lead.tools)}
${row("Timeline", lead.timeline)}${row("Budget", BUDGET_LABELS[lead.budget])}${row("Reply in", lead.replyLang.toUpperCase())}${row("Site language", locale.toUpperCase())}
</table>`,
    `${lead.name}: ${services}`,
  );
  const text = [
    `New project request ${reference}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    lead.company && `Company: ${lead.company}`,
    lead.phone && `Phone: ${lead.phone}`,
    `Services: ${services}`,
    `Timeline: ${lead.timeline} · Budget: ${BUDGET_LABELS[lead.budget]} · Reply in: ${lead.replyLang}`,
    ``,
    lead.description,
    lead.tools && `\nTools today: ${lead.tools}`,
  ]
    .filter(Boolean)
    .join("\n");
  return { subject, html, text };
}

const COPY = {
  en: {
    subject: (ref: string) => `We’ve received your request (${ref})`,
    hello: (name: string) => `Hi ${name},`,
    body: "Thanks for getting in touch with Hantari. We’ve received your request and will reply within 1 business day — usually with a few questions or a first idea.",
    summary: "Here’s what you sent us:",
    ref: "Reference",
    services: "You asked about",
    desc: "Your message",
    reply: "If you’d like to add anything, just reply to this email.",
    sign: "Ben — Hantari",
    ethos: "Better than yesterday.",
  },
  ro: {
    subject: (ref: string) => `Am primit cererea ta (${ref})`,
    hello: (name: string) => `Bună, ${name},`,
    body: "Îți mulțumim că ne-ai scris. Am primit cererea ta și îți răspundem în cel mult o zi lucrătoare — de obicei cu câteva întrebări sau o primă idee.",
    summary: "Iată ce ne-ai trimis:",
    ref: "Referință",
    services: "Ai întrebat despre",
    desc: "Mesajul tău",
    reply: "Dacă vrei să adaugi ceva, răspunde direct la acest email.",
    sign: "Ben — Hantari",
    ethos: "Mai bine decât ieri.",
  },
  es: {
    subject: (ref: string) => `Recibimos tu solicitud (${ref})`,
    hello: (name: string) => `Hola, ${name}:`,
    body: "Gracias por escribirnos. Recibimos tu solicitud y te respondemos en un máximo de 1 día hábil — normalmente con algunas preguntas o una primera idea.",
    summary: "Esto es lo que nos enviaste:",
    ref: "Referencia",
    services: "Preguntaste por",
    desc: "Tu mensaje",
    reply: "Si quieres agregar algo, simplemente responde a este correo.",
    sign: "Ben — Hantari",
    ethos: "Mejor que ayer.",
  },
  de: {
    subject: (ref: string) => `Wir haben Ihre Anfrage erhalten (${ref})`,
    hello: (name: string) => `Hallo ${name},`,
    body: "Danke, dass Sie sich bei Hantari gemeldet haben. Ihre Anfrage ist angekommen, und wir antworten innerhalb eines Werktags — meist mit ein paar Fragen oder einer ersten Idee.",
    summary: "Das haben Sie uns geschickt:",
    ref: "Referenz",
    services: "Ihre Anfrage betrifft",
    desc: "Ihre Nachricht",
    reply: "Wenn Sie etwas ergänzen möchten, antworten Sie einfach auf diese E-Mail.",
    sign: "Ben — Hantari",
    ethos: "Besser als gestern.",
  },
} as const;

/** Confirmation to the customer, in the language they chose. */
export function customerEmail(lead: LeadInput, reference: string) {
  const lang: Lang = lead.replyLang;
  const c = COPY[lang];
  const first = lead.name.split(/\s+/)[0];
  const services = lead.services.map((s) => SERVICE_NAMES[lang][s]).join(", ");
  const html = layout(
    `<p style="margin:0 0 14px">${esc(c.hello(first))}</p>
<p style="margin:0 0 20px">${esc(c.body)}</p>
<p style="margin:0 0 8px;color:#5B5E63">${esc(c.summary)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin-bottom:20px">
<tr><td style="padding:10px 0;border-top:1px solid #E6E2D9;color:#5B5E63;width:150px">${esc(c.ref)}</td><td style="padding:10px 0;border-top:1px solid #E6E2D9;font-family:monospace">${reference}</td></tr>
${row(c.services, services)}${row(c.desc, lead.description)}
</table>
<p style="margin:0 0 20px">${esc(c.reply)}</p>
<p style="margin:0">${esc(c.sign)}<br><span style="color:#5B5E63">— ${esc(c.ethos)}</span></p>`,
    c.body,
  );
  const text = `${c.hello(first)}\n\n${c.body}\n\n${c.ref}: ${reference}\n${c.services}: ${services}\n\n${c.desc}:\n${lead.description}\n\n${c.reply}\n\n${c.sign}\n— ${c.ethos}`;
  return { subject: c.subject(reference), html, text };
}

const SLOT_LABELS: Record<string, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

/** "Get a call back" request — internal, always in English. Promise on the site: a call within 1 business day. */
export function callbackOwnerEmail(req: CallbackRequest, extra: { summary?: string | null; panelUrl?: string } = {}) {
  const when = req.slot ? SLOT_LABELS[req.slot] : "Any time";
  const tel = req.phone.replace(/[^\d+]/g, "");
  const subject = `Call back: ${req.name} · ${req.phone}`;
  const html = layout(
    `<h1 style="font-size:22px;font-weight:normal;margin:0 0 16px">Call back request</h1>
<p style="margin:0 0 16px">We promised a call within 1 business day.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
${row("Name", req.name)}<tr><td style="padding:10px 0;border-top:1px solid #E6E2D9;color:#5B5E63;width:150px">Phone</td><td style="padding:10px 0;border-top:1px solid #E6E2D9"><a href="tel:${esc(tel)}" style="color:#2E4FC4">${esc(req.phone)}</a></td></tr>
${row("Best time", when)}${row("Site language", req.locale.toUpperCase())}${row("Chat with Ada", extra.summary ?? undefined)}
</table>${extra.panelUrl ? `
<p style="margin:20px 0 0"><a href="${esc(extra.panelUrl)}" style="color:#2E4FC4">Open in the admin panel</a></p>` : ""}`,
    `${req.name} · ${req.phone} · ${when}`,
  );
  const text = `Call back request\n\nName: ${req.name}\nPhone: ${req.phone}\nBest time: ${when}\nSite language: ${req.locale.toUpperCase()}${extra.summary ? `\n\nChat with Ada: ${extra.summary}` : ""}\n\nWe promised a call within 1 business day.`;
  return { subject, html, text };
}

/** One-time link to choose a password for the admin panel. */
export function passwordEmail(url: string) {
  const html = layout(
    `<h1 style="font-size:22px;font-weight:normal;margin:0 0 16px">Choose your admin password</h1>
<p style="margin:0 0 20px"><a href="${esc(url)}" style="display:inline-block;background:#191A1C;color:#F4F2ED;text-decoration:none;padding:13px 22px;border-radius:8px">Choose a password</a></p>
<p style="margin:0;color:#5B5E63;font-size:14px">The link works once, for 15 minutes. If you didn't ask for it, ignore this email: your password stays the same.</p>`,
    "Your link works once, for 15 minutes.",
  );
  return { subject: "Choose your Hantari admin password", html, text: `Choose your password for the Hantari admin panel:\n${url}\n\nThe link works once, for 15 minutes. If you didn't ask for it, ignore this email: your password stays the same.` };
}
