import type { Route } from "@/db/schema";

export const ROUTE_NAMES: Record<Route, string> = {
  "/": "Who is",
  "/timeline": "Timeline",
  "/projects": "Projects",
  "/contact": "Contact",
};
