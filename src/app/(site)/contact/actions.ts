"use server";

import { headers } from "next/headers";
import { sendContactEmail } from "@/contact/email";
import { submitContact, type ContactResult } from "@/contact/submit";
import { getDb } from "@/db/client";
import { env } from "@/env/server";

export async function sendMessage(
  _previous: ContactResult | null,
  form: FormData,
): Promise<ContactResult> {
  try {
    const forwarded = (await headers()).get("x-forwarded-for");
    return await submitContact(form, {
      db: await getDb(),
      ip: forwarded?.split(",")[0].trim() || "unknown",
      secret: env.BETTER_AUTH_SECRET,
      send: sendContactEmail,
    });
  } catch (error) {
    console.error("Contact message not saved", error instanceof Error ? error.name : error);
    return { ok: false, reason: "unavailable" };
  }
}
