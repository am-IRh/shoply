import { defineConfig } from "@fullstacksjs/eslint-config";
import turboPlugin from "eslint-plugin-turbo";

/**
 * ESLint configuration for React libraries and internal packages in the monorepo.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const config = defineConfig(
  {
    typescript: {
      tsconfigRootDir: import.meta.dirname,
    },
    react: true,
    prettier: true,
    sort: true,
    strict: true,
    gitignore: true,
    // Disable expensive rules for better performance in development
    disableExpensiveRules: !process.env.CI,
  },
  // Add Turbo-specific rules
  {
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
    },
  },
  {
    ignores: [
      "dist/**",
      "build/**",
      ".turbo/**",
      "coverage/**",
      "storybook-static/**",
    ],
  },
);
