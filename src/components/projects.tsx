import Image from "next/image";
import type { ListedProject } from "@/content/projects";
import { PROJECT_IMAGES } from "@/images/projects";
import styles from "./projects.module.css";
import { Slides } from "./slides";

function pictureOf({ image, picture }: ListedProject) {
  if (!picture) return image ? PROJECT_IMAGES[image] : undefined;
  const { id, alt, width, height } = picture;
  // Shown whole in a wide frame, so that it does not fill several screens.
  const tall = height > width * 0.75 || undefined;
  return { src: `/api/pictures/${id}`, alt, width, height, "data-tall": tall };
}

export function ProjectList({ projects }: { projects: ListedProject[] }) {
  return (
    <Slides count={projects.length} className={styles.list}>
      {projects.map((project, index) => {
        const picture = pictureOf(project);
        return (
          <li key={project.id} className={styles.project} data-colour={project.colour}>
            {picture && (
              <Image
                {...picture}
                alt={picture.alt}
                className={styles.picture}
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
