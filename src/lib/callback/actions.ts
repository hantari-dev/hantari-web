"use server";

import { after } from "next/server";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";
import { summarise } from "@/lib/ada/store";
import { getDb } from "@/lib/db";
import { conversations, leads } from "@/lib/db/schema";
import { insertLead } from "@/lib/leads";
import { callbackOwnerEmail } from "@/lib/email/templates";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/services";
import { CALLBACK_SLOTS, type CallbackRequest, type CallbackState } from "./shared";

const MIN_FILL_MS = 1500;

const callbackSchema = z.object({
  name: z.string().trim().min(2, "name").max(120),
  // Digits, spaces and the usual separators; at least 6 digits so it is a callable number.
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^\+?[\d\s().\/-]+$/, "phone")
    .refine((v) => v.replace(/\D/g, "").length >= 6, "phone"),
  slot: z.enum(CALLBACK_SLOTS).optional(),
  locale: z.enum(["en", "ro", "es", "de"]).default("en"),
  /** Set when the form was opened inside a chat with Ada */
  conversationId: z.uuid().optional().catch(undefined),
});

/** "Get a call back" — saves the request and emails it to Hantari. We call back within 1 business day. */
export async function requestCallBack(_prev: CallbackState, formData: FormData): Promise<CallbackState> {
  // Honeypot: people never see this field. Pretend success for bots.
  if (String(formData.get("website") ?? "").trim()) return { status: "ok", name: "" };

  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (startedAt && Date.now() - startedAt < MIN_FILL_MS) return { status: "error", fields: [], form: "generic" };

  const slot = String(formData.get("slot") ?? "");
  const parsed = callbackSchema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    slot: slot ? slot : undefined,
    locale: formData.get("locale") ?? undefined,
    conversationId: formData.get("conversationId") || undefined,
  });
  if (!parsed.success) {
    const fields = new Set<"name" | "phone">();
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (key === "name" || key === "phone") fields.add(key);
    }
    return { status: "error", fields: [...fields] };
  }
  const req = parsed.data;

  // 1. Save first: the request then shows up in the admin panel even if the email fails.
  let saved: { id: number } | null = null;
  try {
    saved = await insertLead({
      source: req.conversationId || formData.get("source") === "ada" ? "ada" : "callback",
      locale: req.locale,
      replyLang: req.locale,
      services: [],
      name: req.name,
      phone: req.phone,
      callSlot: req.slot,
    });
  } catch (err) {
    console.error("[callback] could not save", err);
  }

  // 2. Then email Hantari. For a chat with Ada, the email also has a short summary, which takes a few
  // seconds, so the visitor doesn't wait for it.
  if (saved) {
    const id = saved.id;
    after(async () => {
      const summary = req.conversationId ? await linkConversation(req.conversationId, id) : null;
      const sent = await notify(req, summary, id);
      if (sent) await getDb()?.update(leads).set({ ownerEmailSent: true }).where(eq(leads.id, id));
    });
    return { status: "ok", name: req.name, slot: req.slot };
  }

  if (!process.env.RESEND_API_KEY && process.env.NODE_ENV !== "production") {
    console.info("[callback] dev mode — would have saved and emailed:", req);
    return { status: "ok", name: req.name, slot: req.slot };
  }
  // Not stored: the email is then the only copy, so the visitor hears whether it worked.
  return (await notify(req, null)) ? { status: "ok", name: req.name, slot: req.slot } : { status: "error", fields: [], form: "generic" };
}

/** Connects the chat to the new lead and writes its summary. Never throws. */
async function linkConversation(conversationId: string, leadId: number) {
  try {
    const db = getDb();
    const [chat] = (await db?.update(conversations).set({ leadId }).where(eq(conversations.id, conversationId)).returning({ id: conversations.id })) ?? [];
    if (!db || !chat) return null;
    const summary = await summarise(conversationId);
    if (!summary) return null;
    await db.update(conversations).set({ summary }).where(eq(conversations.id, conversationId));
    await db.update(leads).set({ description: summary }).where(eq(leads.id, leadId));
    return summary;
  } catch (err) {
    console.error("[callback] could not link the chat", err);
    return null;
  }
}

async function notify(req: CallbackRequest, summary: string | null, leadId?: number) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[callback] RESEND_API_KEY not set — email not sent");
    return false;
  }
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM ?? "Hantari <notifications@send.hantari.ro>",
      to: process.env.LEADS_NOTIFY_TO ?? CONTACT_EMAIL,
      ...callbackOwnerEmail(req, { summary, panelUrl: leadId ? `${SITE_URL}/admin/leads` : undefined }),
    });
    if (error) console.error("[callback] email failed", error);
    return !error;
  } catch (err) {
    console.error("[callback] email failed", err);
    return false;
  }
}
