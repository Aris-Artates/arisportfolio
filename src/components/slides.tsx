"use client";

import type { ReactNode } from "react";
import styles from "./slides.module.css";
import { useSlides } from "./use-slides";

/** A list that is swiped sideways on small screens. It has a first and a last slide, and no loop. */
export function Slides({
  count,
  className,
  children,
}: {
  count: number;
  className?: string;
  children: ReactNode;
}) {
  const { track, current, go } = useSlides<HTMLUListElement>();
  const step = (by: -1 | 1) => {
    const next = current + by;
    // Still a button at either end, so that keyboard focus is not lost.
    const stuck = next < 0 || next >= count;
    return { "aria-disabled": stuck, onClick: () => !stuck && go(next) };
  };

  return (
    <>
      <ul ref={track} className={className}>
        {children}
      </ul>
      {count > 1 && (
        <div className={styles.controls}>
          <button type="button" {...step(-1)}>
            Previous
          </button>
          <button type="button" {...step(1)}>
            Next
          </button>
          <p role="status">
            {current + 1} of {count}
          </p>
        </div>
      )}
    </>
  );
}
