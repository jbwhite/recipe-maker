import { notFound } from "next/navigation";
import Link from "next/link";
import { DisplayRecipe } from "@/components/Recipe";
import DeleteRecipe from "@/components/DeleteRecipe";
import { buttonStyles } from "@/components/button";
import { getRecipe } from "@/lib/recipes";

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const recipe = await getRecipe(Number(id));
    if (!recipe) notFound();

    return (
        <div>
            <Link href="/" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
                ← All recipes
            </Link>
            <DisplayRecipe
                key={`${recipe.id}-${recipe.favorite}`}
                {...recipe}
                actions={
                    <>
                        <Link href={`/recipes/${recipe.id}/print`} className={buttonStyles.secondary}>
                            Print
                        </Link>
                        <Link href={`/recipes/${recipe.id}/edit`} className={buttonStyles.secondary}>
                            Edit
                        </Link>
                        <DeleteRecipe id={recipe.id} />
                    </>
                }
            />
        </div>
    )
}
