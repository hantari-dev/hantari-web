import "server-only";
import { ADA_MODEL } from "./config";

type Block =
  | { type: "text"; text: string }
  | { type: "thinking"; thinking: string; signature: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; tool_use_id: string; content: string }
  | { type: string; [key: string]: unknown };

export type ClaudeMessage = { role: "user" | "assistant"; content: string | Block[] };

type Request = { system: unknown; messages: ClaudeMessage[]; tools?: unknown; signal?: AbortSignal };

function call({ system, messages, tools, signal }: Request, stream: boolean) {
  return fetch(`${process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com"}/v1/messages`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ADA_MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },
      system,
      messages,
      ...(tools ? { tools } : {}),
      stream,
    }),
    signal,
  });
}

async function check(res: Response) {
  if (res.ok) return;
  // The body explains the problem (wrong key, spend limit reached, …) and holds no visitor text.
  throw new Error(`Claude API ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** One streamed reply. Calls onText as words arrive; returns the full content for the next step. */
export async function streamReply(req: Request, onText: (text: string) => void) {
  const res = await call(req, true);
  await check(res);
  if (!res.body) throw new Error("Claude API: empty response");

  const blocks: Block[] = [];
  const json: string[] = [];
  let stop: string | null = null;
  let ended = false;
  let buffer = "";
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const e = JSON.parse(line.slice(5));
      if (e.type === "content_block_start") {
        blocks[e.index] = e.content_block;
        json[e.index] = "";
      } else if (e.type === "content_block_delta") {
        const b = blocks[e.index] as Record<string, unknown>;
        if (e.delta.type === "text_delta") {
          b.text = `${b.text ?? ""}${e.delta.text}`;
          onText(e.delta.text);
        } else if (e.delta.type === "input_json_delta") json[e.index] += e.delta.partial_json;
        else if (e.delta.type === "thinking_delta") b.thinking = `${b.thinking ?? ""}${e.delta.thinking}`;
        else if (e.delta.type === "signature_delta") b.signature = `${b.signature ?? ""}${e.delta.signature}`;
      } else if (e.type === "content_block_stop") {
        const b = blocks[e.index];
        if (b.type === "tool_use") (b as { input: unknown }).input = json[e.index] ? JSON.parse(json[e.index]) : {};
      } else if (e.type === "message_delta") stop = e.delta.stop_reason ?? stop;
      else if (e.type === "message_stop") ended = true;
      else if (e.type === "error") throw new Error(`Claude API stream: ${e.error?.type}`);
    }
  }
  if (!ended) throw new Error("Claude API: stream ended early");
  return { content: blocks.filter(Boolean), stop };
}

/** One short text answer, not streamed. */
export async function askOnce(system: string, text: string) {
  const res = await call({ system, messages: [{ role: "user", content: text }], signal: AbortSignal.timeout(12_000) }, false);
  await check(res);
  const data = (await res.json()) as { content: Block[] };
  return data.content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}
