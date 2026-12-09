import { beforeEach, describe, expect, it } from "vitest";
import { getRecipe, getRecipes } from "@/lib/recipes";
import { insertRecipe, resetDatabase } from "../helpers/db";

beforeEach(resetDatabase);

describe("getRecipes", () => {
    it("returns [] when there are no recipes", async () => {
        expect(await getRecipes()).toEqual([]);
    });

    it("returns parsed recipes ordered by id", async () => {
        const a = await insertRecipe({ title: "A", tags: ["x"], favorite: true });
        const b = await insertRecipe({ title: "B" });
        const recipes = await getRecipes();
        expect(recipes.map(r => r.id)).toEqual([a, b]);
        expect(recipes[0]).toMatchObject({ title: "A", tags: ["x"], favorite: true });
    });
});

describe("getRecipe", () => {
    it("returns the recipe", async () => {
        const id = await insertRecipe({ title: "Soup", ingredients: ["water"] });
        expect(await getRecipe(id)).toMatchObject({ id, title: "Soup", ingredients: ["water"], favorite: false });
    });

    it("returns null when it doesn't exist", async () => {
        expect(await getRecipe(999)).toBeNull();
    });
});
