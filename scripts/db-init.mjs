// Creates an empty database from databases/schema.sql.
// Usage: npm run db:init [-- <path>]   (default: databases/recipes.sqlite)
// Refuses to touch an existing file, so it can never wipe local data.
import fs from "node:fs";
import path from "node:path";
import sqlite3 from "sqlite3";

const root = process.cwd();
const dbPath = path.resolve(root, process.argv[2] ?? "databases/recipes.sqlite");
const schemaPath = path.join(root, "databases", "schema.sql");

if (fs.existsSync(dbPath)) {
    console.error(`${path.relative(root, dbPath)} already exists; delete it first to recreate it.`);
    process.exit(1);
}

const schema = fs.readFileSync(schemaPath, "utf8");
const db = new sqlite3.Database(dbPath);

db.exec(schema, (execErr) => {
    db.close((closeErr) => {
        const err = execErr ?? closeErr;
        if (err) {
            fs.rmSync(dbPath, { force: true });
            console.error(`Failed to create database: ${err.message}`);
            process.exit(1);
        }
        console.log(`Created ${path.relative(root, dbPath)} from databases/schema.sql`);
    });
});
