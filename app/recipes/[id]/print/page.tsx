import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrintRecipe from "@/components/PrintRecipe";
import { getRecipe } from "@/lib/recipes";

type PrintPageProps = { params: Promise<{ id: string }> };

// Browsers suggest the page title as the PDF's file name.
export async function generateMetadata({ params }: PrintPageProps): Promise<Metadata> {
    const recipe = await getRecipe(Number((await params).id));
    return recipe ? { title: recipe.title } : {};
}

export default async function PrintRecipePage({ params }: PrintPageProps) {
    const { id } = await params;

    const recipe = await getRecipe(Number(id));
    if (!recipe) notFound();

    return <PrintRecipe recipe={recipe} />;
}
