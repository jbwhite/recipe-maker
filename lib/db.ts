import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";

// The shared database connection, opened once when this module is first imported
// (top-level await) and reused by every caller for the life of the server.
export const db = await open({
  filename: path.join(process.cwd(), "databases", "recipes.sqlite"),
  driver: sqlite3.Database,
});
