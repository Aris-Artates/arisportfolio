import Link from "next/link";
import { getRouteStatuses } from "@/content/queries";
import { ROUTE_NAMES } from "@/content/routes";
import type { RouteStatus } from "@/db/schema";
import { env } from "@/env/server";
import { Notice } from "./notice";

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export async function Maintenance({ status }: { status: RouteStatus }) {
  const live = (await getRouteStatuses()).filter((each) => each.state === "live");

  return (
    <Notice tone="yellow" title={`The ${ROUTE_NAMES[status.route]} page is offline`}>
      <p>{status.note ?? "This page is down for maintenance and will be back."}</p>
      {status.expectedBack && (
        <p>
          Expected back:{" "}
          <time dateTime={status.expectedBack}>
            {longDate.format(new Date(status.expectedBack))}
          </time>
        </p>
      )}
      <p>
        To reach Aris Artates now, email{" "}
        <a href={`mailto:${env.CONTACT_EMAIL}`}>{env.CONTACT_EMAIL}</a>.
      </p>
      {live.length > 0 && (
        <nav aria-label="Pages that are available">
          <ul>
            {live.map(({ route }) => (
              <li key={route}>
                <Link href={route}>{ROUTE_NAMES[route]}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Notice>
  );
}
