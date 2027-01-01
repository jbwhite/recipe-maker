# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Workflow rules

- Never commit directly to `main`. For any change, create a feature branch from an up-to-date `main` (`git checkout main && git pull && git checkout -b <branch>`), commit there, push, and open a PR against `main`.
- Squash the branch to a single commit before opening the PR. Fixes made after the PR is open (e.g. from review) go in as new commits on top; do not rewrite history once the PR exists.
- Every PR that changes behavior includes new or updated unit tests covering that change (new features, bug fixes — add a test that fails without the fix — and changed behavior; update tests that the change makes outdated). Changes with no testable behavior (docs, config, pure styling) need no tests, but say so in the PR description. Before opening the PR, and before pushing later commits, `npm test`, `npm run lint` and `npm run build` must all pass; list what tests were added or changed in the PR description. See the Testing section for conventions.
- Never merge a PR unless `jbwhite` has given you explicit permission to merge that specific PR in the conversation. (A GitHub approval isn't possible: Claude uses `jbwhite`'s credentials, so GitHub treats them as the PR author.)

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also the main type check; there is no separate `tsc` script)
- `npm run lint` — ESLint (flat config, `eslint-config-next`)
- `npm run db:init` — create an empty `databases/recipes.sqlite` from `databases/schema.sql` (`scripts/db-init.mjs`); refuses if the file already exists. Run it once after cloning; the app fails with "no such table" without it. Pass a path to create a database elsewhere: `npm run db:init -- <path>`.
- `npm test` — run the Vitest suite once; `npm run test:watch` — watch mode. Run a single file with `npm test -- tests/lib/recipeFilter.test.ts`.
- CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, test and build on every pull request and push to `main`, on the newest release of the Node major version in `.nvmrc` (`check-latest: true`). The version floats on purpose so that a Node update that breaks something shows up right away; the user then decides whether to fix it or pin an older version. Keep local Node current too (`nvm install`), since a newer Node brings a newer npm that can disagree about `package-lock.json`.

## Stack

Next.js 16 (App Router) + React 19, TypeScript (strict), Tailwind CSS v4 (via `@tailwindcss/postcss`, configured in `app/globals.css`, no `tailwind.config`). Path alias `@/*` maps to the repo root.

## Architecture

A recipe CRUD app with optional user accounts, backed by a local SQLite file (tables `recipe`, `users`, `session`).

