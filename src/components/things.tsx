"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useMotion } from "@/print/motion";
import styles from "./things.module.css";

type Thing = "gear" | "key" | "lens" | "play" | "pointer" | "sheet";
type Spot = {
  thing: Thing;
  /** Middle of the object, in percent of the area, on phones and on wide screens. */
  at: [number, number];
  wide: [number, number];
  /** Width in rem. */
  size: number;
  /** Seconds to float from one end to the other. */
  pace: number;
};

const SETS = {
  portrait: [
    { thing: "key", at: [11, 40], wide: [56, 21], size: 6.5, pace: 9 },
    { thing: "play", at: [90, 39], wide: [91, 18], size: 7, pace: 11 },
    { thing: "sheet", at: [87, 63], wide: [94, 54], size: 6, pace: 10 },
    { thing: "pointer", at: [13, 67], wide: [58, 58], size: 5, pace: 8 },
    { thing: "lens", at: [71, 26], wide: [76, 14], size: 5, pace: 12 },
    { thing: "gear", at: [30, 27], wide: [32, 11], size: 5.5, pace: 13 },
    { thing: "sheet", at: [-20, 0], wide: [6, 94], size: 6.5, pace: 12 },
    { thing: "play", at: [-20, 0], wide: [40, 93], size: 5, pace: 9 },
  ],
  band: [
    { thing: "pointer", at: [90, 20], wide: [52, 30], size: 5, pace: 9 },
    { thing: "key", at: [72, 80], wide: [64, 72], size: 6, pace: 11 },
    { thing: "lens", at: [-20, 0], wide: [40, 84], size: 4.5, pace: 10 },
    { thing: "gear", at: [-20, 0], wide: [73, 16], size: 4.5, pace: 12 },
  ],
  title: [
    { thing: "play", at: [86, 60], wide: [52, 46], size: 5.5, pace: 10 },
    { thing: "key", at: [-20, 0], wide: [66, 66], size: 7.5, pace: 12 },
    { thing: "gear", at: [-20, 0], wide: [80, 48], size: 7, pace: 13 },
    { thing: "pointer", at: [-20, 0], wide: [93, 64], size: 5.5, pace: 9 },
  ],
  desk: [
    { thing: "pointer", at: [-20, 0], wide: [4, 30], size: 5, pace: 9 },
    { thing: "key", at: [-20, 0], wide: [22, 15], size: 6, pace: 11 },
    { thing: "lens", at: [-20, 0], wide: [97, 40], size: 5.5, pace: 10 },
    { thing: "sheet", at: [88, 97], wide: [9, 82], size: 6, pace: 12 },
    { thing: "play", at: [10, 98], wide: [26, 93], size: 6, pace: 13 },
    { thing: "gear", at: [-20, 0], wide: [66, 95], size: 6, pace: 12 },
  ],
} satisfies Record<string, Spot[]>;

/** How far a shape slides away from the mouse, in shape widths, and how far it turns. */
const PUSH = 0.45;
const TURN = 26;

/**
 * Small objects that float in empty space, in nearly the colour of the paper.
 * They slide away from the mouse and take on colour. Gone when motion is off.
 */
export function Things({ set, className = "" }: { set: keyof typeof SETS; className?: string }) {
  const area = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const box = area.current;
    if (!box || motion === "off") return;
    const shapes = [...box.children] as HTMLElement[];
    let mouse: { x: number; y: number } | null = null;
    let request = 0;

    // The shapes sit behind the page, so they are found by distance.
    const react = () => {
      request = 0;
      const edge = box.getBoundingClientRect();
      const moves = shapes.map((shape) => {
        const width = shape.offsetWidth;
        if (!mouse || width === 0) return null;
        const x = edge.left + shape.offsetLeft + width / 2 - mouse.x;
        const y = edge.top + shape.offsetTop + width / 2 - mouse.y;
        const distance = Math.hypot(x, y);
        const strength = 1 - distance / (width * 0.8);
        if (strength <= 0) return null;
        const push = ((0.4 + 0.6 * strength) * PUSH * width) / Math.max(distance, 1);
        return `translate(${x * push}px, ${y * push}px) rotate(${Math.sign(x || 1) * TURN}deg)`;
      });
      shapes.forEach((shape, index) => {
        shape.style.transform = moves[index] ?? "";
        shape.toggleAttribute("data-near", moves[index] !== null);
      });
    };
    const schedule = () => {
      request ||= requestAnimationFrame(react);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      mouse = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const onLeave = () => {
      mouse = null;
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [motion]);

  return (
    <div ref={area} className={`${styles.things} ${className}`} aria-hidden="true">
      {SETS[set].map(({ thing, at, wide, size, pace }, index) => (
        <span
          key={index}
          className={styles.place}
          style={
            {
              "--x": `${at[0]}%`,
              "--y": `${at[1]}%`,
              "--wide-x": `${wide[0]}%`,
              "--wide-y": `${wide[1]}%`,
              "--wide": `${size}rem`,
              "--pace": `${pace}s`,
              "--start": `${index * -3.7}s`,
            } as CSSProperties
          }
        >
          <span className={`${styles.thing} ${styles[thing]}`} />
        </span>
      ))}
    </div>
  );
}
