"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Recipe } from "@/types/recipe";
import RecipeCard from "./RecipeCard";
import { buttonStyles } from "./button";

const chipBase =
    "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
const chipOff = `${chipBase} border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100`;
const chipOn = `${chipBase} border-blue-200 bg-blue-50 text-blue-700`;

// Client-side search and filtering over the full recipe list (loaded by the server component RecipeList).
export default function RecipeBrowser({ recipes }: { recipes: Recipe[] }) {
    const [query, setQuery] = useState("");
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [favoritesOnly, setFavoritesOnly] = useState(false);

    const allTags = useMemo(
        () => [...new Set(recipes.flatMap(r => r.tags))].sort(),
        [recipes]
    );

    const q = query.trim().toLowerCase();
    const visible = recipes.filter(r =>
        (!favoritesOnly || r.favorite) &&
        (!selectedTag || r.tags.includes(selectedTag)) &&
        (!q || [r.title, ...r.ingredients, ...r.tags].some(text => text.toLowerCase().includes(q)))
    );

    if (recipes.length === 0) {
        return (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
                <h1 className="text-lg font-semibold">Add your first recipe</h1>
                <p className="mt-1 text-sm text-zinc-500">Your recipes will show up here.</p>
                <Link href="/recipes/create" className={`${buttonStyles.primary} mt-6`}>
                    + New recipe
                </Link>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-semibold tracking-tight">Your recipes</h1>
            <p className="mt-1 text-sm text-zinc-500" aria-live="polite">
                {visible.length === recipes.length
                    ? `${recipes.length} recipe${recipes.length === 1 ? "" : "s"}`
                    : `Showing ${visible.length} of ${recipes.length}`}
            </p>

            <div className="mt-6 flex gap-2">
                <input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search by name, ingredient, or tag"
                    aria-label="Search recipes"
                    className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                    type="button"
                    aria-pressed={favoritesOnly}
                    onClick={() => setFavoritesOnly(f => !f)}
                    className={`${buttonStyles.secondary} ${favoritesOnly ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100" : ""}`}
                >
                    <span className={favoritesOnly ? "text-amber-500" : "text-zinc-400"}>★</span>
                    Favorites
                </button>
            </div>

            {allTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
                    <button type="button" aria-pressed={selectedTag === null} onClick={() => setSelectedTag(null)}
                        className={selectedTag === null ? chipOn : chipOff}>
                        All
                    </button>
                    {allTags.map(tag => (
                        <button key={tag} type="button" aria-pressed={selectedTag === tag}
                            onClick={() => setSelectedTag(t => (t === tag ? null : tag))}
                            className={selectedTag === tag ? chipOn : chipOff}>
                            {tag}
                        </button>
                    ))}
                </div>
            )}

            {visible.length > 0 ? (
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
                </div>
            ) : (
                <p className="mt-10 text-center text-sm text-zinc-500">
                    No recipes match. Try another search or tag.
                </p>
            )}
        </div>
    );
}
