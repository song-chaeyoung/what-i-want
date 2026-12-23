import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Playwright 산출물
    "playwright-report/**",
    "test-results/**",
    // 저장소 안에 두는 git 워크트리(다른 체크아웃의 소스와 빌드 산출물)
    ".claude/worktrees/**",
  ]),
]);

export default eslintConfig;
