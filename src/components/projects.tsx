import Image from "next/image";
import type { Project } from "@/db/schema";
import { PROJECT_IMAGES } from "@/images/projects";
import styles from "./projects.module.css";
import { Slides } from "./slides";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <Slides count={projects.length} className={styles.list}>
      {projects.map((project, index) => {
        const picture = project.image ? PROJECT_IMAGES[project.image] : undefined;
        return (
          <li key={project.id} className={styles.project}>
            {picture && (
              <Image
                className={styles.picture}
                src={picture.src}
                alt={picture.alt}
                sizes="(min-width: 60rem) 56vw, 86vw"
                loading={index === 0 ? "eager" : "lazy"}
              />
            )}
            <div className={styles.text}>
              <h2>{project.name}</h2>
              <p>{project.summary}</p>
              <p className={styles.facts}>
                {project.stage}. Made with {project.stack}.
              </p>
              {(project.demoUrl || project.repoUrl) && (
                <p className={styles.links}>
                  {project.demoUrl && (
                    <a href={project.demoUrl}>
                      Open<span className="visually-hidden"> {project.name}</span>
                    </a>
                  )}
                  {project.repoUrl && (
                    <a href={project.repoUrl}>
                      Source code<span className="visually-hidden"> for {project.name}</span>
                    </a>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </Slides>
  );
}
