import { NextResponse } from "next/server";
import { dbPromise } from "@/lib/db";
import { toRecipe, type RecipeRow } from "@/lib/recipeRow";


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const db = await dbPromise;

  const recipe = await db.get<RecipeRow>(`
    SELECT *
    FROM recipe
    WHERE id = ?
  `, [id]);

  if (!recipe) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  return NextResponse.json(toRecipe(recipe));
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    const db = await dbPromise;

    await db.run(
        "DELETE FROM recipe WHERE id = ?",
        [id]
    );

    return new Response(null, { status: 204 });
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const recipe = await request.json();

    const db = await dbPromise;

    await db.run(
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

    return NextResponse.json({ id: Number(id) });
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const favorite = body?.favorite;
    if (typeof favorite !== "boolean") {
        return NextResponse.json(
            { error: "Body must be { favorite: boolean }" },
            { status: 400 }
        );
    }

    const db = await dbPromise;

    const result = await db.run(
        `
        UPDATE recipe
        SET
            favorite = ?
        WHERE id = ?
        `,
        [
            favorite ? 1 : 0,
            id,
        ]
    );

    if (result.changes === 0) {
        return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }

    return NextResponse.json({ id: Number(id) });
}
