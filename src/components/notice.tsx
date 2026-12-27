import type { ReactNode } from "react";
import { PHOTOS } from "@/images/photos";
import { Print } from "@/print/print";
import styles from "./notice.module.css";

/** A full page that says something is missing, offline or broken. */
export function Notice({
  tone,
  title,
  children,
}: {
  tone: "red" | "yellow";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.notice} data-tone={tone}>
      <div className={styles.text}>
        <h1>{title}</h1>
        {children}
      </div>
      <Print
        src={PHOTOS.cables.src}
        alt=""
        focus={PHOTOS.cables.focus}
        sizes="(min-width: 60rem) 50vw, 100vw"
        paper={tone === "red" ? "ground" : "yellow"}
        plate="red"
        dot={7}
        live
        className={styles.photo}
      />
    </div>
  );
}
