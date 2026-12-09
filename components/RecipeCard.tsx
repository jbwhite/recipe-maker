import Link from "next/link";
import type { Recipe } from "@/types/recipe";
import Tag from "./Tag";

function plural(n: number, word: string) {
    return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
    return (
        <Link
            href={`/recipes/${recipe.id}`}
            className="group flex flex-col rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
            <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium text-zinc-900 group-hover:text-blue-700">
                    {recipe.title || "Unnamed recipe"}
                </h2>
                {recipe.favorite && (
                    <span className="text-amber-500" aria-label="Favorite" title="Favorite">★</span>
                )}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
                {plural(recipe.ingredients.length, "ingredient")} · {plural(recipe.instructions.length, "step")}
            </p>
            {recipe.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                    {recipe.tags.map(tag => <Tag key={tag} label={tag} />)}
                </div>
            )}
        </Link>
    );
}
