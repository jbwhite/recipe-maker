# Recipe Maker

[![CI](https://github.com/jbwhite/recipe-maker/actions/workflows/ci.yml/badge.svg)](https://github.com/jbwhite/recipe-maker/actions/workflows/ci.yml)

A lightweight app for creating and storing recipes. This application uses Next.js, React, Tailwind, and SQLite and will need local filesystem access to persist the SQLite database.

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

This app began as an experiment to get more familiar with Next.js and Tailwind. The initial setup was coded manually. Further development has been done largely with Claude Code. A Claude workflow has been defined in [CLAUDE.md](CLAUDE.md) outlining requirements for making all changes on feature branches, including appropriate unit tests, opening PRs, and waiting for approval before merging.

