"use client"

import type { Recipe } from "@/types/recipe";
import FavoriteButton from "./FavoriteButton";
import {useState} from "react";

export type RecipeProps = Recipe;

export function DisplayRecipe(props: RecipeProps) {
    const tags = props.tags ? props.tags.join(", ") : "";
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


    return(
        <div className="my-4">
            <h1 className="text-3xl my-12">{props.title}</h1>
            <h2 className="text-2xl mt-6">Ingredients</h2>
            <ul className="list-disc pl-12">
                {props.ingredients.map(ingredient => (
                    <li key={ingredient}>{ingredient}</li>
                ))}
                </ul>
            <h2 className="text-2xl mt-6">Instructions</h2>
            <ol className="list-decimal pl-12">
                {props.instructions.map(instruction => (
                    <li key={instruction}>{instruction}</li>
                ))}
            </ol>
            <h2 className="text-2xl mt-6">Tags</h2>
                <p>{tags}</p>
            <h2 className="text-2xl mt-6">Favorite</h2>
                <p>{favorite ? "Yes" : "No"}</p>
            <FavoriteButton
                favorite={favorite}
                disabled={pending}
                onClick={toggleFavorite}
            />
        </div>
    )
}

