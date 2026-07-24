type RecipeProps = {
    id: number;
    title: string;
    ingredients: string[];
    instructions: string[];
}

async function getRecipes(): Promise<RecipeProps[]> {
    const res = await fetch("http://localhost:3000/api/recipe") 
    return res.json()
}

function Recipe(props: RecipeProps) {
    return(
        <div>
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
        </div>
    )
}

export default async function RecipeListPage({params}: {params: Promise<{id: string}>}) {
    const recipes = await getRecipes();
    if (recipes.length === 0) {
        return <div>No recipes found</div>;
    }
    return(
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
            <div className="min-h-screen">
                {recipes.map(recipe => (
                    <Recipe key={recipe.id} id={recipe.id} title={recipe.title} ingredients={recipe.ingredients} instructions={recipe.instructions} />
                ))}
            </div>
        </main>
    </div>
    )
}
