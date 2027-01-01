import type { Recipe } from "@/types/recipe";

export function makeRecipe(overrides: Partial<Recipe> = {}): Recipe {
    return {
        id: 1,
        title: "Test recipe",
        ingredients: ["ingredient"],
        instructions: ["step"],
        tags: [],
        favorite: false,
        userId: null,
        ...overrides,
    };
}

export const sampleRecipes: Recipe[] = [
    makeRecipe({ id: 1, title: "Chocolate Chip Cookies", ingredients: ["flour", "chocolate chips"], tags: ["dessert", "cookies"], favorite: true }),
    makeRecipe({ id: 2, title: "Tomato Sauce", ingredients: ["tomatoes", "garlic"], tags: ["dinner"] }),
    makeRecipe({ id: 3, title: "Pork Chops", ingredients: ["pork chops", "Paprika"], tags: ["dinner", "pork"], favorite: true }),
];
