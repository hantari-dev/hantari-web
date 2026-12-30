"use client";

/**
 * Websites, branding and search in the same style as ServiceVisuals: soft gradient, crisp product UI, calm motion.
 * One invented mountain guesthouse ("Alba") goes through all three. No images.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { BG, Visual } from "./ServiceVisuals";

const SERIF = "'Newsreader', Georgia, serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const ink = "#191A1C";

const CSS = `
.bv-in{animation:bv-in .8s cubic-bezier(.2,.7,.2,1) var(--d,0s) both}
@keyframes bv-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.bv-wipe{animation:bv-wipe 1.3s cubic-bezier(.6,0,.2,1) var(--d,0s) both}
@keyframes bv-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
.bv-loop{animation:bv-loop var(--len) linear both}
@keyframes bv-loop{0%{opacity:0}2%,97%{opacity:1}100%{opacity:0}}
.bv-cur{animation:bv-cur 14s cubic-bezier(.5,0,.2,1) both}
@keyframes bv-cur{0%{translate:300px 250px}8%{translate:60px 14px}18%{translate:70px 104px}30%{translate:330px 150px}42%{translate:84px 196px}46%{translate:84px 196px;scale:.86}49%{scale:1}62%,100%{translate:300px 250px}}
.bv-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:bv-draw 1.5s ease-in-out var(--d,0s) both}
@keyframes bv-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bv-fill{animation:bv-fill .8s ease-out 1.9s both}
@keyframes bv-fill{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
.bv-guides{animation:bv-guides 1s ease-out 2.1s both}
@keyframes bv-guides{from{opacity:.9}to{opacity:.16}}
.bv-c{transition:background-color .9s,color .9s,fill .9s,stroke .9s,stop-color .9s}
.bv-type{display:inline-block;overflow:hidden;white-space:nowrap;vertical-align:bottom;animation:bv-type 1.7s steps(32) .5s both}
@keyframes bv-type{from{max-width:0}to{max-width:260px}}
`;
const Style = () => <style dangerouslySetInnerHTML={{ __html: CSS }} />;

/** Plays its children's animations, fades out and starts again (on hold while the visual is off-screen) */
function Loop({ seconds, children }: { seconds: number; children: ReactNode }) {
  const [n, setN] = useState(0);
  return <div key={n} className="bv-loop" style={{ position: "absolute", inset: 0, "--len": `${seconds}s` } as CSSProperties} onAnimationEnd={(e) => e.target === e.currentTarget && setN(n + 1)}>{children}</div>;
}

/** Morning light over three ridges */
function Ridges({ id, sky = ["#1B2A55", "#6E7FD0", "#F2C6A8", "#FCEBD9"], hills = ["#7C86B8", "#4A568F", "#1E2748"] }: { id: string; sky?: string[]; hills?: string[] }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">{sky.map((c, i) => <stop key={i} className="bv-c" offset={[0, 0.38, 0.68, 0.9][i]} stopColor={c} />)}</linearGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF6E6" /><stop offset=".22" stopColor="#FFF1DC" stopOpacity=".75" /><stop offset="1" stopColor="#FFE9CC" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#FFF3E6" stopOpacity=".55" /></linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}s)`} />
      <circle cx="286" cy="138" r="92" fill={`url(#${id}g)`} />
      <path className="bv-c" fill={hills[0]} d="M0 168l34-22 22 9 40-37 21 15 31-28 26 24 24-10 38 27 34-18 29 12 41-33 26 20 34-13v126H0z" />
      <rect y="120" width="400" height="80" fill={`url(#${id}m)`} />
      <path className="bv-c" fill={hills[1]} d="M0 196l46-31 28 13 48-28 36 25 41-15 45 26 52-33 34 21 40-24 30 14v76H0z" />
      <rect y="160" width="400" height="60" fill={`url(#${id}m)`} opacity=".7" />
      <path className="bv-c" fill={hills[2]} d="M0 219l62-22 50 16 66-23 58 22 74-26 90 27v30H0z" />
    </svg>
  );
}

