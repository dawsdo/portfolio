import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // .github/modernize/.runtime/: agent hooks a VS Code extension writes into the repo
  // (gitignored by its own .gitignore); not our code.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".claude/**", ".github/modernize/.runtime/**"]),
]);

export default eslintConfig;
