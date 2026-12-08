import { DisplayRecipe, RecipeProps } from "@/components/Recipe";
import DeleteRecipe from "@/components/DeleteRecipe";
import Link from "next/link";

async function getRecipeById(id: number): Promise<RecipeProps | null> {
    const res = await fetch(`http://localhost:3000/api/recipe/${id}`)
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to load recipe ${id}: ${res.status}`);
    return res.json()
}

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const recipe = await getRecipeById(Number(id));
    if (!recipe) {
        return <div>Recipe not found</div>;
    }
    return (
        <div>
            <DisplayRecipe 
                key={`${recipe.id}-${recipe.favorite}`}
                id={recipe.id} 
                title={recipe.title} 
                ingredients={recipe.ingredients} 
                instructions={recipe.instructions} 
                tags={recipe.tags} 
                favorite={recipe.favorite}
            />
            <div className="mt-36 gap-2 flex flex-col">
                <Link href={`/recipes/${recipe.id}/edit`} 
                className="
                text-center 
                inline-block 
                rounded-md 
                min-w-40 
                bg-green-800 
                px-4 
                py-2 
                text-white 
                hover:bg-green-600">
                        Edit Recipe
                </Link>
                <DeleteRecipe id={recipe.id} />
            </div>
        </div>
    )
}
