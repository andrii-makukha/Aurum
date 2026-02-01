import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Override default ignores of eslint-config-next + add common project ignores.
  globalIgnores([
    // Default ignores (Next):
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // Common ignores:
    "node_modules/**",
    "coverage/**",
    ".vercel/**",
    ".turbo/**",
    ".swc/**",
    "dist/**",
    "*.tsbuildinfo",

    // Optional (uncomment if you generate artifacts here):
    // "public/**",
  ]),
]);

export default eslintConfig;