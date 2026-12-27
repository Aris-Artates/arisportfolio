"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { formatMonth } from "@/content/dates";
import type { Milestone } from "@/db/schema";
import { PHOTOS } from "@/images/photos";
import { readMotion } from "@/print/motion";
import { Print } from "@/print/print";
import styles from "./deck.module.css";

type Entry = Pick<Milestone, "id" | "title" | "summary" | "startedOn" | "endedOn" | "photo">;

const TONES = ["red", "green", "yellow"] as const;

/**
 * One screen for each date. Screens stick and stack, and scroll snapping stops on every one.
 * The stops are separate from the screens because a stuck element can't be scrolled back to.
 */
export function Deck({ entries }: { entries: Entry[] }) {
  const deck = useRef<HTMLDivElement>(null);
  const dates = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const stops = [...(deck.current?.querySelectorAll("[data-stop]") ?? [])];
        const middle = window.innerHeight / 2;
        const passed = stops.filter((stop) => stop.getBoundingClientRect().top < middle).length;
        setCurrent(Math.max(0, passed - 1));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // With more dates than fit, the row scrolls sideways and keeps the current one in the middle.
  useEffect(() => {
    const row = dates.current;
    const date = row?.children[current];
    if (!row || !(date instanceof HTMLElement)) return;
    row.scrollTo({
      left: date.offsetLeft - (row.clientWidth - date.offsetWidth) / 2,
      behavior: readMotion() === "on" ? "smooth" : "auto",
    });
  }, [current]);

  return (
    <div
      ref={deck}
      className={styles.deck}
      style={{ "--count": entries.length, "--current": current } as CSSProperties}
      data-deck
    >
      <nav className={styles.dates} aria-label="Dates">
        <ol ref={dates}>
          {entries.map((entry, index) => {
            const [month, year] = formatMonth(entry.startedOn).split(" ");
            return (
              <li key={entry.id} data-ink={TONES[index % TONES.length]}>
                <a href={`#date-${index + 1}`} aria-current={index === current || undefined}>
                  <span className="visually-hidden">{entry.title}, </span>
                  <span className={styles.label}>
                    {month} <span>{year}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {entries.map((entry, index) => {
        const photo = entry.photo ? PHOTOS[entry.photo] : undefined;
        const tone = TONES[index % TONES.length];
        const [month, year] = formatMonth(entry.startedOn).split(" ");
        return (
          <Fragment key={entry.id}>
            <span
              id={`date-${index + 1}`}
              className={styles.stop}
              style={{ "--index": index } as CSSProperties}
              data-stop
            />
            <article
              className={styles.screen}
              data-ink={tone}
              data-current={index === current || undefined}
              aria-labelledby={`title-${index}`}
            >
              <div className={styles.text}>
                <p className={styles.date}>
                  <time dateTime={entry.startedOn}>
                    <span className={styles.roll}>
                      <span>{month}</span>
                    </span>{" "}
                    <span className={styles.roll}>
                      <span>{year}</span>
                    </span>
                  </time>
                  <span className={styles.until}>
                    to{" "}
                    {entry.endedOn ? (
                      <time dateTime={entry.endedOn}>{formatMonth(entry.endedOn)}</time>
                    ) : (
                      "now"
                    )}
                  </span>
                </p>
                <div className={styles.what}>
                  <h2 id={`title-${index}`} className={styles.roll}>
                    <span>{entry.title}</span>
                  </h2>
                  <p>{entry.summary}</p>
                  {photo && (
                    <p className={styles.credit}>Reference photo: {photo.credit}, Unsplash</p>
                  )}
                </div>
              </div>
              {photo && (
                <Print
                  src={photo.src}
                  alt={photo.alt}
                  focus={photo.focus}
                  sizes="(min-width: 60rem) 58vw, 100vw"
                  paper={tone === "yellow" ? "yellow" : "ground"}
                  plate={tone === "yellow" ? "red" : tone}
                  dot={6}
                  live
                  current={index === current}
                  preload={index === 0}
                  className={styles.photo}
                />
              )}
            </article>
          </Fragment>
        );
      })}
    </div>
  );
}
