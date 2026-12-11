"use client"

import type { ReactNode } from "react";
import type { Recipe } from "@/types/recipe";
import FavoriteButton from "./FavoriteButton";
import Tag from "./Tag";
import {useState} from "react";

export type RecipeProps = Recipe & {
    // Extra controls (e.g. Edit / Delete) rendered next to the favorite toggle.
    actions?: ReactNode;
};

export function DisplayRecipe(props: RecipeProps) {
    const [favorite, setFavorite] = useState(props.favorite);
    const [pending, setPending] = useState(false);

    async function toggleFavorite() {
        const newFavorite = !favorite;
        setPending(true);

        try {
            const response = await fetch(`/api/recipe/${props.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    favorite: newFavorite,
                }),
            });
            if (!response.ok) throw new Error(`PATCH failed: ${response.status}`);
            setFavorite(newFavorite);
        } catch (error) {
            console.error(error);
        } finally {
            setPending(false);
        }
    }

    return (
        <article className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{props.title}</h1>
                    {props.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {props.tags.map(tag => <Tag key={tag} label={tag} />)}
                        </div>
                    )}
                </div>
                <div className="relative flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                    <FavoriteButton
                        favorite={favorite}
                        disabled={pending}
                        onClick={toggleFavorite}
                    />
                    {props.actions}
                </div>
            </div>

            <div className="mt-8 grid gap-8 border-t border-zinc-200 pt-8 md:grid-cols-[2fr_3fr]">
                <section>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Ingredients</h2>
                    <ul className="mt-3 space-y-2">
                        {props.ingredients.map((ingredient, i) => (
                            <li key={i} className="flex gap-2.5 text-zinc-800">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" aria-hidden="true" />
                                {ingredient}
                            </li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Instructions</h2>
                    <ol className="mt-3 space-y-4">
                        {props.instructions.map((instruction, i) => (
                            <li key={i} className="flex gap-3 text-zinc-800">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium text-zinc-600">
                                    {i + 1}
                                </span>
                                <span className="pt-0.5">{instruction}</span>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>
        </article>
    )
}
