import "server-only";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminPath } from "@/admin/path";
import { getDb } from "@/db/client";
import { account } from "@/db/schema";
import type { Db } from "@/db/seed";
import { env } from "@/env/server";
import { getAuth } from "./auth";

export async function ownsAdminAccount(db: Db, userId: string, adminGithubId: string) {
  const [match] = await db
    .select({ id: account.id })
    .from(account)
    .where(
      and(
        eq(account.userId, userId),
        eq(account.providerId, "github"),
        eq(account.accountId, adminGithubId),
      ),
    )
    .limit(1);
  return Boolean(match);
}

export const isAdmin = cache(async () => {
  const requestHeaders = await headers();
  const session = await (await getAuth()).api.getSession({ headers: requestHeaders });
  if (!session) return false;
  return ownsAdminAccount(await getDb(), session.user.id, env.ADMIN_GITHUB_ID);
});

/** Call first in every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect(adminPath("/sign-in"));
}
