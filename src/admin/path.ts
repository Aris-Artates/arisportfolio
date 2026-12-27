import "server-only";
import { env } from "@/env/server";

/** The panel lives in src/app/admin, and the proxy serves it at ADMIN_PATH. */
export const adminPath = (page = "") => `/${env.ADMIN_PATH}${page}`;
