import Link from "next/link";
import { buttonStyles } from "@/components/button";

export default function NotFound() {
    return (
        <div className="rounded-lg border border-zinc-200 bg-white px-6 py-16 text-center">
            <h1 className="text-lg font-semibold">Recipe not found</h1>
            <p className="mt-1 text-sm text-zinc-500">It may have been deleted, or the link is wrong.</p>
            <Link href="/" className={`${buttonStyles.secondary} mt-6`}>
                Back to all recipes
            </Link>
        </div>
    );
}
