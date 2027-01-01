import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { createSession, deleteSession, getCurrentUser } from "@/lib/session";
import { insertRecipe, insertUser, resetDatabase } from "../helpers/db";
import { cookieJar, requestHeaders } from "../helpers/request";

let userId: number;
beforeEach(async () => {
    await resetDatabase();
    userId = await insertUser("me@example.com");
});

describe("sessions", () => {
    it("has no user without a cookie, or with one that isn't a session", async () => {
        expect(await getCurrentUser()).toBeNull();
        cookieJar.set("session", { value: "made-up" });
        expect(await getCurrentUser()).toBeNull();
    });

    it("identifies the logged-in user, without the password hash", async () => {
        await insertUser("other@example.com");
        await createSession(userId);
        expect(await getCurrentUser()).toEqual({ id: userId, email: "me@example.com" });
    });

    it("keeps the token out of the database and away from scripts", async () => {
        await createSession(userId);
        const { value, options } = cookieJar.get("session")!;
        const { token_hash } = await db.get("SELECT token_hash FROM session");
        expect(token_hash).not.toBe(value);
        expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", secure: false });
        // Someone who reads the database can't use what they find as a cookie.
        cookieJar.set("session", { value: token_hash });
        expect(await getCurrentUser()).toBeNull();
    });

    it("marks the cookie secure over https", async () => {
        requestHeaders.set("x-forwarded-proto", "https");
        await createSession(userId);
        expect(cookieJar.get("session")!.options).toMatchObject({ secure: true });
    });

    it("ignores expired sessions and removes them at the next login", async () => {
        await createSession(userId);
        await db.run("UPDATE session SET expires_at = unixepoch() - 1");
        expect(await getCurrentUser()).toBeNull();

        await createSession(userId);
        expect(await db.get("SELECT count(*) AS n FROM session")).toEqual({ n: 1 });
    });

    it("logs out for good, even if the old cookie comes back", async () => {
        await createSession(userId);
        const old = cookieJar.get("session")!;
        await deleteSession();
        expect(cookieJar.has("session")).toBe(false);

        cookieJar.set("session", old);
        expect(await getCurrentUser()).toBeNull();
    });
});

describe("deleting a user", () => {
    it("ends their sessions and keeps their recipes without an owner", async () => {
        const id = await insertRecipe({ userId });
        await createSession(userId);
        await db.run("DELETE FROM users WHERE id = ?", [userId]);

        expect(await db.all("SELECT * FROM session")).toEqual([]);
        expect(await db.get("SELECT user_id FROM recipe WHERE id = ?", [id])).toEqual({ user_id: null });
    });

    it("rejects recipes for a user that doesn't exist", async () => {
        await expect(insertRecipe({ userId: 999 })).rejects.toThrow(/FOREIGN KEY/);
    });
});
