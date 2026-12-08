import { NextResponse } from "next/server";
import { dbPromise } from "@/lib/db";
import { toRecipe, type RecipeRow } from "@/lib/recipeRow";

export async function GET() {
    const db = await dbPromise;

    const recipes = await db.all<RecipeRow[]>(`
    SELECT *
    FROM recipe
    ORDER BY id
  `);

    return NextResponse.json(recipes.map(toRecipe));
}

export async function POST(request: Request) {
    const recipe = await request.json();
    console.log("Received recipe:", recipe);

    const db = await dbPromise;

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
        id: recipe.id,
        title: recipe.title,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        tags: recipe.tags,
        favorite: Boolean(recipe.favorite),
    });
}

