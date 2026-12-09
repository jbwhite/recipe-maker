import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRecipes } from "@/lib/recipes";

export async function GET() {
    return NextResponse.json(await getRecipes());
}

export async function POST(request: Request) {
    const recipe = await request.json();
    console.log("Received recipe:", recipe);

    const result = await db.run(`
      INSERT INTO recipe (title, ingredients, instructions, tags, favorite)
      VALUES (?, ?, ?, ?, ?)
    `, [
        recipe.title,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.tags),
        recipe.favorite ? 1 : 0,
    ]);

    return NextResponse.json({
        id: result.lastID,
        title: recipe.title,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        tags: recipe.tags,
        favorite: Boolean(recipe.favorite),
    });
}

