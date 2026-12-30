"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { BG, Visual } from "./ServiceVisuals";

const SANS = "'IBM Plex Sans', system-ui, sans-serif";

/** What Hantari looks after once a website is online: the checks tick off one after another */
export function CareVisual() {
  const t = useTranslations("visuals.care");
  const rows = ["online", "backup", "updates", "emails", "google"] as const;
  return (
    <Visual bg={BG.mist} label={t("label")}>
      <div className="sv-win sv-float" style={{ left: 40, top: 40, width: 430, height: 322, fontFamily: SANS, color: "#191A1C" }}>
                <style dangerouslySetInnerHTML={{ __html: `@keyframes cw-tick{0%{background:#DCDFE6;transform:scale(.8)}6%,92%{background:#2FB36A;transform:none}100%{background:#DCDFE6;transform:scale(.8)}}.cw-tick{animation:cw-tick 10s ease-out infinite both}` }} />
        <div className="sv-chrome"><i /><i /><i /><span>{t("url")}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", height: 298 }}>
          <div style={{ background: "#F7F7F5", borderRight: "1px solid #EEECE7", padding: 14 }}>
            <div style={{ position: "relative", height: 74, borderRadius: 7, overflow: "hidden", boxShadow: "0 4px 12px -4px rgba(16,40,50,.4)" }}><Image src="/work/kestrova/hero.jpg" alt="" fill sizes="260px" style={{ objectFit: "cover", objectPosition: "right top" }} /></div>
            <div style={{ fontSize: 10.5, fontWeight: 600, marginTop: 11 }}>{t("site")}</div>
            <div style={{ fontSize: 9, color: "#5B5E63", display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}><i className="sv-live" />{t("live")}</div>
            <div style={{ marginTop: 16, fontSize: 9.5, color: "#5B5E63" }}>{(["m1", "m2", "m3", "m4"] as const).map((m, i) => <div key={m} style={{ padding: "6px 8px", borderRadius: 6, marginTop: 1, ...(i === 0 ? { background: "#fff", color: "#191A1C", fontWeight: 600, boxShadow: "0 1px 2px rgba(0,0,0,.07)" } : {}) }}>{t(m)}</div>)}</div>
          </div>
          <div style={{ padding: "15px 18px" }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{t("title")}</div>
            {rows.map((r, i) => (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9.5px 0", borderBottom: i < 4 ? "1px solid #F0EEE9" : undefined, marginTop: i ? 0 : 5 }}>
                <span className="cw-tick" style={{ width: 17, height: 17, borderRadius: 9, background: "#2FB36A", display: "grid", placeItems: "center", flex: "none", animationDelay: `${0.4 + i * 0.7}s` }}><svg width="9" height="8" viewBox="0 0 9 8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4l2.4 2.5L8 1.2" /></svg></span>
                <span style={{ fontSize: 10.5, fontWeight: 500, lineHeight: 1.35 }}>{t(`${r}.0`)}<span style={{ display: "block", fontSize: 9, fontWeight: 400, color: "#6B6E73" }}>{t(`${r}.1`)}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="sv-card sv-float2" style={{ right: 32, top: 196, width: 186, padding: 14, fontFamily: SANS, color: "#191A1C" }}>
        <div style={{ fontSize: 9, color: "#6B6E73" }}>{t("askWho")}</div>
        <div style={{ background: "#F1F0EC", borderRadius: "3px 11px 11px 11px", padding: "8px 10px", fontSize: 10, lineHeight: 1.42, marginTop: 7 }}>{t("ask")}</div>
        <div style={{ background: "#2E4FC4", color: "#fff", borderRadius: "11px 11px 3px 11px", padding: "8px 10px", fontSize: 10, lineHeight: 1.42, marginTop: 7, marginLeft: 26 }}>{t("reply")}</div>
      </div>
    </Visual>
  );
}
