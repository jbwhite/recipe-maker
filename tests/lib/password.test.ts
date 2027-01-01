import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password hashing", () => {
    it("accepts the right password and rejects others", async () => {
        const hash = await hashPassword("correct horse");
        expect(hash).not.toContain("correct horse");
        expect(await verifyPassword("correct horse", hash)).toBe(true);
        expect(await verifyPassword("Correct horse", hash)).toBe(false);
    });

    it("salts each hash, so equal passwords look different", async () => {
        expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
    });

    it("still verifies hashes made with an older cost", async () => {
        const { scryptSync } = await import("node:crypto");
        const salt = Buffer.from("0123456789abcdef");
        const key = scryptSync("old", salt, 32, { N: 1024, r: 8, p: 1 });
        const hash = `scrypt$1024$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`;
        expect(await verifyPassword("old", hash)).toBe(true);
    });
});
