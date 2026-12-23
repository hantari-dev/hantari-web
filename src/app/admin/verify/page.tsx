import type { Metadata } from "next";
import { signIn } from "@/lib/admin/actions";
import { primary } from "../styles";

export const metadata: Metadata = { title: "Sign in" };

/** The emailed link lands here. Signing in takes one click, so programs that open links can't use it up. */
export default async function VerifyPage({ searchParams }: PageProps<"/admin/verify">) {
  const { token } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-[420px] flex-col justify-center gap-6 px-5 py-16">
      <h1 className="font-display text-[38px] leading-tight">Welcome back</h1>
      <form action={signIn} className="flex flex-col">
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <button type="submit" className={primary}>Open the admin panel</button>
      </form>
    </main>
  );
}
