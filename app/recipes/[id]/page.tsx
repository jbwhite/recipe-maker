type RecipeProps = {
    title: string;
    ingredients: string[];
    instructions: string[];
}

async function getRecipeById(id: number): Promise<RecipeProps> {
    const res = await fetch(`http://localhost:3000/api/recipe/${id}`) 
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
                <Recipe title={recipe.title} ingredients={recipe.ingredients} instructions={recipe.instructions} />
            </div>
        </main>
    </div>
    )
}
