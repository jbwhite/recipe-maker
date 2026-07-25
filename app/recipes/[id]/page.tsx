import { DisplayRecipe, RecipeProps } from "@/components/Recipe";
import DeleteRecipe from "@/components/DeleteRecipe";
import Link from "next/link";

async function getRecipeById(id: number): Promise<RecipeProps> {
    const res = await fetch(`http://localhost:3000/api/recipe/${id}`) 
    return res.json()
}

export default async function RecipePage({params}: {params: Promise<{id: string}>}) {
    const { id } = await params;

    const recipe = await getRecipeById(Number(id));
    if (!recipe) {
        return <div>Recipe not found</div>;
    }
    return(
        <div className="min-h-screen">
            <DisplayRecipe id={recipe.id} title={recipe.title} ingredients={recipe.ingredients} instructions={recipe.instructions} />
            <br />
            <DeleteRecipe id={recipe.id} />
            <br />
            <Link href={`/recipes/${recipe.id}/edit`} className="text-blue-500 hover:underline">
                Edit Recipe
            </Link>
        </div>
    )
}
