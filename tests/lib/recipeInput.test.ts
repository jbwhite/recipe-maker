import { describe, expect, it } from "vitest";
import { toList } from "@/lib/recipeInput";

describe("toList", () => {
    it("splits lines and trims each item", () => {
        expect(toList("  1 egg \n2 cups milk", "\n")).toEqual(["1 egg", "2 cups milk"]);
    });

    it("drops blank lines", () => {
        expect(toList("a\n\n   \nb\n", "\n")).toEqual(["a", "b"]);
    });

    it("splits comma-separated tags and drops empty ones", () => {
        expect(toList("dinner, , pork,", ",")).toEqual(["dinner", "pork"]);
    });

    it("returns [] for empty input", () => {
        expect(toList("", ",")).toEqual([]);
        expect(toList("   ", "\n")).toEqual([]);
    });
});
