import RecipeForm from "@/components/RecipeForm";

export default function CreateRecipePage() {
    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">New recipe</h1>
            <RecipeForm mode="create" />
        </div>
    );
}
