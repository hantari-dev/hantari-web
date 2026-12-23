"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, inArray, isNull, lt, ne, sql } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";
import { db, summarise, visitorHash } from "@/lib/ada/store";
import { adminAttempts, adminLogins, adminUsers, conversations, leads, questions } from "@/lib/db/schema";
import { passwordEmail } from "@/lib/email/templates";
import { insertLead } from "@/lib/leads";
import { SITE_URL } from "@/lib/services";
import { checkPassword, hashPassword } from "./password";
import { adminConfigured, adminEmails, endSession, hashToken, requireAdmin, startSession } from "./session";
import { MIN_PASSWORD, STATUSES, type FormState } from "./shared";

const MINUTES = 15;

// ——— Signing in ———

const NOT_SET_UP = "The panel isn't set up yet: DATABASE_URL or AUTH_SECRET is missing.";
const cleanEmail = (formData: FormData) => String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!adminConfigured()) return { status: "error", message: NOT_SET_UP };
  const email = cleanEmail(formData);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { status: "error", message: "Please enter your email and password." };

  let passwordHash: string;
  try {
    const h = await headers();
    const visitor = visitorHash(h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown");
    const since = new Date(Date.now() - MINUTES * 60_000);
    await db().delete(adminAttempts).where(lt(adminAttempts.createdAt, new Date(Date.now() - 86_400_000)));
    // Counted before checking, so many tries at once don't slip through.
    await db().insert(adminAttempts).values({ email, visitor });
    const [tries] = await db()
      .select({
        visitor: sql<number>`(count(*) filter (where ${adminAttempts.visitor} = ${visitor}))::int`,
        email: sql<number>`(count(*) filter (where ${adminAttempts.email} = ${email}))::int`,
      })
      .from(adminAttempts)
      .where(gt(adminAttempts.createdAt, since));
    if (tries.visitor > 6 || tries.email > 30) {
      return { status: "error", message: `Too many attempts. Wait ${MINUTES} minutes, or choose a new password by email.` };
    }

    const [user] = adminEmails().includes(email) ? await db().select().from(adminUsers).where(eq(adminUsers.email, email)) : [];
    if (!(await checkPassword(password, user?.passwordHash))) {
      // The same words for a wrong password, no password yet and an unknown address
      return { status: "error", message: "That email and password don't match." };
    }
    passwordHash = user.passwordHash;
    await db().delete(adminAttempts).where(eq(adminAttempts.email, email));
  } catch (err) {
    console.error("[admin] sign-in failed", err);
    return { status: "error", message: "Something went wrong. Please try again in a minute." };
  }
  await startSession(email, passwordHash);
  redirect("/admin");
}

/** Emails a one-time link to choose a password: the first time, or when it's forgotten. */
export async function requestPasswordLink(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!adminConfigured()) return { status: "error", message: NOT_SET_UP };
  const parsed = z.email().safeParse(cleanEmail(formData));
  if (!parsed.success) return { status: "error", message: "Please enter a full email address." };
  const email = parsed.data;
  // Same answer for every address, so nobody can find out who has access.
  const sent: FormState = { status: "sent", email };
  if (!adminEmails().includes(email)) return sent;

  try {
    await db().delete(adminLogins).where(lt(adminLogins.expiresAt, new Date()));
    const [{ open }] = await db().select({ open: sql<number>`count(*)::int` }).from(adminLogins).where(eq(adminLogins.email, email));
    if (open >= 3) return sent;

    const token = randomBytes(32).toString("base64url");
    await db().insert(adminLogins).values({ tokenHash: hashToken(token), email, expiresAt: new Date(Date.now() + MINUTES * 60_000) });
    const base = process.env.NODE_ENV === "production" ? SITE_URL : `http://localhost:${process.env.PORT || 3000}`;
    const url = `${base}/admin/password?token=${token}`;

    const key = process.env.RESEND_API_KEY;
    if (!key) {
      if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
      console.info(`[admin] dev mode — choose a password here: ${url}`);
      return sent;
    }
    const { error } = await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM ?? "Hantari <notifications@send.hantari.ro>",
      to: email,
      ...passwordEmail(url),
    });
    if (error) throw new Error(error.message);
    return sent;
  } catch (err) {
    console.error("[admin] password link failed", err);
    return { status: "error", message: "The link couldn't be sent. Please try again in a minute." };
  }
}

