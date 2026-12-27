import { z } from "zod";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LOCAL_SECRET = "local-only-secret-replace-before-deploying";
const LOCAL_ADMIN_PATH = "local-admin";
const TAKEN_PATHS = ["admin", "api", "timeline", "projects", "contact"];

const envSchema = z
  .object({
    APP_ENV: z.enum(["development", "preview", "production"]),
    SITE_URL: z.url({ protocol: /^https?$/ }),
    CONTACT_EMAIL: z.email(),
    DATABASE_URL: z
      .string()
      .regex(/^(pglite:|postgres(ql)?:\/\/)/, "Must start with postgresql:// or pglite:"),
    BETTER_AUTH_SECRET: z.string().min(32),
    ADMIN_GITHUB_ID: z.string().regex(/^\d+$/, "Must be the numeric account ID, not the username"),
    ADMIN_PATH: z
      .string()
      .regex(
        /^[a-z0-9-]{4,60}$/,
        "Use 4 to 60 lowercase letters, numbers or hyphens, with no slash",
      )
      .refine((path) => !TAKEN_PATHS.includes(path), "Already used by the site. Pick another"),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),
    RESEND_API_KEY: z.string().optional(),
    CONTACT_FROM: z.string().includes("@").optional(),
    CRON_SECRET: z.string().min(16).optional(),
  })
  .superRefine((env, ctx) => {
    const fail = (key: keyof typeof env, message: string) =>
      ctx.addIssue({ code: "custom", path: [key], message });

    const url = new URL(env.SITE_URL);
    if (env.SITE_URL !== url.origin) {
      fail("SITE_URL", "Must be an origin only, with no path or trailing slash");
    }

    if (Boolean(env.GITHUB_CLIENT_ID) !== Boolean(env.GITHUB_CLIENT_SECRET)) {
      fail(
        "GITHUB_CLIENT_SECRET",
        "Set both GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET, or neither",
      );
    }
    if (Boolean(env.RESEND_API_KEY) !== Boolean(env.CONTACT_FROM)) {
      fail("CONTACT_FROM", "Set both RESEND_API_KEY and CONTACT_FROM, or neither");
    }

    if (env.APP_ENV === "development") return;

    if (env.DATABASE_URL.startsWith("pglite:")) {
      fail("DATABASE_URL", "The local database is for development only");
    }
    if (env.BETTER_AUTH_SECRET === LOCAL_SECRET) {
      fail("BETTER_AUTH_SECRET", "Replace the local default with a random value");
    }
    if (env.ADMIN_PATH === LOCAL_ADMIN_PATH) {
      fail("ADMIN_PATH", "Replace the local default with a path that is hard to guess");
    }
    if (!env.CRON_SECRET) fail("CRON_SECRET", "Required outside development");

    if (env.APP_ENV === "preview") return;

    if (url.protocol !== "https:" || LOCAL_HOSTS.has(url.hostname)) {
      fail("SITE_URL", "Must be a public https origin when APP_ENV=production");
    }
    if (!env.GITHUB_CLIENT_ID) fail("GITHUB_CLIENT_ID", "Required in production");
  });

export type Env = z.infer<typeof envSchema>;

/** Throws with names and reasons only, so secrets never reach the logs. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const filled = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ""));
  const result = envSchema.safeParse(filled);
  if (result.success) return result.data;

  const problems = result.error.issues.map(
    (issue) => `  ${issue.path.join(".")}: ${issue.message}`,
  );
  throw new Error(`Invalid environment (see .env.example):\n${problems.join("\n")}`);
}
