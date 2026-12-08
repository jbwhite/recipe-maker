"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import FormInput from "@/components/FormInput";
import TextArea from "@/components/TextArea";
import ReactiveButton from "@/components/ReactiveButton";


export default function EditRecipe() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [tags, setTags] = useState("");
    const [error, setError] = useState("");

    const formIsValid =
        title.trim() !== "" &&
        ingredients.trim() !== "" &&
        instructions.trim() !== "";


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
        setError("");

        const response = await fetch(`/api/recipe/${id}`, {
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
        if (!response.ok) {
            setError(`Could not save the recipe (error ${response.status}). Please try again.`);
            return;
        }
        router.push(`/recipes/${id}`);
    }

    return (
        <form autoComplete="off" onSubmit={handleSubmit}>
            <FormInput
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter recipe title"
            />

            <TextArea
                label="Ingredients"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="Enter ingredients, one per line"
                rows={6}
            />

            <TextArea
                label="Instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Enter instructions, one per line"
                rows={6}
            />

            <FormInput
                label="Tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Enter tags, separated by commas"
            />

            {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}

            <ReactiveButton formIsValid={formIsValid} text="Save Recipe" />
        </form>
    );
}
