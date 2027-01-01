// Helpers for autocompleting one tag inside comma-separated tag text.

const MAX_SUGGESTIONS = 8;

// Start and end of the comma-separated item the caret is in.
function itemBounds(text: string, caret: number): [number, number] {
    const start = text.slice(0, caret).lastIndexOf(",") + 1;
    const nextComma = text.indexOf(",", caret);
    return [start, nextComma === -1 ? text.length : nextComma];
}

// Existing tags that start with the tag being typed (ignoring case), leaving out tags
// already in the text. A tag typed in full is only suggested if its capitalization differs.
export function suggestTags(allTags: string[], text: string, caret: number): string[] {
    const [start, end] = itemBounds(text, caret);
    const typed = text.slice(start, end).trim();
    if (!typed) return [];

    const used = new Set(
        `${text.slice(0, start)},${text.slice(end)}`.split(",").map(tag => tag.trim().toLowerCase())
    );
    return allTags
        .filter(tag =>
            tag !== typed &&
            tag.toLowerCase().startsWith(typed.toLowerCase()) &&
            !used.has(tag.toLowerCase())
        )
        .slice(0, MAX_SUGGESTIONS);
}

// Replaces the tag being typed with `tag`. At the end of the text it also adds ", " so
// the next tag can be typed right away. Returns the new text and caret position.
export function completeTag(text: string, caret: number, tag: string): { text: string; caret: number } {
    const [start, end] = itemBounds(text, caret);
    const before = text.slice(0, start) + (start > 0 ? " " : "") + tag;
    const after = text.slice(end);
    return after
        ? { text: before + after, caret: before.length }
        : { text: `${before}, `, caret: before.length + 2 };
}
