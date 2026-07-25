"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditRecipe() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [tags, setTags] = useState("");

    useEffect(() => {
        async function loadRecipe() {
            const response = await fetch(`/api/recipe/${id}`);
            const recipe = await response.json();

            setTitle(recipe.title);
            setIngredients(recipe.ingredients.join("\n"));
            setInstructions(recipe.instructions.join("\n"));
            setTags(recipe.tags.join(", "));
        }

        loadRecipe();
    }, [id]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        await fetch(`/api/recipe/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                ingredients: ingredients.split("\n"),
                instructions: instructions.split("\n"),
                tags: tags.split(",").map(tag => tag.trim()),
            }),
        });

        router.push(`/recipes/${id}`);
    }

    return (
        <form autoComplete="off" onSubmit={handleSubmit}>
            <div>
                <label>Title</label>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
            </div>

            <div>
                <label>Ingredients</label>
                <textarea
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                />
            </div>

            <div>
                <label>Instructions</label>
                <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                />
            </div>

            <div>
                <label>Tags</label>
                <input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                />
            </div>

            <button type="submit">Save</button>
        </form>
    );
}
