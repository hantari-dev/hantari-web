"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LANG_NAMES, routing, type Locale } from "@/i18n/routing";
import { SERVICE_IDS } from "@/lib/services";
import { AnimatedMark } from "./AnimatedMark";
import { HMark } from "./Logo";
import { AskAda } from "./AskAda";
import { CallBack } from "./CallBack";
import { SERVICE_ART } from "./art/serviceArt";
import type { ServiceId } from "@/lib/services";

type MenuId = "services" | "studio" | "lang" | null;


function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden
      className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M2 3.5L5 6.5L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function Globe() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M1.5 8H14.5M8 1.5C10 3.5 10.8 5.8 10.8 8S10 12.5 8 14.5C6 12.5 5.2 10.2 5.2 8S6 3.5 8 1.5Z" />
      </g>
    </svg>
  );
}

// Page scrolled past the top? (drives the sticky header's compact state)
function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
const getScrolled = () => window.scrollY > 24;
const getScrolledServer = () => false;

const panel =
  "absolute top-full z-40 mt-2 rounded-[14px] border border-hairline bg-paper-raised font-normal shadow-[0_18px_40px_rgba(25,26,28,0.10)]";

/** `ada`: whether the AI assistant is set up; without it her button isn't shown. */
export function Header({ ada }: { ada: boolean }) {
  const t = useTranslations("nav");
  const ts = useTranslations("services");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<MenuId>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigatingRef = useRef(false);
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getScrolledServer);

  // Close menus when the route changes (render-time adjustment, no effect needed)
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(null);
    setMobileOpen(false);
  }
  // …and when any link inside a menu is clicked (covers same-page #anchors)
  const closeOnLink = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) {
      navigatingRef.current = true;
      setOpen(null);
      setMobileOpen(false);
    }
  };

  // Escape + click outside
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
      }
    }
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Freeze the page while the mobile menu is open. Pinning <body> with position: fixed is the
  // only lock iOS Safari reliably respects (overflow: hidden alone still lets the page scroll,
  // especially at the very bottom). The scroll position is restored on close — unless a menu
  // link was tapped, in which case the navigation decides where the new page starts.
  useEffect(() => {
    if (!mobileOpen) return;
    const y = window.scrollY;
    const body = document.body.style;
    const html = document.documentElement.style;
    body.position = "fixed";
    body.top = `-${y}px`;
    body.left = "0";
    body.right = "0";
    body.width = "100%";
    html.overflow = "hidden";
    navigatingRef.current = false;
    return () => {
      body.position = body.top = body.left = body.right = body.width = "";
      html.overflow = "";
      if (!navigatingRef.current) window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [mobileOpen]);

  const hoverOpen = (id: MenuId) => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(id);
  };
  const hoverClose = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 260);
  };
  const toggle = (id: MenuId) => () => setOpen((cur) => (cur === id ? null : id));

  const switchLocale = (next: Locale) => {
    navigatingRef.current = true;
    setOpen(null);
    setMobileOpen(false);
    router.replace(pathname, { locale: next });
  };

  const trigger = (id: Exclude<MenuId, null>) =>
    `flex items-center gap-1.5 py-2.5 transition-colors hover:text-signal ${open === id ? "text-signal" : ""}`;

  return (
    <>
    {/* A floating bar: the page scrolls behind it, and stays clickable on either side of it */}
    <header className="pointer-events-none sticky top-0 z-30 px-3 pt-3 md:px-6 lg:pt-4">
      <div
        className={`pointer-events-auto relative mx-auto flex h-[60px] max-w-[1160px] items-center justify-between rounded-xl border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300 lg:h-[66px] lg:pl-5 lg:pr-[11px] ${
          scrolled ? "border-hairline bg-white/95 shadow-[0_14px_36px_-16px_rgba(25,26,28,0.28)] backdrop-blur-md" : "border-hairline/70 bg-white"
        }`}
      >
        <Link href="/" aria-label={t("home")} className="flex items-center text-ink">
          <AnimatedMark>
            {/* The divider and the name collapse into the H once you scroll */}
            <span
              aria-hidden={scrolled}
              className={`overflow-hidden transition-[max-width,opacity] duration-500 max-[359px]:hidden ease-out ${scrolled ? "max-w-0 opacity-0" : "max-w-[170px] opacity-100"}`}
            >
              <span className="bridge-logo-name flex items-center whitespace-nowrap text-[15px] font-medium tracking-[0.2em]">
                <span className="mx-3 h-7 w-px bg-ink/25" />
                HANTARI
              </span>
            </span>
          </AnimatedMark>
        </Link>

        {/* Desktop navigation */}
        <nav ref={navRef} aria-label="Main" onClick={closeOnLink} className="hidden items-center gap-6 text-[15px] font-medium lg:flex xl:gap-7">
          <div onMouseEnter={hoverOpen("services")} onMouseLeave={hoverClose}>
            <button
              type="button"
              className={trigger("services")}
              aria-expanded={open === "services"}
              aria-controls="menu-services"
              onClick={toggle("services")}
            >
              {t("services")}
              <Chevron open={open === "services"} />
            </button>
            {open === "services" && <ServicesMenu />}
          </div>

          <Link href="/#work" className="py-2.5 transition-colors hover:text-signal">
            {t("work")}
          </Link>

          <div className="relative" onMouseEnter={hoverOpen("studio")} onMouseLeave={hoverClose}>
            <button
              type="button"
              className={trigger("studio")}
              aria-expanded={open === "studio"}
              aria-controls="menu-studio"
              onClick={toggle("studio")}
            >
              {t("studio")}
              <Chevron open={open === "studio"} />
            </button>
            {open === "studio" && (
              <div id="menu-studio" className={`${panel} !mt-[18px] left-1/2 flex w-[320px] -translate-x-1/2 flex-col p-4`}>
                {[
                  { href: "/about", label: t("about"), line: t("aboutLine") },
                  { href: "/#approach", label: t("approach"), line: t("approachLine") },
                  { href: "/start", label: t("contact"), line: t("contactLine") },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col gap-0.5 rounded-lg p-3 transition-colors hover:bg-[#F1EFE9]"
                  >
                    <span className="font-medium group-hover:text-signal">{item.label}</span>
                    <span className="text-[13px] text-graphite">{item.line}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              className={`${trigger("lang")} text-sm`}
              aria-expanded={open === "lang"}
              aria-label={`${t("language")}: ${LANG_NAMES[locale]}`}
              onClick={toggle("lang")}
            >
              <Globe />
              <span className="uppercase">{locale}</span>
              <Chevron open={open === "lang"} />
            </button>
            {open === "lang" && (
              <div className={`${panel} !mt-[18px] -right-2 flex w-[180px] flex-col p-2`}>
                {routing.locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    lang={l}
                    onClick={() => switchLocale(l)}
                    className={`flex justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#F1EFE9] ${l === locale ? "bg-[#F1EFE9]" : ""}`}
                  >
                    {LANG_NAMES[l]}
                    {l === locale && <span aria-hidden>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {ada && <AskAda variant="header" />}
            <CallBack variant="header" />
            <Link
              href="/start"
              className="flex h-[42px] items-center whitespace-nowrap rounded-lg bg-signal px-5 text-sm font-medium text-white transition-colors hover:bg-[#233C99]"
            >
              {t("start")}
            </Link>
          </div>
        </nav>

        {/* Mobile: Ada, call-back and menu buttons */}
        <div className="flex items-center gap-1 lg:hidden">
        {ada && <AskAda variant="mobile" />}
        <CallBack variant="mobile" />
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center"
          aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M3 3L17 17M17 3L3 17" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          ) : (
            <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden>
              <path d="M0 1H22M0 7H22M0 13H22" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          )}
        </button>
        </div>
      </div>
    </header>

      {/* Mobile menu: a full-screen layer with its own top bar, independent of the page header */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper lg:hidden" role="dialog" aria-modal="true" aria-label={t("menu")}>
          <div className="px-3 pt-3 md:px-6">
            <div className="flex h-[60px] items-center justify-between rounded-xl border border-hairline bg-white pl-4 pr-2">
              <Link href="/" aria-label={t("home")} onClick={closeOnLink} className="flex items-center text-ink">
                <HMark className="h-[26px] w-auto shrink-0" />
                <span className="mx-3 h-7 w-px bg-ink/25" />
                <span className="text-[15px] font-medium tracking-[0.2em]">HANTARI</span>
              </Link>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center"
                aria-label={t("closeMenu")}
                onClick={() => setMobileOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                  <path d="M3 3L17 17M17 3L3 17" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
          </div>
          <div onClick={closeOnLink} className="flex-1 overflow-y-auto overscroll-contain">
          <div className="container-page flex flex-col gap-8 pb-12 pt-6">
            <div className="flex flex-col">
              <p className="eyebrow pb-2 !text-[11px]">{t("services")}</p>
              {SERVICE_IDS.map((id) => (
                <Link
                  key={id}
                  href={`/services/${id}`}
                  className="border-b border-hairline py-3.5 font-display text-[22px]"
                >
                  {ts(`${id}.name`)}
                </Link>
              ))}
            </div>
            <div className="flex flex-col">
              <p className="eyebrow pb-2 !text-[11px]">{t("studio")}</p>
              <Link href="/#work" className="border-b border-hairline py-3.5 font-display text-[22px]">{t("work")}</Link>
              <Link href="/about" className="border-b border-hairline py-3.5 font-display text-[22px]">{t("about")}</Link>
              <Link href="/#approach" className="border-b border-hairline py-3.5 font-display text-[22px]">{t("approach")}</Link>
            </div>
            <div className="flex gap-2" role="group" aria-label={t("language")}>
              {routing.locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  lang={l}
                  onClick={() => switchLocale(l)}
                  aria-pressed={l === locale}
                  className={`rounded-lg border px-4 py-2.5 text-sm ${l === locale ? "border-ink bg-ink text-paper" : "border-hairline"}`}
                >
                  {LANG_NAMES[l]}
                </button>
              ))}
            </div>
            <Link href="/start" className="rounded-lg bg-ink px-5 py-4 text-center font-medium text-paper">
              {t("start")}
            </Link>
          </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Desktop services dropdown. Hovering (or focusing) a service plays that service's illustration
 * in the right-hand panel; it opens on the first service. The panel keeps the last service shown,
 * so moving the pointer across to it doesn't reset it.
 */
function ServicesMenu() {
  const t = useTranslations("nav");
  const ts = useTranslations("services");
  const [active, setActive] = useState<ServiceId>(SERVICE_IDS[0]);
  const Art = SERVICE_ART[active];

  return (
    <div id="menu-services" className={`${panel} left-1/2 grid w-[min(780px,calc(100vw-32px))] -translate-x-1/2 grid-cols-3 overflow-hidden`}>
      <div className="col-span-2 flex flex-col gap-1 p-7 pb-6">
        <p className="eyebrow px-3 pb-2.5 !text-[11px]">{t("whatWeDo")}</p>
        {SERVICE_IDS.map((id, i) => (
          <Link
            key={id}
            href={`/services/${id}`}
            onMouseEnter={() => setActive(id)}
            onFocus={() => setActive(id)}
            className={`group flex gap-4 rounded-lg p-3 transition-colors hover:bg-[#F1EFE9] ${active === id ? "bg-[#F1EFE9]" : ""}`}
          >
            <span className="pt-1 font-mono text-[11px] text-graphite">0{i + 1}</span>
            <span className="flex flex-col gap-0.5">
              <span className={`font-medium group-hover:text-signal ${active === id ? "text-signal" : "text-ink"}`}>{ts(`${id}.name`)}</span>
              <span className="text-[13px] text-graphite">{ts(`${id}.line`)}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="relative min-h-[400px] overflow-hidden bg-[#1A2446] text-paper">
        {/* key = service: switching remounts the art, so its animation plays from the start */}
        <div key={active} className="menu-preview absolute inset-0 flex flex-col">
          <div data-inview="" className="relative h-[220px] shrink-0 overflow-hidden">
            <Art />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-6">
            <span className="font-mono text-[11px] text-[#9AA3C2]">0{SERVICE_IDS.indexOf(active) + 1}</span>
            <p className="font-display text-[22px] leading-tight">{ts(`${active}.name`)}</p>
            <p className="text-[13px] leading-relaxed text-[#C9CEDD]">{ts(`${active}.long`)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
