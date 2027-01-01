"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { completeTag, suggestTags } from "@/lib/tagSuggest";
import { fieldStyles } from "./FormInput";

type TagInputProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    allTags: string[];
    placeholder?: string;
    hint?: string;
};

// Comma-separated tag field that suggests existing tags for the tag being typed.
// Tab or Enter accepts the highlighted suggestion, arrows move, Escape dismisses.
export default function TagInput({ label, value, onChange, allTags, placeholder, hint }: TagInputProps) {
    const id = useId();
    const listId = `${id}-list`;
    const inputRef = useRef<HTMLInputElement>(null);
    const nextCaret = useRef<number | null>(null);
    const [caret, setCaret] = useState(value.length);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);

    const suggestions = open ? suggestTags(allTags, value, caret) : [];
    const showList = suggestions.length > 0;
    const optionId = (i: number) => `${id}-option-${i}`;

    // Changing a controlled input's value moves the caret to the end; put it back after
    // completing a tag in the middle of the text.
    useLayoutEffect(() => {
        if (nextCaret.current === null) return;
        inputRef.current?.setSelectionRange(nextCaret.current, nextCaret.current);
        nextCaret.current = null;
    }, [value]);

    function choose(tag: string) {
        const completed = completeTag(value, caret, tag);
        nextCaret.current = completed.caret;
        setCaret(completed.caret);
        setOpen(false);
        onChange(completed.text);
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (!showList || e.nativeEvent.isComposing) return;
        if (e.key === "ArrowDown") {
            setActive(i => (i + 1) % suggestions.length);
        } else if (e.key === "ArrowUp") {
            setActive(i => (i - 1 + suggestions.length) % suggestions.length);
        } else if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) {
            choose(suggestions[active]);
        } else if (e.key === "Escape") {
            setOpen(false);
        } else {
            return;
        }
        e.preventDefault();
    }

    // Any caret move that isn't typing (click, arrow keys) closes the list, so a later
    // Tab never completes a tag the user has moved away from.
    function handleSelect(e: React.SyntheticEvent<HTMLInputElement>) {
        const position = e.currentTarget.selectionStart ?? value.length;
        if (position === caret) return;
        setCaret(position);
        setOpen(false);
    }

    return (
        <div>
            <label htmlFor={id} className="text-sm font-medium text-zinc-800">{label}</label>
            {hint && <span className="ml-2 text-xs text-zinc-500">{hint}</span>}
            <div className="relative">
                <input
                    ref={inputRef}
                    id={id}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showList}
                    aria-controls={listId}
                    aria-activedescendant={showList ? optionId(active) : undefined}
                    className={fieldStyles}
                    value={value}
                    onChange={e => {
                        setCaret(e.target.selectionStart ?? e.target.value.length);
                        setActive(0);
                        setOpen(true);
                        onChange(e.target.value);
                    }}
                    onSelect={handleSelect}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setOpen(false)}
                    placeholder={placeholder}
                />
                {showList && (
                    <ul
                        id={listId}
                        role="listbox"
                        aria-label="Existing tags"
                        className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
                    >
                        {suggestions.map((tag, i) => (
                            <li
                                key={tag}
                                id={optionId(i)}
                                role="option"
                                aria-selected={i === active}
                                // Keep focus in the input, so its blur doesn't close the list before the click.
                                onMouseDown={e => e.preventDefault()}
                                onMouseEnter={() => setActive(i)}
                                onClick={() => choose(tag)}
                                className={`flex cursor-pointer items-center justify-between px-3 py-1.5 text-sm ${
                                    i === active ? "bg-blue-50 text-blue-700" : "text-zinc-800"
                                }`}
                            >
                                {tag}
                                {i === active && <span className="text-xs text-blue-700/70" aria-hidden="true">Tab</span>}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
