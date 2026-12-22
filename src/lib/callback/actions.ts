"use server";

import { Resend } from "resend";
import { z } from "zod";
import { callbackOwnerEmail } from "@/lib/email/templates";
import { CONTACT_EMAIL } from "@/lib/services";
import { CALLBACK_SLOTS, type CallbackState } from "./shared";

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
});

/** "Get a call back" — emails the request to Hantari. We call back within 1 business day. */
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

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      console.error("[callback] RESEND_API_KEY not set — request not sent", req);
      return { status: "error", fields: [], form: "generic" };
    }
    console.info("[callback] dev mode — would have emailed:", req);
    return { status: "ok", name: req.name, slot: req.slot };
  }

  try {
    const resend = new Resend(key);
    const from = process.env.EMAIL_FROM ?? "Hantari <notifications@send.hantari.ro>";
    const to = process.env.LEADS_NOTIFY_TO ?? CONTACT_EMAIL;
    const { error } = await resend.emails.send({ from, to, ...callbackOwnerEmail(req) });
    if (error) {
      console.error("[callback] email failed", error, req);
      return { status: "error", fields: [], form: "generic" };
    }
    return { status: "ok", name: req.name, slot: req.slot };
  } catch (err) {
    console.error("[callback] submit failed", err, req);
    return { status: "error", fields: [], form: "generic" };
  }
}
