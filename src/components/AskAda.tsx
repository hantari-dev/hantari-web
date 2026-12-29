"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { requestCallBack } from "@/lib/callback/actions";
import type { CallbackState } from "@/lib/callback/shared";
import type { AdaEvent } from "@/app/api/ada/route";
import { AdaSphere, type AdaMode } from "./AdaSphere";
import { keepValues } from "./keepValues";

const SUGGESTIONS = ["suggest1", "suggest2", "suggest3", "suggest4", "suggest5"] as const;

type Item = { id: number; from: "visitor" | "ada"; text: string } | { id: number; from: "form" };

/** One chat: what was said, and what Ada is doing. Kept while the visitor moves between pages. */
function useAda() {
  const t = useTranslations("ada");
  const locale = useLocale();
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<AdaMode>("idle");
  const [conversationId, setConversationId] = useState<string>();
  const nextId = useRef(1);
  const busy = useRef(false);

  const showForm = () => setItems((all) => (all.some((i) => i.from === "form") ? all : [...all, { id: nextId.current++, from: "form" }]));

  const ask = async (text: string) => {
    const message = text.trim();
    if (!message || busy.current) return;
    busy.current = true;
    const replyId = nextId.current + 1;
    setItems((all) => [...all, { id: replyId - 1, from: "visitor", text: message }]);
    nextId.current += 2;
    setMode("thinking");

    let reply = "";
    const say = (value: string) => {
      reply = value;
      setItems((all) => {
        const rest = all.filter((i) => i.id !== replyId);
        const at = all.findIndex((i) => i.id === replyId);
        const item: Item = { id: replyId, from: "ada", text: value };
        return at < 0 ? [...rest, item] : [...rest.slice(0, at), item, ...rest.slice(at)];
      });
    };
    const problem = (note: string) => say(reply ? `${reply}\n\n${note}` : note);

    let form = false;
    try {
      const res = await fetch("/api/ada", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ conversationId, message, locale }),
      });
      if (!res.ok || !res.body) {
        problem(t(res.status === 429 ? "limit" : res.status === 503 ? "off" : "error"));
        form = res.status === 429 || res.status === 503;
      } else {
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        let finished = false;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const e = JSON.parse(line) as AdaEvent;
            if (e.t === "id") setConversationId(e.v);
            else if (e.t === "text") {
              setMode("answering");
              say(reply + e.v);
            } else if (e.t === "form") form = true;
            else finished = true;
            if (e.t === "error") problem(t("error"));
          }
        }
        if (!finished) problem(t("error"));
      }
    } catch {
      problem(t("error"));
    }
    if (form) showForm();
    setMode("idle");
    busy.current = false;
  };

  return { items, mode, conversationId, ask, showForm };
}

type Ada = ReturnType<typeof useAda>;

/**
 * "Ask Ada": a pill next to "Get a call back" (icon only when the header is narrow) that opens the chat
 * as a panel, or on phones as a sheet over the page.
 */
