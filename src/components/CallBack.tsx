"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { requestCallBack } from "@/lib/callback/actions";
import { CALLBACK_SLOTS, type CallbackSlot, type CallbackState } from "@/lib/callback/shared";
import { keepValues } from "./keepValues";

/**
 * "Get a call back": a pill that opens a short form (name, phone, best time).
 * - "header": desktop header pill; the form opens as a panel under it.
 * - "dark": the button on the dark contact card; the form opens as a dialog.
 * - "mobile": phone icon button in the mobile header; the form opens as a bottom sheet.
 * The request is emailed to Hantari; the promise is a call within 1 business day.
 */
export function CallBack({ variant }: { variant: "header" | "dark" | "mobile" }) {
  const t = useTranslations("callback");
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0); // remounts the form, so it starts fresh each time
  const wrapRef = useRef<HTMLDivElement>(null);

  const show = () => {
    setSession((n) => n + 1);
    setOpen(true);
  };
  const close = () => setOpen(false);

  // Escape closes; for the header panel a click outside closes too.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (variant === "header" && wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, variant]);

  // The dialog and the sheet sit over the page: keep the page still behind them.
  useEffect(() => {
    if (!open || variant === "header") return;
    const html = document.documentElement.style;
    html.overflow = "hidden";
    return () => {
      html.overflow = "";
    };
  }, [open, variant]);

  if (variant === "header") {
    return (
      <div ref={wrapRef} className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => (open ? close() : show())}
          className={`group flex items-center gap-2.5 rounded-lg border px-4 py-[10px] text-sm font-medium transition-colors ${
            open ? "border-[#9ED0B2] bg-[#E3F1E8] text-[#145C38]" : "border-ink/20 hover:border-[#9ED0B2] hover:bg-[#E3F1E8] hover:text-[#145C38]"
          }`}
        >
          <LiveDot />
          {t("button")}
        </button>
        {open && (
          <div
            role="dialog"
            aria-label={t("button")}
            className="absolute right-0 top-full z-40 mt-[18px] font-normal w-[392px] rounded-[14px] border border-hairline bg-white p-6 shadow-[0_28px_56px_-20px_rgba(25,26,28,0.28)]"
          >
            <CallBackForm key={session} onClose={close} />
          </div>
        )}
      </div>
    );
  }

  const trigger =
    variant === "dark" ? (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        className="group flex items-center justify-center gap-2.5 rounded-lg border border-white/25 px-6 py-[13px] text-[15px] font-medium text-[#E4E8F3] transition-colors hover:border-[#7EE2AE] hover:bg-[#6EE7A8]/15 hover:text-white"
      >
        <LiveDot dark />
        {t("button")}
      </button>
    ) : (
      <button
        type="button"
        aria-label={t("button")}
        aria-haspopup="dialog"
        onClick={show}
        className={`relative flex h-11 w-11 items-center justify-center rounded-lg border text-[#1E7A4A] transition-colors ${
          open ? "border-[#9ED0B2] bg-[#E3F1E8]" : "border-ink/20"
        }`}
      >
        <PhoneIcon size={18} />
        <span className="absolute right-[7px] top-[7px] h-[7px] w-[7px] rounded-full bg-[#22A35E] ring-2 ring-paper" aria-hidden />
      </button>
    );

  return (
    <>
      {trigger}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60]">
            <div className="absolute inset-0 bg-ink/40" onClick={close} aria-hidden />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("button")}
              className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-[18px] bg-white px-5 pb-6 pt-2.5 text-ink shadow-[0_-12px_32px_rgba(25,26,28,0.18)] sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[420px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[14px] sm:p-7"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D6D3CC] sm:hidden" aria-hidden />
              <CallBackForm key={session} onClose={close} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function CallBackForm({ onClose }: { onClose: () => void }) {
  const t = useTranslations("callback");
  const locale = useLocale();
  const [state, action, pending] = useActionState<CallbackState, FormData>(requestCallBack, { status: "idle" });
  const [slot, setSlot] = useState<CallbackSlot | null>(null);
  const [startedAt] = useState(() => Date.now());
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstField.current?.focus();
  }, []);

  if (state.status === "ok") {
    const first = state.name.trim().split(/\s+/)[0];
    const done = state.slot === "morning" ? t("doneMorning") : state.slot === "afternoon" ? t("doneAfternoon") : state.slot === "evening" ? t("doneEvening") : t("done");
    return (
      <div className="flex flex-col items-start gap-3 py-1" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E3F1E8] text-[#1E7A4A]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <p className="font-display text-[28px] leading-tight">{first ? t("thanksName", { name: first }) : t("thanks")}</p>
        <p className="text-sm leading-relaxed text-graphite">{done}</p>
        <button type="button" onClick={onClose} className="mt-1 rounded-lg bg-[#1E7A4A] px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#145C38]">
          {t("close")}
        </button>
      </div>
    );
  }

  const fieldErr = state.status === "error" ? state.fields : [];
  const input =
    "h-11 w-full rounded-lg border bg-white px-3.5 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-[#6F7277] focus:border-[#1E7A4A] focus:shadow-[0_0_0_3px_rgba(30,122,74,0.16)]";

  return (
    <form onSubmit={keepValues(action)} className="relative flex flex-col">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-[#17663F]">
          <LiveDot />
          {t("eyebrow")}
        </span>
        <button type="button" onClick={onClose} aria-label={t("closeLabel")} className="-mr-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-graphite transition-colors hover:bg-[#F1EFE9]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p className="mt-2 font-display text-[28px] leading-tight">{t("title")}</p>
      <p className="mt-2 text-sm leading-relaxed text-graphite">{t("intro")}</p>

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="startedAt" value={startedAt} />
      <input type="hidden" name="slot" value={slot ?? ""} />
      {/* Honeypot: hidden from people, tempting for bots */}
      <div aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-5 flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          {t("name")}
          <input
            ref={firstField}
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            placeholder={t("namePlaceholder")}
            aria-invalid={fieldErr.includes("name")}
            className={`${input} ${fieldErr.includes("name") ? "border-[#B3261E]" : "border-ink/15"}`}
          />
          {fieldErr.includes("name") && <span className="font-normal text-[#B3261E]">{t("errorName")}</span>}
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          {t("phone")}
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={40}
            placeholder={t("phonePlaceholder")}
            aria-invalid={fieldErr.includes("phone")}
            className={`${input} font-mono ${fieldErr.includes("phone") ? "border-[#B3261E]" : "border-ink/15"}`}
          />
          {fieldErr.includes("phone") && <span className="font-normal text-[#B3261E]">{t("errorPhone")}</span>}
        </label>
        <div className="flex flex-col gap-1.5">
          <span id="callback-time" className="text-[13px] font-medium">{t("time")}</span>
          <div role="group" aria-labelledby="callback-time" className="flex gap-2">
            {CALLBACK_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={slot === s}
                onClick={() => setSlot((cur) => (cur === s ? null : s))}
                className={`h-10 flex-1 rounded-lg border text-sm font-medium transition-colors ${
                  slot === s ? "border-[#1E7A4A] bg-[#E3F1E8] text-[#145C38]" : "border-ink/15 hover:border-[#9ED0B2]"
                }`}
              >
                {t(s)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {state.status === "error" && state.form === "generic" && (
        <p className="mt-4 text-sm text-[#B3261E]" role="alert">{t("errorGeneric")}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1E7A4A] text-[15px] font-medium text-white transition-colors hover:bg-[#145C38] disabled:opacity-70"
      >
        <PhoneIcon size={16} />
        {pending ? t("sending") : t("submit")}
      </button>
      <p className="mt-4 flex items-center gap-2 border-t border-ink/10 pt-3.5 text-[13.5px] font-medium text-[#17663F]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
        {t("promise")}
      </p>
      <p className="mt-1.5 text-xs text-[#6B6E73]">{t("privacy")}</p>
    </form>
  );
}

function LiveDot({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden
      className={`h-2 w-2 shrink-0 rounded-full group-hover:motion-safe:animate-pulse ${
        dark ? "bg-[#6EE7A8] shadow-[0_0_0_3px_rgba(110,231,168,0.22)]" : "bg-[#22A35E] shadow-[0_0_0_3px_rgba(34,163,94,0.16)]"
      }`}
    />
  );
}

function PhoneIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
