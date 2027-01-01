import { NextResponse } from "next/server";
import { validateSignup } from "@/lib/credentials";
import { createSession } from "@/lib/session";
import { createUser } from "@/lib/users";

// Creates an account and logs in to it.
export async function POST(request: Request) {
    const validation = validateSignup(await request.json().catch(() => null));
    if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const user = await createUser(validation.value);
    if (!user) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    await createSession(user.id);
    return NextResponse.json(user, { status: 201 });
}
