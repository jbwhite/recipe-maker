// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DisplayRecipe } from "@/components/Recipe";
import { makeRecipe } from "../fixtures";

const fetchMock = vi.fn();
beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const recipe = makeRecipe({ id: 4, title: "Soup", favorite: false });
const star = () => screen.getByRole("button", { name: /favorites/ });

describe("DisplayRecipe favorite toggle", () => {
    it("PATCHes and turns the star on once the server confirms", async () => {
        fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
        const user = userEvent.setup();
        render(<DisplayRecipe {...recipe} />);
        expect(star()).toHaveAttribute("aria-pressed", "false");

        await user.click(star());

        expect(fetchMock).toHaveBeenCalledWith("/api/recipe/4", expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ favorite: true }),
        }));
        expect(star()).toHaveAttribute("aria-pressed", "true");
        expect(star()).toHaveAccessibleName("Remove from favorites");
    });

    it("leaves the star unchanged when the request fails", async () => {
        fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
        const user = userEvent.setup();
        render(<DisplayRecipe {...recipe} />);

        await user.click(star());

        expect(star()).toHaveAttribute("aria-pressed", "false");
        expect(star()).toBeEnabled();
    });

    it("disables the button while the request is pending", async () => {
        let respond!: (r: Response) => void;
        fetchMock.mockReturnValue(new Promise<Response>(resolve => { respond = resolve; }));
        const user = userEvent.setup();
        render(<DisplayRecipe {...recipe} />);

        await user.click(star());
        expect(star()).toBeDisabled();

        respond(new Response("{}", { status: 200 }));
        await vi.waitFor(() => expect(star()).toBeEnabled());
        expect(star()).toHaveAttribute("aria-pressed", "true");
    });
});
