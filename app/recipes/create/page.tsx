import RecipeForm from "@/components/RecipeForm";
import { getTags } from "@/lib/recipes";

export default async function CreateRecipePage() {
    const allTags = await getTags();

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">New recipe</h1>
            <RecipeForm mode="create" allTags={allTags} />
        </div>
    );
}
