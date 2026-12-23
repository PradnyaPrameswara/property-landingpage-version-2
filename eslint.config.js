import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import a11y from "eslint-plugin-jsx-a11y-x";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const useUrlHelper =
  "Write internal links with url() from @/lib/url, so they work under the GitHub Pages base path.";

export default defineConfig([
  globalIgnores(["dist", ".astro"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  astro.configs["jsx-a11y-strict"],
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Identifier[name=/^use(Layout|Insertion)?Effect$/]",
          message: "Use event handlers, derived state or Astro rendering instead of effects.",
        },
        {
          selector: "JSXAttribute[name.name=/^(href|src|action)$/] > Literal[value=/^\\u002F/]",
          message: useUrlHelper,
        },
        {
          selector:
            "JSXAttribute[name.name=/^(href|src|action)$/] > JSXExpressionContainer > :matches(Literal[value=/^\\u002F/], TemplateLiteral[quasis.0.value.raw=/^\\u002F/], BinaryExpression[left.value=/^\\u002F/])",
          message: useUrlHelper,
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@radix-ui/*", "@base-ui/*", "cmdk"], message: "Use @ui-sdk/react." },
            { group: ["jquery", "jquery/*"], message: "Not used in this project." },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [a11y.configs.strict, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["scripts/**", "*.config.*"],
    languageOptions: { globals: globals.node },
  },
  {
    // The shadcn CLI writes these files. They export variants next to components.
    files: ["src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
]);
