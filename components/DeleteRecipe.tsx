"use client";

import { useRouter } from "next/navigation";

export default function DeleteRecipe({ id }: { id: number }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this recipe? This action cannot be undone.")) {
      return;
    }

    await fetch(`/api/recipe/${id}`, {
      method: "DELETE",
    });

    router.replace("/");
  }

  return (
    <button onClick={handleDelete} className="min-w-40 rounded-md bg-red-500 mt-6 mb-1 px-4 py-2 text-white hover:bg-red-600">
        Delete Recipe
    </button>
  );
}