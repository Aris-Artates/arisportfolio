"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import type { Ink } from "./inks";
import { readMotion, useMotion } from "./motion";
import { print } from "./press";
import styles from "./print.module.css";

type Props = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  paper?: Ink;
  plate?: Ink;
  focus?: [number, number];
  fit?: "cover" | "stand";
  spot?: boolean;
  /** Widest distance between dots, in CSS pixels. Small prints get finer dots. */
  dot?: number;
  /** Keeps reprinting while in view, and drifts slowly across the photo. */
  live?: boolean;
  /** Above this share of the picture's height only the grain in solid black moves, so a face keeps still. */
  still?: number;
  /** The paper stays blank until this is first true. */
  current?: boolean;
  preload?: boolean;
  className?: string;
};

/** Time for both inks to roll across, in ms. */
const PASS = 1100;
const FRAME = 90;
const FINEST = 2.2;
const DOTS_ACROSS = 150;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => 1 - (1 - clamp(value)) ** 2.4;

/** A photo printed in two inks at the size it is shown. Without WebGL the photo itself shows. */
export function Print({
  src,
  alt,
  sizes,
  paper = "ground",
  plate = "red",
  focus = [0.5, 0.5],
  fit = "cover",
  spot = false,
  dot = 5,
  live = false,
  still = 0,
  current = true,
  preload = false,
  className = "",
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const printed = useRef(false);
  const motion = useMotion();
  const [focusX, focusY] = focus;

  useEffect(() => {
    const box = frame.current;
    const target = canvas.current;
    const image = box?.querySelector("img");
    if (!box || !target || !image) return;

    // Read from the page: the hook still reports the server's answer on the first run.
    const moving = readMotion() === "on";
    const firstPass = moving && !printed.current;
    const pointer = { x: 0, y: 0 };
    let stopped = false;
    let seen = false;
    let request = 0;
    let timer = 0;
    let startedAt = 0;

    const draw = (now: number) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(box.clientWidth * ratio);
      const height = Math.round(box.clientHeight * ratio);
      if (target.width !== width || target.height !== height) {
        target.width = width;
        target.height = height;
      }
      const passed = moving ? (now - startedAt) / PASS : 1;
      const slip = (1 - ease(passed)) * 22;
      const wobble = live && moving ? 1 : 0;
      const beat = Math.floor(now / FRAME);
      const drift = live && moving ? (now - startedAt) / 1000 : 0;
      return print(target, {
        image,
        paper,
        plate,
        spot,
        fit,
        seed: wobble ? (beat % 7) + 1 : 1,
        zoom: live && fit === "cover" ? 1.12 : 1,
        focus: [
          clamp(focusX + Math.sin(drift / 5) * 0.32),
          clamp(focusY + Math.sin(drift / 7) * 0.32),
        ],
        dot: Math.max(FINEST, Math.min(dot, box.clientWidth / DOTS_ACROSS)) * ratio,
        still,
        shift: [1.5 * ratio, -ratio],
        loose: [
          (slip + wobble * (Math.sin(beat * 2.4) * 1.2 + pointer.x * 12)) * ratio,
          (-slip / 2 + wobble * (Math.cos(beat * 1.7) * 1.2 + pointer.y * 12)) * ratio,
        ],
        // The black ink follows the colour across.
        pass: firstPass ? [ease(passed / 0.75), ease((passed - 0.25) / 0.75)] : [1, 1],
      });
    };

    const step = () => {
      cancelAnimationFrame(request);
      window.clearTimeout(timer);
      if (stopped || !seen || !image.complete || image.naturalWidth === 0) return;
      if (moving && !current && !printed.current) return;

      const now = performance.now();
      startedAt ||= now;
      const done = draw(now);
      box.toggleAttribute("data-printed", done);
      box.toggleAttribute("data-plain", !done);
      if (!done || !moving || !current || document.hidden) return;
      if (now - startedAt < PASS) request = requestAnimationFrame(step);
      else {
        printed.current = true;
        if (live) timer = window.setTimeout(step, FRAME);
      }
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX / window.innerWidth - 0.5;
      pointer.y = event.clientY / window.innerHeight - 0.5;
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      step();
    });
    const resize = new ResizeObserver(step);

    if (!moving) printed.current = true;
    watch.observe(box);
    resize.observe(box);
    image.addEventListener("load", step);
    document.addEventListener("visibilitychange", step);
    // Photos follow the mouse a little. Cut-outs, such as the portrait, do not.
    if (live && moving && fit === "cover")
      window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      stopped = true;
      cancelAnimationFrame(request);
      window.clearTimeout(timer);
      watch.disconnect();
      resize.disconnect();
      image.removeEventListener("load", step);
      document.removeEventListener("visibilitychange", step);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [paper, plate, spot, fit, focusX, focusY, dot, live, still, motion, current]);

  return (
    <div ref={frame} className={`${styles.print} ${className}`} data-paper={paper} data-fit={fit}>
      <Image
        src={src}
        alt={alt}
        sizes={sizes}
        preload={preload}
        style={{
          objectPosition: fit === "cover" ? `${focusX * 100}% ${focusY * 100}%` : "50% 100%",
        }}
      />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
