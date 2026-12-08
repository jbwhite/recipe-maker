import { DisplayRecipe, RecipeProps } from "@/components/Recipe";

async function getRecipes(): Promise<RecipeProps[]> {
    const res = await fetch("http://localhost:3000/api/recipe") 
    return res.json()
}

// note this is not currently used; list is dumped on top level page.tsx

export default async function RecipeListPage({params}: {params: Promise<{id: string}>}) {
    const recipes = await getRecipes();
    if (recipes.length === 0) {
        return <div>No recipes found</div>;
    }
    return(
        <div>
            <h1 className="text-3xl my-12">Recipe List</h1>
            {recipes.map(recipe => (
                <DisplayRecipe 
                    key={`${recipe.id}-${recipe.favorite}`} 
                    id={recipe.id} 
                    title={recipe.title} 
                    ingredients={recipe.ingredients} 
                    instructions={recipe.instructions} 
                    tags={recipe.tags} 
                    favorite={recipe.favorite} 
                />
            ))}
        </div>
    )
}
