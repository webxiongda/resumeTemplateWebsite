#!/usr/bin/env node
/**
 * 把 content/resume.ts 导出为 Java 后端可读的 resume.json。
 *
 * 全站内容唯一数据源仍是 content/resume.ts；Java 后端不复制文案，
 * 只在构建/部署前由本脚本生成一份快照，避免 AI 提示词与演示答案编造经历。
 *
 * 用法：npm run resume:export
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

const { resume } = await import(join(root, "content/resume.ts"));
const target = join(root, "java-backend/src/main/resources/resume.json");

const payload = {
  profile: resume.profile,
  skills: resume.skills,
  experience: resume.experience,
  strengths: resume.strengths,
};

await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`wrote ${target}`);

// 生成后自检：确保快照与 TS 源一致，防止手改 JSON 造成漂移
const written = JSON.parse(await readFile(target, "utf8"));
if (JSON.stringify(written) !== JSON.stringify(payload)) {
  throw new Error("resume.json 写入后与源数据不一致");
}
