import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "@/env/server";
import * as schema from "./schema";
import type { Db } from "./seed";

// Kept on globalThis so hot reloads reuse one connection.
const store = globalThis as typeof globalThis & { siteDb?: Promise<Db> };

async function connect(): Promise<Db> {
  if (env.DATABASE_URL.startsWith("pglite:")) {
    const { openLocalDb } = await import("./local");
    return (await openLocalDb(env.DATABASE_URL, env.CONTACT_EMAIL)).db;
  }
  return drizzle(neon(env.DATABASE_URL), { schema }) as unknown as Db;
}

export function getDb() {
  store.siteDb ??= connect().catch((error) => {
    store.siteDb = undefined;
    throw error;
  });
  return store.siteDb;
}