**Database** — `lib/db.ts` exports `db`, the shared `sqlite`/`sqlite3` connection to `databases/recipes.sqlite`, opened once at module load with a top-level `await` (use it directly; don't await it). The `.sqlite` file is gitignored: each checkout has its own local data, created by `npm run db:init`. `databases/schema.sql` is the committed source of truth for the schema; there are no migrations, so when you change the schema, update `schema.sql` and apply the same change to your local database by hand.

`ingredients`, `instructions` and `tags` are string arrays stored as JSON text: routes `JSON.stringify` on write; on read, rows are converted with `toRecipe` (`lib/recipeRow.ts`), which parses the JSON columns. `favorite` is stored as `0`/`1` and returned as a boolean. `user_id` (returned as `userId`) is the recipe's owner, or `NULL` if it has none.

**Accounts** — email/password, with no auth library:
- `lib/password.ts` hashes passwords with salted scrypt; `lib/users.ts` creates and authenticates users; `lib/credentials.ts` validates the request bodies.
- `lib/session.ts`: the `session` cookie holds a random token and the `session` table its SHA-256. `getCurrentUser()` returns the logged-in `User` or `null`; use it in server components and route handlers.
- `POST /api/auth/signup`, `/login` and `/logout`; pages `/signup` and `/login` share `AuthForm`. After login or logout, client code calls `router.refresh()` so the header in the root layout updates.
- Logging in is optional. A new recipe belongs to whoever is logged in, or to no one. **Ownership is only recorded, not enforced**: anyone can still see, edit and delete every recipe. Access rules are planned for later.

**Reads** — `lib/recipes.ts` has the shared read queries, `getRecipes()` (alphabetized by title) and `getRecipe(id)` (returns `null` if missing), which return `Recipe` objects, and `getTags()` (every tag in use). Both server components and the `GET` routes call them. Each calls `await connection()` (from `next/server`) first so that pages using them render per request instead of being prerendered at build time; keep that call in any new read function a page uses, or the page will be built as a stale static snapshot.

**API routes** (`app/api/recipe/`) — used by client components; writes live here:
- `route.ts`: `GET` list, `POST` create
- `[id]/route.ts`: `GET` (404 if missing), `PUT` (full update, excluding `favorite`), `PATCH` (`{ favorite: boolean }` only; 400 on any other body, 404 if missing), `DELETE`

Route handlers receive `params` as a `Promise` and must `await` it (Next 16 convention).

**Pages** — Server components read data by calling `lib/recipes.ts` directly; they must not `fetch` the app's own API routes (that needs a running server, which breaks `next build`). Client components (`"use client"`) use relative `/api/...` URLs.
- `app/layout.tsx` — top header (app name, login/signup links or the user's email and "Log out", "New recipe" button) and a centered `max-w-4xl` content column.
- `/` (`app/page.tsx`) renders `RecipeList` (server; loads all recipes), which passes them to `RecipeBrowser` (client). `RecipeBrowser` does search (title, ingredients, tags), tag-chip filtering and a favorites-only toggle in memory, and renders a grid of `RecipeCard`s.
- `/recipes/[id]` — detail view. `DisplayRecipe` (`components/Recipe.tsx`) is a client component that owns the favorite toggle (`FavoriteButton`): it sends `PATCH` and updates state only after the server confirms, with the button disabled while the request is pending. The page passes the Edit link and `DeleteRecipe` button in through its `actions` prop.
- `/recipes/create` and `/recipes/[id]/edit` — thin pages around the shared client `RecipeForm` (`mode: "create"` or `"edit"` with `initial`). Both pages are server components that load the existing tags with `getTags` (the edit page also loads the recipe) for `TagInput`, which autocompletes the tag being typed. Ingredients/instructions are entered one per line, tags comma-separated; items are trimmed and empty ones dropped. The favorite checkbox is create-only (`PUT` doesn't touch `favorite`).
- Missing recipes call `notFound()`, which renders `app/not-found.tsx`.

**Printing** — `/recipes/[id]/print` is a print preview (`PrintRecipe`, client) with a 2 column / 1 column toggle. It measures the recipe in both layouts and picks the largest font size that needs the fewest pages; the default is 2 columns if that fits on one page, otherwise 1. The rules are in `lib/printLayout.ts`, whose page size must match the `@page` margin in `globals.css`. Spacing inside the printed sheet is in `em` so it scales with the font size; UI around it is `print:hidden`.

**Styling** — Tailwind only, light mode only: `zinc` grays, `blue-600` accent, white `rounded-lg` cards with `zinc-200` borders. Use `buttonStyles` (`components/button.ts`) for buttons and button-like links, and `Tag` for tag pills.

The shared `Recipe` type lives in `types/recipe.ts`. Pure helpers live in `lib/`: `recipeFilter.ts` (list search/filtering), `recipeInput.ts` (`toList`, form text parsing) and `tagSuggest.ts` (tag autocomplete).

## Testing

Vitest (`vitest.config.mts`) with React Testing Library. Tests live in `tests/`, mirroring the source folders (`tests/lib`, `tests/api`, `tests/components`); shared sample data is in `tests/fixtures.ts`. Tests are required with behavior changes (see Workflow rules).

- **Never touch the app database.** `lib/db.ts` opens `DATABASE_PATH` when set; the Vitest config sets it to `":memory:"`, and `tests/setup.ts` aborts the run if it's anything else. Each test file gets its own in-memory database. Database-backed tests call `resetDatabase()` from `tests/helpers/db.ts` in `beforeEach` (applies `schema.sql`, empties every table) and can seed rows with `insertRecipe()`.
- **API routes** are tested by calling the exported handlers directly with a `Request` and `{ params: Promise.resolve({ id }) }`.
- **`connection()`** from `next/server` throws outside a real Next request, so `tests/setup.ts` mocks it as a no-op; the rest of `next/server` is real. `cookies()` and `headers()` from `next/headers` are mocked too, backed by the maps in `tests/helpers/request.ts`; log in a test user with `createSession(await insertUser(email))`.
- **Components** need `// @vitest-environment jsdom` as the file's first line (the default environment is node). Stub `fetch` with `vi.stubGlobal` and mock `next/navigation` with `vi.mock`.
- **Async server components** (`RecipeList`, the pages) can't be unit-tested with Vitest; keep their logic in testable helpers.
