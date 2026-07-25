import { NextResponse } from "next/server";
import { dbPromise } from "@/lib/db";


export async function POST(request: Request) {
    const recipe = await request.json();
    console.log("Received recipe:", recipe);

    const db = await dbPromise;

    const result = await db.run(`
      INSERT INTO recipe (name, description, ingredients)
      VALUES (?, ?, ?)
    `, [
        recipe.name,
        recipe.description,
        recipe.ingredients,
    ]);

    return NextResponse.json({
        id: recipe.id,
        title: recipe.title,
        ingredients: JSON.parse(recipe.ingredients),
        instructions: JSON.parse(recipe.instructions),
        tags: JSON.parse(recipe.tags),
    });
}