import Link from "next/link";
import { ROUTE_NAMES } from "@/content/routes";
import { ROUTES } from "@/db/schema";
import { MotionToggle } from "./motion-toggle";
import { NavLink } from "./nav-link";
import styles from "./site-header.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <Link className={styles.name} href="/">
        Aris Artates
      </Link>
      <nav aria-label="Main">
        <ul className={styles.links}>
          {ROUTES.map((route) => (
            <li key={route}>
              <NavLink href={route}>{ROUTE_NAMES[route]}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <MotionToggle className={styles.motion} />
    </header>
  );
}
