// @vitest-environment jsdom
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TagInput from "@/components/TagInput";

const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

function Harness({ initial = "" }: { initial?: string }) {
    const [value, setValue] = useState(initial);
    return (
        <form onSubmit={onSubmit}>
            <TagInput label="Tags" value={value} onChange={setValue} allTags={["beef", "beverage", "dinner"]} />
            <button>Save</button>
        </form>
    );
}

function setup(initial?: string) {
    onSubmit.mockClear();
    render(<Harness initial={initial} />);
    return { user: userEvent.setup(), input: screen.getByLabelText<HTMLInputElement>("Tags") };
}
const options = () => screen.queryAllByRole("option").map(o => o.firstChild?.textContent);

describe("TagInput", () => {
    it("completes with Tab and keeps focus, then Tab moves on", async () => {
        const { user, input } = setup();
        await user.type(input, "Beve");
        expect(options()).toEqual(["beverage"]);

        await user.tab();
        expect(input).toHaveValue("beverage, ");
        expect(input).toHaveFocus();
        expect(options()).toEqual([]);

        await user.tab();
        expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    });

    it("picks another suggestion with the arrows and Enter, without submitting", async () => {
        const { user, input } = setup();
        await user.type(input, "be{ArrowDown}{Enter}");
        expect(input).toHaveValue("beverage, ");
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("picks a suggestion by clicking it", async () => {
        const { user, input } = setup("dinner, ");
        await user.type(input, "be");
        await user.click(screen.getByRole("option", { name: /beef/ }));
        expect(input).toHaveValue("dinner, beef, ");
        expect(input).toHaveFocus();
    });

    it("keeps a new tag as typed after Escape", async () => {
        const { user, input } = setup();
        await user.type(input, "bee{Escape}");
        expect(options()).toEqual([]);
        await user.tab();
        expect(input).toHaveValue("bee");
        expect(input).not.toHaveFocus();
    });

    it("completes a tag in the middle and leaves the caret there", async () => {
        const { user, input } = setup("x, dinner");
        await user.type(input, "be", { initialSelectionStart: 0, initialSelectionEnd: 1 });
        await user.tab();
        expect(input).toHaveValue("beef, dinner");
        expect(input.selectionStart).toBe(4);
    });
});
