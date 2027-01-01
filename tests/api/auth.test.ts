import { beforeEach, describe, expect, it } from "vitest";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { resetDatabase } from "../helpers/db";
import { cookieJar } from "../helpers/request";

beforeEach(resetDatabase);

const request = (body: unknown) =>
    new Request("http://localhost/api/auth", {
        method: "POST",
        body: typeof body === "string" ? body : JSON.stringify(body),
    });
const me = { email: "me@example.com", password: "correct horse" };

describe("signup, logout and login", () => {
    it("creates an account, logs in, logs out and logs back in", async () => {
        const created = await signup(request({ ...me, email: "Me@Example.com" }));
        expect(created.status).toBe(201);
        const user = await created.json();
        expect(user).toEqual({ id: expect.any(Number), email: "me@example.com" });
        expect(await getCurrentUser()).toEqual(user);
        expect((await db.get("SELECT password_hash FROM users")).password_hash).toMatch(/^scrypt\$/);

        expect((await logout()).status).toBe(204);
        expect(await getCurrentUser()).toBeNull();

        const loggedIn = await login(request({ ...me, email: " ME@example.com" }));
        expect(loggedIn.status).toBe(200);
        expect(await loggedIn.json()).toEqual(user);
        expect(await getCurrentUser()).toEqual(user);
    });
});

describe("POST /api/auth/signup", () => {
    it("returns 409 for an email that's taken, and keeps the first password", async () => {
        await signup(request(me));
        cookieJar.clear();

        const res = await signup(request({ email: "ME@example.com", password: "another password" }));
        expect(res.status).toBe(409);
        expect(cookieJar.has("session")).toBe(false);
        expect((await login(request(me))).status).toBe(200);
    });

    it.each([
        ["invalid JSON", "{not json"],
        ["a bad email", { ...me, email: "me" }],
        ["a short password", { ...me, password: "short" }],
    ])("returns 400 for %s and creates nothing", async (_label, body) => {
        const res = await signup(request(body));
        expect(res.status).toBe(400);
        expect(typeof (await res.json()).error).toBe("string");
        expect(await db.all("SELECT id FROM users")).toEqual([]);
        expect(cookieJar.has("session")).toBe(false);
    });
});

describe("POST /api/auth/login", () => {
    it("gives the same answer for a wrong password and an unknown email", async () => {
        await signup(request(me));
        cookieJar.clear();

        const wrong = await login(request({ ...me, password: "wrong horse" }));
        const unknown = await login(request({ ...me, email: "you@example.com" }));
        expect([wrong.status, unknown.status]).toEqual([401, 401]);
        expect(await wrong.json()).toEqual(await unknown.json());
        expect(cookieJar.has("session")).toBe(false);
    });

    it("returns 400 for invalid JSON", async () => {
        expect((await login(request("{not json"))).status).toBe(400);
    });
});
