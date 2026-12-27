"use client";

import type { CSSProperties } from "react";
import { STORY } from "@/content/story";
import { PHOTOS } from "@/images/photos";
import { Print } from "@/print/print";
import { useSlides } from "./use-slides";
import styles from "./story.module.css";

/** Four short paragraphs. On small screens each has its own photo, and they are swiped sideways. */
export function Story() {
  const { track, current, go } = useSlides<HTMLOListElement>();

  return (
    <div
      className={styles.story}
      style={{ "--count": STORY.length, "--current": current } as CSSProperties}
    >
      <div className={styles.parts} role="group" aria-label="Parts of the story">
        {STORY.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-current={index === current ? "step" : undefined}
            onClick={() => go(index)}
          >
            <span>{name}</span>
          </button>
        ))}
      </div>
      <ol ref={track} className={styles.track}>
        {STORY.map(({ name, text, photo }) => (
          <li key={name}>
            <Print
              src={PHOTOS[photo].src}
              alt={PHOTOS[photo].alt}
              focus={PHOTOS[photo].focus}
              sizes="100vw"
              plate="red"
              dot={5}
              live
              className={styles.photo}
            />
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
