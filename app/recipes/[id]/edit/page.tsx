import { notFound } from "next/navigation";
import RecipeForm from "@/components/RecipeForm";
import { getRecipe, getTags } from "@/lib/recipes";

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const recipe = await getRecipe(Number(id));
    if (!recipe) notFound();
    const allTags = await getTags();

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit recipe</h1>
            <RecipeForm mode="edit" initial={recipe} allTags={allTags} />
        </div>
    );
}
