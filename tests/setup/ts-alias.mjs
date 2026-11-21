import { register } from "node:module";

// 通过 `node --import ./tests/setup/ts-alias.mjs` 注册，
// 使 node:test 的每个子进程都能解析 `@/` 别名并直接加载 .ts 源码。
register(new URL("./alias-hooks.mjs", import.meta.url).href, import.meta.url);
