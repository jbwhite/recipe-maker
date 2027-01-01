-- Schema for databases/recipes.sqlite (gitignored). Create an empty database with: npm run db:init
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE, -- trimmed and lowercased
    password_hash TEXT NOT NULL, -- salted scrypt hash, see lib/password.ts
    created_at INTEGER NOT NULL DEFAULT (unixepoch()) -- Unix time in seconds
);

CREATE TABLE session (
    token_hash TEXT PRIMARY KEY, -- SHA-256 of the token in the user's cookie
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL -- Unix time in seconds
);

CREATE TABLE recipe (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    ingredients TEXT NOT NULL, -- JSON array of strings
    instructions TEXT NOT NULL, -- JSON array of strings
    tags TEXT NOT NULL, -- JSON array of strings
    favorite INTEGER NOT NULL DEFAULT 0, -- 0 or 1
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL -- owner; NULL if it has none
);
CREATE INDEX recipe_user_id ON recipe(user_id);
