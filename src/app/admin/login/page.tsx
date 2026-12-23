import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/session";
import { AuthFrame } from "../AuthFrame";
import { SignInForm } from "../AuthForms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <AuthFrame title="Welcome back" intro="Sign in to the Hantari admin panel.">
      <SignInForm />
    </AuthFrame>
  );
}
