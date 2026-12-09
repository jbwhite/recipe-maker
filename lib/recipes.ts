import { connection } from "next/server";
import { db } from "@/lib/db";
import { toRecipe, type RecipeRow } from "@/lib/recipeRow";
import type { Recipe } from "@/types/recipe";

// Shared read queries, used by both server components and the API route handlers.
// `connection()` keeps these reads out of build-time prerendering, so pages that
// call them render per request and always show current data.

export async function getRecipes(): Promise<Recipe[]> {
    await connection();
    const rows = await db.all<RecipeRow[]>("SELECT * FROM recipe ORDER BY id");
    return rows.map(toRecipe);
}

export async function getRecipe(id: number): Promise<Recipe | null> {
    await connection();
    const row = await db.get<RecipeRow>("SELECT * FROM recipe WHERE id = ?", [id]);
    return row ? toRecipe(row) : null;
}
