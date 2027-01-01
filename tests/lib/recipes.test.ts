import { beforeEach, describe, expect, it } from "vitest";
import { getRecipe, getRecipes, getTags } from "@/lib/recipes";
import { insertRecipe, resetDatabase } from "../helpers/db";

beforeEach(resetDatabase);

describe("getRecipes", () => {
    it("returns [] when there are no recipes", async () => {
        expect(await getRecipes()).toEqual([]);
    });

    it("returns parsed recipes", async () => {
        const id = await insertRecipe({ title: "A", tags: ["x"], favorite: true });
        expect(await getRecipes()).toMatchObject([{ id, title: "A", tags: ["x"], favorite: true }]);
    });

    it("alphabetizes by title, ignoring case and accents", async () => {
        for (const title of ["Ziti", "burritos", "Éclairs", "Apple Pie", "Chili", "Fish Soup"]) {
            await insertRecipe({ title });
        }
        const titles = (await getRecipes()).map(r => r.title);
        expect(titles).toEqual(["Apple Pie", "burritos", "Chili", "Éclairs", "Fish Soup", "Ziti"]);
    });

    it("keeps recipes with the same title in id order", async () => {
        const first = await insertRecipe({ title: "Marinara Sauce" });
        await insertRecipe({ title: "Barley Soup" });
        const second = await insertRecipe({ title: "Marinara Sauce" });
        expect((await getRecipes()).slice(1).map(r => r.id)).toEqual([first, second]);
    });
});

describe("getTags", () => {
    it("returns every tag in use, without duplicates", async () => {
        await insertRecipe({ tags: ["dinner", "beef"] });
        await insertRecipe({ tags: ["dinner"] });
        await insertRecipe({ tags: [] });
        expect(await getTags()).toEqual(["beef", "dinner"]);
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
