// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PrintRecipe from "@/components/PrintRecipe";
import { PAGE_HEIGHT } from "@/lib/printLayout";
import { makeRecipe } from "../fixtures";

const recipe = makeRecipe({ id: 4, title: "Soup", ingredients: ["water", "salt"], instructions: ["Boil", "Serve"] });

// jsdom does no layout, so fake the recipe's height (in pages) for each layout.
function stubPages(pages: { two: number; one: number }) {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
        return PAGE_HEIGHT * pages[this.dataset.layout as "two" | "one"];
    });
}
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const sheet = () => screen.getByRole("article");
const button = (name: string) => screen.getByRole("button", { name });

describe("PrintRecipe", () => {
    it("shows the recipe in two columns when it fits on one page", async () => {
        stubPages({ two: 0.5, one: 0.6 });
        render(<PrintRecipe recipe={recipe} />);

        expect(await screen.findByText("Fits on 1 page")).toBeInTheDocument();
        expect(sheet()).toHaveAttribute("data-layout", "two");
        expect(button("2 columns")).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("heading", { name: "Soup" })).toBeInTheDocument();
        expect(screen.getAllByRole("listitem").map(li => li.textContent)).toEqual(["water", "salt", "Boil", "Serve"]);
    });

    it("defaults to one column for long recipes, and can be switched", async () => {
        stubPages({ two: 2.9, one: 1.9 });
        const user = userEvent.setup();
        render(<PrintRecipe recipe={recipe} />);

        expect(await screen.findByText("About 2 pages")).toBeInTheDocument();
        expect(sheet()).toHaveAttribute("data-layout", "one");

        await user.click(button("2 columns"));
        expect(sheet()).toHaveAttribute("data-layout", "two");
        expect(button("1 column")).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByText("About 3 pages")).toBeInTheDocument();
    });

    it("opens the browser's print dialog", async () => {
        const print = vi.fn();
        vi.stubGlobal("print", print);
        const user = userEvent.setup();
        render(<PrintRecipe recipe={recipe} />);

        await user.click(button("Print or save as PDF"));
        expect(print).toHaveBeenCalledOnce();
    });
});
