import "server-only";
import { env } from "@/env/server";

export type Delivery = "sent" | "failed" | "off";

export async function sendContactEmail(message: {
  name: string;
  email: string;
  body: string;
}): Promise<Delivery> {
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) return "off";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: env.CONTACT_EMAIL,
        reply_to: message.email,
        subject: `Website message from ${message.name}`,
        text: `${message.body}\n\n${message.name}\n${message.email}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return "sent";
    console.error(`Contact email rejected with status ${response.status}`);
  } catch (error) {
    console.error("Contact email failed", error instanceof Error ? error.name : error);
  }
  return "failed";
}
