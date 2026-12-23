export const SERVICE_IDS = [
  "apps",
  "ai",
  "automation",
  "integrations",
  "modernisation",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

/** Options offered in the "Start a project" form (services + "not sure"). */
export const FORM_OPTIONS = [...SERVICE_IDS, "unsure"] as const;
export type FormOption = (typeof FORM_OPTIONS)[number];

export const CONTACT_EMAIL = "hello@hantari.ro";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hantari.ro";

/** Social profiles (@hantari_ro), linked from the footer. */
export const SOCIAL = {
  instagram: "https://www.instagram.com/hantari_ro/",
  x: "https://x.com/hantari_ro",
} as const;