/** Saves the new password and signs in. The link is used up only here, not by opening it. */
export async function setPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!adminConfigured()) return { status: "error", message: NOT_SET_UP };
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { status: "error", message: `Please use at least ${MIN_PASSWORD} characters.` };
  if (password.length > 200) return { status: "error", message: "Please use at most 200 characters." };
  if (password !== formData.get("repeat")) return { status: "error", message: "The two passwords aren't the same." };

  const [link] = await db()
    .delete(adminLogins)
    .where(and(eq(adminLogins.tokenHash, hashToken(String(formData.get("token") ?? ""))), gt(adminLogins.expiresAt, new Date())))
    .returning({ email: adminLogins.email });
  if (!link || !adminEmails().includes(link.email)) redirect("/admin/forgot?expired=1");

  const passwordHash = await hashPassword(password);
  await db()
    .insert(adminUsers)
    .values({ email: link.email, passwordHash })
    .onConflictDoUpdate({ target: adminUsers.email, set: { passwordHash, updatedAt: new Date() } });
  // Any other open links and earlier wrong attempts no longer matter.
  await db().delete(adminLogins).where(eq(adminLogins.email, link.email));
  await db().delete(adminAttempts).where(eq(adminAttempts.email, link.email));
  await startSession(link.email, passwordHash);
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

// ——— Conversations ———

export async function deleteConversation(formData: FormData) {
  await requireAdmin();
  await db().delete(conversations).where(eq(conversations.id, String(formData.get("id"))));
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function writeSummary(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const summary = await summarise(id);
  if (summary) await db().update(conversations).set({ summary }).where(eq(conversations.id, id));
  revalidatePath("/admin", "layout");
}

// ——— Leads ———

export async function setLeadStatus(id: number, status: string) {
  await requireAdmin();
  const next = z.enum(STATUSES).parse(status);
  await db().update(leads).set({ status: next }).where(eq(leads.id, z.int().parse(id)));
  revalidatePath("/admin", "layout");
}

export async function setLeadNextStep(id: number, text: string) {
  await requireAdmin();
  await db().update(leads).set({ nextStep: z.string().parse(text).trim().slice(0, 300) || null }).where(eq(leads.id, z.int().parse(id)));
  revalidatePath("/admin/leads");
}

const newLead = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40),
  email: z.union([z.literal(""), z.email()]),
  description: z.string().trim().max(2000),
});

export async function addLead(formData: FormData) {
  await requireAdmin();
  const lead = newLead.parse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: String(formData.get("email") ?? "").trim(),
    description: formData.get("description") ?? "",
  });
  await insertLead({
    source: "manual",
    locale: "en",
    replyLang: "en",
    services: [],
    name: lead.name,
    phone: lead.phone || null,
    email: lead.email || null,
    description: lead.description || null,
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/leads");
}

/** Removes the request and the chat it came from. */
export async function deleteLead(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().parse(formData.get("id"));
  await db().delete(conversations).where(eq(conversations.leadId, id));
  await db().delete(leads).where(eq(leads.id, id));
  revalidatePath("/admin", "layout");
  redirect("/admin/leads");
}

// ——— What Ada knows ———

const answerSchema = z.string().trim().min(2).max(1500);

/** Saves the answer and tidies up open repeats of the same question. */
export async function teachAda(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().parse(formData.get("id"));
  const answer = answerSchema.parse(formData.get("answer"));
  const [row] = await db().update(questions).set({ answer, answeredAt: new Date() }).where(eq(questions.id, id)).returning({ question: questions.question });
  if (row) {
    await db()
      .delete(questions)
      .where(and(isNull(questions.answer), ne(questions.id, id), sql`lower(${questions.question}) = lower(${row.question})`));
  }
  revalidatePath("/admin", "layout");
}

export async function addAnswer(formData: FormData) {
  await requireAdmin();
  const question = z.string().trim().min(3).max(300).parse(formData.get("question"));
  await db().insert(questions).values({ question, answer: answerSchema.parse(formData.get("answer")), answeredAt: new Date() });
  revalidatePath("/admin", "layout");
}

export async function removeQuestion(formData: FormData) {
  await requireAdmin();
  const ids = z.array(z.coerce.number().int()).min(1).parse(String(formData.get("ids") ?? "").split(","));
  await db().delete(questions).where(inArray(questions.id, ids));
  revalidatePath("/admin", "layout");
}
