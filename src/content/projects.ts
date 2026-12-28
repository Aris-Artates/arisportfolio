import { and, asc, eq, exists, getTableColumns, isNull, lt, not } from "drizzle-orm";
import type { z } from "zod";
import { OWN_PHOTO, type projectInput } from "@/admin/validation";
import { picture, project } from "@/db/schema";
import type { Db } from "@/db/seed";

// Under a day, because the daily clean-up does not start at the same minute each time.
const KEEP_UNUSED_MS = 20 * 60 * 60 * 1000;

/** Projects in order, with the facts about an added photo but not the photo itself. */
export function listProjects(db: Db, { activeOnly = false } = {}) {
  return db
    .select({
      ...getTableColumns(project),
      picture: {
        id: picture.id,
        alt: picture.alt,
        width: picture.width,
        height: picture.height,
      },
    })
    .from(project)
    .leftJoin(picture, eq(picture.id, project.pictureId))
    .where(activeOnly ? eq(project.isActive, true) : undefined)
    .orderBy(asc(project.position), asc(project.name));
}

export type ListedProject = Awaited<ReturnType<typeof listProjects>>[number];

/** Returns a problem to show, or nothing once it is saved. */
export async function storeProject(
  db: Db,
  { id, image, photo, photoAlt: alt, ...values }: z.output<typeof projectInput>,
): Promise<string | undefined> {
  let pictureId: string | null = null;
  if (image === OWN_PHOTO) {
    if (photo) {
      // Stored before the project points to it. If the next step fails, the old photo stays in use.
      const [added] = await db
        .insert(picture)
        .values({ ...photo, alt })
        .returning({ id: picture.id });
      pictureId = added.id;
    } else if (id) {
      const [saved] = await db
        .select({ pictureId: project.pictureId })
        .from(project)
        .where(eq(project.id, id));
      pictureId = saved?.pictureId ?? null;
      if (pictureId) await db.update(picture).set({ alt }).where(eq(picture.id, pictureId));
    }
    if (!pictureId) return "Photo: Choose a file.";
  }

  const row = { ...values, image: image === OWN_PHOTO ? null : image, pictureId };
  if (id) await db.update(project).set(row).where(eq(project.id, id));
  else await db.insert(project).values(row);
}

/**
 * Removes photos that no project uses. Each is first marked, then removed on a later day, because
 * a visitor may still have the old page open.
 */
export async function purgeUnusedPhotos(db: Db, now = new Date()) {
  const unused = not(
    exists(db.select({ id: project.id }).from(project).where(eq(project.pictureId, picture.id))),
  );
  const cutoff = new Date(now.getTime() - KEEP_UNUSED_MS);
  const removed = await db
    .delete(picture)
    .where(and(unused, lt(picture.unusedSince, cutoff)))
    .returning({ id: picture.id });
  await db
    .update(picture)
    .set({ unusedSince: now })
    .where(and(unused, isNull(picture.unusedSince)));
  return removed.length;
}
