import { describe, expect, it } from "vitest";
import { validateCredentials, validateSignup } from "@/lib/credentials";

describe("validateCredentials", () => {
    it("normalizes the email and leaves the password alone", () => {
        expect(validateCredentials({ email: "  Me@Example.COM ", password: " pass word " }))
            .toEqual({ ok: true, value: { email: "me@example.com", password: " pass word " } });
    });

    it.each([
        ["no body", null],
        ["a missing email", { password: "password" }],
        ["an email without @", { email: "me.example.com", password: "password" }],
        ["an email without a domain", { email: "me@example", password: "password" }],
        ["an email with spaces", { email: "me you@example.com", password: "password" }],
        ["a very long email", { email: `${"a".repeat(250)}@example.com`, password: "password" }],
        ["a missing password", { email: "me@example.com" }],
        ["a non-string password", { email: "me@example.com", password: 12345678 }],
        ["a very long password", { email: "me@example.com", password: "x".repeat(129) }],
    ])("rejects %s", (_label, body) => {
        expect(validateCredentials(body).ok).toBe(false);
    });
});

describe("validateSignup", () => {
    it("also requires a long enough password", () => {
        const email = "me@example.com";
        expect(validateSignup({ email, password: "1234567" })).toEqual({
            ok: false, error: "Use a password of at least 8 characters.",
        });
        expect(validateSignup({ email, password: "12345678" }).ok).toBe(true);
        expect(validateSignup({ email: "nope", password: "12345678" }).ok).toBe(false);
    });
});
