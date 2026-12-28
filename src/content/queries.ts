import "server-only";
import { desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/db/client";
import {
  contactLink,
  milestone,
  routeStatus,
  setting,
  type Route,
  type Setting,
} from "@/db/schema";
import { listProjects } from "./projects";

// Cached until an admin save clears the tag.

export async function getRouteStatuses() {
  "use cache";
  cacheTag("route-status");
  cacheLife("max");
  return (await getDb()).select().from(routeStatus);
}

export async function getRouteStatus(route: Route) {
  const statuses = await getRouteStatuses();
  return statuses.find((status) => status.route === route);
}

export async function getMilestones() {
  "use cache";
  cacheTag("milestones");
  cacheLife("max");
  return (await getDb())
    .select()
    .from(milestone)
    .where(eq(milestone.isPublished, true))
    .orderBy(desc(milestone.startedOn));
}

export async function getActiveProjects() {
  "use cache";
  cacheTag("projects");
  cacheLife("max");
  return listProjects(await getDb(), { activeOnly: true });
}

export async function getContactLinks() {
  "use cache";
  cacheTag("links");
  cacheLife("max");
  return (await getDb()).select().from(contactLink).where(eq(contactLink.isVisible, true));
}

export async function isSettingOn(name: Setting) {
  "use cache";
  cacheTag("settings");
  cacheLife("max");
  const [saved] = await (await getDb()).select().from(setting).where(eq(setting.name, name));
  return saved?.isOn ?? true;
}
