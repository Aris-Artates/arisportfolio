import type { Ink } from "@/print/inks";

type Work = { title: string; text: string; photo: string; paper: Ink; plate: Ink };

export const WORK: Work[] = [
  {
    title: "Business web apps",
    text: "Full-stack web applications for payroll calculations, user permissions and internal business tools.",
    photo: "wireframes",
    paper: "ground",
    plate: "red",
  },
  {
    title: "Testing",
    text: "Checking a release before it goes out, and writing up defects so they can be reproduced and fixed.",
    photo: "checklist",
    paper: "yellow",
    plate: "red",
  },
  {
    title: "Tools and automation",
    text: "Scripts that check data, compare environments and take over repetitive tasks.",
    photo: "code",
    paper: "ground",
    plate: "green",
  },
  {
    title: "Games and keyboards",
    text: "Typing games, keyboard tools and custom firmware for a split keyboard.",
    photo: "keyboard",
    paper: "yellow",
    plate: "green",
  },
  {
    title: "Video editing",
    text: "Short-form video for TikTok, Reels and YouTube Shorts, freelance from 2021 to 2025.",
    photo: "editing",
    paper: "ground",
    plate: "red",
  },
];
