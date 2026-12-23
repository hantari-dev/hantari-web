import { after } from "next/server";
import { eq, isNull, sql } from "drizzle-orm";
import { HMark } from "@/components/Logo";
import { db, deleteOldData } from "@/lib/ada/store";
import { signOut } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/session";
import { leads, questions } from "@/lib/db/schema";
import { Nav } from "./Nav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  after(() => deleteOldData().catch((err) => console.error("[admin] clean-up failed", err)));
  const [[fresh], [open]] = await Promise.all([
    db().select({ n: sql<number>`count(*)::int` }).from(leads).where(eq(leads.status, "new")),
    db().select({ n: sql<number>`count(distinct lower(${questions.question}))::int` }).from(questions).where(isNull(questions.answer)),
  ]);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <nav aria-label="Admin" className="flex shrink-0 flex-col gap-3 bg-stone px-4 py-4 lg:w-[232px] lg:gap-5 lg:py-6">
        <div className="flex items-center gap-3 px-3 text-sm font-medium tracking-[0.22em]">
          <HMark className="h-[22px] w-auto" />
          HANTARI
        </div>
        <Nav newLeads={fresh.n} open={open.n} />
        <form action={signOut} className="px-3 text-[13px] text-graphite max-lg:flex max-lg:gap-3 lg:mt-auto">
          <p className="truncate">{email}</p>
          <button type="submit" className="underline underline-offset-2 hover:text-ink">Sign out</button>
        </form>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
