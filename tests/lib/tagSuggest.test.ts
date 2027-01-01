import { describe, expect, it } from "vitest";
import { completeTag, suggestTags } from "@/lib/tagSuggest";

const tags = ["Beverage", "beef", "dinner", "vegetarian"];
const suggest = (text: string, caret = text.length) => suggestTags(tags, text, caret);

describe("suggestTags", () => {
    it("matches the start of a tag, ignoring case", () => {
        expect(suggest("Beve")).toEqual(["Beverage"]);
        expect(suggest("BE")).toEqual(["Beverage", "beef"]);
        expect(suggest("age")).toEqual([]);
    });

    it("suggests nothing until something is typed", () => {
        expect(suggest("")).toEqual([]);
        expect(suggest("dinner, ")).toEqual([]);
    });

    it("looks only at the tag the caret is in", () => {
        expect(suggest("dinner, veg")).toEqual(["vegetarian"]);
        expect(suggest("veg, dinner", 3)).toEqual(["vegetarian"]);
    });

    it("leaves out tags already entered", () => {
        expect(suggest("BEEF, be")).toEqual(["Beverage"]);
    });

    it("suggests a fully typed tag only to fix its capitalization", () => {
        expect(suggest("beef")).toEqual([]);
        expect(suggest("beverage")).toEqual(["Beverage"]);
    });
});

describe("completeTag", () => {
    it("completes the last tag and gets ready for the next", () => {
        expect(completeTag("Beve", 4, "Beverage")).toEqual({ text: "Beverage, ", caret: 10 });
        expect(completeTag("dinner,be", 9, "beef")).toEqual({ text: "dinner, beef, ", caret: 14 });
    });

    it("completes a tag in the middle without touching the others", () => {
        expect(completeTag("dinner, be, easy", 10, "beef")).toEqual({ text: "dinner, beef, easy", caret: 12 });
    });
});
