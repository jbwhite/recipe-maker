import { describe, expect, it } from "vitest";
import { toRecipe } from "@/lib/recipeRow";

describe("toRecipe", () => {
    it("parses JSON text columns into arrays", () => {
        const recipe = toRecipe({
            id: 3,
            title: "Pancakes",
            ingredients: '["flour","eggs"]',
            instructions: '["mix","fry"]',
            tags: '["breakfast"]',
            favorite: 0,
            user_id: 7,
        });
        expect(recipe).toEqual({
            id: 3,
            title: "Pancakes",
            ingredients: ["flour", "eggs"],
            instructions: ["mix", "fry"],
            tags: ["breakfast"],
            favorite: false,
            userId: 7,
        });
    });

    it("turns favorite 1 into true", () => {
        const recipe = toRecipe({ id: 1, title: "x", ingredients: "[]", instructions: "[]", tags: "[]", favorite: 1, user_id: null });
        expect(recipe.favorite).toBe(true);
        expect(recipe.userId).toBeNull();
    });
});
