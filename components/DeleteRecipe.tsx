"use client";

import { useRouter } from "next/navigation";

export default function DeleteRecipe({ id }: { id: number }) {
  const router = useRouter();

  async function handleDelete() {
    await fetch(`/api/recipe/${id}`, {
      method: "DELETE",
    });

    router.replace("/");
  }

  return (
    <button onClick={handleDelete}>
      Delete
    </button>
  );
}