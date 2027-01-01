import fs from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";

// Each test file gets its own module context, so `db` is a fresh in-memory database per file.
let schemaApplied = false;

// Creates the schema (once per file) and empties every table. Call in beforeEach.
export async function resetDatabase() {
    if (!schemaApplied) {
        const schema = fs.readFileSync(path.join(process.cwd(), "databases", "schema.sql"), "utf8");
        await db.exec(schema);
        schemaApplied = true;
    }
    await db.exec("DELETE FROM recipe; DELETE FROM session; DELETE FROM users;");
}

type NewRecipe = {
    title?: string;
    ingredients?: string[];
    instructions?: string[];
    tags?: string[];
    favorite?: boolean;
    userId?: number;
};

// Inserts a recipe directly (bypassing the API) and returns its id.
export async function insertRecipe(recipe: NewRecipe = {}): Promise<number> {
    const result = await db.run(
        "INSERT INTO recipe (title, ingredients, instructions, tags, favorite, user_id) VALUES (?, ?, ?, ?, ?, ?)",
        [
            recipe.title ?? "Test recipe",
            JSON.stringify(recipe.ingredients ?? ["ingredient"]),
            JSON.stringify(recipe.instructions ?? ["step"]),
            JSON.stringify(recipe.tags ?? []),
            recipe.favorite ? 1 : 0,
            recipe.userId ?? null,
        ]
    );
    return result.lastID!;
}

// Inserts a user nobody can log in as (skipping the slow password hash) and returns its id.
export async function insertUser(email: string): Promise<number> {
    const result = await db.run("INSERT INTO users (email, password_hash) VALUES (?, 'none')", [email]);
    return result.lastID!;
}
