// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RecipeBrowser from "@/components/RecipeBrowser";
import { sampleRecipes } from "../fixtures";

function visibleTitles() {
    return screen.queryAllByRole("heading", { level: 2 }).map(h => h.textContent);
}

function tagChip(name: string) {
    return within(screen.getByRole("group", { name: "Filter by tag" })).getByRole("button", { name });
}

describe("RecipeBrowser", () => {
    it("shows every recipe as a card linking to its page", () => {
        render(<RecipeBrowser recipes={sampleRecipes} />);
        expect(screen.getByText("3 recipes")).toBeInTheDocument();
        expect(visibleTitles()).toEqual(["Chocolate Chip Cookies", "Tomato Sauce", "Pork Chops"]);
        expect(screen.getByRole("link", { name: /Tomato Sauce/ })).toHaveAttribute("href", "/recipes/2");
    });

    it("filters by search text", async () => {
        const user = userEvent.setup();
        render(<RecipeBrowser recipes={sampleRecipes} />);
        await user.type(screen.getByRole("searchbox", { name: "Search recipes" }), "paprika");
        expect(visibleTitles()).toEqual(["Pork Chops"]);
        expect(screen.getByText("Showing 1 of 3")).toBeInTheDocument();
    });

    it("filters by tag chip, and clicking it again clears the filter", async () => {
        const user = userEvent.setup();
        render(<RecipeBrowser recipes={sampleRecipes} />);

        await user.click(tagChip("dinner"));
        expect(tagChip("dinner")).toHaveAttribute("aria-pressed", "true");
        expect(tagChip("All")).toHaveAttribute("aria-pressed", "false");
        expect(visibleTitles()).toEqual(["Tomato Sauce", "Pork Chops"]);

        await user.click(tagChip("dinner"));
        expect(tagChip("All")).toHaveAttribute("aria-pressed", "true");
        expect(visibleTitles()).toHaveLength(3);
    });

    it("filters to favorites with the toggle", async () => {
        const user = userEvent.setup();
        render(<RecipeBrowser recipes={sampleRecipes} />);
        const toggle = screen.getByRole("button", { name: /Favorites/ });

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-pressed", "true");
        expect(visibleTitles()).toEqual(["Chocolate Chip Cookies", "Pork Chops"]);
    });

    it("shows a message when nothing matches", async () => {
        const user = userEvent.setup();
        render(<RecipeBrowser recipes={sampleRecipes} />);
        await user.type(screen.getByRole("searchbox"), "zzz");
        expect(visibleTitles()).toEqual([]);
        expect(screen.getByText("No recipes match. Try another search or tag.")).toBeInTheDocument();
    });

    it("invites you to add a recipe when there are none", () => {
        render(<RecipeBrowser recipes={[]} />);
        expect(screen.getByRole("heading", { name: "Add your first recipe" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /New recipe/ })).toHaveAttribute("href", "/recipes/create");
        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    });
});
