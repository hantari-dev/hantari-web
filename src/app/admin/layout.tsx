import type { Metadata } from "next";
import "@fontsource/newsreader/400.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Admin · Hantari", template: "%s · Hantari admin" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** The admin panel is separate from the website: no languages, its own page frame, never in search results. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper text-[15px] leading-normal text-ink antialiased">{children}</body>
    </html>
  );
}
