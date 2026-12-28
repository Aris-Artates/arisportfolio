# Aris Artates profile site

A personal profile site built for the client, Aris Artates. It says who the client is, steps through a timeline one date at a time, lists projects and takes messages. An admin panel edits the content and can take any page offline.

Next.js, TypeScript, Postgres and hand-written CSS.

## Run it locally

Needs Node 24 or later. No accounts are needed: development uses an in-process Postgres.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The admin panel is at the address set in `ADMIN_PATH`, and nowhere else.

The local database resets on restart. Set `DATABASE_URL=pglite:.local/db` to keep changes.

## Commands

| Command               | What it does                                       |
| --------------------- | -------------------------------------------------- |
| `npm run dev`         | Local server on port 3000                          |
| `npm run check`       | Formatting, lint and types                         |
| `npm run build`       | Production build                                   |
| `npm run db:generate` | Writes a migration after a schema change           |
| `npm run db:migrate`  | Applies migrations to the database in `.env.local` |

## Where things are

- `src/app/(site)`: public pages
- `src/app/admin`, `src/admin`: admin panel
- `src/auth`: sign-in and permission checks
- `src/content`: cached reads for the public pages, and storage of projects with their photos
- `src/contact`: message checks, storage and email
- `src/db`: schema, connection and starting content
- `src/print`: draws photos as two-ink prints, at the size they are shown
- `src/env`: environment rules

## Deploying

Vercel runs migrations, then builds. Every variable is described in `.env.example`. Preview and production each need their own database and secrets.

## Licence

The code is under the [MIT License](LICENSE). It does not cover these pictures in `src/images` and `src/app`:

- The portrait of Aris Artates, which may not be reused.
- The project screenshots, which belong to the owners of those projects.
- The reference photos, which are from Unsplash under the Unsplash License. Photographers are credited in `src/images/photos.ts`.
