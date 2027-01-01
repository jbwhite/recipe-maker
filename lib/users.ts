import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import type { Credentials } from "@/lib/credentials";
import type { User } from "@/types/user";

// Creates a user, or returns null if the email is already taken.
export async function createUser({ email, password }: Credentials): Promise<User | null> {
    const passwordHash = await hashPassword(password);
    const result = await db.run(
        "INSERT INTO users (email, password_hash) VALUES (?, ?) ON CONFLICT (email) DO NOTHING",
        [email, passwordHash]
    );
    return result.changes ? { id: result.lastID!, email } : null;
}

// A hash no one knows the password for; see below.
let decoyHash: Promise<string> | undefined;

// Returns the user if the email and password match, else null.
export async function authenticate({ email, password }: Credentials): Promise<User | null> {
    const row = await db.get<User & { password_hash: string }>(
        "SELECT id, email, password_hash FROM users WHERE email = ?", [email]
    );
    // With an unknown email, still do the slow check, so response times don't reveal
    // which emails have accounts.
    const hash = row?.password_hash ?? await (decoyHash ??= hashPassword(crypto.randomUUID()));
    const matches = await verifyPassword(password, hash);
    return row && matches ? { id: row.id, email: row.email } : null;
}