/** The Alba mark: a rising sun cut by a ridge */
const Mark = ({ size, a, b }: { size: number; a: string; b: string }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    <path className="bv-c" fill={b} d="M50 8a42 42 0 0 1 41.4 49L68 36 50 55 36 43 8.900 63A42 42 0 0 1 50 8z" />
    <path className="bv-c" fill={a} d="M11 71l25-18 14 12 18-19 21.500 19.500A42 42 0 0 1 11 71z" />
  </svg>
);

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

/** 01 · A website takes shape block by block, on a computer and a phone */
export function WebsitesVisual() {
  const t = useTranslations("visuals.site");
  const ghost: CSSProperties = { position: "absolute", border: "1px dashed #B9C4EC", background: "rgba(238,242,255,.6)", borderRadius: 6 };
  return (
    <Visual bg={BG.mist} label={t("label")}>
      <div className="sv-win sv-float" style={{ left: 36, top: 44, width: 460, height: 314 }}>
        <Style />
        <div className="sv-chrome"><i /><i /><i /><span>{t("url")}</span></div>
        <div style={{ position: "relative", height: 290, color: ink }}>
          <i style={{ ...ghost, left: 16, top: 12, right: 16, height: 24 }} /><i style={{ ...ghost, left: 16, top: 62, width: 180, height: 76 }} /><i style={{ ...ghost, left: 16, top: 150, width: 160, height: 32 }} /><i style={{ ...ghost, left: 16, top: 194, width: 98, height: 28 }} /><i style={{ ...ghost, left: 214, top: 50, right: 16, bottom: 16 }} />
          <Loop seconds={14}>
          <div className="bv-in" style={{ ...d(0.6), position: "absolute", left: 16, right: 16, top: 12, height: 24, background: "#fff", display: "flex", alignItems: "center", gap: 14, fontSize: 8.5 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: SERIF, fontSize: 15, marginRight: "auto" }}><Mark size={17} a="#1E2748" b="#E9956B" />Alba</span>
            {(["n1", "n2", "n3"] as const).map((k) => <span key={k}>{t(k)}</span>)}
          </div>
          <div className="bv-in" style={{ ...d(1.8), position: "absolute", left: 16, top: 62, width: 190, height: 78, background: "#fff", fontFamily: SERIF, fontSize: 31, lineHeight: 1.02, letterSpacing: "-.02em" }}>{t("title")}</div>
          <div className="bv-in" style={{ ...d(2.6), position: "absolute", left: 16, top: 150, width: 176, height: 34, background: "#fff", fontSize: 9.5, lineHeight: 1.5, color: "#5B5E63" }}>{t("text")}</div>
          <div className="bv-wipe" style={{ ...d(3.6), position: "absolute", left: 214, top: 50, right: 16, bottom: 16, borderRadius: 10, overflow: "hidden" }}><Ridges id="w1" /></div>
          <div className="bv-in" style={{ ...d(5.2), position: "absolute", left: 16, top: 194, background: "#1E2748", color: "#fff", borderRadius: 8, padding: "8px 14px", fontSize: 9.5, fontWeight: 500 }}>{t("btn")}</div>
          <div className="bv-in" style={{ ...d(6.2), position: "absolute", left: 16, bottom: 18, background: "#fff", width: 180, fontSize: 8.5, color: "#5B5E63", display: "flex", gap: 14, paddingTop: 10, borderTop: "1px solid #ECEAE5" }}><span>{t("f1")}</span><span>{t("f2")}</span></div>
          <svg className="bv-cur" width="16" height="19" viewBox="0 0 16 19" style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 2px 3px rgba(20,24,60,.35))" }}><path d="M1.500 1.200v14l3.900-3.300 2.400 5.500 2.700-1.200-2.400-5.300 5.200-.4z" fill={ink} stroke="#fff" strokeWidth="1.300" strokeLinejoin="round" /></svg>
          </Loop>
        </div>
      </div>
      <div className="sv-phone sv-float2" style={{ right: 36, top: 92, width: 142, height: 278, color: ink }}>
        <div className="sv-notch" style={{ zIndex: 3 }} />
        <Loop seconds={14}>
        <div className="bv-wipe" style={{ ...d(4.4), position: "absolute", left: 0, right: 0, top: 0, height: 142 }}><Ridges id="w2" /></div>
        <div className="bv-in" style={{ ...d(5.4), position: "absolute", left: 13, right: 10, top: 154, fontFamily: SERIF, fontSize: 19, lineHeight: 1.05 }}>{t("title")}</div>
        <div className="bv-in" style={{ ...d(6.4), position: "absolute", left: 13, right: 13, bottom: 14, background: "#1E2748", color: "#fff", borderRadius: 8, textAlign: "center", padding: "8px 0", fontSize: 9, fontWeight: 500 }}>{t("btn")}</div>
        </Loop>
      </div>
      <div className="sv-card bv-in" style={{ ...d(7.6), left: 330, top: 24, padding: "8px 12px", borderRadius: 11, fontSize: 9, fontWeight: 600, color: ink, display: "flex", alignItems: "center", gap: 7 }}><i className="sv-live" />{t("done")}</div>
    </Visual>
  );
}

