import type { StaticImageData } from "next/image";
import cables from "./cables.jpg";
import cap from "./cap.jpg";
import checklist from "./checklist.jpg";
import code from "./code.jpg";
import editing from "./editing.jpg";
import keyboard from "./keyboard.jpg";
import laptop from "./laptop.jpg";
import paper from "./paper.jpg";
import wireframes from "./wireframes.jpg";

export type Photo = {
  src: StaticImageData;
  alt: string;
  /** Unsplash photographer. */
  credit: string;
  /** The part to keep in view when cropped, from 0 to 1. */
  focus: [number, number];
};

/** Stock reference photos, used under the Unsplash licence. */
export const PHOTOS: Record<string, Photo> = {
  cap: {
    src: cap,
    alt: "A graduation cap held up in front of a university building",
    credit: "RUT MIIT",
    focus: [0.6, 0.55],
  },
  editing: {
    src: editing,
    alt: "Clips on the timeline of a video editing program",
    credit: "Peter Stumpf",
    focus: [0.45, 0.5],
  },
  paper: {
    src: paper,
    alt: "Someone filling in a paper form at a desk",
    credit: "Leon Seibert",
    focus: [0.5, 0.5],
  },
  cables: {
    src: cables,
    alt: "Network cables plugged into a numbered patch panel",
    credit: "Jordan Harrison",
    focus: [0.45, 0.5],
  },
  checklist: {
    src: checklist,
    alt: "A hand ticking boxes in a notebook",
    credit: "Jakub Żerdzicki",
    focus: [0.62, 0.5],
  },
  laptop: {
    src: laptop,
    alt: "Someone writing code on a laptop beside a plant",
    credit: "Nubelson Fernandes",
    focus: [0.5, 0.62],
  },
  wireframes: {
    src: wireframes,
    alt: "A hand drawing app screens on paper",
    credit: "Amélie Mourichon",
    focus: [0.4, 0.4],
  },
  code: {
    src: code,
    alt: "Python code on a screen",
    credit: "Chris Ried",
    focus: [0.45, 0.5],
  },
  keyboard: {
    src: keyboard,
    alt: "A small split keyboard and a trackball on a wooden desk",
    credit: "Taylor Finklea",
    focus: [0.5, 0.6],
  },
};
