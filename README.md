# Ledger

A personal finance content platform. Next.js 15 (App Router) + TypeScript
(strict) + Tailwind CSS + shadcn/ui + Prisma/PostgreSQL.

## Status

Built so far:

- **Architecture scaffold** — Next.js, Tailwind, shadcn/ui, Prisma, strict
  TypeScript.
- **Content & Editorial** — MDX articles with a database-backed metadata
  layer, categories, Draft → Review → Published workflow with role-gated
  server-side transitions, and Postgres full-text search.

Not yet built: auth (login isn't wired up, so the editorial workflow has no
UI yet — see "Content & Editorial" below), monetization/Stripe, finance
widgets, comments, newsletter. This README grows with each feature as it's
built.

## Prerequisites

- Node.js 22+
- A PostgreSQL database (local or hosted)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env file and fill in `DATABASE_URL`:

   ```bash
   cp .env.example .env
   ```

3. Generate the Prisma client and apply migrations:

   ```bash
   npx prisma generate
   npx prisma migrate deploy   # or `migrate dev` if you're adding new migrations
   ```

4. Seed sample users and articles:

   ```bash
   npm run db:seed
   ```

5. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint
- `npm run test` — Vitest unit tests
- `npm run test:e2e` — Playwright e2e tests
- `npm run db:seed` — seed users + articles (also runnable via `npx prisma db seed`)

## Content & Editorial

- Article **bodies** are `.mdx` files in `src/content/articles/`. Article
  **metadata** (status, category, tags, isPremium, timestamps, search
  vector) lives in the `Article` table and is the source of truth for
  everything queryable — the two are linked by `Article.contentPath`.
- Full-text search runs on Postgres itself: a trigger
  (`prisma/migrations/20260711213309_add_fulltext_search`) keeps a
  `tsvector` column in sync with title/excerpt/tags, indexed with GIN.
  Prisma can't express generated columns or triggers, so that migration is
  hand-written SQL rather than something `prisma migrate dev` would produce
  on its own — keep that in mind if you regenerate migrations from schema
  changes.
- The Draft → Review → Published workflow lives in `src/actions/articles.ts`
  and is role-gated via `src/lib/rbac.ts` (unit tested in
  `tests/unit/rbac.test.ts`). These are **not** Next.js Server Actions
  bound to a form — a public Server Action would let a client pass any
  `actorId` and forge its own role. They're plain functions that expect
  `actorId` from a trusted, server-verified session. There's no session yet
  (that lands with the Users & Roles feature), so nothing calls them from
  the UI yet — call them directly (e.g. from a script or the Prisma
  console) if you want to exercise the workflow before auth exists.
- Seeded users (see `prisma/seed.ts`) all share the password
  `password123` once login exists: `admin@ledger.test`, `editor@ledger.test`,
  `writer@ledger.test`, `reader@ledger.test`.

## Stack notes

- **Prisma is pinned to v6.** `create-next-app`/`npm install` will happily
  pull Prisma 7, which changed the client generation model (a
  `prisma.config.ts` file, a relocated generated client, etc.) in ways that
  `@auth/prisma-adapter` doesn't yet declare support for. Don't bump past v6
  without checking adapter compatibility first.
- **shadcn/ui components were hand-added**, not installed via `npx shadcn
  add`, because this sandbox's network policy blocks `ui.shadcn.com`. The
  `components.json` is in place, so `npx shadcn add <component>` should work
  normally on a machine/environment with unrestricted network access.
- Money is stored as integer cents, never floats; all timestamps are UTC.
