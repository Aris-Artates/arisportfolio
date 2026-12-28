import { z } from "zod";
import { LINK_KINDS, PROJECT_COLOURS, ROUTES, SETTINGS, type LinkKind } from "@/db/schema";
import { MAX_SIDE, MAX_STORED_BYTES, readPhotoFacts } from "@/images/photo";

const text = (max: number) =>
  z.string().trim().min(1, "Required.").max(max, `Use ${max} characters or fewer.`);
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" || value === null ? null : value), schema.nullable());
const checkbox = z.preprocess((value) => value === "on", z.boolean());
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use year and month, like 2025-09.");
const httpsUrl = z.url({ protocol: /^https$/, error: "Use a full https:// address." }).max(300);

/** Picture choice that means the added photo, and not one that comes with the site. */
export const OWN_PHOTO = "own";

// The browser shrinks a photo before sending it. A request may not come from that form, so check again.
const photo = z.preprocess(
  (value) => (value instanceof File && value.size > 0 ? value : null),
  z
    .file()
    .max(MAX_STORED_BYTES, "Too large to store.")
    .transform(async (file, ctx) => {
      const data = new Uint8Array(await file.arrayBuffer());
      const facts = readPhotoFacts(data);
      if (!facts) ctx.addIssue("Use a JPEG, PNG or WebP photo.");
      else if (Math.min(facts.width, facts.height) < 1) ctx.addIssue("The photo is empty.");
      else if (Math.max(facts.width, facts.height) > MAX_SIDE) {
        ctx.addIssue(`Use ${MAX_SIDE} pixels or fewer on each side.`);
      } else return { ...facts, data };
      return z.NEVER;
    })
    .nullable(),
);

export const idInput = z.object({ id: z.uuid() });

export const routeInput = z.object({
  route: z.enum(ROUTES),
  state: z.enum(["live", "maintenance"]),
  note: optional(z.string().trim().max(300, "Use 300 characters or fewer.")),
  expectedBack: optional(z.iso.date("Use a valid date.")),
});

export const settingInput = z.object({ name: z.enum(SETTINGS), isOn: checkbox });

export const milestoneInput = z
  .object({
    id: optional(z.uuid()),
    title: text(80),
    summary: text(400),
    startedOn: month,
    endedOn: optional(month),
    photo: optional(z.string().max(60)),
    isPublished: checkbox,
  })
  .refine(({ startedOn, endedOn }) => !endedOn || endedOn >= startedOn, {
    path: ["endedOn"],
    message: "The end can't be before the start.",
  });

export const projectInput = z
  .object({
    id: optional(z.uuid()),
    name: text(60),
    summary: text(400),
    stage: text(40),
    stack: text(120),
    repoUrl: optional(httpsUrl),
    demoUrl: optional(httpsUrl),
    image: optional(z.string().max(60)),
    photo,
    photoAlt: z.string().trim().max(200, "Use 200 characters or fewer.").default(""),
    colour: z.enum(PROJECT_COLOURS),
    position: z.coerce.number().int().min(0).max(999),
    isActive: checkbox,
  })
  .refine(({ image, photoAlt }) => image !== OWN_PHOTO || photoAlt, {
    path: ["photoAlt"],
    message: "Required.",
  });

const LINK_HOSTS: Record<Exclude<LinkKind, "email">, string> = {
  github: "github.com",
  linkedin: "linkedin.com",
  facebook: "facebook.com",
};

export const linkInput = z
  .object({ kind: z.enum(LINK_KINDS), value: z.string().trim().max(300), isVisible: checkbox })
  .superRefine(({ kind, value }, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", path: ["value"], message });

    if (kind === "email") {
      if (!z.email().safeParse(value).success) fail("Enter a valid email address.");
      return;
    }
    const url = httpsUrl.safeParse(value).success ? new URL(value) : null;
    const host = LINK_HOSTS[kind];
    if (!url || (url.hostname !== host && !url.hostname.endsWith(`.${host}`))) {
      fail(`Use a full https:// address on ${host}.`);
    }
  });
