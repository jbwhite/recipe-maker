import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRecipes } from "@/lib/recipes";
import { validateRecipeInput } from "@/lib/recipeValidation";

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
    const favorite = (body as { favorite?: unknown }).favorite ?? false;
    if (typeof favorite !== "boolean") {
        return NextResponse.json({ error: "favorite must be a boolean" }, { status: 400 });
    }
    const recipe = result.value;

    const inserted = await db.run(`
      INSERT INTO recipe (title, ingredients, instructions, tags, favorite)
      VALUES (?, ?, ?, ?, ?)
    `, [
        recipe.title,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.tags),
        favorite ? 1 : 0,
    ]);

    return NextResponse.json({ id: inserted.lastID, ...recipe, favorite });
}
