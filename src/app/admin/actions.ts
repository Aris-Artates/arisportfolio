"use server";

import { eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { adminPath } from "@/admin/path";
import {
  idInput,
  linkInput,
  milestoneInput,
  projectInput,
  routeInput,
  settingInput,
} from "@/admin/validation";
import { requireAdmin } from "@/auth/admin";
import { getAuth } from "@/auth/auth";
import { storeProject } from "@/content/projects";
import { getDb } from "@/db/client";
import { contactLink, message, milestone, project, routeStatus, setting } from "@/db/schema";
import { env } from "@/env/server";

export type SaveResult = { ok: boolean; message: string } | null;

const FIELD_NAMES: Record<string, string> = {
  startedOn: "Start",
  endedOn: "End",
  repoUrl: "Source link",
  demoUrl: "Demo link",
  expectedBack: "Expected back",
  photoAlt: "Photo description",
  value: "Address",
};

/** Checks permission and input, then writes. A text returned by `write` is a problem to show. */
async function save<T extends z.ZodType>(
  schema: T,
  form: FormData,
  write: (input: z.output<T>) => Promise<unknown>,
  tag?: string,
): Promise<SaveResult> {
  await requireAdmin();

  const parsed = await schema.safeParseAsync(Object.fromEntries(form));
  if (!parsed.success) {
    const problems = parsed.error.issues.map(({ path, message: reason }) => {
      const key = String(path[0]);
      return `${FIELD_NAMES[key] ?? key[0].toUpperCase() + key.slice(1)}: ${reason}`;
    });
    return { ok: false, message: `Not saved. ${problems.join(" ")}` };
  }

  try {
    const problem = await write(parsed.data);
    if (typeof problem === "string") return { ok: false, message: `Not saved. ${problem}` };
  } catch (error) {
    console.error("Admin save failed", error instanceof Error ? error.name : error);
    return { ok: false, message: "Not saved. The database did not respond. Try again." };
  }
  if (tag) updateTag(tag);
  else refresh();
  return { ok: true, message: "Saved." };
}

export async function saveRoute(_: SaveResult, form: FormData) {
  return save(
    routeInput,
    form,
    async (input) =>
      (await getDb())
        .insert(routeStatus)
        .values(input)
        .onConflictDoUpdate({ target: routeStatus.route, set: input }),
    "route-status",
  );
}

export async function saveMilestone(_: SaveResult, form: FormData) {
  return save(
    milestoneInput,
    form,
    async ({ id, ...values }) => {
      const db = await getDb();
      return id
        ? db.update(milestone).set(values).where(eq(milestone.id, id))
        : db.insert(milestone).values(values);
    },
    "milestones",
  );
}

export async function deleteMilestone(_: SaveResult, form: FormData) {
  return save(
    idInput,
    form,
    async ({ id }) => (await getDb()).delete(milestone).where(eq(milestone.id, id)),
    "milestones",
  );
}

export async function saveProject(_: SaveResult, form: FormData) {
  return save(projectInput, form, async (input) => storeProject(await getDb(), input), "projects");
}

export async function deleteProject(_: SaveResult, form: FormData) {
  return save(
    idInput,
    form,
    async ({ id }) => (await getDb()).delete(project).where(eq(project.id, id)),
    "projects",
  );
}

export async function saveLink(_: SaveResult, form: FormData) {
  return save(
    linkInput,
    form,
    async (input) =>
      (await getDb())
        .insert(contactLink)
        .values(input)
        .onConflictDoUpdate({ target: contactLink.kind, set: input }),
    "links",
  );
}

export async function saveSetting(_: SaveResult, form: FormData) {
  return save(
    settingInput,
    form,
    async (input) =>
      (await getDb())
        .insert(setting)
        .values(input)
        .onConflictDoUpdate({ target: setting.name, set: input }),
    "settings",
  );
}

export async function deleteMessage(_: SaveResult, form: FormData) {
  return save(idInput, form, async ({ id }) =>
    (await getDb()).delete(message).where(eq(message.id, id)),
  );
}

export async function signIn() {
  if (!env.GITHUB_CLIENT_ID) redirect(adminPath("/sign-in?error=not_configured"));
  const { url } = await (
    await getAuth()
  ).api.signInSocial({
    body: {
      provider: "github",
      callbackURL: adminPath(),
      errorCallbackURL: adminPath("/sign-in"),
    },
    headers: await headers(),
  });
  redirect(url ?? adminPath("/sign-in?error=unavailable"));
}

export async function signOut() {
  await (await getAuth()).api.signOut({ headers: await headers() });
  redirect(adminPath("/sign-in"));
}
