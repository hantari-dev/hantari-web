import "server-only";

/** Ada answers only when everything she needs is set up. Without it, her button isn't shown. */
export const adaConfigured = () =>
  Boolean(process.env.ANTHROPIC_API_KEY && process.env.DATABASE_URL && process.env.AUTH_SECRET);

export const ADA_MODEL = process.env.ADA_MODEL || "claude-haiku-5-5";

export const LIMITS = {
  /** Characters in one message */
  messageChars: 1000,
  /** Visitor messages in one chat */
  perConversation: 30,
  /** Visitor messages per person per day */
  perVisitorDay: 60,
  /** Visitor messages on the whole site per day: a brake on costs */
  perSiteDay: Number(process.env.ADA_DAILY_LIMIT) || 500,
} as const;

export const KEEP_CHAT_DAYS = 90;
export const KEEP_LEAD_DAYS = 730;
