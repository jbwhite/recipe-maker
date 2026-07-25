"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateRecipePage() {
    const [title, setTitle] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [tags, setTags] = useState("");
    const router = useRouter();


    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        console.log("Submitting recipe:", { title, ingredients, instructions });

        await fetch("/api/recipe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title: title,
                ingredients: ingredients.split("\n"),
                instructions: instructions.split("\n"),
                tags: tags.split(",").map(tag => tag.trim()),
            }),
        });
        router.push("/");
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


            <button type="submit">Create</button>
        </form>
    );
}