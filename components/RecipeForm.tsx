"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Recipe } from "@/types/recipe";
import { toList } from "@/lib/recipeInput";
import FormInput from "./FormInput";
import TagInput from "./TagInput";
import TextArea from "./TextArea";
import { buttonStyles } from "./button";

type RecipeFormProps = (
    | { mode: "create" }
    | { mode: "edit"; initial: Recipe }
) & {
    // Existing tags to suggest while typing in the Tags field.
    allTags?: string[];
};

// Shared create/edit form. Create POSTs to /api/recipe; edit PUTs to /api/recipe/[id]
// (PUT doesn't touch `favorite`, so the checkbox is create-only).
export default function RecipeForm(props: RecipeFormProps) {
    const initial = props.mode === "edit" ? props.initial : undefined;
    const router = useRouter();

    const [title, setTitle] = useState(initial?.title ?? "");
    const [ingredients, setIngredients] = useState(initial?.ingredients.join("\n") ?? "");
    const [instructions, setInstructions] = useState(initial?.instructions.join("\n") ?? "");
    const [tags, setTags] = useState(initial?.tags.join(", ") ?? "");
    const [favorite, setFavorite] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const formIsValid =
        title.trim() !== "" &&
        toList(ingredients, "\n").length > 0 &&
        toList(instructions, "\n").length > 0;

    const cancelHref = initial ? `/recipes/${initial.id}` : "/";

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!formIsValid || saving) return;
        setError("");
        setSaving(true);

        const body = {
            title: title.trim(),
            ingredients: toList(ingredients, "\n"),
            instructions: toList(instructions, "\n"),
            tags: toList(tags, ","),
            ...(initial ? {} : { favorite }),
        };

        try {
            const response = await fetch(initial ? `/api/recipe/${initial.id}` : "/api/recipe", {
                method: initial ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!response.ok) {
                setError(`Couldn't save the recipe (error ${response.status}). Try again.`);
                return;
            }
            router.push(initial ? `/recipes/${initial.id}` : "/");
        } catch {
            setError("Couldn't reach the server. Try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            autoComplete="off"
            onSubmit={handleSubmit}
            className="space-y-5 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
        >
            <FormInput
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Chocolate chip cookies"
            />

            <TextArea
                label="Ingredients"
                hint="One per line"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder={"2 cups flour\n1 cup sugar"}
                rows={6}
            />

            <TextArea
                label="Instructions"
                hint="One step per line"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={"Preheat the oven to 350°F\nMix the dry ingredients"}
                rows={6}
            />

            <TagInput
                label="Tags"
                hint="Separate with commas"
                value={tags}
                onChange={setTags}
                allTags={props.allTags ?? []}
                placeholder="dessert, cookies"
            />

            {!initial && (
                <label className="flex items-center gap-2 text-sm text-zinc-800">
                    <input
                        type="checkbox"
                        checked={favorite}
                        onChange={(e) => setFavorite(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300 accent-blue-600"
                    />
                    Add to favorites
                </label>
            )}

            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-5">
                <button type="submit" className={buttonStyles.primary} disabled={!formIsValid || saving}>
                    {saving ? "Saving…" : initial ? "Save changes" : "Create recipe"}
                </button>
                <Link href={cancelHref} className={buttonStyles.secondary}>
                    Cancel
                </Link>
                {!formIsValid && (
                    <p className="text-sm text-zinc-500">Add a title, ingredients, and instructions.</p>
                )}
            </div>
        </form>
    );
}
