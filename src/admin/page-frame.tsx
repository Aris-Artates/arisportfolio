import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import styles from "./admin.module.css";
import { adminPath } from "./path";

/** Static frame. The content streams in after its own session check. */
export function AdminFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <nav aria-label="Admin">
          <ul>
            <li>
              <Link href={adminPath()}>Overview</Link>
            </li>
            <li>
              <Link href={adminPath("/timeline")}>Timeline</Link>
            </li>
            <li>
              <Link href={adminPath("/projects")}>Projects</Link>
            </li>
            <li>
              <Link href={adminPath("/links")}>Links</Link>
            </li>
            <li>
              <Link href={adminPath("/settings")}>Settings</Link>
            </li>
            <li>
              <Link href="/">View site</Link>
            </li>
          </ul>
        </nav>
        <form action={signOut}>
          <button>Sign out</button>
        </form>
      </header>
      <main className={styles.main}>
        <h1>{title}</h1>
        <Suspense fallback={<p className={styles.loading}>Loading…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
