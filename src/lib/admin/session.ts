import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "hantari_admin";
const DAYS = 30;

/** Who may open the admin panel: ADMIN_EMAILS in Vercel, separated by commas. */
export const adminEmails = () =>
  (process.env.ADMIN_EMAILS || "ben@hantari.ro")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const adminConfigured = () => Boolean(process.env.AUTH_SECRET && process.env.DATABASE_URL);

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function sign(value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`session|${value}`).digest("base64url");
}

export async function startSession(email: string) {
  const value = `${Buffer.from(email).toString("base64url")}.${Date.now() + DAYS * 86_400_000}`;
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function currentAdmin() {
  if (!adminConfigured()) return null;
  const [email64, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!email64 || !expires || !signature) return null;
  const expected = Buffer.from(sign(`${email64}.${expires}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (Number(expires) < Date.now()) return null;
  const email = Buffer.from(email64, "base64url").toString();
  // Removing someone from ADMIN_EMAILS ends their access straight away.
  return adminEmails().includes(email) ? email : null;
}

/** Every admin page and every admin action starts with this. */
export async function requireAdmin() {
  const email = await currentAdmin();
  if (!email) redirect("/admin/login");
  return email;
}
