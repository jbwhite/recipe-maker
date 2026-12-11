// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteRecipe from "@/components/DeleteRecipe";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const fetchMock = vi.fn();
let alertMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
    replace.mockReset();
    fetchMock.mockReset();
    alertMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("confirm", vi.fn(() => true));
    vi.stubGlobal("alert", alertMock);
});
afterEach(() => {
    vi.unstubAllGlobals();
});

async function clickDelete() {
    const user = userEvent.setup();
    render(<DeleteRecipe id={7} />);
    await user.click(screen.getByRole("button", { name: "Delete" }));
}

describe("DeleteRecipe", () => {
    it("DELETEs and goes home on success", async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
        await clickDelete();

        expect(fetchMock).toHaveBeenCalledWith("/api/recipe/7", { method: "DELETE" });
        expect(replace).toHaveBeenCalledWith("/");
        expect(alertMock).not.toHaveBeenCalled();
    });

    it("shows an error and stays put when the server refuses", async () => {
        fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));
        await clickDelete();

        expect(alertMock).toHaveBeenCalledWith(expect.stringContaining("error 404"));
        expect(replace).not.toHaveBeenCalled();
    });

    it("shows an error and stays put when the request fails", async () => {
        fetchMock.mockRejectedValue(new TypeError("network"));
        await clickDelete();

        expect(alertMock).toHaveBeenCalledWith(expect.stringContaining("Couldn't reach the server"));
        expect(replace).not.toHaveBeenCalled();
    });

    it("does nothing when the user cancels", async () => {
        vi.stubGlobal("confirm", vi.fn(() => false));
        await clickDelete();

        expect(fetchMock).not.toHaveBeenCalled();
        expect(replace).not.toHaveBeenCalled();
    });
});
