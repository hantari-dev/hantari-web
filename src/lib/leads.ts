import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { leads } from "@/lib/db/schema";

/** Saves a request and gives it its reference. Returns null when there is no database (local dev). */
export async function insertLead(values: Omit<typeof leads.$inferInsert, "reference">) {
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .insert(leads)
    .values({ ...values, reference: `tmp-${crypto.randomUUID()}` })
    .returning({ id: leads.id });
  const reference = `HNT-${new Date().getFullYear()}-${String(row.id).padStart(4, "0")}`;
  await db.update(leads).set({ reference }).where(eq(leads.id, row.id));
  return { id: row.id, reference };
}
