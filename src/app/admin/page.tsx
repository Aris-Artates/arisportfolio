import { desc } from "drizzle-orm";
import { CheckField, Fold, SelectField, TextField } from "@/admin/fields";
import { AdminFrame } from "@/admin/page-frame";
import { SaveForm } from "@/admin/save-form";
import styles from "@/admin/admin.module.css";
import { requireAdmin } from "@/auth/admin";
import { ROUTE_NAMES } from "@/content/routes";
import { getDb } from "@/db/client";
import { message, routeStatus, ROUTES } from "@/db/schema";
import { env } from "@/env/server";
import { deleteMessage, saveRoute } from "./actions";

const received = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const DELIVERY = {
  sent: "Emailed",
  failed: "Email failed, saved here only",
  off: "Email is not set up, saved here only",
  pending: "Email not confirmed, saved here",
} as const;

export default function AdminPage() {
  return (
    <AdminFrame title="Overview">
      <Overview />
    </AdminFrame>
  );
}

async function Overview() {
  await requireAdmin();
  const db = await getDb();
  const [statuses, messages] = await Promise.all([
    db.select().from(routeStatus),
    db.select().from(message).orderBy(desc(message.createdAt)).limit(50),
  ]);

  return (
    <>
      <h2>Pages</h2>
      {ROUTES.map((route) => {
        const status = statuses.find((each) => each.route === route);
        const offline = status?.state === "maintenance";
        return (
          <section key={route} className={styles.block} aria-label={ROUTE_NAMES[route]}>
            <h3>{ROUTE_NAMES[route]}</h3>
            <p className={offline ? styles.off : undefined}>
              {offline ? "Offline: visitors see the maintenance page." : "Live."}
            </p>
            <SaveForm action={saveRoute}>
              <input type="hidden" name="route" value={route} />
              <SelectField
                label="Status"
                name="state"
                defaultValue={status?.state}
                options={{ live: "Live", maintenance: "Offline for maintenance" }}
              />
              <TextField
                label="Expected back"
                name="expectedBack"
                type="date"
                defaultValue={status?.expectedBack ?? ""}
                hint="Optional. Shown on the maintenance page."
              />
              <TextField
                label="Note to visitors"
                name="note"
                multiline
                maxLength={300}
                defaultValue={status?.note ?? ""}
                hint="Optional. Leave empty for the standard text."
              />
            </SaveForm>
          </section>
        );
      })}

      <h2>Messages</h2>
      {!env.RESEND_API_KEY && (
        <p className={styles.off}>
          Email is not set up, so messages only appear here. Add RESEND_API_KEY and CONTACT_FROM to
          turn it on.
        </p>
      )}
      {messages.length === 0 && <p className={styles.empty}>No messages yet.</p>}
      {messages.map((each) => (
        <article key={each.id} className={`${styles.block} ${styles.message}`}>
          <h3>{each.name}</h3>
          <p className={styles.hint}>
            <a href={`mailto:${each.email}`}>{each.email}</a>, {received.format(each.createdAt)}.{" "}
            {DELIVERY[each.delivery]}.
          </p>
          <p>{each.body}</p>
          <Fold summary="Delete" danger>
            <SaveForm action={deleteMessage} submit="Delete this message">
              <input type="hidden" name="id" value={each.id} />
              <CheckField label="Yes, delete it permanently" required />
            </SaveForm>
          </Fold>
        </article>
      ))}
    </>
  );
}
