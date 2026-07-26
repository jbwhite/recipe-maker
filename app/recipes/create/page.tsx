"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FormInput from "@/components/FormInput";
import TextArea from "@/components/TextArea";
import ReactiveButton from "@/components/ReactiveButton";

export default function CreateRecipePage() {
    const [title, setTitle] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [instructions, setInstructions] = useState("");
    const [tags, setTags] = useState("");
    const router = useRouter();

    const formIsValid =
        title.trim() !== "" &&
        ingredients.trim() !== "" &&
        instructions.trim() !== "";


    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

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

            <ReactiveButton formIsValid={formIsValid} text="Create Recipe" />

        </form>
    );
}