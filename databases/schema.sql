-- Schema for databases/recipes.sqlite (gitignored). Create an empty database with: npm run db:init
CREATE TABLE recipe (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    ingredients TEXT NOT NULL, -- JSON array of strings
    instructions TEXT NOT NULL, -- JSON array of strings
    tags TEXT NOT NULL, -- JSON array of strings
    favorite INTEGER NOT NULL DEFAULT 0 -- 0 or 1
);
