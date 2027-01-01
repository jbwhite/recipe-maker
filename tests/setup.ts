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
import { cookieJar, requestHeaders, type SetCookieOptions } from "./helpers/request";

// lib/recipes.ts calls connection() to opt pages out of prerendering. Outside a real
// Next request it throws, so make it a no-op in tests; the rest of next/server is real.
vi.mock("next/server", async (importOriginal) => ({
    ...(await importOriginal<typeof import("next/server")>()),
    connection: async () => {},
}));

// cookies() and headers() also throw outside a real request; back them with plain maps.
vi.mock("next/headers", () => ({
    cookies: async () => ({
        get: (name: string) => cookieJar.get(name),
        set: (name: string, value: string, options?: SetCookieOptions) => { cookieJar.set(name, { value, options }); },
        delete: (name: string) => { cookieJar.delete(name); },
    }),
    headers: async () => ({ get: (name: string) => requestHeaders.get(name) ?? null }),
}));

afterEach(() => {
    cleanup();
    cookieJar.clear();
    requestHeaders.clear();
});
