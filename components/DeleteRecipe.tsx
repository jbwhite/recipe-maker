"use client";

import { useRouter } from "next/navigation";
import { buttonStyles } from "./button";

export default function DeleteRecipe({ id }: { id: number }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this recipe? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/recipe/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        alert(`Couldn't delete the recipe (error ${response.status}). Try again.`);
        return;
      }
    } catch {
      alert("Couldn't reach the server. Try again.");
      return;
    }

    router.replace("/");
  }

  return (
    <button type="button" onClick={handleDelete} className={buttonStyles.danger}>
        Delete
    </button>
  );
}
