import type { Metadata } from "next";
import { Maintenance } from "@/components/maintenance";
import { ProjectList } from "@/components/projects";
import { Things } from "@/components/things";
import { getActiveProjects, getContactLinks, getRouteStatus } from "@/content/queries";
import { PHOTOS } from "@/images/photos";
import { Print } from "@/print/print";
import styles from "./projects.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const status = await getRouteStatus("/projects");
  return {
    title: "Projects",
    description: "Personal projects by Aris Artates.",
    ...(status?.state === "maintenance" && { robots: { index: false } }),
  };
}

export default async function ProjectsPage() {
  const status = await getRouteStatus("/projects");
  if (status?.state === "maintenance") return <Maintenance status={status} />;

  const projects = await getActiveProjects();
  if (projects.length > 0) {
    return (
      <div className={styles.page}>
        <div className={styles.title}>
          <Things set="title" className={styles.things} />
          <h1>Projects</h1>
        </div>
        <ProjectList projects={projects} />
      </div>
    );
  }

  const github = (await getContactLinks()).find((link) => link.kind === "github");
  return (
    <div className={styles.empty}>
      <div className={styles.text}>
        <h1>Projects</h1>
        <p>Nothing is shown here yet. The first projects are still being chosen.</p>
        {github && (
          <p>
            Public code is on <a href={github.value}>GitHub</a>.
          </p>
        )}
      </div>
      <Print
        src={PHOTOS.keyboard.src}
        alt=""
        focus={PHOTOS.keyboard.focus}
        sizes="100vw"
        plate="green"
        dot={7}
        live
        preload
        className={styles.photo}
      />
    </div>
  );
}
