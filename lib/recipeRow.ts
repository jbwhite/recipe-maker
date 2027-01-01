import type { Recipe } from "@/types/recipe";

export type RecipeRow = {
    id: number;
    title: string;
    ingredients: string;
    instructions: string;
    tags: string;
    favorite: number;
    user_id: number | null;
};

// Converts a raw `recipe` table row (JSON text columns, 0/1 favorite) into an API `Recipe`.
export function toRecipe(row: RecipeRow): Recipe {
    return {
        id: row.id,
        title: row.title,
        ingredients: JSON.parse(row.ingredients),
        instructions: JSON.parse(row.instructions),
        tags: JSON.parse(row.tags),
        favorite: Boolean(row.favorite),
        userId: row.user_id,
    };
}
