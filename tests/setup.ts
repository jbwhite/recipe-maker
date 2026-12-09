// Runs before every test file is loaded (see vitest.config.mts).

// Guard: lib/db.ts opens DATABASE_PATH at import time. Abort the whole run unless it
// points at an in-memory database, so tests can never open databases/recipes.sqlite.
if (process.env.DATABASE_PATH !== ":memory:") {
    throw new Error(
        `Refusing to run tests: DATABASE_PATH must be ":memory:" (got ${JSON.stringify(process.env.DATABASE_PATH)}). ` +
        "Run tests with `npm test`, which uses vitest.config.mts."
    );
}

import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// lib/recipes.ts calls connection() to opt pages out of prerendering. Outside a real
// Next request it throws, so make it a no-op in tests; the rest of next/server is real.
vi.mock("next/server", async (importOriginal) => ({
    ...(await importOriginal<typeof import("next/server")>()),
    connection: async () => {},
}));

afterEach(() => {
    cleanup();
});
