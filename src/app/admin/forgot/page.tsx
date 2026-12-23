import type { Metadata } from "next";
import { AuthFrame } from "../AuthFrame";
import { ForgotForm } from "../AuthForms";

export const metadata: Metadata = { title: "Choose a password" };

export default async function ForgotPage({ searchParams }: PageProps<"/admin/forgot">) {
  const { expired } = await searchParams;
  return (
    <AuthFrame title="Choose a password" intro="We’ll email you a link to set it, for the first time or a new one.">
      {expired && <p className="mb-5 rounded-lg bg-[#FBEBD9] px-4 py-3 text-sm text-[#7A3B00]">That link was already used or has expired. Ask for a new one here.</p>}
      <ForgotForm />
    </AuthFrame>
  );
}
