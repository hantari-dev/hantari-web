import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { AgustinaArt } from "@/components/art/AgustinaArt";
import { LactaArt, PflegeArt } from "@/components/art/Art";

/**
 * The portfolio: one large card and smaller ones next to it, each with the website on a computer and on a phone.
 *
 * Screenshots: public/work/<key>-desktop.jpg (taken by scripts/capture-work.mjs) and <key>-phone.jpg (from a real
 * phone, only the page without the browser bars, 1179 × 1940). Without a desktop one, the project's drawing is shown. New projects go at the end of the list (and need
 * their texts in messages/*.json); after the first three, cards continue two per row.
 */
const PROJECTS = [
  { key: "lacta", name: "Lacta", url: "https://lacta.ro", Art: LactaArt, tint: "linear-gradient(155deg,#2B1626 0%,#5C2A45 55%,#A24C73 100%)" },
  { key: "agustina", name: "Agustina Flamenco", url: "https://agustinaflamenco.com", Art: AgustinaArt, tint: "linear-gradient(155deg,#1A0E10 0%,#4A1217 60%,#8E1A20 100%)" },
  { key: "pflege", name: "Pflege mit Kopf und Herz", url: "https://pflegemitkopfundherz.at", Art: PflegeArt, tint: "linear-gradient(155deg,#10231F 0%,#23483E 60%,#4C7A6B 100%)" },
] as const;

const shot = (key: string, kind: "desktop" | "phone") => {
  const file = `/work/${key}-${kind}.jpg`;
  return existsSync(join(process.cwd(), "public", file)) ? file : null;
};

export function Work() {
  const t = useTranslations("home");
  return (
    <section id="work" className="scroll-mt-20 bg-[#0F1326] text-[#F4F2ED]">
      <div className="container-page flex flex-col gap-10 py-16 md:gap-14 md:py-[120px]">
        <h2 className="font-display text-4xl md:text-[56px]">{t("workTitle")}</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {PROJECTS.map(({ key, name, url, Art, tint }, i) => {
            const big = i === 0;
            const desktop = shot(key, "desktop");
            const phone = shot(key, "phone");
            return (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener"
                style={{ background: tint }}
                className={`group relative flex flex-col overflow-hidden rounded-[18px] outline-offset-4 focus-visible:outline-[#8FA6F0] ${
                  big ? "h-[470px] sm:h-[600px] md:col-span-2 lg:col-span-1 lg:row-span-2 lg:h-[844px]" : "h-[430px] sm:h-[480px] md:h-[410px]"
                }`}
              >
                <div className={`flex flex-col gap-2 ${big ? "p-6 md:p-9" : "p-6 md:px-7 md:pt-6"}`}>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">{t(`${key}Eyebrow`)}</span>
                  <span className={`flex items-start justify-between gap-4 font-display leading-[1.08] ${big ? "text-[34px] md:text-[46px]" : "text-[28px] md:text-[30px]"}`}>
                    {name}
                    <span
                      aria-hidden
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 font-sans text-base transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-ink"
                    >
                      ↗
                    </span>
                  </span>
                  <span className={`text-white/85 ${big ? "max-w-[520px] text-base leading-relaxed md:text-[17px]" : "max-w-[460px] text-[15px] leading-normal"}`}>{t(`${key}Text`)}</span>
                  <span className="sr-only">{t(`${key}Cta`)}</span>
                </div>

                {/* The computer screen runs off the card on the right and at the bottom; the phone stands in front */}
                <div className="relative min-h-0 flex-1" aria-hidden>
                  <div
                    className={`absolute top-0 overflow-hidden rounded-tl-xl bg-white/10 shadow-[0_-10px_50px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-2 ${
                      big ? "-bottom-3 left-[15%] right-0" : "-bottom-3 left-[22%] right-0"
                    }`}
                  >
                    {desktop ? (
                      <Image src={desktop} alt="" fill sizes={big ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 768px) 620px, 100vw"} className={`object-cover ${key === "agustina" ? "object-right-top" : "object-left-top"}`} />
                    ) : (
                      // The drawings show a browser window in the middle of a background: zoom in on the window
                      <div className={`absolute left-0 top-0 aspect-[716/420] max-w-none -translate-x-[21%] -translate-y-[16.5%] ${big ? "h-[140%]" : "w-[190%]"}`}>
                        <Art />
                      </div>
                    )}
                  </div>
                  {phone && (
                    <div
                      className={`absolute -bottom-4 aspect-[1179/1940] overflow-hidden rounded-t-[14px] border-[3px] border-b-0 border-[#0B0D16] bg-[#0B0D16] shadow-[0_-8px_36px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-3.5 ${
                        big ? "left-5 top-[34%] md:left-9 lg:top-[43%]" : "left-5 top-[16%] md:left-7"
                      }`}
                    >
                      <Image src={phone} alt="" fill sizes="260px" className="object-cover object-top" />
                    </div>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
