"use client";

import { useRouter } from "next/navigation";
import { buttonStyles } from "./button";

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
    <button type="button" onClick={handleDelete} className={buttonStyles.danger}>
        Delete
    </button>
  );
}
