import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/ada/store";
import { addLead, deleteLead } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/session";
import { SLOT_LABELS, SOURCE_LABELS, STATUSES, when, type Status } from "@/lib/admin/shared";
import { conversations, leads } from "@/lib/db/schema";
import { area, field, primary, title } from "../../styles";
import { ConfirmButton } from "../ConfirmButton";
import { NextStep, StatusSelect } from "./LeadFields";

export const metadata: Metadata = { title: "Leads" };

const SERVICES: Record<string, string> = {
  websites: "Website", branding: "Branding", apps: "Booking or business app", search: "Google & AI search", ai: "AI & automation", unsure: "Not sure yet",
  // from requests sent before January 2027
  automation: "Automation", integrations: "Integrations", modernisation: "Modernisation",
};
const BUDGETS: Record<string, string> = { unsure: "Not sure yet", small: "Under €5,000", medium: "€5,000 – €15,000", large: "Over €15,000" };

export default async function LeadsPage() {
  await requireAdmin();
  const rows = await db()
    .select()
    .from(leads)
    .leftJoin(conversations, eq(conversations.leadId, leads.id))
    .orderBy(sql`case when ${leads.status} = 'new' then 0 else 1 end`, desc(leads.createdAt));
  // One line per lead, even if two chats point to it
  const list = rows.filter((r, i) => rows.findIndex((x) => x.leads.id === r.leads.id) === i).map((r) => ({ ...r.leads, chat: r.ada_conversations?.id }));
  const toCall = list.filter((l) => l.status === "new" && (l.source === "ada" || l.source === "callback"));

  const th = "border-b border-[#C9C4B8] px-4 py-3 text-left text-sm font-medium text-graphite";
  const td = "border-b border-stone px-4 py-3.5 text-left align-top font-normal";

  return (
    <div className="flex flex-col gap-[22px] px-5 py-6 lg:px-8">
      <div>
        <h1 className={title}>Leads</h1>
        <p className="mt-1.5 text-graphite">From Ada, the call-back form and Start a project. New ones first.</p>
      </div>

      {toCall.length > 0 && (
        <p className="rounded-xl bg-[#E3F1E8] px-5 py-4 text-[#145C38]">
          <span className="font-medium">Waiting for a call: {toCall.length}.</span>{" "}
          {toCall.slice(0, 4).map((l) => `${l.name} (${when(l.createdAt)})`).join(", ")}
          {toCall.length > 4 && " and more"}. You promised a call within 1 business day.
        </p>
      )}

      <details className="rounded-xl bg-white">
        <summary className="cursor-pointer px-5 py-3.5 font-medium">Add a lead</summary>
        <form action={addLead} className="grid gap-4 px-5 pb-5 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">Name<input name="name" required minLength={2} maxLength={120} className={field} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Phone<input name="phone" type="tel" maxLength={40} className={field} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Email<input name="email" type="email" maxLength={200} className={field} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-3">What they need<textarea name="description" rows={2} maxLength={2000} className={area} /></label>
          <button type="submit" className={`${primary} justify-self-start`}>Save lead</button>
        </form>
      </details>

      {list.length === 0 ? (
        <p className="text-graphite">No leads yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white">
          <table className="w-full min-w-[1040px] border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={`${th} w-[20%]`}>Name</th>
                <th scope="col" className={`${th} w-[30%]`}>Request</th>
                <th scope="col" className={`${th} whitespace-nowrap`}>Came from</th>
                <th scope="col" className={th}>Received</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} w-[18%]`}>Next step</th>
              </tr>
            </thead>
            <tbody>
              {list.map((l) => {
                const services = l.services.map((s) => SERVICES[s] ?? s).join(", ");
                const facts = [
                  ["Reference", l.reference],
                  ["Services", services],
                  ["Company", l.company],
                  ["Tools today", l.tools],
                  ["Timeline", l.timeline],
                  ["Budget", l.budget && (BUDGETS[l.budget] ?? l.budget)],
                  ["Reply in", l.replyLang.toUpperCase()],
                ].filter((f) => f[1]);
                return (
                  <tr key={l.id} id={`lead-${l.id}`} className="scroll-mt-6 target:bg-[#F1F4FD]">
                    <th scope="row" className={td}>
                      <span className="font-medium">{l.name}</span>
                      {l.phone && <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="block text-sm text-signal hover:underline">{l.phone}</a>}
                      {l.email && <a href={`mailto:${l.email}`} className="block text-sm text-signal hover:underline [overflow-wrap:anywhere]">{l.email}</a>}
                      {l.callSlot && <span className="block text-sm text-graphite">{SLOT_LABELS[l.callSlot]}</span>}
                    </th>
                    <td className={td}>
                      <p className="line-clamp-3 [overflow-wrap:anywhere]">{l.description ?? (l.source === "project" ? services : "Asked for a call back")}</p>
                      <details className="mt-1 text-sm">
                        <summary className="cursor-pointer text-signal">Details</summary>
                        {l.description && <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{l.description}</p>}
                        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                          {facts.map(([k, v]) => (
                            <div key={k} className="contents"><dt className="text-graphite">{k}</dt><dd className="[overflow-wrap:anywhere]">{v}</dd></div>
                          ))}
                        </dl>
                        <form action={deleteLead} className="mt-3">
                          <input type="hidden" name="id" value={l.id} />
                          <ConfirmButton label="Delete lead" question={l.chat ? "Delete this lead and its chat for good?" : "Delete this lead for good?"} />
                        </form>
                      </details>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>
                      {SOURCE_LABELS[l.source] ?? l.source}
                      {l.chat && <Link href={`/admin?id=${l.chat}`} className="block text-sm text-signal hover:underline">Read the chat</Link>}
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{when(l.createdAt)}</td>
                    <td className={td}><StatusSelect id={l.id} name={l.name} status={STATUSES.includes(l.status as Status) ? (l.status as Status) : "new"} /></td>
                    <td className={td}><NextStep id={l.id} name={l.name} value={l.nextStep ?? ""} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
