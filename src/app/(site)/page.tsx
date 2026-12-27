import Link from "next/link";
import { Carousel } from "@/components/carousel";
import { Maintenance } from "@/components/maintenance";
import { Things } from "@/components/things";
import { getRouteStatus } from "@/content/queries";
import { PHOTOS } from "@/images/photos";
import portrait from "@/images/portrait.webp";
import database from "@/images/things/database.webp";
import gear from "@/images/things/gear.webp";
import lens from "@/images/things/lens.webp";
import pointer from "@/images/things/pointer.webp";
import { Print } from "@/print/print";
import styles from "./who.module.css";

const PARTS = [
  {
    name: "Front end",
    job: "The part people see and click.",
    tools: "Next.js and TypeScript",
    object: pointer,
    paper: "yellow",
    plate: "red",
  },
  {
    name: "Back end",
    job: "The part that does the work behind the screen.",
    tools: "Node.js and Python",
    object: gear,
    paper: "ground",
    plate: "green",
  },
  {
    name: "Database",
    job: "Where all the information is kept.",
    tools: "PostgreSQL",
    object: database,
    paper: "yellow",
    plate: "red",
  },
  {
    name: "Testing",
    job: "Finding what breaks before anyone else does.",
    tools: "Playwright",
    object: lens,
    paper: "yellow",
    plate: "green",
  },
] as const;

export default async function WhoIsPage() {
  const status = await getRouteStatus("/");
  if (status?.state === "maintenance") return <Maintenance status={status} />;

  return (
    <>
      <section className={styles.who} data-tone="yellow">
        <Things set="portrait" className={styles.things} />
        <div className={styles.text}>
          <h1>Who is Aris Artates?</h1>
          <p className={styles.answer}>
            Aris Artates is a software developer who builds full-stack web applications and internal
            business tools.
          </p>
          <p>
            Much of the work is payroll calculations, permissions and database-heavy features. The
            usual stack is Next.js, TypeScript, Node.js, Python and PostgreSQL.
          </p>
          <p className={styles.next}>
            <Link href="/timeline">See the timeline</Link>
            <Link href="/contact">Get in touch</Link>
          </p>
        </div>
        <Print
          src={portrait}
          alt="Aris Artates, smiling, in a black shirt and a red tie"
          sizes="(min-width: 60rem) 50vw, 100vw"
          paper="yellow"
          plate="red"
          fit="stand"
          spot
          live
          still={0.7}
          preload
          dot={5}
          className={styles.portrait}
        />
      </section>

      <section className={styles.work} aria-labelledby="work">
        <h2 id="work">What Aris Artates does</h2>
        <Carousel />
      </section>

      <section className={styles.story} aria-labelledby="start">
        <div>
          <h2 id="start">How did it start?</h2>
          <p>
            With data. A liking for analytical thinking led Aris Artates to a computer science
            degree with a major in data analytics, and the early college years went into mastering
            spreadsheets and the data inside them.
          </p>
          <p>
            Those years also brought video editing. DaVinci Resolve became the tool of choice
            because, like programming, it gives the most flexibility.
          </p>
          <p>
            Next came quality assurance: checking everything from top to bottom and talking to
            clients. One of them was in another region, and the trip there closed the deal.
          </p>
          <p>
            In time the testing became repetitive, so Aris Artates changed direction. Since February
            2026 the job has been programming.
          </p>
          <p className={styles.next}>
            <Link href="/timeline">See every date</Link>
          </p>
        </div>
        <Print
          src={PHOTOS.laptop.src}
          alt={PHOTOS.laptop.alt}
          focus={PHOTOS.laptop.focus}
          sizes="(min-width: 60rem) 45vw, 100vw"
          plate="red"
          dot={6}
          live
          className={styles.picture}
        />
      </section>

      <section className={styles.tools} aria-labelledby="tools">
        <h2 id="tools">What does Aris Artates build with?</h2>
        <ul>
          {PARTS.map(({ name, job, tools, object, paper, plate }) => (
            <li key={name}>
              <div>
                <h3>{name}</h3>
                <p>{job}</p>
                <p className={styles.names}>{tools}</p>
              </div>
              <Print
                src={object}
                alt=""
                sizes="(min-width: 60rem) 24rem, 11rem"
                paper={paper}
                plate={plate}
                fit="stand"
                dot={6}
                className={styles.object}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.keyboard} aria-labelledby="after">
        <Print
          src={PHOTOS.keyboard.src}
          alt={PHOTOS.keyboard.alt}
          focus={PHOTOS.keyboard.focus}
          sizes="(min-width: 60rem) 55vw, 100vw"
          plate="green"
          dot={6}
          live
          className={styles.picture}
        />
        <div>
          <h2 id="after">And outside work?</h2>
          <p>
            Keyboards, mostly. Aris Artates types on a small keyboard split in two, one half for
            each hand, and made a game that teaches how to use it.
          </p>
          <p>
            Other projects include an augmented reality treasure hunt, a shared room for watching
            films together and a notes app that listens.
          </p>
          <p className={styles.next}>
            <Link href="/projects">See the projects</Link>
          </p>
        </div>
      </section>

      <section className={styles.more} aria-labelledby="more">
        <Things set="band" className={styles.things} />
        <h2 id="more">Something else to ask?</h2>
        <p className={styles.next}>
          <Link href="/contact">Write to Aris Artates</Link>
        </p>
      </section>
    </>
  );
}
