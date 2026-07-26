import RecipeList from "@/components/RecipeList";
import Link from "next/link";

export default function RecipeHome() {
    return (
        <div className="w-full max-w-3xl mx-auto">
            <RecipeList />
            <div className="my-24">
                <Link href="/recipes/create" className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500">
                        Create New Recipe
                </Link>
            </div>

        </div>
    );
}
