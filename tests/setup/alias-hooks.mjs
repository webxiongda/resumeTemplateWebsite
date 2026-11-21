import { existsSync } from "node:fs";
import { dirname, join, resolve as pathResolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = pathResolve(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * 把 tsconfig 的 `@/` 路径别名映射到源码根目录。
 * 让 node:test 可以直接 import 项目里的 .ts 源码，无需打包器或额外依赖。
 */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const rel = specifier.slice(2);
    const candidates = [
      join(ROOT, `${rel}.ts`),
      join(ROOT, `${rel}.tsx`),
      join(ROOT, rel, "index.ts"),
      join(ROOT, rel, "index.tsx"),
      join(ROOT, `${rel}.js`),
      join(ROOT, `${rel}.mjs`),
    ];
    const hit = candidates.find((p) => existsSync(p));
    if (hit) return nextResolve(pathToFileURL(hit).href, context);
  }
  return nextResolve(specifier, context);
}
