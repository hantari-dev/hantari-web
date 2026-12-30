"use client";

/**
 * "From zero to hero": one robot in four stages (lines, parts, switched on, waving), in step with the four stages
 * of a project below it. Moves on by itself while on screen; a click on a stage or the button pauses it.
 * Pictures: public/work/kestrova/stage-<1..4>.jpg, our own 3D renders from the same camera.
 */
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";

const STAGES = [1, 2, 3, 4] as const;
const TIME = 6500; // ms per stage
const MONO = "'IBM Plex Mono', ui-monospace, monospace";

const CSS = `
.zh-shot{clip-path:inset(100% 0 0 0);transition:clip-path 0s 1.5s}
.zh-shot[data-on]{clip-path:inset(0);transition:clip-path 1.4s cubic-bezier(.65,0,.2,1)}
.zh-scan{animation:zh-scan 1.4s cubic-bezier(.65,0,.2,1) both}
@keyframes zh-scan{0%{top:100%;opacity:1}92%{opacity:1}100%{top:0;opacity:0}}
.zh-card{animation:zh-card .7s cubic-bezier(.2,.7,.2,1) var(--d,0s) both}
@keyframes zh-card{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
.zh-bar{animation:zh-bar ${TIME}ms linear both;transform-origin:left}
@keyframes zh-bar{from{transform:scaleX(0)}to{transform:none}}
.zh-type{overflow:hidden;white-space:nowrap;animation:zh-type .55s steps(26) var(--d,0s) both}
@keyframes zh-type{from{max-width:0}to{max-width:360px}}
.zh-glow{animation:zh-glow 2.6s ease-in-out 1.2s infinite alternate both}
@keyframes zh-glow{from{opacity:0}to{opacity:1}}
.zh-live{animation:zh-live 1.8s ease-out infinite}
@keyframes zh-live{0%{box-shadow:0 0 0 0 rgba(47,179,106,.55)}100%{box-shadow:0 0 0 8px rgba(47,179,106,0)}}
.zh[data-paused] .zh-bar,.zh[data-paused] .zh-glow,.zh[data-paused] .zh-live{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.zh *{animation:none!important;transition:none!important}}
`;

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const card = "zh-card rounded-xl bg-white/95 text-ink shadow-[0_24px_50px_-18px_rgba(0,0,0,0.7)]";
const Tick = () => (
  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#2FB36A]" aria-hidden><svg width="10" height="8" viewBox="0 0 9 8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4l2.4 2.5L8 1.2" /></svg></span>
);

/** What happens at each stage, floating next to the robot */
function Cards({ n }: { n: number }) {
  const t = useTranslations("zero.cards");
  if (n === 0)
    return (
      <>
        <div className={`${card} flex overflow-hidden`} style={delay(0.5)}>{["#0B1020", "#2F6BFF", "#7FB4FF", "#E9EDF5"].map((c, i) => <span key={c} className="h-16 md:h-24" style={{ background: c, flex: i ? 1 : 1.8 }} />)}</div>
        <div className="flex gap-3 md:gap-4">
          <div className={`${card} flex-1 p-3 md:p-5`} style={delay(0.8)}><div className="text-[38px] font-medium leading-none tracking-[-0.04em] md:text-[62px]">Aa</div><div className="mt-2 text-xs text-graphite md:text-sm">{t("font")}</div></div>
          <div className={`${card} grid flex-1 place-items-center p-3 md:p-5`} style={delay(1.1)}><span className="text-[20px] font-semibold tracking-[-0.03em] md:text-[28px]">kestrova</span></div>
        </div>
      </>
    );
  if (n === 1) {
    const code: [string, string][][] = [
      [["#8FA6F0", "export function "], ["#C9BEFF", "Booking"], ["#C9D1E8", "() {"]],
      [["#8FA6F0", "  const "], ["#C9D1E8", "slot = "], ["#C9BEFF", "useCalendar"], ["#C9D1E8", "()"]],
      [["#C9BEFF", "  sendEmail"], ["#C9D1E8", "(slot, "], ["#9BD89F", "'confirmed'"], ["#C9D1E8", ")"]],
      [["#8FA6F0", "  return "], ["#C9D1E8", "<"], ["#C9BEFF", "Confirmation"], ["#C9D1E8", " />"]],
      [["#C9D1E8", "}"]],
    ];
    return (
      <>
        <div className="zh-card overflow-hidden rounded-xl border border-white/10 bg-[#10131C]/95 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.8)]" style={delay(0.4)}>
          <div className="flex items-center gap-1.5 bg-[#1A1E2A] px-3 py-2">{["#E8695E", "#E9B949", "#5DBB63"].map((c) => <i key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />)}<span className="ml-2 text-[11px] text-[#8C93A8]" style={{ fontFamily: MONO }}>booking.tsx</span></div>
          <div className="px-4 py-3 text-[11px] leading-[1.9] md:text-[14px]" style={{ fontFamily: MONO }}>{code.map((l, i) => <div key={i} className="zh-type" style={{ ...delay(0.9 + i * 0.55), whiteSpace: "pre" }}>{l.map(([c, x]) => <span key={x} style={{ color: c }}>{x}</span>)}</div>)}</div>
        </div>
        <div className="flex flex-wrap gap-2">{(["b1", "b2", "b3"] as const).map((k, i) => <span key={k} className={`${card} flex items-center gap-2 px-3 py-2 text-xs font-medium md:text-sm`} style={delay(3.4 + i * 0.35)}><Tick />{t(k)}</span>)}</div>
      </>
    );
  }
  if (n === 2)
    return (
      <>
        <div className={`${card} flex items-center gap-3 px-4 py-3 md:py-4`} style={delay(0.9)}>
          <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden><rect x="1" y="7" width="12" height="8" rx="2" fill="#2FB36A" /><path d="M4 7V4.500a3 3 0 0 1 6 0V7" fill="none" stroke="#2FB36A" strokeWidth="1.700" /></svg>
          <span className="zh-type text-sm md:text-lg" style={delay(1.2)}>{t("domain")}</span>
          <span className="ml-auto flex items-center gap-2 text-xs font-medium text-[#22804C] md:text-sm"><i className="zh-live h-2 w-2 rounded-full bg-[#2FB36A]" />{t("online")}</span>
        </div>
        <div className={`${card} p-4 md:p-5`} style={delay(2)}><div className="text-xs text-graphite md:text-sm">{t("domain")}</div><div className="mt-1 text-[15px] text-[#1A0DAB] md:text-xl">{t("result")}</div><div className="mt-1.5 text-xs leading-relaxed text-[#4D5156] md:text-sm">{t("resultText")}</div></div>
      </>
    );
  return (
    <>
      <div className={`${card} p-4 md:p-5`} style={delay(0.6)}>{(["c1", "c2", "c3"] as const).map((k, i) => <div key={k} className="zh-card flex items-center gap-3 py-1.5 text-[13px] font-medium md:py-2 md:text-base" style={delay(0.9 + i * 0.5)}><Tick />{t(k)}</div>)}</div>
      <div className="zh-card w-fit max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-white/95 px-4 py-2.5 text-[13px] text-ink md:text-base" style={delay(2.6)}>{t("ask")}</div>
      <div className="zh-card w-fit self-end rounded-2xl rounded-br-sm bg-signal px-4 py-2.5 text-[13px] text-white md:text-base" style={delay(3.6)}>{t("reply")}</div>
    </>
  );
}

