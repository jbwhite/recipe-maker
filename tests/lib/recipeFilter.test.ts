import { describe, expect, it } from "vitest";
import { collectTags, filterRecipes, type RecipeFilters } from "@/lib/recipeFilter";
import { makeRecipe, sampleRecipes } from "../fixtures";

const none: RecipeFilters = { query: "", tag: null, favoritesOnly: false };
const titles = (filters: Partial<RecipeFilters>) =>
    filterRecipes(sampleRecipes, { ...none, ...filters }).map(r => r.title);

describe("filterRecipes", () => {
    it("returns everything with no filters", () => {
        expect(titles({})).toEqual(["Chocolate Chip Cookies", "Tomato Sauce", "Pork Chops"]);
    });

    it("matches the query against titles, case-insensitively", () => {
        expect(titles({ query: "SAUCE" })).toEqual(["Tomato Sauce"]);
    });

    it("matches the query against ingredients", () => {
        expect(titles({ query: "paprika" })).toEqual(["Pork Chops"]);
    });

    it("matches the query against tags", () => {
        expect(titles({ query: "dessert" })).toEqual(["Chocolate Chip Cookies"]);
    });

    it("ignores surrounding whitespace in the query", () => {
        expect(titles({ query: "  garlic  " })).toEqual(["Tomato Sauce"]);
    });

    it("filters by tag (exact match)", () => {
        expect(titles({ tag: "dinner" })).toEqual(["Tomato Sauce", "Pork Chops"]);
        expect(titles({ tag: "dinn" })).toEqual([]);
    });

    it("filters to favorites", () => {
        expect(titles({ favoritesOnly: true })).toEqual(["Chocolate Chip Cookies", "Pork Chops"]);
    });

    it("combines filters", () => {
        expect(titles({ tag: "dinner", favoritesOnly: true })).toEqual(["Pork Chops"]);
        expect(titles({ tag: "dinner", query: "cookies" })).toEqual([]);
    });
});

describe("collectTags", () => {
    it("returns unique tags, sorted", () => {
        expect(collectTags(sampleRecipes)).toEqual(["cookies", "dessert", "dinner", "pork"]);
    });

    it("returns [] when no recipe has tags", () => {
        expect(collectTags([makeRecipe()])).toEqual([]);
    });
});
