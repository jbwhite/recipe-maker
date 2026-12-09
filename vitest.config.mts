import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    // Resolve the `@/*` alias from tsconfig.json.
    resolve: { tsconfigPaths: true },
    test: {
        // Node by default; component tests opt in with a `// @vitest-environment jsdom` comment.
        environment: "node",
        // Tests must never open databases/recipes.sqlite: lib/db.ts reads this instead.
        // tests/setup.ts aborts the run if it isn't ":memory:".
        env: { DATABASE_PATH: ":memory:" },
        setupFiles: ["./tests/setup.ts"],
        include: ["tests/**/*.test.{ts,tsx}"],
    },
});
