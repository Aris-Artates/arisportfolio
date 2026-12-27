import type { MetadataRoute } from "next";
import { getRouteStatuses } from "@/content/queries";
import { env } from "@/env/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statuses = await getRouteStatuses();
  return statuses
    .filter(({ route, state }) => route === "/" || state === "live")
    .map(({ route }) => ({ url: new URL(route, env.SITE_URL).href }));
}
