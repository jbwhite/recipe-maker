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