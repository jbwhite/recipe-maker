import Link from "next/link"
import type { Recipe } from "@/types/recipe";

async function getRecipes(): Promise<Recipe[]> {
    const res = await fetch("http://localhost:3000/api/recipe") 
    return res.json()
}


export default async function RecipeList() {
    const recipes = await getRecipes();
    return(
        <div>
            <h1 className="text-3xl mb-4">Recipe List</h1>
            <ul className="list-disc pl-12">
                {recipes.map(recipe => (
                    <li key={recipe.id}>
                        <Link href={`/recipes/${recipe.id}`}>
                            {recipe.favorite ? "★ " : ""}
                            {recipe.title || "Unnamed Recipe"}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}
