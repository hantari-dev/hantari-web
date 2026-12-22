import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL, type ServiceId } from "@/lib/services";
import { Reveal } from "@/components/Reveal";
import { CallBack } from "@/components/CallBack";
import { AgustinaArt } from "@/components/art/AgustinaArt";
import { LactaArt, PflegeArt, NightArt } from "@/components/art/Art";
import { HeroMosaic } from "@/components/art/HeroMosaic";
import { SERVICE_ART } from "@/components/art/serviceArt";

const underline =
  "underline decoration-[3px] underline-offset-[10px] transition-colors hover:text-signal max-md:decoration-2 max-md:underline-offset-[6px]";

const SERVICE_CARDS: { id: ServiceId; Art: React.ComponentType; big: boolean }[] = [
  { id: "apps", Art: SERVICE_ART.apps, big: true },
  { id: "ai", Art: SERVICE_ART.ai, big: true },
  { id: "automation", Art: SERVICE_ART.automation, big: false },
  { id: "integrations", Art: SERVICE_ART.integrations, big: false },
  { id: "modernisation", Art: SERVICE_ART.modernisation, big: false },
];

const PROJECTS = [
  { key: "lacta", name: "Lacta", url: "https://lacta.ro", Art: LactaArt },
  { key: "agustina", name: "Agustina Flamenco", url: "https://agustinaflamenco.com", Art: AgustinaArt },
  { key: "pflege", name: "Pflege mit Kopf und Herz", url: "https://pflegemitkopfundherz.at", Art: PflegeArt },
] as const;

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("home");
  const tn = useTranslations("nav");
  const ts = useTranslations("services");

  return (
    <>
      {/* Hero */}
      <section className="container-page grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end lg:gap-6 lg:pb-[72px] lg:pt-[120px]">
        <h1 className="font-display text-[46px] leading-[1.02] tracking-[-0.015em] md:text-7xl lg:col-span-7 lg:text-[72px] lg:leading-[1.02] lg:tracking-[-0.02em]">
          {t.rich("title", {
            services: (chunks) => (
              <Link href="/#services" className={underline}>
                {chunks}
              </Link>
            ),
          })}
        </h1>
        <div className="flex flex-col gap-7 lg:col-span-4 lg:col-start-9 lg:pb-2">
          <p className="font-display text-[19px] leading-[1.45] md:text-[23px] md:leading-[1.4]">{t("intro")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/#services" className="rounded-lg border border-[#C9C4B8] px-[22px] py-[13px] text-[15px] transition-colors hover:border-ink">
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>

      {/* Feature: the work, drifting in a tile (america.gov-style), copy on the right */}
      <section className="container-page pb-16 md:pb-[150px]">
        <div
          className="grid items-center gap-9 overflow-hidden rounded-2xl p-5 pb-6 text-[#F7F3EA] sm:p-8 md:rounded-[22px] md:p-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-16 lg:p-16"
          style={{
            background:
              "radial-gradient(90% 60% at 15% 110%, rgba(127,139,218,.26), transparent 60%), radial-gradient(70% 70% at 85% 0%, rgba(46,79,196,.24), transparent 60%), #0B1122",
          }}
        >
          <div className="flex flex-col gap-5 pt-2 lg:order-2 lg:pt-0">
            <p className="eyebrow !text-[#9FB0EE]">{t("featureEyebrow")}</p>
            <p className="max-w-[540px] font-display text-[36px] leading-[1.05] tracking-[-0.01em] md:text-[52px] lg:text-[58px]">
              {t("featureTitle")}
            </p>
            <Link href="/#approach" className="mt-2 w-fit rounded-lg bg-[#F7F3EA] px-[18px] py-[11px] text-sm font-medium text-ink transition-opacity hover:opacity-90">
              {t("featureCta")} →
            </Link>
          </div>
          <div className="w-full max-w-[600px] justify-self-center lg:order-1">
            <HeroMosaic label={t("featureArtLabel")} labels={{ pause: t("motionPause"), play: t("motionPlay") }} />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="container-page flex scroll-mt-6 flex-col gap-10 pb-16 md:gap-12 md:pb-[150px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="flex flex-col gap-3.5">
            <p className="eyebrow">{t("servicesEyebrow")}</p>
            <h2 className="font-display text-4xl leading-[1.05] md:text-[56px] md:leading-[1.02]">{t("servicesTitle")}</h2>
          </div>
          <p className="max-w-[420px] text-[17px] leading-relaxed text-graphite">{t("servicesIntro")}</p>
        </div>
        <div className="grid gap-10 md:grid-cols-6 md:gap-6">
          {SERVICE_CARDS.map(({ id, Art, big }, i) => (
            <Link
              key={id}
              href={`/services/${id}`}
              className={`group flex flex-col gap-4 md:gap-5 ${big ? "md:col-span-3" : "md:col-span-2"}`}
            >
              <Reveal className={`relative overflow-hidden rounded-2xl ${big ? "h-[220px] md:h-[320px]" : "h-[220px] md:h-[250px]"}`}>
                <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                  <Art />
                </div>
              </Reveal>
              <div className="flex items-baseline justify-between gap-6">
                <span className={`font-display group-hover:text-signal ${big ? "text-[26px] md:text-[32px]" : "text-[26px] md:text-[28px]"}`}>
                  {ts(`${id}.name`)}
                </span>
                <span className="font-mono text-xs text-graphite">0{i + 1}</span>
              </div>
              <span className="-mt-2 text-[15px] leading-relaxed text-graphite md:text-base">{ts(`${id}.long`)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Work */}
      <section id="work" className="container-page scroll-mt-6">
        <div className="flex flex-col gap-10 border-t border-hairline pb-16 pt-14 md:pb-[150px] md:pt-[110px]">
          <h2 className="font-display text-4xl md:text-[56px]">{t("workTitle")}</h2>
          <div className="flex flex-col gap-16 md:gap-24">
            {PROJECTS.map(({ key, name, url, Art }, i) => {
              const flip = i % 2 === 1; // alternate sides on large screens
              return (
                <a key={key} href={url} target="_blank" rel="noopener" className="group grid items-center gap-6 lg:grid-cols-12">
                  <div className={`relative h-[240px] overflow-hidden rounded-[18px] md:h-[420px] lg:col-span-7 ${flip ? "lg:order-2 lg:col-start-6" : ""}`}>
                    <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                      <Art />
                    </div>
                  </div>
                  <div className={`flex flex-col gap-4 lg:col-span-4 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`}>
                    <span className="eyebrow">{t(`${key}Eyebrow`)}</span>
                    <span className="font-display text-[32px] leading-[1.05] md:text-[44px]">{name}</span>
                    <span className="text-[17px] leading-relaxed text-graphite">{t(`${key}Text`)}</span>
                    <span className="pt-1.5 text-[15px] font-medium group-hover:text-signal">{t(`${key}Cta`)} ↗</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Approach */}
      <section id="approach" className="container-page scroll-mt-6">
        <div className="flex flex-col gap-12 border-t border-hairline pb-16 pt-14 md:gap-16 md:pb-[150px] md:pt-[110px]">
          <div className="flex flex-col gap-5">
            <p className="eyebrow">{t("approachEyebrow")}</p>
            <h2 className="font-display text-[38px] leading-[1.05] md:text-[64px]">{t("approachTitle")}</h2>
            <p className="max-w-[860px] font-display text-[20px] leading-[1.45] text-graphite md:text-[26px]">{t("approachLead")}</p>
          </div>
          <div className="grid gap-10 md:grid-cols-3 md:gap-12">
            {([1, 2, 3] as const).map((n) => (
              <div key={n} className="flex flex-col gap-3 border-t border-ink pt-6">
                <span className="font-mono text-xs uppercase text-graphite">{t(`step${n}Label`)}</span>
                <span className="text-xl font-medium">{t(`step${n}Title`)}</span>
                <span className="leading-relaxed text-graphite">{t(`step${n}Text`)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section id="contact" className="container-page pb-16 md:pb-[120px]">
        <div className="relative overflow-hidden rounded-2xl bg-night md:h-[460px] md:rounded-[22px]">
          <NightArt />
          <div className="relative flex h-full flex-col justify-between gap-8 p-7 text-[#F7F3EA] md:flex-row md:items-end md:p-20">
            <div className="flex max-w-[660px] flex-col gap-5">
              <h2 className="font-display text-[30px] leading-[1.1] md:text-[48px] md:leading-[1.08]">{t("ctaTitle")}</h2>
              <p className="text-[17px] leading-relaxed text-[#D3D8E8]">{t("ctaText")}</p>
            </div>
            <div className="flex w-full flex-col items-stretch gap-4 sm:w-auto sm:min-w-[240px]">
              <Link href="/start" className="rounded-lg bg-[#F7F3EA] px-6 py-[15px] text-center text-[15px] font-medium text-ink transition-opacity hover:opacity-90">
                {tn("start")}
              </Link>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/25 px-6 py-[13px] text-center font-mono text-[13px] text-[#E4E8F3] transition-colors hover:border-white/60 hover:text-white"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                  <path d="M2 4h12v8H2zM2 4l6 5 6-5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                {CONTACT_EMAIL}
              </a>
              <CallBack variant="dark" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
