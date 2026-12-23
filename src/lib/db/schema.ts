import { boolean, index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/** Every request: "Start a project", the call-back form, Ada, or one added by hand. The database is the source of truth — emails can fail, leads must not. */
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  locale: text("locale").notNull(),
  services: text("services").array().notNull(),
  description: text("description"),
  tools: text("tools"),
  timeline: text("timeline"),
  budget: text("budget"),
  name: text("name").notNull(),
  email: text("email"),
  company: text("company"),
  phone: text("phone"),
  replyLang: text("reply_lang").notNull(),
  /** new → contacted → proposal → won / lost */
  status: text("status").notNull().default("new"),
  ownerEmailSent: boolean("owner_email_sent").notNull().default(false),
  customerEmailSent: boolean("customer_email_sent").notNull().default(false),
  /** project (form) · callback (form) · ada (chat) · manual (added in the panel) */
  source: text("source").notNull().default("project"),
  /** Best time to call: morning, afternoon, evening */
  callSlot: text("call_slot"),
  /** Free text, edited in the admin panel */
  nextStep: text("next_step"),
});

export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;

/** A chat with Ada. Deleted after 90 days, or after 24 months when it became a lead. */
export const conversations = pgTable(
  "ada_conversations",
  {
    id: text("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    locale: text("locale").notNull(),
    /** Keyed hash of the IP address that changes every day: enough to limit abuse, not to identify anyone. */
    visitor: text("visitor").notNull(),
    summary: text("summary"),
    leadId: integer("lead_id").references(() => leads.id, { onDelete: "set null" }),
  },
  (t) => [index("ada_conversations_updated_idx").on(t.updatedAt), index("ada_conversations_visitor_idx").on(t.visitor)],
);

export const messages = pgTable(
  "ada_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    role: text("role").$type<"user" | "assistant">().notNull(),
    content: text("content").notNull(),
    /** The call-back form was shown under this reply */
    form: boolean("form").notNull().default(false),
  },
  (t) => [index("ada_messages_conversation_idx").on(t.conversationId)],
);

/** What Ada couldn't answer. Once Ben writes an answer, it becomes part of what she knows. */
export const questions = pgTable("ada_questions", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  conversationId: text("conversation_id").references(() => conversations.id, { onDelete: "set null" }),
  question: text("question").notNull(),
  answer: text("answer"),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
});

/** Who can sign in to the admin panel. Only a salted hash of the password is stored. */
export const adminUsers = pgTable("admin_users", {
  email: text("email").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Recent sign-in attempts, to slow down guessing. Deleted after a day. */
export const adminAttempts = pgTable(
  "admin_attempts",
  {
    id: serial("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    email: text("email").notNull(),
    visitor: text("visitor").notNull(),
  },
  (t) => [index("admin_attempts_created_idx").on(t.createdAt)],
);

/** One-time links to choose a password for the admin panel. Only a hash of the token is stored. */
export const adminLogins = pgTable("admin_logins", {
  tokenHash: text("token_hash").primaryKey(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