export function ZeroToHero() {
  const t = useTranslations("zero");
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const raf = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? requestAnimationFrame(() => setPaused(true)) : 0;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const running = seen && !paused;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setN((x) => (x + 1) % 4), TIME);
    return () => clearTimeout(id);
  }, [n, running]);

  return (
    <div ref={ref} className="zh" data-paused={running ? undefined : ""}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="relative h-[620px] overflow-hidden rounded-2xl bg-[#0B1020] md:h-[600px] md:rounded-[22px] lg:h-[700px]" role="img" aria-label={t("label")}>
        {STAGES.map((s, i) => (
          <div key={s} className="zh-shot absolute inset-0" data-on={i <= n ? "" : undefined} style={{ zIndex: i }}>
            <Image src={`/work/kestrova/stage-${s}.jpg`} alt="" fill sizes="(min-width: 1312px) 1312px, (min-width: 768px) 100vw, 1000px" className="object-cover object-[82%_0] max-md:!h-[62%] md:object-[70%_30%]" />
          </div>
        ))}
        <span className="absolute inset-x-0 top-[40%] z-[6] h-[23%] bg-gradient-to-b from-transparent to-[#0B1020] md:hidden" aria-hidden />
        <span className="absolute left-4 top-4 z-10 rounded-md bg-white/15 px-3 py-1.5 text-[13px] font-medium text-white backdrop-blur md:hidden" aria-hidden>{n + 1} · {t(`s${STAGES[n]}.title`)}</span>
        {n > 0 && <span key={n} className="zh-scan pointer-events-none absolute inset-x-0 z-10 h-[2px] bg-[#9CC3FF] shadow-[0_0_24px_6px_rgba(127,180,255,0.65)]" aria-hidden />}
        {n >= 2 && <span className="zh-glow pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(30%_46%_at_72%_40%,rgba(90,150,255,0.26),transparent_72%)]" aria-hidden />}
        <div key={`c${n}`} className="absolute inset-x-4 bottom-20 z-10 flex flex-col gap-3 md:inset-x-auto md:bottom-auto md:left-10 md:top-1/2 md:w-[380px] md:-translate-y-1/2 md:gap-4 lg:left-16 lg:w-[460px]" aria-hidden><Cards n={n} /></div>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? t("play") : t("pause")} className="absolute bottom-4 right-4 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 md:bottom-6 md:right-6">
          {paused ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M4 2.5v11l9.500-5.500z" fill="currentColor" /></svg> : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3.500 2.500h3v11h-3zM9.500 2.500h3v11h-3z" fill="currentColor" /></svg>}
        </button>
      </div>
      <ol className="grid gap-9 pt-10 sm:grid-cols-2 md:pt-12 lg:grid-cols-4 lg:gap-6">
        {STAGES.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => { setN(i); setPaused(true); }} aria-current={i === n ? "step" : undefined} className="group flex w-full flex-col gap-4 text-left">
              <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-[#D3CDBF]" aria-hidden>{i <= n && <span key={`${n}`} className={`absolute inset-0 rounded-full bg-signal ${i === n && !paused ? "zh-bar" : ""}`} />}</span>
              <span className="flex items-baseline gap-3 font-display text-[26px] leading-tight transition-colors group-hover:text-signal md:text-[28px]"><span className="font-sans text-sm text-graphite">{s}</span>{t(`s${s}.title`)}</span>
            </button>
            <ul className={`flex flex-col gap-2 pt-4 text-[16px] leading-snug transition-colors duration-500 ${i === n ? "text-ink" : "text-graphite"}`}>{STAGES.map((k) => <li key={k}>{t(`s${s}.i${k}`)}</li>)}</ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