const LOOKS = [
  { a: "#1E2748", b: "#E9956B", c: "#F7E9DC", e: "#7C86B8", sky: ["#1B2A55", "#6E7FD0", "#F2C6A8", "#FCEBD9"], hills: ["#7C86B8", "#4A568F", "#1E2748"], font: SERIF, w: 400 },
  { a: "#173B33", b: "#D9A441", c: "#EFF1E4", e: "#7FA08F", sky: ["#12463F", "#5C9A86", "#E9D59A", "#FAF3DC"], hills: ["#7FA08F", "#3F6E5F", "#173B33"], font: "'IBM Plex Sans', system-ui, sans-serif", w: 600 },
  { a: "#3A1D3F", b: "#E4667A", c: "#FBE9EA", e: "#A98BB5", sky: ["#2C1A4A", "#8E6BB8", "#F2A7A0", "#FDE4D6"], hills: ["#A98BB5", "#6B4678", "#3A1D3F"], font: MONO, w: 500 },
] as const;

/** 02 · A logo is constructed, then the whole brand tries on three directions */
export function BrandingVisual() {
  const t = useTranslations("visuals.brand");
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const i = setInterval(() => !ref.current?.closest("[data-paused]") && setN((x) => (x + 1) % LOOKS.length), 5600);
    return () => clearInterval(i);
  }, []);
  const L = LOOKS[n];
  const tile: CSSProperties = { position: "absolute", borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 1px rgba(16,24,40,.04),0 26px 50px -20px rgba(60,24,20,.45)" };
  return (
    <Visual bg="radial-gradient(70% 90% at 15% 12%,#FFFFFF 0%,rgba(255,255,255,0) 60%),radial-gradient(70% 90% at 92% 95%,#D9775A 0%,rgba(217,119,90,0) 70%),radial-gradient(60% 70% at 70% 20%,#F9C9AE 0%,rgba(249,201,174,0) 70%),linear-gradient(140deg,#FDEEE4 0%,#F0B79D 55%,#C4654E 100%)" label={t("label")}>
      <div ref={ref} className="sv-float" style={{ ...tile, left: 40, top: 40, width: 262, height: 236, background: "#fff" }}>
        <Style />
        <svg key={n} viewBox="0 0 262 236" width="262" height="236" style={{ position: "absolute" }}>
          <g className="bv-guides" fill="none" stroke="#8FA2EA" strokeWidth=".8"><path d="M0 100h262M131 0v236M89 0v236M173 0v236M0 58h262M0 142h262" strokeDasharray="3 4" /></g>
          <g transform="translate(81 50)">
            <g className="bv-guides" fill="none" stroke="#2E4FC4" strokeWidth="1">
              <circle className="bv-draw" pathLength="1" cx="50" cy="50" r="42" /><path className="bv-draw" style={d(0.8)} pathLength="1" d="M-6 76L36 45l14 12L68 38l42 39" />
              {[[50, 8], [92, 50], [8, 50], [36, 45], [50, 57], [68, 38]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 2.5} y={y - 2.5} width="5" height="5" fill="#fff" />)}
            </g>
            <g className="bv-fill" style={{ transformOrigin: "50px 50px" }}><Mark size={100} a={L.a} b={L.b} /></g>
          </g>
        </svg>
        <div className="bv-c" style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: L.font, fontWeight: L.w, fontSize: 33, lineHeight: 1, letterSpacing: "-.02em", color: L.a }}>Alba</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 292, width: 262, display: "flex", gap: 8 }}>
        {[L.a, L.b, L.e, L.c].map((c, i) => <span key={i} className="bv-c" style={{ height: 68, flex: i ? 1 : 1.7, borderRadius: 12, background: c, boxShadow: "0 16px 30px -16px rgba(60,24,20,.5)", padding: "0 0 8px 9px", display: "flex", alignItems: "flex-end", fontFamily: MONO, fontSize: 7, color: i > 1 ? ink : "#fff" }}>{i ? "" : c}</span>)}
      </div>
      <div className="sv-float2" style={{ ...tile, left: 318, top: 40, width: 138, height: 138, background: "none" }}>
        <div className="bv-c" style={{ position: "absolute", inset: 0, background: L.a, color: L.c, padding: 14 }}><div style={{ fontFamily: L.font, fontWeight: L.w, fontSize: 58, lineHeight: 0.95, letterSpacing: "-.03em" }}>Aa</div><div style={{ position: "absolute", left: 15, bottom: 13, fontSize: 8.5, lineHeight: 1.45, opacity: 0.85, whiteSpace: "pre-line" }}>{t("letters")}</div></div>
      </div>
      <div className="sv-float" style={{ ...tile, right: 34, top: 40, width: 132, height: 236 }}>
        <Ridges id="b1" sky={[...L.sky]} hills={[...L.hills]} />
        <div style={{ position: "absolute", left: 14, top: 14, right: 8, fontFamily: L.font, fontWeight: L.w, fontSize: 21, lineHeight: 1.04, letterSpacing: "-.02em", color: "#fff" }}>{t("poster")}</div>
        <div style={{ position: "absolute", left: 13, bottom: 12 }}><Mark size={22} a="#fff" b={L.b} /></div>
      </div>
      <div className="sv-float2" style={{ position: "absolute", left: 318, top: 200, width: 176, height: 106 }}>
        <div className="bv-c" style={{ ...tile, inset: 0, borderRadius: 6, background: L.b, transform: "translate(10px,46px) rotate(7deg)" }}><div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><Mark size={44} a={L.a} b={L.c} /></div></div>
        <div style={{ ...tile, inset: 0, borderRadius: 6, background: "#fff", transform: "rotate(-5deg)", padding: 14, color: L.a }}><Mark size={24} a={L.a} b={L.b} /><div style={{ position: "absolute", left: 14, bottom: 12 }}><div style={{ fontFamily: L.font, fontWeight: L.w, fontSize: 15 }}>Ana Marin</div><div style={{ fontSize: 7.5, color: "#5B5E63", marginTop: 2 }}>{t("role")}</div></div></div>
      </div>
      <div className="sv-card" style={{ right: 34, top: 322, padding: "9px 13px", borderRadius: 11, fontSize: 9, fontWeight: 600, color: ink, display: "flex", alignItems: "center", gap: 9 }}>
        <span key={n} className="sv-swap">{t("direction", { n: n + 1 })}</span>{LOOKS.map((_, i) => <i key={i} style={{ width: i === n ? 14 : 5, height: 5, borderRadius: 3, background: i === n ? ink : "#CFCBC2", transition: "all .4s" }} />)}
      </div>
    </Visual>
  );
}

