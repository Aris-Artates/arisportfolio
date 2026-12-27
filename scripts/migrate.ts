import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { parseEnv } from "../src/env/schema.ts";
import * as schema from "../src/db/schema.ts";
import { seedIfEmpty, type Db } from "../src/db/seed.ts";

const env = parseEnv(process.env);

if (env.DATABASE_URL.startsWith("pglite:")) {
  console.log("Local database: migrations run when the app starts.");
} else {
  const pool = new Pool({ connectionString: env.DATABASE_URL });
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  const seeded = await seedIfEmpty(db as unknown as Db, env.CONTACT_EMAIL);
  console.log(seeded ? "Migrated and added the starting content." : "Migrated.");
  await pool.end();
}
