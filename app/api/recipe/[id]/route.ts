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
    favorite: Boolean(recipe.favorite),
    });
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
    const { favorite } = await request.json();

    const db = await dbPromise;

    await db.run(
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

    return NextResponse.json({ id: Number(id) });
}
