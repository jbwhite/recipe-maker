// Validation for the signup and login request bodies. Also used by the signup form, so
// keep this file free of server-only imports.

export const MIN_PASSWORD_LENGTH = 8;
// Hashing is slow on purpose; a limit stops huge passwords from tying up the server.
const MAX_PASSWORD_LENGTH = 128;
const MAX_EMAIL_LENGTH = 254;

export type Credentials = { email: string; password: string };

export type CredentialsResult =
    | { ok: true; value: Credentials }
    | { ok: false; error: string };

// Emails are trimmed and lowercased so each address can only have one account. Passwords
// are used exactly as typed.
export function validateCredentials(body: unknown): CredentialsResult {
    const { email, password } = (body ?? {}) as Record<string, unknown>;

    const normalized = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (normalized.length > MAX_EMAIL_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return { ok: false, error: "Enter a valid email address." };
    }
    if (typeof password !== "string" || password === "") {
        return { ok: false, error: "Enter a password." };
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
        return { ok: false, error: `Use a password of at most ${MAX_PASSWORD_LENGTH} characters.` };
    }
    return { ok: true, value: { email: normalized, password } };
}

// The same checks, plus the rules for choosing a new password.
export function validateSignup(body: unknown): CredentialsResult {
    const result = validateCredentials(body);
    if (result.ok && result.value.password.length < MIN_PASSWORD_LENGTH) {
        return { ok: false, error: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.` };
    }
    return result;
}
