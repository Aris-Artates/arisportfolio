import Link from "next/link";
import { BadAddress } from "@/components/bad-address";
import { Notice } from "@/components/notice";
import { SiteFrame } from "@/components/site-frame";
import { ROUTE_NAMES } from "@/content/routes";
import { ROUTES } from "@/db/schema";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <Notice tone="red" title="Page not found">
        <p>
          <BadAddress /> is not a page on this site. The link may be old, or the address may have a
          typo in it.
        </p>
        <nav aria-label="Pages on this site">
          <ul>
            {ROUTES.map((route) => (
              <li key={route}>
                <Link href={route}>{ROUTE_NAMES[route]}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </Notice>
    </SiteFrame>
  );
}
