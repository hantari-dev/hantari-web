import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await currentAdmin()) redirect("/admin");
  const { expired } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-[420px] flex-col justify-center gap-6 px-5 py-16">
      <h1 className="font-display text-[38px] leading-tight">Hantari admin</h1>
      {expired && <p className="rounded-lg bg-[#FBEBD9] px-4 py-3 text-[#7A3B00]">That link was already used or has expired. Ask for a new one below.</p>}
      <LoginForm />
    </main>
  );
}
