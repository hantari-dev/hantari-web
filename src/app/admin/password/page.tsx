import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/lib/ada/store";
import { adminConfigured, hashToken } from "@/lib/admin/session";
import { adminLogins } from "@/lib/db/schema";
import { AuthFrame } from "../AuthFrame";
import { PasswordForm } from "../AuthForms";

export const metadata: Metadata = { title: "Choose a password" };

/** The emailed link lands here. Opening it doesn't use it up; saving the password does. */
export default async function PasswordPage({ searchParams }: PageProps<"/admin/password">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !adminConfigured()) redirect("/admin/forgot?expired=1");
  const [link] = await db()
    .select({ email: adminLogins.email })
    .from(adminLogins)
    .where(and(eq(adminLogins.tokenHash, hashToken(token)), gt(adminLogins.expiresAt, new Date())));
  if (!link) redirect("/admin/forgot?expired=1");
  return (
    <AuthFrame title="Choose a password" intro={`For ${link.email}. Other devices will be signed out.`}>
      <PasswordForm token={token} email={link.email} />
    </AuthFrame>
  );
}
