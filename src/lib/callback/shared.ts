/** Shared by the "Get a call back" form (client) and its server action. */
export const CALLBACK_SLOTS = ["morning", "afternoon", "evening"] as const;
export type CallbackSlot = (typeof CALLBACK_SLOTS)[number];

export type CallbackState =
  | { status: "idle" }
  | { status: "error"; fields: ("name" | "phone")[]; form?: "generic" }
  | { status: "ok"; name: string; slot?: CallbackSlot };

export type CallbackRequest = { name: string; phone: string; slot?: CallbackSlot; locale: "en" | "ro" | "es" | "de"; conversationId?: string };
