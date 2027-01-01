import { beforeEach, describe, expect, it } from "vitest";
import { GET as listRecipes, POST as createRecipe } from "@/app/api/recipe/route";
import {
    DELETE as deleteRecipe,
    GET as getRecipeById,
    PATCH as patchRecipe,
    PUT as updateRecipe,
} from "@/app/api/recipe/[id]/route";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
import { insertRecipe, insertUser, resetDatabase } from "../helpers/db";

beforeEach(resetDatabase);

const base = "http://localhost/api/recipe";

function jsonRequest(url: string, method: string, body: unknown) {
    return new Request(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body),
    });
}

const validBody = { title: "Pancakes", ingredients: ["flour"], instructions: ["mix"], tags: [] };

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

        expect(res.status).toBe(201);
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

    it("gives the recipe to the logged-in user, ignoring any owner in the body", async () => {
        const other = await insertUser("other@example.com");
        const userId = await insertUser("me@example.com");
        await createSession(userId);

        const res = await createRecipe(jsonRequest(base, "POST", { ...validBody, userId: other, user_id: other }));
        const created = await res.json();

        expect(created.userId).toBe(userId);
        expect((await db.get("SELECT user_id FROM recipe WHERE id = ?", [created.id])).user_id).toBe(userId);
    });

    it("leaves the recipe without an owner when logged out", async () => {
        const created = await (await createRecipe(jsonRequest(base, "POST", validBody))).json();
        expect(created.userId).toBeNull();
        expect((await db.get("SELECT user_id FROM recipe WHERE id = ?", [created.id])).user_id).toBeNull();
    });

    it("defaults missing tags to [] and favorite to false", async () => {
        const res = await createRecipe(jsonRequest(base, "POST", {
            title: "Toast",
            ingredients: ["bread"],
            instructions: ["toast"],
        }));
        const created = await res.json();

        expect(res.status).toBe(201);
        expect(created).toMatchObject({ tags: [], favorite: false });
        const row = await db.get("SELECT tags, favorite FROM recipe WHERE id = ?", [created.id]);
        expect(row).toEqual({ tags: "[]", favorite: 0 });
    });

    it.each([
        ["invalid JSON", "{not json"],
        ["an empty title", { ...validBody, title: " " }],
        ["empty ingredients", { ...validBody, ingredients: [] }],
        ["a blank instruction", { ...validBody, instructions: ["mix", ""] }],
        ["non-string tags", { ...validBody, tags: [1] }],
    ])("returns 400 for %s and inserts nothing", async (_label, body) => {
        const res = await createRecipe(jsonRequest(base, "POST", body));
        expect(res.status).toBe(400);
        expect(typeof (await res.json()).error).toBe("string");
        expect(await db.all("SELECT id FROM recipe")).toEqual([]);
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

    it.each(["abc", "0", "-1", "1.5"])("returns 400 for id %j", async (id) => {
        const res = await getRecipeById(new Request(`${base}/${id}`), params(id));
        expect(res.status).toBe(400);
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
        expect(updated).toEqual({ id, title: "New", ingredients: ["a"], instructions: ["b"], tags: ["c"], favorite: true, userId: null });
    });

    it("doesn't change the owner, whoever is logged in", async () => {
        const owner = await insertUser("owner@example.com");
        const id = await insertRecipe({ userId: owner });
        await createSession(await insertUser("editor@example.com"));

        const res = await updateRecipe(jsonRequest(`${base}/${id}`, "PUT", validBody), params(id));
        expect(res.status).toBe(200);
        expect((await db.get("SELECT user_id FROM recipe WHERE id = ?", [id])).user_id).toBe(owner);
    });

    it.each([
        ["invalid JSON", "{not json"],
        ["a missing title", { ...validBody, title: undefined }],
        ["non-array instructions", { ...validBody, instructions: "mix" }],
    ])("returns 400 for %s and leaves the recipe unchanged", async (_label, body) => {
        const id = await insertRecipe({ title: "Old" });
        const res = await updateRecipe(jsonRequest(`${base}/${id}`, "PUT", body), params(id));
        expect(res.status).toBe(400);
        expect((await db.get("SELECT title FROM recipe WHERE id = ?", [id])).title).toBe("Old");
    });

    it("returns 400 for a non-numeric id", async () => {
        const res = await updateRecipe(jsonRequest(`${base}/abc`, "PUT", validBody), params("abc"));
        expect(res.status).toBe(400);
    });

    it("returns 404 when missing", async () => {
        const res = await updateRecipe(jsonRequest(`${base}/999`, "PUT", validBody), params(999));
        expect(res.status).toBe(404);
        expect(await db.all("SELECT id FROM recipe")).toEqual([]);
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

    it("returns 400 for a non-positive id", async () => {
        const res = await patchRecipe(jsonRequest(`${base}/0`, "PATCH", { favorite: true }), params(0));
        expect(res.status).toBe(400);
    });
});

describe("DELETE /api/recipe/[id]", () => {
    it("removes the recipe", async () => {
        const id = await insertRecipe();
        const res = await deleteRecipe(new Request(`${base}/${id}`, { method: "DELETE" }), params(id));
        expect(res.status).toBe(204);
        expect(await db.get("SELECT id FROM recipe WHERE id = ?", [id])).toBeUndefined();
    });

    it("returns 404 when missing", async () => {
        const res = await deleteRecipe(new Request(`${base}/999`, { method: "DELETE" }), params(999));
        expect(res.status).toBe(404);
    });

    it("returns 400 for a non-numeric id", async () => {
        const id = await insertRecipe();
        const res = await deleteRecipe(new Request(`${base}/x`, { method: "DELETE" }), params("x"));
        expect(res.status).toBe(400);
        expect(await db.get("SELECT id FROM recipe WHERE id = ?", [id])).toBeDefined();
    });
});
