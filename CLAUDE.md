# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also the main type check; there is no separate `tsc` script)
- `npm run lint` — ESLint (flat config, `eslint-config-next`)

There is no test framework set up.

## Stack

Next.js 16 (App Router) + React 19, TypeScript (strict), Tailwind CSS v4 (via `@tailwindcss/postcss`, configured in `app/globals.css`, no `tailwind.config`). Path alias `@/*` maps to the repo root.

## Architecture

A single-table recipe CRUD app backed by a local SQLite file.

**Database** — `lib/db.ts` exports `dbPromise`, a shared `sqlite`/`sqlite3` connection to `databases/recipes.sqlite` (committed to git; there are no migrations). Schema:

```sql
CREATE TABLE recipe (id INTEGER PRIMARY KEY, title TEXT NOT NULL,
  ingredients TEXT NOT NULL, instructions TEXT NOT NULL, tags TEXT NOT NULL);
```

`ingredients`, `instructions` and `tags` are string arrays stored as JSON text: routes `JSON.stringify` on write and `JSON.parse` on read. Note `GET /api/recipe` (list) returns raw rows *without* parsing these columns, while `GET /api/recipe/[id]` parses them.

**API routes** (`app/api/recipe/`) — all data access goes through these:
- `route.ts`: `GET` list, `POST` create
- `[id]/route.ts`: `GET`, `PUT`, `DELETE`
- `create/route.ts` is stale (uses old `name`/`description` columns) and unused; the create form posts to `/api/recipe`.

Route handlers receive `params` as a `Promise` and must `await` it (Next 16 convention).

**Pages** — Server components fetch from the API over HTTP using a hardcoded `http://localhost:3000` base URL (`components/RecipeList.tsx`, `app/recipes/[id]/page.tsx`) rather than querying the DB directly. Client components (`"use client"`) use relative `/api/...` URLs.
- `/` (`app/page.tsx`) renders `RecipeList` — this is the actual list view; `app/recipes/page.tsx` is an unused alternative.
- `/recipes/[id]` — detail view (`DisplayRecipe`) with edit link and `DeleteRecipe` client button.
- `/recipes/create` and `/recipes/[id]/edit` — client-side forms built from `FormInput`, `TextArea`, `ReactiveButton`. Ingredients/instructions are entered one per line (split on `\n`), tags comma-separated. The two forms duplicate their logic; `components/RecipeForm.tsx` is an empty placeholder, presumably for extracting it.

The `Recipe` type lives in `types/recipe.ts` (it omits `tags`; `components/RecipeList.tsx` also redeclares its own local copy).
