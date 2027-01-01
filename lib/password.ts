import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// scrypt cost, as recommended by OWASP. Each hash stores the cost it was made with, so
// raising it later doesn't break existing passwords.
const COST = { N: 2 ** 17, r: 8, p: 1 };
const KEY_LENGTH = 32;

function deriveKey(password: string, salt: Buffer, { N, r, p }: typeof COST): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        // scrypt needs about 128 * N * r bytes, which is more than Node allows by default.
        scrypt(password, salt, KEY_LENGTH, { N, r, p, maxmem: 256 * N * r }, (error, key) =>
            error ? reject(error) : resolve(key)
        );
    });
}

// Returns "scrypt$N$r$p$salt$key", with a new random salt each time.
export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await deriveKey(password, salt, COST);
    return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const [, N, r, p, salt, key] = hash.split("$");
    const actual = await deriveKey(password, Buffer.from(salt, "base64url"), {
        N: Number(N), r: Number(r), p: Number(p),
    });
    return timingSafeEqual(actual, Buffer.from(key, "base64url"));
}
