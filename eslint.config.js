import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  globalIgnores(["dist", ".astro"]),
  {
    files: ["**/*.{ts,tsx}", "**/*.{js,mjs,cjs}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "Identifier[name=/^use(Layout|Insertion)?Effect$/]",
        message: "Use event handlers, derived state or Astro rendering instead of effects.",
      }],
      "no-restricted-imports": ["error", {
        paths: [{ name: "cmdk", message: "Use @ui-sdk/react/command instead." }],
        patterns: [
          { group: ["@radix-ui/*", "@base-ui/*"], message: "UI SDK (@ui-sdk/react) only." },
          { group: ["cmdk", "cmdk/*"], message: "Use @ui-sdk/react/command instead." },
          { group: ["jquery", "jquery/*"], message: "No jQuery in Astro." },
        ],
      }],
    },
  },
  {
    // shadcn registry components intentionally export variants alongside UI.
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: { "react-refresh/only-export-components": "off" },
  },
])
