import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRecipes } from "@/lib/recipes";
import { validateRecipeInput } from "@/lib/recipeValidation";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
    return NextResponse.json(await getRecipes());
}

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Body must be valid JSON" }, { status: 400 });
    }

    const result = validateRecipeInput(body);
    if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
    }
    const favorite = Boolean((body as { favorite?: unknown }).favorite);
    const recipe = result.value;
    // The owner is whoever is logged in, never taken from the body.
    const userId = (await getCurrentUser())?.id ?? null;

    const inserted = await db.run(`
      INSERT INTO recipe (title, ingredients, instructions, tags, favorite, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
        recipe.title,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.tags),
        favorite ? 1 : 0,
        userId,
    ]);

    return NextResponse.json({ id: inserted.lastID, ...recipe, favorite, userId }, { status: 201 });
}
