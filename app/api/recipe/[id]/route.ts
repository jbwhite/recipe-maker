import { NextResponse } from "next/server";
import { dbPromise } from "@/lib/db";


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const db = await dbPromise;

  const recipe = await db.get(`
    SELECT *
    FROM recipe
    WHERE id = ?
  `, [id]);

  return NextResponse.json({
    id: recipe.id,
    title: recipe.title,
    ingredients: JSON.parse(recipe.ingredients),
    instructions: JSON.parse(recipe.instructions),
    tags: JSON.parse(recipe.tags),
    });
}