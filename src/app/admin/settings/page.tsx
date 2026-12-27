import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { CheckField } from "@/admin/fields";
import { AdminFrame } from "@/admin/page-frame";
import { SaveForm } from "@/admin/save-form";
import styles from "@/admin/admin.module.css";
import { requireAdmin } from "@/auth/admin";
import { getDb } from "@/db/client";
import { setting } from "@/db/schema";
import { saveSetting } from "../actions";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <AdminFrame title="Settings">
      <Settings />
    </AdminFrame>
  );
}

async function Settings() {
  await requireAdmin();
  const [highlight] = await (
    await getDb()
  )
    .select()
    .from(setting)
    .where(eq(setting.name, "matched-highlight"));

  return (
    <section className={styles.block} aria-label="Highlighted text">
      <h2>Highlighted text</h2>
      <p>
        When a visitor selects words, the highlight takes a colour that stands out from the
        background. Turned off, it is yellow everywhere.
      </p>
      <SaveForm action={saveSetting}>
        <input type="hidden" name="name" value="matched-highlight" />
        <CheckField
          label="Match the highlight to the background"
          name="isOn"
          defaultChecked={highlight?.isOn ?? true}
        />
      </SaveForm>
    </section>
  );
}
