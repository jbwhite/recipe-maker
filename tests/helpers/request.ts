// Stand-in for the current request, behind the next/headers mock in tests/setup.ts.
// Both maps are emptied after every test.

export type SetCookieOptions = Record<string, unknown>;

// The browser's cookies, with the options each was set with.
export const cookieJar = new Map<string, { value: string; options?: SetCookieOptions }>();
export const requestHeaders = new Map<string, string>();
