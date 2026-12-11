import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRecipe } from "@/lib/recipes";
import { parseId, validateRecipeInput } from "@/lib/recipeValidation";

type Context = { params: Promise<{ id: string }> };

const invalidId = () =>
    NextResponse.json({ error: "id must be a positive integer" }, { status: 400 });
const notFound = () =>
    NextResponse.json({ error: "Recipe not found" }, { status: 404 });

// Parses the request body as JSON; returns `undefined` if it is malformed.
async function readJson(request: Request): Promise<unknown> {
    try {
        return await request.json();
    } catch {
        return undefined;
    }
}

export async function GET(request: Request, { params }: Context) {
    const id = parseId((await params).id);
    if (id === null) return invalidId();

    const recipe = await getRecipe(id);
    if (!recipe) return notFound();

    return NextResponse.json(recipe);
}

export async function DELETE(request: Request, { params }: Context) {
    const id = parseId((await params).id);
    if (id === null) return invalidId();

    const result = await db.run("DELETE FROM recipe WHERE id = ?", [id]);
    if (result.changes === 0) return notFound();

    return new Response(null, { status: 204 });
}

export async function PUT(request: Request, { params }: Context) {
    const id = parseId((await params).id);
    if (id === null) return invalidId();

    const body = await readJson(request);
    if (body === undefined) {
        return NextResponse.json({ error: "Body must be valid JSON" }, { status: 400 });
    }
    const validation = validateRecipeInput(body);
    if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const recipe = validation.value;

    const result = await db.run(
        `
        UPDATE recipe
        SET
            title = ?,
            ingredients = ?,
            instructions = ?,
            tags = ?
        WHERE id = ?
        `,
        [
            recipe.title,
            JSON.stringify(recipe.ingredients),
            JSON.stringify(recipe.instructions),
            JSON.stringify(recipe.tags),
            id,
        ]
    );
    if (result.changes === 0) return notFound();

    return NextResponse.json({ id });
}

export async function PATCH(request: Request, { params }: Context) {
    const id = parseId((await params).id);
    if (id === null) return invalidId();

    const body = (await readJson(request)) as { favorite?: unknown } | null | undefined;
    const favorite = body?.favorite;
    if (typeof favorite !== "boolean") {
        return NextResponse.json(
            { error: "Body must be { favorite: boolean }" },
            { status: 400 }
        );
    }

    const result = await db.run(
        "UPDATE recipe SET favorite = ? WHERE id = ?",
        [favorite ? 1 : 0, id]
    );
    if (result.changes === 0) return notFound();

    return NextResponse.json({ id });
}
