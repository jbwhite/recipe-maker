import { getRecipes } from "@/lib/recipes";
import RecipeBrowser from "./RecipeBrowser";

export default async function RecipeList() {
    const recipes = await getRecipes();
    return <RecipeBrowser recipes={recipes} />;
}
