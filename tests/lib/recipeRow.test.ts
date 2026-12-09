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
        });
        expect(recipe).toEqual({
            id: 3,
            title: "Pancakes",
            ingredients: ["flour", "eggs"],
            instructions: ["mix", "fry"],
            tags: ["breakfast"],
            favorite: false,
        });
    });

    it("turns favorite 1 into true", () => {
        const recipe = toRecipe({ id: 1, title: "x", ingredients: "[]", instructions: "[]", tags: "[]", favorite: 1 });
        expect(recipe.favorite).toBe(true);
    });
});
