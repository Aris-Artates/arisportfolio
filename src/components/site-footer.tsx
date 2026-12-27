import { getContactLinks } from "@/content/queries";
import { MotionToggle } from "./motion-toggle";
import styles from "./site-footer.module.css";

const NAMES = { github: "GitHub", linkedin: "LinkedIn", facebook: "Facebook" } as const;

async function ContactLinks() {
  const links = await getContactLinks();
  const email = links.find((link) => link.kind === "email");

  return (
    <address className={styles.contact}>
      {email && (
        <a className={styles.email} href={`mailto:${email.value}`}>
          {email.value.split("@")[0]}
          <wbr />@{email.value.split("@")[1]}
        </a>
      )}
      <ul className={styles.social}>
        {(Object.keys(NAMES) as (keyof typeof NAMES)[]).map((kind) => {
          const link = links.find((each) => each.kind === kind);
          return (
            link && (
              <li key={kind}>
                <a href={link.value} rel="me noopener">
                  {NAMES[kind]}
                </a>
              </li>
            )
          );
        })}
      </ul>
    </address>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <ContactLinks />
      <MotionToggle className={styles.motion} />
    </footer>
  );
}
