import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/ada/store";
import { addAnswer, removeQuestion, teachAda } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/session";
import { when } from "@/lib/admin/shared";
import { questions } from "@/lib/db/schema";
import { area, field, title } from "../../styles";
import { ConfirmButton } from "../ConfirmButton";

export const metadata: Metadata = { title: "Unanswered questions" };

const teach = "h-11 justify-self-start self-start rounded-lg bg-signal px-[18px] text-sm font-medium text-white transition-colors hover:bg-[#233C99]";
const toggle = "inline-flex h-11 cursor-pointer list-none items-center rounded-lg border border-[#C9C4B8] px-4 text-sm font-medium hover:border-ink";

export default async function QuestionsPage() {
  await requireAdmin();
  const rows = await db().select().from(questions).orderBy(desc(questions.createdAt));
  const taught = rows.filter((r) => r.answer);
  const groups = [...Map.groupBy(rows.filter((r) => !r.answer), (r) => r.question.toLowerCase()).values()].sort((a, b) => b.length - a.length);

  return (
    <div className="flex max-w-[1080px] flex-col gap-[22px] px-5 py-6 lg:px-8">
      <div>
        <h1 className={title}>Unanswered questions</h1>
        <p className="mt-1.5 max-w-[620px] text-graphite">Ada didn’t have an approved answer for these. Write one, and she’ll use it from then on, in every language.</p>
      </div>

      {groups.length === 0 && <p className="rounded-xl bg-white px-6 py-5">Nothing waiting. Ada had an answer for everything so far.</p>}
      {groups.map((g) => (
        <article key={g[0].id} className="flex flex-col gap-3.5 rounded-xl bg-white px-6 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
            <h2 className="text-lg font-medium [overflow-wrap:anywhere]">{g[0].question}</h2>
            <span className="text-sm text-graphite">{g.length > 1 ? `Asked ${g.length} times · last ${when(g[0].createdAt)}` : `Asked once · ${when(g[0].createdAt)}`}</span>
          </div>
          <details>
            <summary className={toggle}>Write an answer</summary>
            <form action={teachAda} className="mt-3.5 flex flex-col gap-3">
              <input type="hidden" name="id" value={g[0].id} />
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Your answer
                <textarea name="answer" rows={3} required minLength={2} maxLength={1500} placeholder="Write what Ada may say…" className={area} />
              </label>
              <button type="submit" className={teach}>Teach Ada</button>
            </form>
          </details>
          <div className="flex flex-wrap items-center gap-4">
            <form action={removeQuestion}>
              <input type="hidden" name="ids" value={g.map((x) => x.id).join(",")} />
              <ConfirmButton label="Remove" question="Remove this question?" />
            </form>
            {g[0].conversationId && <Link href={`/admin?id=${g[0].conversationId}`} className="text-sm text-signal underline underline-offset-2">Read the chat</Link>}
          </div>
        </article>
      ))}

      <h2 className="mt-4 text-[19px] font-medium">What you’ve taught Ada</h2>
      <details className="rounded-xl bg-white">
        <summary className="cursor-pointer px-6 py-3.5 font-medium">Add something Ada should know</summary>
        <form action={addAnswer} className="flex flex-col gap-4 px-6 pb-5">
          <label className="flex flex-col gap-1.5 text-sm font-medium">Question<input name="question" required minLength={3} maxLength={300} className={field} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Answer<textarea name="answer" rows={3} required minLength={2} maxLength={1500} className={area} /></label>
          <button type="submit" className={teach}>Teach Ada</button>
        </form>
      </details>
      {taught.map((r) => (
        <article key={r.id} className="flex flex-col gap-3 rounded-xl bg-white px-6 py-5">
          <h3 className="font-medium [overflow-wrap:anywhere]">{r.question}</h3>
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{r.answer}</p>
          <details>
            <summary className="cursor-pointer text-sm text-signal">Change or remove</summary>
            <form action={teachAda} className="mt-3 flex flex-col gap-3">
              <input type="hidden" name="id" value={r.id} />
              <textarea key={r.answer} name="answer" aria-label="Answer" rows={3} required minLength={2} maxLength={1500} defaultValue={r.answer ?? ""} className={area} />
              <button type="submit" className={teach}>Save</button>
            </form>
            <form action={removeQuestion} className="mt-3">
              <input type="hidden" name="ids" value={r.id} />
              <ConfirmButton label="Remove" question="Ada will no longer know this. Remove it?" />
            </form>
          </details>
        </article>
      ))}
    </div>
  );
}
