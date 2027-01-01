import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";
import type { User } from "@/types/user";

// Login sessions. The browser holds a random token in a cookie; the database stores only
// its hash, so a leaked database can't be used to log in as anyone.

const COOKIE = "session";
const LIFETIME = 60 * 60 * 24 * 30; // 30 days, in seconds

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Logs the user in. Call only from a route handler, since it sets a cookie.
export async function createSession(userId: number): Promise<void> {
    const token = randomBytes(32).toString("base64url");
    await db.run("DELETE FROM session WHERE expires_at <= unixepoch()");
    await db.run(
        "INSERT INTO session (token_hash, user_id, expires_at) VALUES (?, ?, unixepoch() + ?)",
        [hashToken(token), userId, LIFETIME]
    );
    (await cookies()).set(COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        // Next sets this header when no proxy has. Plain http (localhost, a home network)
        // needs a cookie without `secure`, or browsers would drop it.
        secure: (await headers()).get("x-forwarded-proto") === "https",
        path: "/",
        maxAge: LIFETIME,
    });
}

// The logged-in user, or null. Reading the cookie makes any page that calls this render
// per request.
export async function getCurrentUser(): Promise<User | null> {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) return null;
    const user = await db.get<User>(
        `SELECT users.id, users.email
         FROM session JOIN users ON users.id = session.user_id
         WHERE session.token_hash = ? AND session.expires_at > unixepoch()`,
        [hashToken(token)]
    );
    return user ?? null;
}

// Logs out of this browser. Call only from a route handler, since it clears a cookie.
export async function deleteSession(): Promise<void> {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (token) await db.run("DELETE FROM session WHERE token_hash = ?", [hashToken(token)]);
    jar.delete(COOKIE);
}
