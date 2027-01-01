import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SERVICE_IDS, CONTACT_EMAIL, SOCIAL } from "@/lib/services";
import { Copyright } from "./Copyright";
import { Wordmark } from "./Logo";

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");
  const ts = useTranslations("services");

  return (
    <footer className="container-page">
      <div className="flex flex-col gap-12 border-t border-hairline pb-12 pt-14">
        <div className="flex flex-col justify-between gap-12 lg:flex-row">
          <div className="flex flex-col gap-3.5">
            <Wordmark small />
            <span className="text-sm text-graphite">{t("tagline")}</span>
            <span className="flex items-center gap-2.5 pt-2 text-sm text-graphite">
              <span className="h-0.5 w-[22px] bg-signal" aria-hidden />
              {t("ethos")}
            </span>
            <div className="flex items-center gap-2 pt-3">
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("instagram")}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-hairline transition-colors hover:border-ink"
              >
                {/* Instagram glyph from Meta's brand pack, unmodified */}
                <Image src="/social/instagram.png" alt="" width={20} height={20} />
              </a>
              <a
                href={SOCIAL.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("x")}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-hairline transition-colors hover:border-ink"
              >
                {/* X logo from X's brand pack, in black */}
                <svg width="17" height="17" viewBox="0 0 1200 1227" aria-hidden>
                  <path
                    fill="#000"
                    d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z"
                  />
                </svg>
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3 sm:gap-24">
            <div className="flex flex-col gap-2.5">
              <span className="eyebrow pb-1 !text-[11px]">{t("services")}</span>
              {SERVICE_IDS.map((id) => (
                <Link key={id} href={`/services/${id}`} className="hover:text-signal">
                  {ts(`${id}.name`)}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="eyebrow pb-1 !text-[11px]">{t("studio")}</span>
              <Link href="/#work" className="hover:text-signal">{tn("work")}</Link>
              <Link href="/#approach" className="hover:text-signal">{tn("approach")}</Link>
              <Link href="/about" className="hover:text-signal">{tn("about")}</Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="eyebrow pb-1 !text-[11px]">{t("contact")}</span>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-signal">{CONTACT_EMAIL}</a>
              <Link href="/start" className="hover:text-signal">{tn("start")}</Link>
            </div>
          </div>
        </div>
        <div className="flex justify-between gap-6 border-t border-hairline pt-6 text-[13px] text-graphite">
          {/* Add the legal entity (name · CUI · Reg. Com.) here once the company is registered. */}
          <Copyright builtIn={new Date().getFullYear()} />
          <Link href="/privacy" className="hover:text-ink">{t("privacy")}</Link>
        </div>
      </div>
    </footer>
  );
}
