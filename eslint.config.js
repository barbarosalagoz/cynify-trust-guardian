import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  {
    // The fr locale strings use U+202F NARROW NO-BREAK SPACE before ':' and
    // ';', which French typography requires. no-irregular-whitespace already
    // permits it in plain strings (skipStrings defaults to true) -- three
    // such characters sit unflagged in this same file. This extends the same
    // allowance to the template literals here, so the identical character is
    // not an error in one quoting style and fine in another.
    files: ["supabase/functions/_shared/regulatory-timeline.ts"],
    rules: {
      "no-irregular-whitespace": ["error", { skipTemplates: true }],
    },
  },
);
