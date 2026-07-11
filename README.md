# Ledger

A personal finance content platform. Next.js 15 (App Router) + TypeScript
(strict) + Tailwind CSS + shadcn/ui + Prisma/PostgreSQL.

## Status

This is the architecture scaffold: the toolchain is wired up (Next.js,
Tailwind, shadcn/ui, Prisma, strict TypeScript) and `npm run dev` serves a
placeholder homepage. Features (content/editorial, auth, monetization,
widgets, engagement) are being built one at a time on top of this — see the
project plan for the full sequence. This README will grow with each feature
(auth env vars, Stripe test-mode setup, seed data) as it's built.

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

3. Generate the Prisma client and apply the schema:

   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint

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
