import { timingSafeEqual } from "node:crypto";
import { purgeOldMessages } from "@/contact/submit";
import { getDb } from "@/db/client";
import { env } from "@/env/server";

const matches = (given: string, expected: string) => {
  const [a, b] = [Buffer.from(given), Buffer.from(expected)];
  return a.length === b.length && timingSafeEqual(a, b);
};

export async function GET(request: Request) {
  const given = request.headers.get("authorization") ?? "";
  if (!env.CRON_SECRET || !matches(given, `Bearer ${env.CRON_SECRET}`)) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json({ removed: await purgeOldMessages(await getDb()) });
}
