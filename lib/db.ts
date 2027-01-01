import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";

// The shared database connection, opened once when this module is first imported
// (top-level await) and reused by every caller for the life of the server.
// DATABASE_PATH overrides the file (tests set it to ":memory:"); unset, the app uses
// databases/recipes.sqlite.
export const db = await open({
  filename: process.env.DATABASE_PATH ?? path.join(process.cwd(), "databases", "recipes.sqlite"),
  driver: sqlite3.Database,
});

// SQLite ignores REFERENCES clauses unless each connection turns them on.
await db.run("PRAGMA foreign_keys = ON");
