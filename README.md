# Recipe Maker

[![CI](https://github.com/jbwhite/recipe-maker/actions/workflows/ci.yml/badge.svg)](https://github.com/jbwhite/recipe-maker/actions/workflows/ci.yml)

A lightweight app for creating and storing recipes, with optional user accounts. This application uses Next.js, React, Tailwind, and SQLite and will need local filesystem access to persist the SQLite database.

## Getting Started

Set up and run the development server:

```bash
npm install
npm run db:init
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Run tests:

```bash
npm test
```

## Development Notes

This app began as an experiment to get more familiar with Next.js and Tailwind. The initial setup was coded manually.

Further development has been done largely with Claude Code. The repository includes a [CLAUDE.md](CLAUDE.md) file defining project requirements and guardrails for Claude.

This needs additional development before it could be deployed publicly, but it can be run locally or restricted to a local network of trusted users.

## Screenshots

![Recipe List](screenshots/recipe_list.png)

![Recipe Detail](screenshots/recipe.png)

![Create Recipe](screenshots/recipe_create.png)
