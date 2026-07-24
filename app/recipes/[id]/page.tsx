import { Recipe, RecipeProps } from "@/components/Recipe";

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
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
            <div className="min-h-screen">
                <Recipe id={recipe.id} title={recipe.title} ingredients={recipe.ingredients} instructions={recipe.instructions} />
            </div>
        </main>
    </div>
    )
}
