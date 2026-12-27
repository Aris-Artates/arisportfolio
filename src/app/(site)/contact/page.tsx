import type { Metadata } from "next";
import { Maintenance } from "@/components/maintenance";
import { Things } from "@/components/things";
import { getRouteStatus } from "@/content/queries";
import { env } from "@/env/server";
import { ContactForm } from "./contact-form";
import styles from "./contact.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const status = await getRouteStatus("/contact");
  return {
    title: "Contact",
    description: "Send a message to Aris Artates, or find other ways to get in touch.",
    ...(status?.state === "maintenance" && { robots: { index: false } }),
  };
}

export default async function ContactPage() {
  const status = await getRouteStatus("/contact");
  if (status?.state === "maintenance") return <Maintenance status={status} />;

  return (
    <div className={styles.page} data-tone="green">
      <Things set="desk" className={styles.things} />
      <div className={styles.intro}>
        <h1>Contact</h1>
        <p>Write to Aris Artates here. The reply comes by email.</p>
      </div>
      <ContactForm email={env.CONTACT_EMAIL} />
    </div>
  );
}
