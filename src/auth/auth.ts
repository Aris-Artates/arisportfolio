import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { env } from "@/env/server";
import { readAllowedProfile } from "./github";

const DAY = 60 * 60 * 24;

async function createAuth() {
  const { GITHUB_CLIENT_ID: clientId, GITHUB_CLIENT_SECRET: clientSecret } = env;

  return betterAuth({
    baseURL: env.SITE_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(await getDb(), { provider: "pg", schema }),
    session: { expiresIn: 7 * DAY, updateAge: DAY },
    account: { encryptOAuthTokens: true, accountLinking: { enabled: false } },
    socialProviders:
      clientId && clientSecret
        ? {
            github: {
              clientId,
              clientSecret,
              // Only the public profile is needed.
              disableDefaultScope: true,
              getUserInfo: ({ accessToken }) =>
                readAllowedProfile(accessToken, env.ADMIN_GITHUB_ID),
            },
          }
        : {},
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  auth ??= createAuth().catch((error) => {
    auth = undefined;
    throw error;
  });
  return auth;
}