/** 04 · Someone searches, the guesthouse comes up first; an AI assistant gives the same answer */
export function SearchVisual() {
  const t = useTranslations("visuals.search");
  const url = t("url");
  return (
    <Visual bg={BG.mint} label={t("label")} crop={[600, 375]}>
      <div className="sv-win sv-float" style={{ left: 40, top: 42, width: 350, height: 316 }}>
        <Style />
        <div className="sv-chrome"><i /><i /><i /><span>{t("tab")}</span></div>
        <div style={{ position: "relative", height: 290 }}><Loop seconds={13}><div style={{ padding: "15px 18px" }}>
          <div style={{ border: "1px solid #DADCE0", borderRadius: 20, padding: "9px 14px", fontSize: 11.5, color: "#202124", display: "flex", justifyContent: "space-between", boxShadow: "0 1px 5px rgba(32,33,36,.12)" }}>
            <span><span className="bv-type">{t("query")}</span><i className="sv-caret" /></span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2E4FC4" strokeWidth="2.400"><circle cx="10.500" cy="10.500" r="7" /><path d="M16 16l6 6" /></svg>
          </div>
          <div className="bv-in" style={{ ...d(2.4), marginTop: 16, display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Mark size={18} a="#1E2748" b="#E9956B" /><span style={{ fontSize: 9, lineHeight: 1.35, color: "#4D5156" }}><b style={{ fontWeight: 500, color: "#202124", fontSize: 10 }}>{t("biz")}</b><br />{url}</span></div>
              <div style={{ fontSize: 14.5, lineHeight: 1.25, color: "#1A0DAB", marginTop: 7 }}>{t("title")}</div>
              <div style={{ fontSize: 9.5, lineHeight: 1.5, color: "#4D5156", marginTop: 4 }}>{t("text")}</div>
            </div>
            <div style={{ position: "relative", width: 74, height: 74, borderRadius: 9, overflow: "hidden", flex: "none", marginTop: 4 }}><Ridges id="s1" /></div>
          </div>
          <div className="bv-in" style={{ ...d(2.9), marginTop: 15, paddingTop: 14, borderTop: "1px solid #ECEDEF" }}>
            {[[180, 280], [150, 240]].map((r, i) => <div key={i} style={{ marginTop: i ? 13 : 0 }}><div style={{ width: r[0], height: 8, borderRadius: 4, background: "#D9DDE8" }} /><div style={{ width: r[1], height: 5, borderRadius: 3, background: "#ECEEF2", marginTop: 6 }} /></div>)}
          </div>
        </div></Loop></div>
      </div>
      <div className="sv-card sv-float2" style={{ right: 36, top: 104, width: 238, height: 226, color: ink }}><Loop seconds={13}><div style={{ padding: 16 }}>
        <div style={{ fontSize: 9.5, color: "#5B5E63", display: "flex", alignItems: "center", gap: 6 }}><i className="sv-live" />{t("assistant")}</div>
        <div className="bv-in" style={{ ...d(3.8), background: "#EFEBFF", borderRadius: "13px 13px 3px 13px", padding: "9px 12px", fontSize: 10.5, marginTop: 12, marginLeft: 24, lineHeight: 1.42 }}>{t("question")}</div>
        <div className="bv-in" style={{ ...d(5), background: "#F3F2EF", borderRadius: "3px 13px 13px 13px", padding: "9px 12px", fontSize: 10.5, lineHeight: 1.5, marginTop: 9 }}><b style={{ fontWeight: 600 }}>{t("biz")}</b> {t("answer")}</div>
        <div className="bv-in" style={{ ...d(5.8), display: "inline-flex", alignItems: "center", gap: 7, marginTop: 11, border: "1px solid #E1DFD9", borderRadius: 14, padding: "4px 11px 4px 6px", fontSize: 9, color: "#4D5156" }}><Mark size={13} a="#1E2748" b="#E9956B" />{url}</div>
      </div></Loop></div>
    </Visual>
  );
}
