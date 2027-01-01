import { connection } from "next/server";
import { db } from "@/lib/db";
import { collectTags } from "@/lib/recipeFilter";
import { toRecipe, type RecipeRow } from "@/lib/recipeRow";
import type { Recipe } from "@/types/recipe";

// Shared read queries, used by both server components and the API route handlers.
// `connection()` keeps these reads out of build-time prerendering, so pages that
// call them render per request and always show current data.

// All recipes, alphabetized by title. Sorted here rather than in SQL because SQLite
// can't order accented letters correctly (it would put "Éclairs" after "Ziti").
// Recipes with the same title stay in id order.
export async function getRecipes(): Promise<Recipe[]> {
    await connection();
    const rows = await db.all<RecipeRow[]>("SELECT * FROM recipe ORDER BY id");
    return rows.map(toRecipe).sort((a, b) => a.title.localeCompare(b.title, "en"));
}

// Every tag used by any recipe, unique and sorted.
export async function getTags(): Promise<string[]> {
    return collectTags(await getRecipes());
}

export async function getRecipe(id: number): Promise<Recipe | null> {
    await connection();
    const row = await db.get<RecipeRow>("SELECT * FROM recipe WHERE id = ?", [id]);
    return row ? toRecipe(row) : null;
}
