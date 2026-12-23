# test-g

Find businesses in Indian cities by category and keyword, then collect details from their own websites.

This repository currently contains the app foundation: email and password sign-in, a signed-in layout (top bar with an account menu, side navigation with Home) and a home page. There is no public sign-up; the first admin is created by the seed command.

## Stack

Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Radix UI, lucide-react, PostgreSQL with Prisma 6, next-auth 4 with bcryptjs, next-safe-action and Zod 4.

Next.js 16 differs from older versions. Read the guides in `node_modules/next/dist/docs` before changing framework code. In particular: the old `middleware` file is called `proxy`, `next build` no longer runs lint, and `params` / `searchParams` are async.

## Run it locally (fresh clone)

Prerequisites: Node.js (22 or newer) with npm, and a running PostgreSQL server with an empty database.

1. Install dependencies (this also runs `prisma generate`):

   ```bash
   npm install
   ```

2. Create your settings file and fill it in:

   ```bash
   cp .env.example .env
   ```

   | Variable | What to put there |
   | --- | --- |
   | `DATABASE_URL` | PostgreSQL connection string for your empty database |
   | `NEXTAUTH_URL` | Public URL of the app, `http://localhost:3000` locally |
   | `NEXTAUTH_SECRET` | A random secret. Generate one with `openssl rand -base64 32` |
   | `SEED_ADMIN_EMAIL` | Email of the first admin account |
   | `SEED_ADMIN_PASSWORD` | Password of the first admin account |

   `.env` is ignored by git. Never commit real values; `.env.example` only holds placeholders. If a required setting is missing or invalid the app stops at start with a message naming it.

3. Apply the committed database migrations:

   ```bash
   npm run db:migrate
   ```

   This runs `prisma migrate deploy`, which only applies migrations that are already committed. Developers who change `prisma/schema.prisma` create a new migration with `npx prisma migrate dev --name <name>` and commit the generated folder under `prisma/migrations`.

4. Create the first admin account:

   ```bash
   npm run db:seed
   ```

   The seed is create-only. It creates the admin from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` only when no user has that email, and prints whether the admin was created or already existed. It never changes the password or role of an existing account.

5. Start the app and sign in with the admin email and password:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server (a `predev` step first checks the environment variables and exits naming any that are missing or invalid) |
| `npm run build` | `prisma generate` and a production build |
| `npm run start` | Start the production server after `build` (a `prestart` step runs the same environment check) |
| `npm run lint` | ESLint, including the import rules below |
| `npm run typecheck` | `next typegen` and `tsc --noEmit` |
| `npm run deps:check` | madge: fails on circular imports in `src` |
| `npm run db:migrate` | `prisma migrate deploy` |
| `npm run db:seed` | Create the first admin (create-only) |
| `npm run check` | typecheck, lint, deps:check and build, in that order. Needs no database |

## Folder layout

```
src/app                 Routes only. Signed-in pages live in the (app) route group.
                        Pages compose features and never touch the database.
src/features/<domain>   One folder per business domain, holding only the folders it needs
                        from: actions, components, queries, schemas, services, utils, constants.
                        index.ts exports what the browser may use.
                        server.ts exports server-only code.
src/components/ui       Shared UI primitives.
src/components/layout   The app layout.
src/lib                 Shared helpers: Prisma client, environment checks, logger, user-facing errors.
prisma                  Schema, committed migrations and the seed.
```

The first domain is `identity` (sign-in and users). Do not create empty folders for future features.

## Import rules (enforced by ESLint)

- Prisma (`@prisma/client`, `@/lib/prisma`) is used only in `features/*/queries` (reads), `features/*/services` (writes) and `src/lib`.
- Services must not read the session or refresh pages: `src/features/*/services/**` cannot import `next/cache`, `next-auth`, `next-auth/*`, or the identity session helpers (`server`, `session`, `auth-options`, `auth-action-client`).
- `src/lib` and `src/components/ui` never import from `src/features` or `src/app`.
- No circular imports, checked by `npm run deps:check` (madge).

## Server action order

Every server action does these four steps, in this order:

1. **Check access.** Build the action with `authActionClient` from `@/features/identity/server`, which rejects callers who are not signed in (and role checks go here too).
2. **Validate input.** Give the action a Zod schema with `.inputSchema(...)`, so the service only receives valid data.
3. **Call a service.** The action calls a function in `features/<domain>/services` to do the work. Services write to the database but never read the session or refresh pages; pass them what they need.
4. **Refresh the page.** After the service succeeds, call `revalidatePath(...)` (from `next/cache`) so the page shows the new data.

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { authActionClient } from '@/features/identity/server';

export const renameThing = authActionClient
  .inputSchema(renameThingSchema)            // 2. validate input
  .action(async ({ parsedInput, ctx }) => {  // 1. access already checked by authActionClient
    await renameThingService(ctx.session.user.id, parsedInput); // 3. call a service
    revalidatePath("/things");               // 4. refresh the page
  });
```

Every protected page calls `await requireSession()` itself (the layout alone is not enough, because Next can skip it), and every server action uses `authActionClient`.

This order is documented and followed in the code; it is not enforced by a lint rule.

## Notes

- Read [CLAUDE.md](CLAUDE.md) first for what the app is for and the product rules that always apply.
- Users only ever see short friendly error messages. Internal error details are logged on the server and never sent to the browser.
- Build every screen from [docs/wireframes/index.html](docs/wireframes/index.html): its layout, parts, states and wording. If a screen must differ, change the wireframe first. Product rules, limits and security still come from the approved stories.
- Not included yet: business search, Google Places, website details, AI sorting, images, background jobs, user management screens, password reset, deployment.
