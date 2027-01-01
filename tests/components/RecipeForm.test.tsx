// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RecipeForm from "@/components/RecipeForm";
import { makeRecipe } from "../fixtures";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const fetchMock = vi.fn();
beforeEach(() => {
    push.mockReset();
    fetchMock.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const field = (label: string) => screen.getByLabelText(label);
const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe("RecipeForm (create)", () => {
    it("keeps submit disabled until title, ingredients and instructions are filled in", async () => {
        const user = userEvent.setup();
        render(<RecipeForm mode="create" />);
        const submit = screen.getByRole("button", { name: "Create recipe" });

        expect(submit).toBeDisabled();
        await user.type(field("Title"), "Soup");
        await user.type(field("Ingredients"), "   ");
        await user.type(field("Instructions"), "Boil");
        expect(submit).toBeDisabled();

        await user.type(field("Ingredients"), "water");
        expect(submit).toBeEnabled();
    });

    it("POSTs a trimmed recipe with favorite, then goes to the list", async () => {
        const user = userEvent.setup();
        render(<RecipeForm mode="create" />);

        await user.type(field("Title"), "  Soup ");
        await user.type(field("Ingredients"), "water{enter}{enter} salt ");
        await user.type(field("Instructions"), "Boil{enter}Serve");
        await user.type(field("Tags"), "dinner, , easy");
        await user.click(screen.getByRole("checkbox", { name: "Add to favorites" }));
        await user.click(screen.getByRole("button", { name: "Create recipe" }));

        expect(fetchMock).toHaveBeenCalledWith("/api/recipe", expect.objectContaining({ method: "POST" }));
        expect(sentBody()).toEqual({
            title: "Soup",
            ingredients: ["water", "salt"],
            instructions: ["Boil", "Serve"],
            tags: ["dinner", "easy"],
            favorite: true,
        });
        expect(push).toHaveBeenCalledWith("/");
    });

    it("saves an autocompleted tag without an empty one after it", async () => {
        const user = userEvent.setup();
        render(<RecipeForm mode="create" allTags={["beverage"]} />);

        await user.type(field("Title"), "Soda");
        await user.type(field("Ingredients"), "water");
        await user.type(field("Instructions"), "Pour");
        await user.type(field("Tags"), "Beve");
        await user.tab();
        await user.click(screen.getByRole("button", { name: "Create recipe" }));

        expect(sentBody().tags).toEqual(["beverage"]);
    });

    it("shows an error and stays on the page when saving fails", async () => {
        fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
        const user = userEvent.setup();
        render(<RecipeForm mode="create" />);

        await user.type(field("Title"), "Soup");
        await user.type(field("Ingredients"), "water");
        await user.type(field("Instructions"), "Boil");
        await user.click(screen.getByRole("button", { name: "Create recipe" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save the recipe (error 500)");
        expect(push).not.toHaveBeenCalled();
    });
});

describe("RecipeForm (edit)", () => {
    const recipe = makeRecipe({ id: 7, title: "Soup", ingredients: ["water", "salt"], instructions: ["Boil"], tags: ["dinner"], favorite: true });

    it("starts prefilled, with no favorite checkbox", () => {
        render(<RecipeForm mode="edit" initial={recipe} />);
        expect(field("Title")).toHaveValue("Soup");
        expect(field("Ingredients")).toHaveValue("water\nsalt");
        expect(field("Instructions")).toHaveValue("Boil");
        expect(field("Tags")).toHaveValue("dinner");
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/recipes/7");
    });

    it("PUTs the changes without favorite, then goes to the recipe page", async () => {
        const user = userEvent.setup();
        render(<RecipeForm mode="edit" initial={recipe} />);

        await user.clear(field("Title"));
        await user.type(field("Title"), "Tomato soup");
        await user.click(screen.getByRole("button", { name: "Save changes" }));

        expect(fetchMock).toHaveBeenCalledWith("/api/recipe/7", expect.objectContaining({ method: "PUT" }));
        expect(sentBody()).toEqual({
            title: "Tomato soup",
            ingredients: ["water", "salt"],
            instructions: ["Boil"],
            tags: ["dinner"],
        });
        expect(push).toHaveBeenCalledWith("/recipes/7");
    });
});
