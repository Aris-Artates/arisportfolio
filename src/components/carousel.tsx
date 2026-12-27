"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { WORK } from "@/content/work";
import { PHOTOS } from "@/images/photos";
import { useMotion } from "@/print/motion";
import { Print } from "@/print/print";
import styles from "./carousel.module.css";

const DRIFT = 0.07;
const REST = 5000;
const COUNT = WORK.length * 2;

/**
 * Where a frame sits on the inside of a cylinder, with frame `at` facing the visitor.
 * Worked out here because older phone browsers have no mod(), sin() or cos() in CSS.
 */
const place = (index: number, at: number) => {
  const steps = ((((index - at + COUNT / 2) % COUNT) + COUNT) % COUNT) - COUNT / 2;
  const turn = steps * 0.3;
  return {
    "--x": Math.sin(turn).toFixed(4),
    "--z": (1 - Math.cos(turn)).toFixed(4),
    "--turn": `${(-turn).toFixed(4)}rad`,
  };
};

/** A curved strip of photos that drifts, and can be dragged or stepped through. */
export function Carousel() {
  const strip = useRef<HTMLUListElement>(null);
  const position = useRef({ at: 0, goal: null as number | null, restUntil: 0, held: false });
  const drag = useRef<{ x: number; at: number; step: number; speed: number } | null>(null);
  const motion = useMotion();

  useEffect(() => {
    const list = strip.current;
    if (!list) return;
    const frames = [...list.children] as HTMLElement[];
    let frame = 0;
    let before = 0;

    const tick = (now: number) => {
      const seconds = Math.min((now - before) / 1000, 0.05);
      before = now;
      const spot = position.current;
      if (spot.goal !== null) {
        const gap = spot.goal - spot.at;
        spot.at =
          motion === "off" || Math.abs(gap) < 0.002
            ? spot.goal
            : spot.at + gap * Math.min(1, seconds * 7);
        if (spot.at === spot.goal) spot.goal = null;
      } else if (motion === "on" && !spot.held && !drag.current && now > spot.restUntil) {
        spot.at += DRIFT * seconds;
      }
      frames.forEach((each, index) => {
        for (const [name, value] of Object.entries(place(index, spot.at))) {
          each.style.setProperty(name, value);
        }
      });
      frame = requestAnimationFrame(tick);
    };

    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    });
    watch.observe(list);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [motion]);

  const move = (by: number) => {
    const spot = position.current;
    spot.goal = Math.round(spot.goal ?? spot.at) + by;
    spot.restUntil = performance.now() + REST;
  };

  const onDown = (event: PointerEvent<HTMLUListElement>) => {
    const [first] = event.currentTarget.children;
    if (event.button !== 0 || !(first instanceof HTMLElement)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    position.current.goal = null;
    drag.current = {
      x: event.clientX,
      at: position.current.at,
      step: first.offsetWidth * 1.08,
      speed: 0,
    };
  };
  const onMove = (event: PointerEvent) => {
    if (!drag.current) return;
    drag.current.speed = event.movementX;
    position.current.at = drag.current.at - (event.clientX - drag.current.x) / drag.current.step;
  };
  const onUp = () => {
    if (!drag.current) return;
    const throwBy = Math.max(-1, Math.min(1, -drag.current.speed / 30));
    drag.current = null;
    position.current.goal = Math.round(position.current.at + throwBy);
    position.current.restUntil = performance.now() + REST;
  };

  return (
    <div className={styles.carousel}>
      <ul
        ref={strip}
        className={styles.strip}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => {
          position.current.held = true;
        }}
        onPointerLeave={() => {
          position.current.held = false;
        }}
      >
        {[...WORK, ...WORK].map(({ title, text, photo, paper, plate }, index) => (
          <li
            key={index}
            className={styles.frame}
            style={place(index, 0) as CSSProperties}
            // The second set only fills the far side of the loop.
            aria-hidden={index >= WORK.length || undefined}
          >
            <Print
              src={PHOTOS[photo].src}
              alt={index < WORK.length ? PHOTOS[photo].alt : ""}
              focus={PHOTOS[photo].focus}
              sizes="(min-width: 60rem) 26vw, 74vw"
              paper={paper}
              plate={plate}
              dot={4}
              className={styles.photo}
            />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <button type="button" onClick={() => move(-1)}>
          Previous
        </button>
        <button type="button" onClick={() => move(1)}>
          Next
        </button>
      </div>
    </div>
  );
}
