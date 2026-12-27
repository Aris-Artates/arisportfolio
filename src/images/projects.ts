import type { StaticImageData } from "next/image";
import corneTrolTower from "./corne-trol-tower.webp";
import qrFetch from "./qr-fetch.webp";
import sotto from "./sotto.png";
import streamless from "./streamless.png";
import valarx from "./valarx.webp";

/** Screenshots a project can use. */
export const PROJECT_IMAGES: Record<string, { src: StaticImageData; alt: string }> = {
  "qr-fetch": {
    src: qrFetch,
    alt: "The QR Fetch start page, with a dog mascot offering clues and a button to start the hunt.",
  },
  sotto: {
    src: sotto,
    alt: "Sotto with a welcome note open, the list of notes on the left and its outline on the right.",
  },
  streamless: {
    src: streamless,
    alt: "The Streamless home page, with a watch party introduction above a row of free films.",
  },
  "corne-trol-tower": {
    src: corneTrolTower,
    alt: "A typing drill in Corne-trol Tower, with the next key lit up on a picture of the keyboard.",
  },
  valarx: {
    src: valarx,
    alt: "The VALARX home page, with the line: Understand games, don't just play them.",
  },
};
