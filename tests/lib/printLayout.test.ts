import { describe, expect, it } from "vitest";
import { defaultLayout, fitPages, PAGE_HEIGHT } from "@/lib/printLayout";

describe("fitPages", () => {
    // A recipe whose height is proportional to the font size, `pagesAt12` pages tall at 12pt.
    const recipe = (pagesAt12: number) => (size: number) => (PAGE_HEIGHT * pagesAt12 * size) / 12;

    it("uses the largest font when everything fits on one page", () => {
        expect(fitPages(recipe(0.5))).toEqual({ fontSize: 12, pages: 1 });
        expect(fitPages(recipe(1))).toEqual({ fontSize: 12, pages: 1 });
    });

    it("shrinks the font only as far as needed to fit one page", () => {
        expect(fitPages(recipe(1.05))).toEqual({ fontSize: 11, pages: 1 });
        expect(fitPages(recipe(1.15))).toEqual({ fontSize: 10, pages: 1 });
    });

    it("keeps the largest font when shrinking wouldn't save a page", () => {
        expect(fitPages(recipe(1.9))).toEqual({ fontSize: 12, pages: 2 });
    });
});

describe("defaultLayout", () => {
    const fit = (pages: number) => ({ fontSize: 12, pages });

    it("is two columns when that fits on one page", () => {
        expect(defaultLayout({ two: fit(1), one: fit(1) })).toBe("two");
        expect(defaultLayout({ two: fit(1), one: fit(2) })).toBe("two");
    });

    it("is one column for recipes too long for that", () => {
        expect(defaultLayout({ two: fit(2), one: fit(1) })).toBe("one");
        expect(defaultLayout({ two: fit(2), one: fit(2) })).toBe("one");
    });
});
