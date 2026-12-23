import { after } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { streamReply, type ClaudeMessage } from "@/lib/ada/claude";
import { adaConfigured, LIMITS } from "@/lib/ada/config";
import { systemPrompt, TOOLS } from "@/lib/ada/prompt";
import { countRecent, db, deleteOldData, getMessages, getTaught, visitorHash } from "@/lib/ada/store";
import { conversations, messages, questions } from "@/lib/db/schema";

export const maxDuration = 60;

const bodySchema = z.object({
  conversationId: z.uuid().optional(),
  message: z.string().trim().min(1).max(LIMITS.messageChars),
  locale: z.enum(["en", "ro", "es", "de"]),
});

/** What the browser receives, one JSON object per line. */
export type AdaEvent = { t: "id"; v: string } | { t: "text"; v: string } | { t: "form" } | { t: "done" } | { t: "error" };

const refuse = (code: "off" | "bad" | "limit", status: number) => Response.json({ error: code }, { status });

export async function POST(req: Request) {
  if (!adaConfigured()) return refuse("off", 503);
  // Only from our own pages
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("bad", 403);

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return refuse("bad", 400);
  const { message, locale } = parsed.data;

  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const visitor = visitorHash(ip);

  let id = parsed.data.conversationId;
  let history: ClaudeMessage[] = [];
  let taught: Awaited<ReturnType<typeof getTaught>> = [];
  const state = { formShown: false, isLead: false };
  try {
    const recent = await countRecent(visitor);
    if (recent.site >= LIMITS.perSiteDay || recent.visitor >= LIMITS.perVisitorDay) return refuse("limit", 429);

    if (id) {
      const [found] = await db().select({ leadId: conversations.leadId }).from(conversations).where(eq(conversations.id, id));
      if (!found) id = undefined; // deleted in the meantime: start again
      state.isLead = Boolean(found?.leadId);
    }
    if (id) {
      const rows = await getMessages(id);
      if (rows.filter((m) => m.role === "user").length >= LIMITS.perConversation) return refuse("limit", 429);
      state.formShown = rows.some((m) => m.form);
      // A failed reply leaves two visitor messages in a row; join them so the turns alternate.
      for (const m of rows) {
        const last = history.at(-1);
        if (last?.role === m.role) last.content = `${last.content}\n\n${m.content}`;
        else history.push({ role: m.role, content: m.content });
      }
      await db().update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, id));
    } else {
      id = crypto.randomUUID();
      await db().insert(conversations).values({ id, locale, visitor });
      after(() => deleteOldData().catch((err) => console.error("[ada] clean-up failed", err)));
    }
    await db().insert(messages).values({ conversationId: id, role: "user", content: message });
    const last = history.at(-1);
    if (last?.role === "user") last.content = `${last.content}\n\n${message}`;
    else history.push({ role: "user", content: message });
    taught = await getTaught();
  } catch (err) {
    console.error("[ada] database problem", err);
    return refuse("off", 503);
  }

  const conversationId = id;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let open = true;
      const send = (e: AdaEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
        } catch {
          open = false; // the visitor closed the page; keep going so the reply is saved
        }
      };
      send({ t: "id", v: conversationId });

      let answer = "";
      let form = false;
      const signal = AbortSignal.timeout(50_000);
      try {
        for (let step = 0; step < 3; step++) {
          let fresh = answer !== "";
          const reply = await streamReply(
            { system: systemPrompt(locale, taught, state), messages: history, tools: TOOLS, signal },
            (text) => {
              const v = fresh ? `\n\n${text}` : text;
              fresh = false;
              answer += v;
              send({ t: "text", v });
            },
          );
          const calls = reply.content.filter((b) => b.type === "tool_use") as { id: string; name: string; input: { question?: unknown } }[];
          if (reply.stop !== "tool_use" || !calls.length) break;

          const results = [];
          let onlyForm = true;
          for (const c of calls) {
            let result = "The form is now visible under your message.";
            if (c.name === "offer_call_back") {
              form = true;
              send({ t: "form" });
            } else {
              onlyForm = false;
              result = "Noted for Ben. Tell the visitor you don't have a sure answer and that Ben can help.";
              const q = typeof c.input.question === "string" ? c.input.question.trim().slice(0, 300) : "";
              if (q) await db().insert(questions).values({ conversationId, question: q });
            }
            results.push({ type: "tool_result", tool_use_id: c.id, content: result });
          }
          if (onlyForm && answer) break; // the sentence and the form are both there: nothing left to say
          history = [...history, { role: "assistant", content: reply.content }, { role: "user", content: results }];
        }
        send(answer ? { t: "done" } : { t: "error" });
      } catch (err) {
        console.error("[ada] reply failed", err);
        send({ t: "error" });
      }
      try {
        if (answer.trim()) await db().insert(messages).values({ conversationId, role: "assistant", content: answer.trim(), form });
      } catch (err) {
        console.error("[ada] could not save the reply", err);
      }
      if (open) controller.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
