import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getRecipe } from "@/lib/recipes";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const recipe = await getRecipe(Number(id));

  if (!recipe) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  return NextResponse.json(recipe);
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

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
