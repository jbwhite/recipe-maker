import { NextResponse } from "next/server";
import { validateCredentials } from "@/lib/credentials";
import { createSession } from "@/lib/session";
import { authenticate } from "@/lib/users";

export async function POST(request: Request) {
    const validation = validateCredentials(await request.json().catch(() => null));
    if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const user = await authenticate(validation.value);
    if (!user) {
        // Deliberately doesn't say which of the two was wrong.
        return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
    }

    await createSession(user.id);
    return NextResponse.json(user);
}
