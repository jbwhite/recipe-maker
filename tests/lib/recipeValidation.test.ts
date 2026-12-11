import { describe, expect, it } from "vitest";
import { parseId, validateRecipeInput } from "@/lib/recipeValidation";

const valid = { title: "Soup", ingredients: ["water"], instructions: ["boil"], tags: ["dinner"] };

describe("validateRecipeInput", () => {
    it("accepts a valid body", () => {
        expect(validateRecipeInput(valid)).toEqual({ ok: true, value: valid });
    });

    it("trims strings and drops blank tags", () => {
        const result = validateRecipeInput({
            title: "  Soup ",
            ingredients: [" water "],
            instructions: ["boil "],
            tags: [" dinner", "  "],
        });
        expect(result).toEqual({ ok: true, value: valid });
    });

    it("defaults missing tags to []", () => {
        const noTags = { title: valid.title, ingredients: valid.ingredients, instructions: valid.instructions };
        expect(validateRecipeInput(noTags)).toEqual({ ok: true, value: { ...noTags, tags: [] } });
    });

    it("ignores extra fields such as favorite", () => {
        expect(validateRecipeInput({ ...valid, favorite: true, id: 9 })).toEqual({ ok: true, value: valid });
    });

    it.each([
        ["null", null],
        ["an array", [valid]],
        ["a string", "Soup"],
    ])("rejects %s as the body", (_label, body) => {
        expect(validateRecipeInput(body)).toEqual({ ok: false, error: "Body must be a JSON object" });
    });

    it.each([
        ["missing", undefined],
        ["empty", ""],
        ["whitespace", "   "],
        ["a number", 5],
    ])("rejects a title that is %s", (_label, title) => {
        const result = validateRecipeInput({ ...valid, title });
        expect(result).toEqual({ ok: false, error: expect.stringMatching(/^title/) });
    });

    it.each(["ingredients", "instructions"])("rejects bad %s", (field) => {
        for (const value of [undefined, [], "water", [""], ["  "], ["ok", 3], null]) {
            const result = validateRecipeInput({ ...valid, [field]: value });
            expect(result).toEqual({ ok: false, error: expect.stringMatching(new RegExp(`^${field}`)) });
        }
    });

    it("rejects tags that are not an array of strings", () => {
        for (const tags of ["dinner", [1], null, { a: "b" }]) {
            const result = validateRecipeInput({ ...valid, tags });
            expect(result).toEqual({ ok: false, error: "tags must be an array of strings" });
        }
    });
});

describe("parseId", () => {
    it("parses positive integers", () => {
        expect(parseId("1")).toBe(1);
        expect(parseId("42")).toBe(42);
    });

    it.each(["0", "-1", "1.5", "abc", "", " 1", "1e3", "0x10", "99999999999999999999"])("rejects %j", (id) => {
        expect(parseId(id)).toBeNull();
    });
});
