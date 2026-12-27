import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import styles from "@/admin/admin.module.css";
import { adminPath } from "@/admin/path";
import { isAdmin } from "@/auth/admin";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/admin/sign-in">) {
  return (
    <main className={styles.main}>
      <h1>Admin sign-in</h1>
      <Suspense fallback={null}>
        <SignInStatus searchParams={searchParams} />
      </Suspense>
      <form action={signIn}>
        <button>Sign in with GitHub</button>
      </form>
    </main>
  );
}

async function SignInStatus({ searchParams }: Pick<PageProps<"/admin/sign-in">, "searchParams">) {
  if (await isAdmin()) redirect(adminPath());
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p role="alert" className={styles.off}>
      {error === "not_configured"
        ? "GitHub sign-in is not set up yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET."
        : "Sign-in did not work. Only the site owner's GitHub account is allowed."}
    </p>
  );
}
