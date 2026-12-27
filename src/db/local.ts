import { mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "./schema.ts";
import { seedIfEmpty, type Db } from "./seed.ts";

/** Opens an in-process Postgres for development. */
export async function openLocalDb(url: string, contactEmail: string) {
  const path = url.slice("pglite:".length);
  const inMemory = path === "memory";
  if (!inMemory) await mkdir(path, { recursive: true });

  const client = new PGlite(inMemory ? undefined : path);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  await seedIfEmpty(db as Db, contactEmail);
  return { db: db as Db, close: () => client.close() };
}
