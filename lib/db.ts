import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";

export const dbPromise = open({
  filename: path.join(process.cwd(), "databases", "recipes.sqlite"),
  driver: sqlite3.Database,
});