export function AskAda({ variant }: { variant: "header" | "mobile" }) {
  const t = useTranslations("ada");
  const ada = useAda();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  // Escape closes; for the panel a click outside closes too. The chat itself is kept.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (variant === "header" && !wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, variant]);

  if (variant === "header") {
    return (
      <div ref={wrap} className="relative">
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={t("button")}
          title={t("button")}
          onClick={() => setOpen((v) => !v)}
          className={`flex h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 text-sm font-medium transition-colors xl:px-3.5 ${
            open ? "border-[#A9B9EC] bg-[#E6EBFA] text-[#233C99]" : "border-ink/20 hover:border-[#A9B9EC] hover:bg-[#E6EBFA] hover:text-[#233C99]"
          }`}
        >
          <AdaSphere size={22} />
          <span className="hidden xl:inline">{t("button")}</span>
        </button>
        {open && (
          <div
            role="dialog"
            aria-label={t("log")}
            className="absolute right-0 top-full z-40 mt-[18px] font-normal flex h-[min(720px,calc(100dvh-112px))] w-[432px] flex-col overflow-hidden rounded-[14px] border border-hairline bg-white text-ink shadow-[0_28px_56px_-20px_rgba(25,26,28,0.34)]"
          >
            <Chat ada={ada} onClose={close} />
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={t("button")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`mr-0.5 flex h-11 w-11 items-center justify-center rounded-lg border text-signal transition-colors ${open ? "border-[#A9B9EC] bg-[#E6EBFA]" : "border-ink/20"}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M4 5h16v11H10l-4.5 4v-4H4z" />
        </svg>
      </button>
      {open && createPortal(<Sheet label={t("log")} onClose={close}><Chat ada={ada} onClose={close} sheet /></Sheet>, document.body)}
    </>
  );
}

/** Phone sheet. Follows the visible area, so the text field stays above the keyboard on iPhones. */
function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  const [area, setArea] = useState<{ top: number; height: number }>();

  useEffect(() => {
    const html = document.documentElement.style;
    html.overflow = "hidden";
    const view = window.visualViewport;
    const follow = () => view && setArea({ top: view.offsetTop, height: view.height });
    view?.addEventListener("resize", follow);
    view?.addEventListener("scroll", follow);
    return () => {
      html.overflow = "";
      view?.removeEventListener("resize", follow);
      view?.removeEventListener("scroll", follow);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 flex flex-col justify-end" style={{ top: area?.top ?? 0, height: area?.height ?? "100dvh" }}>
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="pointer-events-auto mx-auto flex h-[92%] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[18px] bg-white text-ink shadow-[0_-12px_32px_rgba(25,26,28,0.18)]"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function Chat({ ada, onClose, sheet = false }: { ada: Ada; onClose: () => void; sheet?: boolean }) {
  const t = useTranslations("ada");
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const { items, mode } = ada;
  const busy = mode !== "idle";
  const hasForm = items.some((i) => i.from === "form");

  useEffect(() => {
    // On phones the keyboard would cover the greeting, so it opens only when the visitor taps the field.
    if (!sheet) input.current?.focus();
  }, [sheet]);

  // Keep the newest words in view
  useEffect(() => {
    scroller.current?.scrollTo({ top: items.length ? scroller.current.scrollHeight : 0 });
  }, [items, mode]);

  const send = () => {
    if (busy || !text.trim()) return;
    void ada.ask(text);
    setText("");
  };

  const chip = "min-h-9 rounded-lg border px-3 py-1.5 text-left text-[13.5px] transition-colors disabled:opacity-60 max-lg:min-h-11 max-lg:text-[15px]";
  const newest = items.at(-1);
  // Questions not asked yet: three to start with (two on phones), then one at a time, until the chat is well under way
  const said = items.flatMap((i) => (i.from === "visitor" ? [i.text] : []));
  const ideas = SUGGESTIONS.map((s) => t(s))
    .filter((q) => !said.includes(q))
    .slice(0, said.length === 0 ? (sheet ? 2 : 3) : said.length < 4 && !hasForm ? 1 : 0);

  return (
    <>
      <div className="flex items-center gap-3 border-b border-stone py-3.5 pl-5 pr-3">
        {(!sheet || items.length > 0) && <AdaSphere size={48} mode={mode} />}
        <div className="flex-1">
          <p className="font-semibold leading-tight">Ada</p>
          <p className="mt-0.5 text-[13px] text-graphite">{t("role")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("close")} className="flex h-11 w-11 items-center justify-center rounded-lg text-graphite transition-colors hover:bg-[#F1EFE9]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto overscroll-contain px-5 py-[18px] text-[14.5px] leading-normal max-lg:text-base">
        {sheet && items.length === 0 && (
          <div className="shrink-0 self-center">
            <AdaSphere size={72} />
          </div>
        )}
        <p className="max-w-[350px]">{t("greeting")}</p>
        {items.map((item) =>
          item.from === "form" ? (
            <ChatForm key={item.id} conversationId={ada.conversationId} />
          ) : item.from === "visitor" ? (
            <p key={item.id} className="max-w-[300px] self-end whitespace-pre-wrap rounded-[12px_12px_3px_12px] bg-[#E6EBFA] px-3.5 py-2.5 text-[#1B2C6E] [overflow-wrap:anywhere]">
              {item.text}
            </p>
          ) : (
            <p key={item.id} className="max-w-[350px] whitespace-pre-wrap [overflow-wrap:anywhere]">
              <WithLinks text={item.text} />
            </p>
          ),
        )}
        {mode === "thinking" && <p className="text-graphite">{t("thinking")}</p>}
        {/* Screen readers hear the finished answer once, not every word as it arrives */}
        <p className="sr-only" aria-live="polite">{!busy && newest?.from === "ada" ? newest.text : ""}</p>
      </div>

      <div className="flex flex-col gap-3 border-t border-stone px-5 pb-4 pt-3">
        {(ideas.length > 0 || !hasForm) && (
          <div className="flex flex-wrap gap-2">
            {ideas.map((idea) => (
              <button key={idea} type="button" disabled={busy} onClick={() => void ada.ask(idea)} className={`${chip} border-hairline hover:border-signal hover:text-[#233C99]`}>
                {idea}
              </button>
            ))}
            {!hasForm && (
              <button type="button" disabled={busy} onClick={ada.showForm} className={`${chip} border-[#9ED0B2] bg-[#E3F1E8] font-medium text-[#145C38] hover:border-[#1E7A4A]`}>
                {t("call")}
              </button>
            )}
          </div>
        )}
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            ref={input}
            rows={1}
            value={text}
            maxLength={1000}
            aria-label={t("placeholder")}
            placeholder={t("placeholder")}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            className="field-sizing-content max-h-32 min-h-[46px] min-w-0 flex-1 resize-none rounded-lg border border-[#C9C4B8] px-3.5 py-[10px] text-base outline-none transition-[border-color,box-shadow] placeholder:text-[#6B6E73] focus:border-signal focus:shadow-[0_0_0_3px_rgba(46,79,196,0.14)]"
          />
          <button type="submit" aria-label={t("send")} disabled={busy || !text.trim()} className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-lg bg-signal text-white transition-colors hover:bg-[#233C99] disabled:opacity-50">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
        <p className="text-xs leading-snug text-graphite">
          {t("notice")}{" "}
          <Link href="/privacy" onClick={onClose} className="text-signal underline underline-offset-2">
            {t("privacy")}
          </Link>
        </p>
      </div>
    </>
  );
}

/** The call-back form inside the chat: name and phone, sent the same way as "Get a call back". */
function ChatForm({ conversationId }: { conversationId?: string }) {
  const t = useTranslations("ada");
  const tc = useTranslations("callback");
  const locale = useLocale();
  const [state, action, pending] = useActionState<CallbackState, FormData>(requestCallBack, { status: "idle" });
  const [startedAt] = useState(() => Date.now());
  const box = useRef<HTMLDivElement>(null);
  const done = state.status === "ok";
  const errors = state.status === "error" ? state.fields : [];

  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, [state]);

  const input = (bad: boolean) =>
    `h-11 w-full min-w-0 rounded-lg border bg-white px-3 text-base font-normal outline-none focus:border-[#1E7A4A] focus:shadow-[0_0_0_3px_rgba(30,122,74,0.16)] ${bad ? "border-[#B3261E]" : "border-[#C9C4B8]"}`;

  return (
    <div ref={box} className="shrink-0">
      {done ? (
        <p role="status" className="rounded-[10px] bg-[#E3F1E8] px-3.5 py-3 text-[#145C38]">{t("formDone")}</p>
      ) : (
        <form onSubmit={keepValues(action)} className="relative flex flex-col gap-3 rounded-xl border border-hairline p-4">
          <p className="font-semibold">{t("formTitle")}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="startedAt" value={startedAt} />
          <input type="hidden" name="source" value="ada" />
          <input type="hidden" name="conversationId" value={conversationId ?? ""} />
          <div aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
            <label>
              Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              {t("name")}
              <input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder={tc("namePlaceholder")} aria-invalid={errors.includes("name")} className={input(errors.includes("name"))} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              {t("phone")}
              <input name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder={tc("phonePlaceholder")} aria-invalid={errors.includes("phone")} className={input(errors.includes("phone"))} />
            </label>
          </div>
          {state.status === "error" && (
            <p role="alert" className="text-[13px] text-[#B3261E]">
              {errors.includes("name") ? tc("errorName") : errors.includes("phone") ? tc("errorPhone") : tc("errorGeneric")}
            </p>
          )}
          <button type="submit" disabled={pending} className="h-11 rounded-lg bg-[#1E7A4A] text-[15px] font-medium text-white transition-colors hover:bg-[#145C38] disabled:opacity-70">
            {pending ? tc("sending") : tc("submit")}
          </button>
          <p className="text-[12.5px] leading-snug text-graphite">{t("formNote")}</p>
        </form>
      )}
    </div>
  );
}

// Only our own addresses become links, so nothing else Ada might write can be clicked.
const LINKS: Record<string, string> = {
  "hello@hantari.ro": "mailto:hello@hantari.ro",
  "lacta.ro": "https://lacta.ro",
  "pflegemitkopfundherz.at": "https://pflegemitkopfundherz.at",
  "agustinaflamenco.com": "https://agustinaflamenco.com",
};
const LINK_PATTERN = new RegExp(`(?<![\\w@./-])(${Object.keys(LINKS).map((k) => k.replace(/\./g, "\\.")).join("|")})(?![\\w@/-]|\\.\\w)`, "g");

function WithLinks({ text }: { text: string }) {
  return text.split(LINK_PATTERN).map((part, i) => {
    const href = i % 2 ? LINKS[part] : undefined;
    if (!href) return part;
    return (
      <a key={i} href={href} {...(href.startsWith("https") ? { target: "_blank", rel: "noopener" } : {})} className="text-signal underline underline-offset-2">
        {part}
      </a>
    );
  });
}
