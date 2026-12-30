"use client";

/**
 * An invented robotics company ("Kestrova"): its website from 2009 and the new one, with a slider in between.
 * Both pages are drawn at 1286 × 735 and scaled to the frame (.ba-fit). The robots are our own 3D renders.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const SANS = "'IBM Plex Sans', system-ui, sans-serif";
const sizes = "(min-width: 1312px) 1312px, 100vw";

function OldSite() {
  const t = useTranslations("refresh.old");
  const link = { color: "#0033CC", textDecoration: "underline" } as const;
  const bar = { background: "linear-gradient(#6E8FB8,#27507F)", color: "#fff", fontWeight: 700, fontSize: 15, padding: "6px 10px" } as const;
  return (
    <div style={{ width: 1286, height: 735, position: "relative", background: "#B9C3CE", fontFamily: "Verdana, 'DejaVu Sans', Geneva, sans-serif", fontSize: 14, color: "#333", lineHeight: 1.5 }}>
      <div style={{ width: 1010, margin: "0 auto", height: 735, background: "#fff", boxShadow: "0 0 8px #666" }}>
        <div style={{ height: 122, background: "linear-gradient(#EEF2F6,#BFCBD8)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", borderBottom: "3px solid #E07B00" }}>
          <div><div style={{ fontSize: 42, fontWeight: 700, fontStyle: "italic", lineHeight: 1.1, color: "#1D4777", textShadow: "2px 2px 2px #9aa" }}>KESTROVA</div><div style={{ fontSize: 14, color: "#C05F00", fontWeight: 700 }}>{t("tag")}</div></div>
          <div style={{ textAlign: "right", fontSize: 12, color: "#444" }}>{t("contact")}<br />office@kestrova.example<div style={{ marginTop: 6, color: "#333" }}><span style={link}>RO</span> | <span style={link}>EN</span> | <span style={link}>DE</span></div></div>
        </div>
        <div style={{ background: "linear-gradient(#4A6F9C,#1D4777)", display: "flex", color: "#fff", fontWeight: 700, fontSize: 13 }}>{(["m1", "m2", "m3", "m4", "m5", "m6"] as const).map((m, i) => <span key={m} style={{ padding: "11px 21px", borderRight: "1px solid #7E9BBF", background: i ? undefined : "#E07B00" }}>{t(m)}</span>)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "212px 1fr 212px", gap: 14, padding: 14 }}>
          <div>
            <div style={bar}>{t("cat")}</div>
            <div style={{ border: "1px solid #A9B7C6", borderTop: 0, padding: "9px 12px", lineHeight: 2, fontSize: 13, background: "#F3F6F9" }}>{(["c1", "c2", "c3", "c4", "c5"] as const).map((c) => <div key={c}>» <span style={link}>{t(c)}</span></div>)}</div>
            <div style={{ ...bar, marginTop: 14 }}>{t("login")}</div>
            <div style={{ border: "1px solid #A9B7C6", borderTop: 0, padding: 12, background: "#F3F6F9" }}><div style={{ border: "2px inset #ddd", height: 24, background: "#fff" }} /><div style={{ border: "2px inset #ddd", height: 24, background: "#fff", marginTop: 8 }} /><div style={{ border: "2px outset #eee", background: "#ddd", width: 74, textAlign: "center", fontSize: 12, marginTop: 9 }}>OK</div></div>
          </div>
          <div>
            <div style={{ fontSize: 23, fontWeight: 700, color: "#1D4777", lineHeight: 1.25 }}>{t("title")}</div>
            <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
              <div style={{ position: "relative", width: 262, height: 196, border: "1px solid #888", flex: "none" }}><Image src="/work/kestrova/old-arm.jpg" alt="" fill sizes="280px" style={{ objectFit: "cover" }} /></div>
              <p style={{ fontSize: 13.5 }}>{t("text")} <span style={link}>{t("more")}</span></p>
            </div>
            <table style={{ width: "100%", marginTop: 14, borderCollapse: "collapse", fontSize: 13 }}><tbody>{(["r1", "r2", "r3", "r4"] as const).map((r, i) => <tr key={r} style={{ background: i === 0 ? "#D5DEE8" : i % 2 ? "#fff" : "#F0F3F6", fontWeight: i ? 400 : 700 }}>{t(r).split("|").map((x, j) => <td key={j} style={{ border: "1px solid #A9B7C6", padding: "5px 9px", ...(i && j === 2 ? link : {}) }}>{x}</td>)}</tr>)}</tbody></table>
            <div style={{ ...bar, marginTop: 14, fontSize: 13 }}>{t("partners")}</div>
            <div style={{ border: "1px solid #A9B7C6", borderTop: 0, padding: "9px 12px", fontSize: 12.5, background: "#F3F6F9" }}>{t("partnersText")}</div>
          </div>
          <div>
            <div style={{ ...bar, background: "linear-gradient(#F0A040,#D06A00)" }}>{t("news")}</div>
            <div style={{ border: "1px solid #A9B7C6", borderTop: 0, padding: 12, fontSize: 12.5, background: "#FFF9F0" }}><b>12.03.2009</b><br />{t("news1")}<br /><span style={link}>{t("more")}</span><hr style={{ margin: "9px 0", borderColor: "#ddd" }} /><b>27.11.2008</b><br />{t("news2")}<br /><span style={link}>{t("more")}</span></div>
            <div style={{ marginTop: 14, border: "1px solid #A9B7C6", padding: 10, textAlign: "center", fontSize: 12, background: "#F3F6F9" }}>{t("visits")}<div style={{ marginTop: 5, background: "#111", color: "#5F5", fontFamily: "monospace", fontSize: 19, letterSpacing: 5 }}>0048217</div></div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 138, width: 1010, bottom: 0, background: "#1D4777", color: "#D5DEE8", fontSize: 11.5, padding: "9px 14px", display: "flex", justifyContent: "space-between" }}><span>{t("foot")}</span><span>{t("best")}</span></div>
      </div>
    </div>
  );
}

function NewSite() {
  const t = useTranslations("refresh.new");
  return (
    <div style={{ width: 1286, height: 735, position: "relative", background: "#0B1020", color: "#fff", fontFamily: SANS }}>
      <Image src="/work/kestrova/hero.jpg" alt="" fill sizes={sizes} style={{ objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(8,11,22,.72) 0%,rgba(8,11,22,.25) 45%,transparent 62%),linear-gradient(0deg,rgba(8,11,22,.6) 0%,transparent 26%)" }} />
      <div style={{ position: "absolute", left: 44, right: 44, top: 30, display: "flex", alignItems: "center", fontSize: 16 }}>
        <span style={{ fontWeight: 600, fontSize: 23, letterSpacing: "-.02em" }}>kestrova</span>
        <span style={{ position: "absolute", left: 354, display: "flex", gap: 32 }}>{(["m1", "m2", "m3", "m4"] as const).map((m) => <span key={m}>{t(m)}</span>)}</span>
        <span style={{ marginLeft: "auto", background: "#fff", color: "#0B1020", borderRadius: 8, padding: "10px 18px", fontWeight: 500, fontSize: 15 }}>{t("cta")}</span>
      </div>
      <div style={{ position: "absolute", left: 44, top: 236, display: "flex", flexDirection: "column", gap: 17, fontSize: 19, color: "rgba(255,255,255,.62)" }}>
        {(["p1", "p2", "p3", "p4"] as const).map((p, i) => <span key={p} style={i === 0 ? { color: "#fff", fontWeight: 500, borderLeft: "2px solid #7FB4FF", paddingLeft: 16, marginLeft: -18 } : undefined}>{t(p)}</span>)}
      </div>
      <div style={{ position: "absolute", left: 398, top: 224, width: 420 }}>
        <div style={{ fontWeight: 500, fontSize: 67, lineHeight: 1.01, letterSpacing: "-.045em", whiteSpace: "pre-line" }}>{t("title")}</div>
        <div style={{ fontSize: 20, lineHeight: 1.5, color: "#C9D2E6", marginTop: 24, width: 312 }}>{t("text")}</div>
        <span style={{ display: "inline-block", marginTop: 28, background: "#2F6BFF", borderRadius: 8, padding: "14px 24px", fontSize: 17, fontWeight: 500 }}>{t("btn")}</span>
      </div>
      <div style={{ position: "absolute", left: 398, bottom: 38, display: "flex", gap: 46, fontSize: 15, color: "#AEB9D2" }}>{(["s1", "s2", "s3"] as const).map((s) => { const [a, b] = t(s).split("|"); return <span key={s}><b style={{ display: "block", fontSize: 25, fontWeight: 500, color: "#fff", letterSpacing: "-.02em" }}>{a}</b>{b}</span>; })}</div>
    </div>
  );
}

const REST = 28;

/** Drag to compare. It slides across once by itself when it comes into view. */
export function BeforeAfter() {
  const t = useTranslations("refresh");
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [x, setX] = useState(REST);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), keys = [REST, 96, 96, REST], at = [0, 0.4, 0.55, 1];
      const step = (now: number) => {
        if (touched.current) return;
        const p = Math.min(1, (now - t0) / 4600), i = p < at[1] ? 0 : p < at[2] ? 1 : 2, k = (p - at[i]) / (at[i + 1] - at[i]);
        setX(keys[i] + (keys[i + 1] - keys[i]) * (k * k * (3 - 2 * k)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const tag = "absolute bottom-3 rounded-md px-2 py-1 text-[11px] font-medium shadow-sm transition-opacity md:bottom-5 md:px-3 md:py-1.5 md:text-[13px]";
  return (
    <div ref={box} className="ba relative aspect-[1286/735] w-full overflow-hidden rounded-xl bg-night shadow-[0_30px_70px_-30px_rgba(25,26,28,0.45)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-signal md:rounded-[22px]">
      <div className="ba-fit" aria-hidden><NewSite /></div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} aria-hidden><div className="ba-fit"><OldSite /></div></div>
      <span className={`${tag} left-3 bg-ink text-white md:left-5`} style={{ opacity: x > 18 ? 1 : 0 }}>{t("before")}</span>
      <span className={`${tag} right-3 bg-white text-ink md:right-5`} style={{ opacity: x < 80 ? 1 : 0 }}>{t("after")}</span>
      <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${x}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-signal shadow-lg md:h-14 md:w-14" aria-hidden>
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1L1 7l5 6M16 1l5 6-5 6" /></svg>
        </span>
      </div>
      <input type="range" min={0} max={100} value={Math.round(x)} onChange={(e) => { touched.current = true; setX(Number(e.target.value)); }} aria-label={t("label")} className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
