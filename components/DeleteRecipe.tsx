"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { buttonStyles } from "./button";

export default function DeleteRecipe({ id }: { id: number }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this recipe? This action cannot be undone.")) {
      return;
    }
    setError("");

    try {
      const response = await fetch(`/api/recipe/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setError(`Couldn't delete the recipe (error ${response.status}). Try again.`);
        return;
      }
    } catch {
      setError("Couldn't reach the server. Try again.");
      return;
    }

    router.replace("/");
  }

  return (
    <>
      <button type="button" onClick={handleDelete} className={buttonStyles.danger}>
        Delete
      </button>
      {/* On small screens it wraps onto its own line in DisplayRecipe's actions row; from
          `sm` up it floats below the buttons, positioned against that `relative` row. */}
      {error && (
        <p
          role="alert"
          className="basis-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:absolute sm:right-0 sm:top-full sm:z-10 sm:mt-2 sm:w-64"
        >
          {error}
        </p>
      )}
    </>
  );
}
