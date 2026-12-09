import type { Recipe } from "@/types/recipe";

export type RecipeFilters = {
    query: string;
    tag: string | null;
    favoritesOnly: boolean;
};

// Recipes matching every active filter. The query is case-insensitive and matches
// the title, any ingredient, or any tag.
export function filterRecipes(recipes: Recipe[], { query, tag, favoritesOnly }: RecipeFilters): Recipe[] {
    const q = query.trim().toLowerCase();
    return recipes.filter(r =>
        (!favoritesOnly || r.favorite) &&
        (!tag || r.tags.includes(tag)) &&
        (!q || [r.title, ...r.ingredients, ...r.tags].some(text => text.toLowerCase().includes(q)))
    );
}

// Every tag used by any recipe, unique and sorted.
export function collectTags(recipes: Recipe[]): string[] {
    return [...new Set(recipes.flatMap(r => r.tags))].sort();
}
