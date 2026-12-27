import type { Metadata } from "next";
import { CheckField, TextField } from "@/admin/fields";
import { AdminFrame } from "@/admin/page-frame";
import { SaveForm } from "@/admin/save-form";
import styles from "@/admin/admin.module.css";
import { requireAdmin } from "@/auth/admin";
import { getDb } from "@/db/client";
import { contactLink, LINK_KINDS } from "@/db/schema";
import { saveLink } from "../actions";

export const metadata: Metadata = { title: "Links" };

const NAMES = { email: "Email", github: "GitHub", linkedin: "LinkedIn", facebook: "Facebook" };

export default function LinksPage() {
  return (
    <AdminFrame title="Links">
      <Links />
    </AdminFrame>
  );
}

async function Links() {
  await requireAdmin();
  const links = await (await getDb()).select().from(contactLink);

  return (
    <>
      <p className={styles.hint}>
        This changes what visitors see. Form messages go to the address in the CONTACT_EMAIL
        setting.
      </p>
      {LINK_KINDS.map((kind) => {
        const link = links.find((each) => each.kind === kind);
        return (
          <section key={kind} className={styles.block} aria-label={NAMES[kind]}>
            <SaveForm action={saveLink}>
              <input type="hidden" name="kind" value={kind} />
              <TextField
                label={NAMES[kind]}
                name="value"
                type={kind === "email" ? "email" : "url"}
                required
                defaultValue={link?.value}
              />
              <CheckField
                label="Show on the site"
                name="isVisible"
                defaultChecked={link?.isVisible ?? false}
              />
            </SaveForm>
          </section>
        );
      })}
    </>
  );
}
