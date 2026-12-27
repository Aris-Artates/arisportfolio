import type { ReactNode } from "react";
import { isSettingOn } from "@/content/queries";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export async function SiteFrame({ children }: { children: ReactNode }) {
  const matched = await isSettingOn("matched-highlight");

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} data-highlight={matched ? undefined : "yellow"}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
