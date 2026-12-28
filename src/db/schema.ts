import {
  boolean,
  customType,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const bytes = customType<{ data: Uint8Array<ArrayBuffer>; driverData: Uint8Array<ArrayBuffer> }>({
  dataType: () => "bytea",
  toDriver: (value) => Buffer.from(value),
});

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const ROUTES = ["/", "/timeline", "/projects", "/contact"] as const;
export const LINK_KINDS = ["email", "github", "linkedin", "facebook"] as const;
export const SETTINGS = ["matched-highlight"] as const;
export const PROJECT_COLOURS = ["paper", "yellow", "red", "green", "black"] as const;
export const PICTURE_TYPES = ["image/webp", "image/jpeg", "image/png"] as const;

export const routeStatus = pgTable("route_status", {
  route: text("route", { enum: ROUTES }).primaryKey(),
  state: text("state", { enum: ["live", "maintenance"] })
    .notNull()
    .default("live"),
  note: text("note"),
  expectedBack: date("expected_back", { mode: "string" }),
  updatedAt: updatedAt(),
});

export const milestone = pgTable("milestone", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  // Month precision, "2025-09". No end means still going.
  startedOn: text("started_on").notNull(),
  endedOn: text("ended_on"),
  photo: text("photo"),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: updatedAt(),
});

/** Photos added in the admin panel. A new photo is a new row, so its address never changes. */
export const picture = pgTable("picture", {
  id: uuid("id").primaryKey().defaultRandom(),
  alt: text("alt").notNull(),
  type: text("type", { enum: PICTURE_TYPES }).notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  data: bytes("data").notNull(),
  // Set by the daily clean-up, which removes the photo a day later if it is still not used.
  unusedSince: timestamp("unused_since", { withTimezone: true }),
  createdAt: createdAt(),
});

export const project = pgTable("project", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  stage: text("stage").notNull(),
  stack: text("stack").notNull(),
  repoUrl: text("repo_url"),
  demoUrl: text("demo_url"),
  // A picture that comes with the site, from src/images/projects.ts
  image: text("image"),
  // An added photo, used instead of the one above
  pictureId: uuid("picture_id").references(() => picture.id),
  colour: text("colour", { enum: PROJECT_COLOURS }).notNull().default("paper"),
  isActive: boolean("is_active").notNull().default(true),
  position: integer("position").notNull().default(0),
  updatedAt: updatedAt(),
});

export const contactLink = pgTable("contact_link", {
  kind: text("kind", { enum: LINK_KINDS }).primaryKey(),
  value: text("value").notNull(),
  isVisible: boolean("is_visible").notNull().default(true),
  updatedAt: updatedAt(),
});

/** Switches for the whole site. One without a row is on. */
export const setting = pgTable("setting", {
  name: text("name", { enum: SETTINGS }).primaryKey(),
  isOn: boolean("is_on").notNull(),
  updatedAt: updatedAt(),
});

export const message = pgTable(
  "message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    body: text("body").notNull(),
    senderHash: text("sender_hash").notNull(),
    delivery: text("delivery", { enum: ["pending", "sent", "failed", "off"] })
      .notNull()
      .default("pending"),
    createdAt: createdAt(),
  },
  (table) => [index("message_created_at_idx").on(table.createdAt)],
);

// Column names below are set by Better Auth.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export type Route = (typeof ROUTES)[number];
export type LinkKind = (typeof LINK_KINDS)[number];
export type Setting = (typeof SETTINGS)[number];
export type RouteStatus = typeof routeStatus.$inferSelect;
export type Milestone = typeof milestone.$inferSelect;
export type Project = typeof project.$inferSelect;
export type ProjectColour = (typeof PROJECT_COLOURS)[number];
export type PictureType = (typeof PICTURE_TYPES)[number];
export type ContactLink = typeof contactLink.$inferSelect;
export type Message = typeof message.$inferSelect;
