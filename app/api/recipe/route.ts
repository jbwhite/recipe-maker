import { NextResponse } from "next/server";
import { dbPromise } from "@/lib/db";

export async function GET() {
    const db = await dbPromise;

    const recipes = await db.all(`
    SELECT *
    FROM recipe
    ORDER BY id
  `);

    return NextResponse.json(recipes);
}

export async function POST(request: Request) {
    const recipe = await request.json();
    console.log("Received recipe:", recipe);

    const db = await dbPromise;

    const result = await db.run(`
      INSERT INTO recipe (title, ingredients, instructions, tags)
      VALUES (?, ?, ?, ?)
    `, [
        recipe.title,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.tags),
    ]);

    return NextResponse.json({
        id: recipe.id,
        title: recipe.title,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        tags: recipe.tags,
    });
}

