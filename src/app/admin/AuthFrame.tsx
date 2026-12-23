import { AdaSphere } from "@/components/AdaSphere";
import { HMark } from "@/components/Logo";

/** The page around every sign-in form: the form on paper, Ada on the night-blue side. */
export function AuthFrame({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16 lg:py-10">
        {/* A plain link: the website and the panel are separate pages */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="Hantari website" className="flex items-center gap-3 self-start text-[15px] font-medium tracking-[0.22em]">
          <HMark className="h-6 w-auto" />
          HANTARI
        </a>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-14">
          <h1 className="font-display text-[44px] leading-[1.05] tracking-[-0.015em]">{title}</h1>
          <p className="mt-3 text-graphite">{intro}</p>
          <div className="mt-8">{children}</div>
        </main>
      </div>
      <div className="hidden p-4 pl-0 lg:block">
        <div className="flex h-full flex-col items-center justify-center gap-10 rounded-[22px] bg-[linear-gradient(200deg,#1A2A66_0%,#0F1838_45%,#0B1122_100%)] p-12 text-center text-[#F4F2ED]">
          <AdaSphere size={300} dark />
          <p className="max-w-[400px] text-balance font-display text-[34px] leading-[1.15]">Every conversation, lead and open question in one place.</p>
        </div>
      </div>
    </div>
  );
}
