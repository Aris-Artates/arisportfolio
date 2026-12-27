import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Keep last: turns off stylistic rules that Prettier owns.
  prettier,
  globalIgnores([".next/**", ".local/**", "out/**", "build/**", "next-env.d.ts"]),
]);
