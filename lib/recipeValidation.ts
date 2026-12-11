// Hand-written validation for the recipe API routes.

export type RecipeInput = {
    title: string;
    ingredients: string[];
    instructions: string[];
    tags: string[];
};

export type ValidationResult =
    | { ok: true; value: RecipeInput }
    | { ok: false; error: string };

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim() !== "";
}

// Validates a POST/PUT body. Strings are trimmed; whitespace-only strings count as empty.
// `tags` defaults to [] when missing. Other fields (e.g. `favorite`) are ignored here.
export function validateRecipeInput(body: unknown): ValidationResult {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return { ok: false, error: "Body must be a JSON object" };
    }
    const { title, ingredients, instructions, tags = [] } = body as Record<string, unknown>;

    if (!isNonEmptyString(title)) {
        return { ok: false, error: "title must be a non-empty string" };
    }
    if (!Array.isArray(ingredients) || ingredients.length === 0 || !ingredients.every(isNonEmptyString)) {
        return { ok: false, error: "ingredients must be a non-empty array of non-empty strings" };
    }
    if (!Array.isArray(instructions) || instructions.length === 0 || !instructions.every(isNonEmptyString)) {
        return { ok: false, error: "instructions must be a non-empty array of non-empty strings" };
    }
    if (!Array.isArray(tags) || !tags.every(tag => typeof tag === "string")) {
        return { ok: false, error: "tags must be an array of strings" };
    }

    return {
        ok: true,
        value: {
            title: title.trim(),
            ingredients: ingredients.map(item => item.trim()),
            instructions: instructions.map(item => item.trim()),
            tags: tags.map(tag => tag.trim()).filter(Boolean),
        },
    };
}

// Parses a route `id` param: a positive integer written in plain digits, else null.
export function parseId(id: string): number | null {
    if (!/^\d+$/.test(id)) return null;
    const n = Number(id);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
}
