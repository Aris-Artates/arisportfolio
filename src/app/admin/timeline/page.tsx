import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { CheckField, Fold, SelectField, TextField } from "@/admin/fields";
import { AdminFrame } from "@/admin/page-frame";
import { SaveForm } from "@/admin/save-form";
import styles from "@/admin/admin.module.css";
import { requireAdmin } from "@/auth/admin";
import { getDb } from "@/db/client";
import { milestone, type Milestone } from "@/db/schema";
import { formatMonth } from "@/content/dates";
import { PHOTOS } from "@/images/photos";
import { deleteMilestone, saveMilestone } from "../actions";

export const metadata: Metadata = { title: "Timeline" };

const PHOTO_OPTIONS = {
  "": "None",
  ...Object.fromEntries(Object.entries(PHOTOS).map(([key, { alt }]) => [key, alt])),
};

export default function TimelinePage() {
  return (
    <AdminFrame title="Timeline">
      <Milestones />
    </AdminFrame>
  );
}

async function Milestones() {
  await requireAdmin();
  const milestones = await (
    await getDb()
  )
    .select()
    .from(milestone)
    .orderBy(asc(milestone.startedOn));

  return (
    <>
      <p className={styles.hint}>One screen for each entry, in order of start date.</p>
      {milestones.map((each) => (
        <Fold
          key={each.id}
          summary={
            <>
              {each.title}, {formatMonth(each.startedOn)}
              {!each.isPublished && <span className={styles.off}> (hidden)</span>}
            </>
          }
        >
          <MilestoneForm milestone={each} />
          <Fold summary="Delete" danger>
            <SaveForm action={deleteMilestone} submit={`Delete ${each.title}`}>
              <input type="hidden" name="id" value={each.id} />
              <CheckField label="Yes, delete it permanently" required />
            </SaveForm>
          </Fold>
        </Fold>
      ))}
      <h2>Add an entry</h2>
      <MilestoneForm />
    </>
  );
}

function MilestoneForm({ milestone: each }: { milestone?: Milestone }) {
  return (
    <SaveForm action={saveMilestone} submit={each ? "Save" : "Add entry"} clearOnSave={!each}>
      <input type="hidden" name="id" value={each?.id ?? ""} />
      <TextField label="Title" name="title" required maxLength={80} defaultValue={each?.title} />
      <TextField
        label="Start"
        name="startedOn"
        type="month"
        required
        pattern="\d{4}-\d{2}"
        placeholder="2025-09"
        defaultValue={each?.startedOn}
      />
      <TextField
        label="End"
        name="endedOn"
        type="month"
        pattern="\d{4}-\d{2}"
        placeholder="2026-02"
        defaultValue={each?.endedOn ?? ""}
        hint="Leave empty if it is still going."
      />
      <SelectField
        label="Photo"
        name="photo"
        defaultValue={each?.photo ?? ""}
        options={PHOTO_OPTIONS}
      />
      <TextField
        label="Summary"
        name="summary"
        multiline
        required
        maxLength={400}
        defaultValue={each?.summary}
      />
      <CheckField
        label="Show on the site"
        name="isPublished"
        defaultChecked={each?.isPublished ?? true}
      />
    </SaveForm>
  );
}
