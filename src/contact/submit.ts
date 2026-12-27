import { createHmac } from "node:crypto";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { z } from "zod";
import { message, routeStatus } from "@/db/schema";
import type { Db } from "@/db/seed";
import type { Delivery } from "./email";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const HOURLY_LIMIT = 3;
const MIN_FILL_MS = 2500;
export const RETENTION_DAYS = 90;

const inputSchema = z.object({
  // One line only, since the name goes into the email subject.
  name: z
    .string()
    .trim()
    .min(1, "Enter a name.")
    .max(100, "Use 100 characters or fewer.")
    .regex(/^[^\r\n]*$/, "Use a single line."),
  email: z.email("Enter an email address, like name@example.com.").max(200),
  body: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(4000, "Use 4,000 characters or fewer."),
});

export type ContactField = keyof z.infer<typeof inputSchema>;
export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      reason: "invalid" | "automated" | "limit" | "closed" | "unavailable";
      errors?: Partial<Record<ContactField, string>>;
    };

export async function submitContact(
  form: FormData,
  context: {
    db: Db;
    ip: string;
    secret: string;
    now?: Date;
    send: (input: z.infer<typeof inputSchema>) => Promise<Delivery>;
  },
): Promise<ContactResult> {
  const { db, ip, secret, send, now = new Date() } = context;

  const [status] = await db.select().from(routeStatus).where(eq(routeStatus.route, "/contact"));
  if (status?.state === "maintenance") return { ok: false, reason: "closed" };

  const startedAt = Number(form.get("startedAt"));
  const tooFast = startedAt > 0 && now.getTime() - startedAt < MIN_FILL_MS;
  if (form.get("website") || tooFast) return { ok: false, reason: "automated" };

  const parsed = inputSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    body: form.get("body"),
  });
  if (!parsed.success) {
    const errors: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as ContactField] ??= issue.message;
    }
    return { ok: false, reason: "invalid", errors };
  }

  // The day is part of the hash, so a sender can't be followed over time.
  const senderHash = createHmac("sha256", secret)
    .update(`${ip}|${now.toISOString().slice(0, 10)}`)
    .digest("hex");
  const [recent] = await db
    .select({ total: count() })
    .from(message)
    .where(
      and(
        eq(message.senderHash, senderHash),
        gt(message.createdAt, new Date(now.getTime() - HOUR)),
      ),
    );
  if (recent.total >= HOURLY_LIMIT) return { ok: false, reason: "limit" };

  // Saved before sending, so a failed email never loses a message.
  const [saved] = await db
    .insert(message)
    .values({ ...parsed.data, senderHash, createdAt: now })
    .returning({ id: message.id });
  const delivery = await send(parsed.data);
  await db.update(message).set({ delivery }).where(eq(message.id, saved.id));

  return { ok: true };
}

export async function purgeOldMessages(db: Db, now = new Date()) {
  const cutoff = new Date(now.getTime() - RETENTION_DAYS * DAY);
  const removed = await db
    .delete(message)
    .where(lt(message.createdAt, cutoff))
    .returning({ id: message.id });
  return removed.length;
}
