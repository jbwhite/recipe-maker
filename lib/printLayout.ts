export type PrintLayout = "two" | "one";

// How a layout prints: the font size to use and the pages it takes.
export type PrintFit = { fontSize: number; pages: number };

// Font sizes to try, in points, largest (easiest to read while cooking) first.
export const FONT_SIZES = [12, 11, 10];

// Printable area at 96px per inch, with the 0.5in margins set in globals.css. Uses the
// smaller of US Letter and A4 in each direction, so a page that fits prints on either.
export const PAGE_WIDTH = 7.25 * 96;
export const PAGE_HEIGHT = 9.9 * 96;

// The fewest pages a layout can print on, at the largest font size that achieves it.
// `heightAt` returns the recipe's height in pixels at a font size.
export function fitPages(heightAt: (fontSize: number) => number): PrintFit {
    const fits = FONT_SIZES.map(fontSize => ({
        fontSize,
        pages: Math.max(1, Math.ceil(heightAt(fontSize) / PAGE_HEIGHT)),
    }));
    return fits.reduce((best, fit) => (fit.pages < best.pages ? fit : best));
}

// Two columns when that fits on one page; otherwise one column, which reads better
// across page breaks.
export function defaultLayout(fits: Record<PrintLayout, PrintFit>): PrintLayout {
    return fits.two.pages === 1 ? "two" : "one";
}
