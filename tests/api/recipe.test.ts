import { beforeEach, describe, expect, it } from "vitest";
import { GET as listRecipes, POST as createRecipe } from "@/app/api/recipe/route";
import {
    DELETE as deleteRecipe,
    GET as getRecipeById,
    PATCH as patchRecipe,
    PUT as updateRecipe,
} from "@/app/api/recipe/[id]/route";
import { db } from "@/lib/db";
import { insertRecipe, resetDatabase } from "../helpers/db";

beforeEach(resetDatabase);

const base = "http://localhost/api/recipe";

function jsonRequest(url: string, method: string, body: unknown) {
    return new Request(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body),
    });
}

// Route handlers receive params as a Promise (Next 16).
const params = (id: number | string) => ({ params: Promise.resolve({ id: String(id) }) });

describe("GET /api/recipe", () => {
    it("lists recipes", async () => {
        await insertRecipe({ title: "One" });
        await insertRecipe({ title: "Two" });
        const res = await listRecipes();
        expect(res.status).toBe(200);
        expect((await res.json()).map((r: { title: string }) => r.title)).toEqual(["One", "Two"]);
    });
});

describe("POST /api/recipe", () => {
    it("creates a recipe and returns its new id", async () => {
        const res = await createRecipe(jsonRequest(base, "POST", {
            title: "Pancakes",
            ingredients: ["flour"],
            instructions: ["mix"],
            tags: ["breakfast"],
            favorite: true,
        }));
        const created = await res.json();

        expect(res.status).toBe(200);
        expect(typeof created.id).toBe("number");

        const row = await db.get("SELECT * FROM recipe WHERE id = ?", [created.id]);
        expect(row).toMatchObject({
            title: "Pancakes",
            ingredients: '["flour"]',
            instructions: '["mix"]',
            tags: '["breakfast"]',
            favorite: 1,
        });
    });
});

describe("GET /api/recipe/[id]", () => {
    it("returns the recipe", async () => {
        const id = await insertRecipe({ title: "Soup" });
        const res = await getRecipeById(new Request(`${base}/${id}`), params(id));
        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({ id, title: "Soup" });
    });

    it("returns 404 when missing", async () => {
        const res = await getRecipeById(new Request(`${base}/999`), params(999));
        expect(res.status).toBe(404);
    });
});

describe("PUT /api/recipe/[id]", () => {
    it("updates the fields and leaves favorite alone", async () => {
        const id = await insertRecipe({ title: "Old", favorite: true });
        const res = await updateRecipe(jsonRequest(`${base}/${id}`, "PUT", {
            title: "New",
            ingredients: ["a"],
            instructions: ["b"],
            tags: ["c"],
            favorite: false,
        }), params(id));

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ id });
        const updated = await (await getRecipeById(new Request(`${base}/${id}`), params(id))).json();
        expect(updated).toEqual({ id, title: "New", ingredients: ["a"], instructions: ["b"], tags: ["c"], favorite: true });
    });
});

describe("PATCH /api/recipe/[id]", () => {
    it("sets favorite", async () => {
        const id = await insertRecipe({ favorite: false });
        const res = await patchRecipe(jsonRequest(`${base}/${id}`, "PATCH", { favorite: true }), params(id));
        expect(res.status).toBe(200);
        expect((await db.get("SELECT favorite FROM recipe WHERE id = ?", [id])).favorite).toBe(1);
    });

    it.each([
        ["a non-boolean favorite", { favorite: "yes" }],
        ["a missing favorite", { title: "x" }],
        ["invalid JSON", "{not json"],
    ])("returns 400 for %s", async (_label, body) => {
        const id = await insertRecipe();
        const res = await patchRecipe(jsonRequest(`${base}/${id}`, "PATCH", body), params(id));
        expect(res.status).toBe(400);
    });

    it("returns 404 when missing", async () => {
        const res = await patchRecipe(jsonRequest(`${base}/999`, "PATCH", { favorite: true }), params(999));
        expect(res.status).toBe(404);
    });
});

describe("DELETE /api/recipe/[id]", () => {
    it("removes the recipe", async () => {
        const id = await insertRecipe();
        const res = await deleteRecipe(new Request(`${base}/${id}`, { method: "DELETE" }), params(id));
        expect(res.status).toBe(204);
        expect(await db.get("SELECT id FROM recipe WHERE id = ?", [id])).toBeUndefined();
    });
});
