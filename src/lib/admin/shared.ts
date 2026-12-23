/** Shared by the admin pages and their server actions. */
export const STATUSES = ["new", "contacted", "proposal", "won", "lost"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = { new: "New", contacted: "Contacted", proposal: "Proposal", won: "Won", lost: "Lost" };
export const SOURCE_LABELS: Record<string, string> = { project: "Start a project", callback: "Call back", ada: "Ada", manual: "Added by hand" };
export const SLOT_LABELS: Record<string, string> = { morning: "Best time: morning", afternoon: "Best time: afternoon", evening: "Best time: evening" };
export const LOCALE_LABELS: Record<string, string> = { en: "English", ro: "Romanian", es: "Spanish", de: "German" };

export const MIN_PASSWORD = 12;

export type FormState = { status: "idle" } | { status: "sent"; email: string } | { status: "error"; message: string };

const TZ = "Europe/Bucharest";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });

/** 10:42 · Yesterday, 17:20 · 18 Dec, 14:10 */
export function when(date: Date) {
  const time = date.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
  if (dayKey(date) === dayKey(new Date())) return `Today, ${time}`;
  if (dayKey(date) === dayKey(new Date(Date.now() - 86_400_000))) return `Yesterday, ${time}`;
  const sameYear = dayKey(date).slice(0, 4) === dayKey(new Date()).slice(0, 4);
  return `${date.toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })}, ${time}`;
}

export const day = (date: Date) => date.toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });
