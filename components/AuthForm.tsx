"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MIN_PASSWORD_LENGTH } from "@/lib/credentials";
import FormInput from "./FormInput";
import { buttonStyles } from "./button";

const text = {
    login: { submit: "Log in", prompt: "New here?", other: "Sign up", otherHref: "/signup" },
    signup: { submit: "Sign up", prompt: "Already have an account?", other: "Log in", otherHref: "/login" },
};

// Shared login/signup form. Posts to /api/auth/login or /api/auth/signup, which both set
// the session cookie.
export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);

    const signup = mode === "signup";
    const { submit, prompt, other, otherHref } = text[mode];

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (pending) return;
        if (signup && password !== confirmation) {
            setError("The passwords don't match.");
            return;
        }
        setError("");
        setPending(true);

        try {
            const response = await fetch(`/api/auth/${mode}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) {
                const body = await response.json().catch(() => null);
                setError(body?.error ?? `Something went wrong (error ${response.status}). Try again.`);
                return;
            }
            router.push("/");
            // The header is in the shared layout, which doesn't re-render on navigation.
            router.refresh();
        } catch {
            setError("Couldn't reach the server. Try again.");
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            // Errors come from the server, so they look the same in every browser.
            noValidate
            onSubmit={handleSubmit}
            className="space-y-5 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
        >
            <FormInput
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
            />
            <FormInput
                label="Password"
                hint={signup ? `At least ${MIN_PASSWORD_LENGTH} characters` : undefined}
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
            />
            {signup && (
                <FormInput
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={e => setConfirmation(e.target.value)}
                />
            )}

            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-5">
                <button type="submit" className={buttonStyles.primary} disabled={pending || !email || !password}>
                    {submit}
                </button>
                <p className="text-sm text-zinc-500">
                    {prompt}{" "}
                    <Link href={otherHref} className="text-blue-600 hover:underline">{other}</Link>
                </p>
            </div>
        </form>
    );
}
