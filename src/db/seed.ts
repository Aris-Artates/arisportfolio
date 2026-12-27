import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema.ts";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const milestones: (typeof schema.milestone.$inferInsert)[] = [
  {
    title: "Computer science degree",
    summary:
      "BS Computer Science at AMA University, majoring in Data Analytics and learning to work with data in spreadsheets.",
    startedOn: "2021-06",
    endedOn: "2025-08",
    photo: "cap",
  },
  {
    title: "Video editor",
    summary:
      "Freelance short-form video for TikTok, Reels and YouTube Shorts, edited in DaVinci Resolve alongside the degree.",
    startedOn: "2021-08",
    endedOn: "2025-05",
    photo: "editing",
  },
  {
    title: "Licensed insurance agent",
    summary: "Explaining policies and cover in plain terms.",
    startedOn: "2023-11",
    endedOn: "2024-11",
    photo: "paper",
  },
  {
    title: "IT internship",
    summary: "Server setup, maintenance and office support.",
    startedOn: "2024-07",
    endedOn: "2024-10",
    photo: "cables",
  },
  {
    title: "QA specialist",
    summary:
      "The first role after graduating. Testing business systems from top to bottom, writing up defects and talking to clients. A trip to another region closed a deal with one of them.",
    startedOn: "2025-09",
    endedOn: "2026-02",
    photo: "checklist",
  },
  {
    title: "Software developer",
    summary:
      "Planning, building and delivering web applications, with automated testing carried over from QA.",
    startedOn: "2026-02",
    endedOn: null,
    photo: "laptop",
  },
];

// Inactive projects are drafts. They stay off the site until switched on in the admin panel.
const projects: (typeof schema.project.$inferInsert)[] = [
  {
    name: "QR Fetch",
    summary:
      "An augmented reality treasure hunt made for INNEV8 ICT Federation and its Regional ICT Summit 2026. Visitors scan QR codes at the booths, watch each sponsor's logo come alive in 3D, and collect eight of them to join a raffle.",
    stage: "Live",
    stack: "Next.js",
    repoUrl: null,
    demoUrl: null,
    image: "qr-fetch",
    position: 1,
    isActive: true,
  },
  {
    name: "Sotto",
    summary:
      "A notes app that listens. Say a note out loud and it becomes headings, paragraphs and lists. It keeps working without internet and syncs between devices. Sotto is Italian for “under”, as in “sotto voce”, which means speaking in a low voice.",
    stage: "In development",
    stack: "TypeScript",
    repoUrl: "https://github.com/Aris-Artates/notes",
    demoUrl: "https://sotto-notes.vercel.app",
    image: "sotto",
    position: 2,
    isActive: true,
  },
  {
    name: "Streamless",
    summary:
      "Film nights for people in different places. Everyone in a room sees the same moment: play, pause and skip happen for the whole group, and anyone who falls behind is caught up without a jump.",
    stage: "In development",
    stack: "Next.js, TypeScript and Supabase",
    repoUrl: "https://github.com/Aris-Artates/streamless-stream",
    demoUrl: "https://streamless-stream.vercel.app",
    image: "streamless",
    position: 3,
    isActive: true,
  },
  {
    name: "Corne-trol Tower",
    summary:
      "A game that teaches typing on a small split keyboard. The player starts as a typing cadet at an airport and works up to air traffic controller, and each job teaches another set of keys.",
    stage: "Live",
    stack: "JavaScript",
    repoUrl: null,
    demoUrl: null,
    image: "corne-trol-tower",
    position: 4,
    isActive: true,
  },
  {
    name: "VALARX",
    summary:
      "A website for a community of aspiring programmers and game developers. It shows what the community is about, which workshops and events are coming up, and how to join.",
    stage: "Live",
    stack: "Next.js, TypeScript and Python",
    repoUrl: null,
    demoUrl: null,
    image: "valarx",
    position: 5,
    isActive: true,
  },
  {
    name: "OverlayCorne",
    summary:
      "A desktop overlay for Windows and Linux that shows which keys are down and which layer is active, read straight from the keyboard about 60 times a second.",
    stage: "Working",
    stack: "Python, raw HID",
    repoUrl: "https://github.com/Aris-Artates/OverlayCorne",
    demoUrl: null,
    image: null,
    position: 6,
    isActive: false,
  },
  {
    name: "Actuation Point",
    summary:
      "A typing game for a 46-key split keyboard on the Dvorak layout. Enemies carry letters, symbols and key chords, and typing them correctly destroys them before they reach the base.",
    stage: "Playable",
    stack: "Python, pygame",
    repoUrl: "https://github.com/Aris-Artates/ActuationPoint",
    demoUrl: null,
    image: null,
    position: 7,
    isActive: false,
  },
];

/** Fills a new database once. After that, content belongs to the admin panel. */
export async function seedIfEmpty(db: Db, contactEmail: string) {
  const [existing] = await db.select().from(schema.routeStatus).limit(1);
  if (existing) return false;

  await db.insert(schema.milestone).values(milestones);
  await db.insert(schema.project).values(projects);
  await db.insert(schema.contactLink).values([
    { kind: "email", value: contactEmail },
    { kind: "github", value: "https://github.com/Aris-Artates" },
    { kind: "linkedin", value: "https://www.linkedin.com/in/aris-artates/" },
    { kind: "facebook", value: "https://www.facebook.com/aris.artates.00" },
  ]);
  // Written last: its rows mark the seed as complete.
  await db.insert(schema.routeStatus).values(schema.ROUTES.map((route) => ({ route })));
  return true;
}
