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
    // 端到端测试的独立构建产物（NEXT_DIST_DIR）
    ".next-e2e/**",
    "out/**",
    "build/**",
    "portfolio/.next/**",
    "next-env.d.ts",
    // Prisma 生成的 client（非手写代码，不参与 lint）
    "app/generated/**",
    // git worktree 副本（含生成物），不参与 lint
    ".worktrees/**",
  ]),
]);

export default eslintConfig;
