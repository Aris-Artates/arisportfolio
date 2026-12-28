import type { Metadata } from "next";
import { CheckField, Fold, SelectField, TextField } from "@/admin/fields";
import { AdminFrame } from "@/admin/page-frame";
import { PictureField } from "@/admin/picture-field";
import { SaveForm } from "@/admin/save-form";
import styles from "@/admin/admin.module.css";
import { requireAdmin } from "@/auth/admin";
import { OWN_PHOTO } from "@/admin/validation";
import { listProjects, type ListedProject } from "@/content/projects";
import { getDb } from "@/db/client";
import type { ProjectColour } from "@/db/schema";
import { PROJECT_IMAGES } from "@/images/projects";
import { deleteProject, saveProject } from "../actions";

export const metadata: Metadata = { title: "Projects" };

const IMAGE_OPTIONS = {
  "": "None",
  [OWN_PHOTO]: "Your own photo",
  ...Object.fromEntries(Object.keys(PROJECT_IMAGES).map((key) => [key, key])),
};

const COLOUR_OPTIONS: Record<ProjectColour, string> = {
  paper: "Paper, like the page",
  yellow: "Yellow",
  red: "Red",
  green: "Green",
  black: "Black",
};

export default function ProjectsAdminPage() {
  return (
    <AdminFrame title="Projects">
      <Projects />
    </AdminFrame>
  );
}

async function Projects() {
  await requireAdmin();
  const projects = await listProjects(await getDb());

  return (
    <>
      <p className={styles.hint}>
        Drafts are marked off. A project appears on the site once it is active, lowest number first.
      </p>
      {projects.map((each) => (
        <Fold
          key={each.id}
          summary={
            <>
              {each.name}
              {!each.isActive && <span className={styles.off}> (off)</span>}
            </>
          }
        >
          <ProjectForm project={each} />
          <Fold summary="Delete" danger>
            <SaveForm action={deleteProject} submit={`Delete ${each.name}`}>
              <input type="hidden" name="id" value={each.id} />
              <CheckField label="Yes, delete it permanently" required />
            </SaveForm>
          </Fold>
        </Fold>
      ))}
      <h2>Add a project</h2>
      <ProjectForm total={projects.length} />
    </>
  );
}

function ProjectForm({ project: each, total }: { project?: ListedProject; total?: number }) {
  const picture = each?.pictureId ? OWN_PHOTO : (each?.image ?? "");
  return (
    <SaveForm action={saveProject} submit={each ? "Save" : "Add project"} clearOnSave={!each}>
      <input type="hidden" name="id" value={each?.id ?? ""} />
      <TextField label="Name" name="name" required maxLength={60} defaultValue={each?.name} />
      <TextField
        label="Order"
        name="position"
        type="number"
        min={0}
        max={999}
        required
        defaultValue={each?.position ?? 10}
        hint="Lower numbers come first."
      />
      <TextField label="Status" name="stage" required maxLength={40} defaultValue={each?.stage} />
      <TextField
        label="Made with"
        name="stack"
        required
        maxLength={120}
        defaultValue={each?.stack}
      />
      <TextField
        label="Demo link"
        name="demoUrl"
        type="url"
        placeholder="https://"
        defaultValue={each?.demoUrl ?? ""}
      />
      <TextField
        label="Source link"
        name="repoUrl"
        type="url"
        placeholder="https://"
        defaultValue={each?.repoUrl ?? ""}
      />
      <SelectField
        label="Background colour"
        name="colour"
        defaultValue={each?.colour ?? "paper"}
        options={COLOUR_OPTIONS}
      />
      {/* A saved photo or a new project starts this field again, so nothing is sent twice. */}
      <PictureField
        key={each?.pictureId ?? each?.image ?? total}
        options={IMAGE_OPTIONS}
        own={OWN_PHOTO}
        choice={picture}
        saved={each?.picture ?? null}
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
        label="Active: show on the site"
        name="isActive"
        defaultChecked={each?.isActive ?? false}
      />
    </SaveForm>
  );
}
