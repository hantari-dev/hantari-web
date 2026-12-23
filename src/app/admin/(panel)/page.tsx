import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, ilike, inArray, sql, type SQL } from "drizzle-orm";
import { db, getMessages } from "@/lib/ada/store";
import { KEEP_CHAT_DAYS, KEEP_LEAD_DAYS } from "@/lib/ada/config";
import { deleteConversation, writeSummary } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/session";
import { day, LOCALE_LABELS, SLOT_LABELS, STATUS_LABELS, when, type Status } from "@/lib/admin/shared";
import { conversations, leads, messages, questions } from "@/lib/db/schema";
import { field, secondary, title } from "../styles";
import { ConfirmButton } from "./ConfirmButton";

export const metadata: Metadata = { title: "Conversations" };

const SHOWN = 100;

export default async function ConversationsPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const picked = typeof params.id === "string" ? params.id : undefined;

  // Subqueries name their columns in full: both tables have an id.
  const fields = {
    id: conversations.id,
    createdAt: conversations.createdAt,
    updatedAt: conversations.updatedAt,
    locale: conversations.locale,
    summary: conversations.summary,
    leadId: leads.id,
    name: leads.name,
    phone: leads.phone,
    slot: leads.callSlot,
    status: leads.status,
    first: sql<string | null>`(select m.content from ada_messages m where m.conversation_id = "ada_conversations"."id" and m.role = 'user' order by m.id limit 1)`,
    unknown: sql<boolean>`exists (select 1 from ada_questions x where x.conversation_id = "ada_conversations"."id")`,
  };
  const load = (where?: SQL) =>
    db().select(fields).from(conversations).leftJoin(leads, eq(conversations.leadId, leads.id)).where(where).orderBy(desc(conversations.updatedAt)).limit(SHOWN);

  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const list = await load(
    q
      ? sql`(${ilike(leads.name, like)} or ${inArray(conversations.id, db().select({ id: messages.conversationId }).from(messages).where(ilike(messages.content, like)))})`
      : undefined,
  );
  const current = picked ? (list.find((c) => c.id === picked) ?? (await load(eq(conversations.id, picked)))[0]) : list[0];
  const [lines, asked] = current
    ? await Promise.all([getMessages(current.id), db().select().from(questions).where(eq(questions.conversationId, current.id))])
    : [[], []];

  const who = (c: { name: string | null }) => c.name ?? "Visitor";
  const tag = (c: (typeof list)[number]) =>
    c.leadId ? (c.status === "new" ? "New lead" : `Lead · ${STATUS_LABELS[c.status as Status] ?? c.status}`) : c.unknown ? "Ada didn’t know" : "";
  const href = (id: string) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), id })}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pb-5 pt-6 lg:px-8">
        <h1 className={title}>Conversations</h1>
        <form className="w-full sm:w-[280px]">
          <input name="q" type="search" defaultValue={q} aria-label="Search conversations" placeholder="Search conversations" className={field} />
        </form>
      </div>
      {!current ? (
        <p className="border-t border-hairline px-5 py-10 text-graphite lg:px-8">
          {q ? `Nothing found for “${q}”.` : "No conversations yet. They appear here as soon as someone writes to Ada."}
        </p>
      ) : (
        <div className="flex flex-1 flex-col border-t border-hairline xl:flex-row">
          <ul aria-label="Conversations" className={`shrink-0 xl:w-[320px] ${picked ? "max-xl:hidden" : ""}`}>
            {list.map((c) => (
              <li key={c.id}>
                <Link
                  href={href(c.id)}
                  aria-current={c.id === current.id ? "true" : undefined}
                  className={`flex flex-col gap-0.5 border-b border-hairline py-[15px] pl-5 pr-5 lg:pl-8 ${c.id === current.id ? "xl:bg-white" : "hover:bg-paper-raised"}`}
                >
                  <span className="flex justify-between gap-3">
                    <span className="truncate font-medium">{who(c)}</span>
                    <span className="shrink-0 text-[13px] text-graphite">{when(c.updatedAt)}</span>
                  </span>
                  <span className="line-clamp-2 text-sm text-graphite [overflow-wrap:anywhere]">{c.summary ?? c.first}</span>
                  {tag(c) && <span className={`text-[13px] font-medium ${c.leadId ? "text-[#145C38]" : "text-[#7A3B00]"}`}>{tag(c)}</span>}
                </Link>
              </li>
            ))}
            {list.length === SHOWN && <li className="px-8 py-4 text-sm text-graphite">Showing the latest {SHOWN}. Use the search to find older ones.</li>}
          </ul>

          <section aria-label="Transcript" className={`flex min-w-0 flex-1 flex-col gap-[18px] bg-white px-5 py-6 lg:px-8 xl:border-l xl:border-hairline ${picked ? "" : "max-xl:hidden"}`}>
            <Link href={q ? `/admin?${new URLSearchParams({ q })}` : "/admin"} className="text-sm text-signal xl:hidden">← All conversations</Link>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <h2 className="text-[19px] font-medium">{who(current)}</h2>
              <span className="text-sm text-graphite">{LOCALE_LABELS[current.locale] ?? current.locale} site · {when(current.createdAt)}</span>
            </div>
            {lines.map((l) => (
              <div key={l.id} className={`flex flex-col gap-1 ${l.role === "user" ? "items-end" : "items-start"}`}>
                <span className="text-[13px] text-graphite">{l.role === "user" ? who(current) : "Ada"}</span>
                <p className={`max-w-[480px] whitespace-pre-wrap [overflow-wrap:anywhere] ${l.role === "user" ? "rounded-xl bg-[#E6EBFA] px-3.5 py-2.5 text-[#1B2C6E]" : ""}`}>{l.content}</p>
                {l.form && <span className="text-[13px] text-[#145C38]">Call-back form shown</span>}
              </div>
            ))}
          </section>

          <aside aria-label="Details" className={`flex shrink-0 flex-col gap-5 px-5 py-6 xl:w-[270px] xl:border-l xl:border-hairline xl:px-6 ${picked ? "" : "max-xl:hidden"}`}>
            <div>
              <h3 className="mb-1.5 font-medium">Summary</h3>
              {current.summary ? (
                <p>{current.summary}</p>
              ) : (
                <form action={writeSummary}>
                  <input type="hidden" name="id" value={current.id} />
                  <button type="submit" className={secondary}>Write a summary</button>
                </form>
              )}
            </div>
            {asked.length > 0 && (
              <div>
                <h3 className="mb-1.5 font-medium">Ada didn’t know</h3>
                {asked.map((a) => <p key={a.id}>{a.question}</p>)}
                <Link href="/admin/questions" className="mt-1.5 inline-block text-sm text-signal underline underline-offset-2">Write an answer</Link>
              </div>
            )}
            {current.leadId ? (
              <div>
                <h3 className="mb-1.5 font-medium">Contact</h3>
                {current.phone && <a href={`tel:${current.phone.replace(/[^\d+]/g, "")}`} className="text-signal underline underline-offset-2">{current.phone}</a>}
                {current.slot && <p>{SLOT_LABELS[current.slot]}</p>}
                <Link href={`/admin/leads#lead-${current.leadId}`} className="mt-3.5 flex h-11 items-center justify-center rounded-lg bg-ink font-medium text-paper hover:opacity-85">Open lead</Link>
              </div>
            ) : (
              <p className="text-graphite">No contact details left.</p>
            )}
            <div className="mt-auto border-t border-hairline pt-4">
              <p className="mb-2.5 text-sm text-graphite">
                Deleted automatically on {day(new Date(current.updatedAt.getTime() + (current.leadId ? KEEP_LEAD_DAYS : KEEP_CHAT_DAYS) * 86_400_000))}.
              </p>
              <form action={deleteConversation}>
                <input type="hidden" name="id" value={current.id} />
                <ConfirmButton key={current.id} label="Delete conversation" question="Delete this conversation for good?" />
              </form>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
