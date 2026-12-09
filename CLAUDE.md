# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Workflow rules

- Never commit directly to `main`. For any change, create a feature branch from an up-to-date `main` (`git checkout main && git pull && git checkout -b <branch>`), commit there, push, and open a PR against `main`.
- Squash the branch to a single commit before opening the PR. Fixes made after the PR is open (e.g. from review) go in as new commits on top; do not rewrite history once the PR exists.
- Never merge a PR unless `jbwhite` has given you explicit permission to merge that specific PR in the conversation. (A GitHub approval isn't possible: Claude uses `jbwhite`'s credentials, so GitHub treats them as the PR author.)

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also the main type check; there is no separate `tsc` script)
- `npm run lint` — ESLint (flat config, `eslint-config-next`)

There is no test framework set up.

## Stack

Next.js 16 (App Router) + React 19, TypeScript (strict), Tailwind CSS v4 (via `@tailwindcss/postcss`, configured in `app/globals.css`, no `tailwind.config`). Path alias `@/*` maps to the repo root.

## Architecture

A single-table recipe CRUD app backed by a local SQLite file.

**Database** — `lib/db.ts` exports `dbPromise`, a shared `sqlite`/`sqlite3` connection to `databases/recipes.sqlite` (committed to git, data included; there are no migrations). The schema is in `databases/schema.sql`; when you change the schema of the `.sqlite` file, update `schema.sql` to match, since a binary diff doesn't show it.

`ingredients`, `instructions` and `tags` are string arrays stored as JSON text: routes `JSON.stringify` on write; on read, both `GET` routes convert rows with `toRecipe` (`lib/recipeRow.ts`), which parses the JSON columns. `favorite` is stored as `0`/`1` and returned as a boolean.

**API routes** (`app/api/recipe/`) — all data access goes through these:
- `route.ts`: `GET` list, `POST` create
- `[id]/route.ts`: `GET` (404 if missing), `PUT` (full update, excluding `favorite`), `PATCH` (`{ favorite: boolean }` only; 400 on any other body, 404 if missing), `DELETE`
- `create/route.ts` is stale (uses old `name`/`description` columns) and unused; the create form posts to `/api/recipe`.

Route handlers receive `params` as a `Promise` and must `await` it (Next 16 convention).

**Pages** — Server components fetch from the API over HTTP using a hardcoded `http://localhost:3000` base URL (`components/RecipeList.tsx`, `app/recipes/[id]/page.tsx`) rather than querying the DB directly. Client components (`"use client"`) use relative `/api/...` URLs.
- `/` (`app/page.tsx`) renders `RecipeList` — this is the actual list view; `app/recipes/page.tsx` is an unused alternative.
- `/recipes/[id]` — detail view with edit link and `DeleteRecipe` client button. `DisplayRecipe` (`components/Recipe.tsx`) is a client component that owns the favorite toggle: it sends `PATCH` and updates state only after the server confirms, with the button disabled while the request is pending.
- `/recipes/create` and `/recipes/[id]/edit` — client-side forms built from `FormInput`, `TextArea`, `ReactiveButton`. Ingredients/instructions are entered one per line (split on `\n`), tags comma-separated. The create form also has a favorite checkbox. The two forms duplicate their logic.

The shared `Recipe` type lives in `types/recipe.ts`.
