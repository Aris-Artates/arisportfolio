"use client";

import { useEffect, useRef, useState } from "react";
import { readMotion } from "@/print/motion";

/** Follows a list that is swiped sideways, and moves it to a slide. The swiping itself is CSS. */
export function useSlides<List extends HTMLElement>() {
  const track = useRef<List>(null);
  const goal = useRef<number | null>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const middle = list.scrollLeft + list.clientWidth / 2;
        const gaps = ([...list.children] as HTMLElement[]).map((slide) =>
          Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle),
        );
        const nearest = gaps.indexOf(Math.min(...gaps));
        // On the way to a chosen slide, the ones it passes don't count.
        if (goal.current !== null && goal.current !== nearest) return;
        goal.current = null;
        setCurrent(nearest);
      });
    };
    const release = () => {
      goal.current = null;
    };
    // Loads the rest once the list is in view, so that no slide arrives empty.
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || list.scrollWidth <= list.clientWidth) return;
      for (const image of list.querySelectorAll("img")) image.loading = "eager";
      watch.disconnect();
    });
    const resize = new ResizeObserver(update);
    watch.observe(list);
    resize.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    list.addEventListener("pointerdown", release);
    list.addEventListener("wheel", release, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      resize.disconnect();
      list.removeEventListener("scroll", update);
      list.removeEventListener("pointerdown", release);
      list.removeEventListener("wheel", release);
    };
  }, []);

  const go = (index: number) => {
    const slides = track.current?.children;
    const [first, slide] = [slides?.[0], slides?.[index]];
    if (!(first instanceof HTMLElement) || !(slide instanceof HTMLElement)) return;
    goal.current = index;
    setCurrent(index);
    track.current?.scrollTo({
      left: slide.offsetLeft - first.offsetLeft,
      behavior: readMotion() === "on" ? "smooth" : "auto",
    });
  };

  return { track, current, go };
}
