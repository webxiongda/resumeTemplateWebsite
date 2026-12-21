/**
 * 端到端功能测试：真实启动 Next.js 服务 + 本地 mock 上游（Resend / DeepSeek），
 * 覆盖全站每一个对外功能点，不依赖任何外部网络或真实密钥。
 *
 * 运行：npm test
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

// 用 fileURLToPath 解码路径：仓库位于含中文的目录时，URL.pathname 会是百分号编码，spawn 的 cwd 会找不到
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DEMO_PORT = 3210;
const LIVE_PORT = 3211;
// 独立产物目录：不与本地 dev server 的 .next 争用
const DIST_DIR = ".next-e2e";
// sitemap / robots / metadata 在构建期读取 SITE_URL（部署脚本先写 .env 再 build）
const BUILD_SITE_URL = "https://portfolio.example.com";

/* ─────────────────────────────────────────────────────────────
   上游 mock：Resend 发信 + DeepSeek 流式对话
   ───────────────────────────────────────────────────────────── */
const emails = [];
const chatRequests = [];

function startMockUpstream() {
  const server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const body = raw ? JSON.parse(raw) : {};

      if (req.url === "/emails") {
        emails.push({ auth: req.headers.authorization, body });
        // 内容里带 FORCE_FAIL 时模拟 Resend 故障，用于验证降级分支
        const fail = JSON.stringify(body).includes("FORCE_FAIL");
        res.writeHead(fail ? 500 : 200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(fail ? { message: "boom" } : { id: "mock-email-id" }));
        return;
      }

      if (req.url === "/chat/completions") {
        chatRequests.push({ auth: req.headers.authorization, body });
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        });
        const chunks = [
          { choices: [{ delta: { reasoning_content: "内部推理不应泄露" } }] },
          { choices: [{ delta: { content: "你好" } }] },
          { choices: [{ delta: { content: "，世界" } }] },
        ];
        for (const c of chunks) res.write(`data: ${JSON.stringify(c)}\n\n`);
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      }

      res.writeHead(404).end();
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

/* ─────────────────────────────────────────────────────────────
   Next 生产服务：先构建一次，再用不同环境变量起两个实例
   ───────────────────────────────────────────────────────────── */
function run(cmd, args, env, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    child.stdout.on("data", (d) => (log += d));
    child.stderr.on("data", (d) => (log += d));
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${cmd} ${args.join(" ")} 超时:\n${log}`));
    }, timeoutMs);
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve(log);
      } else {
        reject(new Error(`${cmd} ${args.join(" ")} 退出码 ${code}:\n${log}`));
      }
    });
  });
}

async function startNext(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: ROOT,
    env: { ...process.env, NEXT_DIST_DIR: DIST_DIR, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`next start 提前退出:\n${log}`);
    }
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/visitors`);
      if (res.ok) return { child, log: () => log, base: `http://127.0.0.1:${port}` };
    } catch {
      // 还没起来
    }
    await sleep(300);
  }
  child.kill("SIGKILL");
  throw new Error(`next start 启动超时:\n${log}`);
}

async function stopNext(instance) {
  if (!instance) return;
  instance.child.kill("SIGTERM");
  const deadline = Date.now() + 10_000;
  while (instance.child.exitCode === null && Date.now() < deadline) {
    await sleep(100);
  }
  if (instance.child.exitCode === null) instance.child.kill("SIGKILL");
}

/* ─────────────────────────────────────────────────────────────
   测试主体
   ───────────────────────────────────────────────────────────── */
let dbDir;
let mock;
let demo; // 未配置任何外部服务的实例（演示模式）
let live; // 全量配置的实例

before(async () => {
  dbDir = mkdtempSync(join(tmpdir(), "portfolio-e2e-"));
  const databaseUrl = `file:${join(dbDir, "test.db")}`;

  const migrated = spawnSync("npx", ["prisma", "migrate", "deploy"], {
    cwd: ROOT,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: "utf8",
  });
  assert.equal(migrated.status, 0, `prisma migrate deploy 失败:\n${migrated.stderr}`);

  mock = await startMockUpstream();

  // 生产构建一次，两个实例共用（环境变量在运行时注入）
  await run(
    "npx",
    ["next", "build"],
    {
      NEXT_DIST_DIR: DIST_DIR,
      DATABASE_URL: databaseUrl,
      SITE_URL: BUILD_SITE_URL,
    },
    300_000,
  );

  // 1) 演示模式：没有 DeepSeek / Resend / GitHub 配置
  demo = await startNext(DEMO_PORT, {
    DATABASE_URL: databaseUrl,
    DEEPSEEK_API_KEY: "",
    RESEND_API_KEY: "",
    CONTACT_TO_EMAIL: "",
    ADMIN_API_KEY: "test-admin-key",
    SITE_URL: `http://127.0.0.1:${DEMO_PORT}`,
  });

  // 2) 完整配置：上游全部指向 mock
  live = await startNext(LIVE_PORT, {
    DATABASE_URL: databaseUrl,
    DEEPSEEK_API_KEY: "test-deepseek-key",
    DEEPSEEK_API_URL: `${mock.url}/chat/completions`,
    RESEND_API_KEY: "test-resend-key",
    RESEND_API_URL: `${mock.url}/emails`,
    CONTACT_TO_EMAIL: "owner@example.com",
    CONTACT_FROM_EMAIL: "Portfolio <onboarding@resend.dev>",
    ADMIN_API_KEY: "test-admin-key",
    SITE_URL: `http://127.0.0.1:${LIVE_PORT}`,
  });
});

after(async () => {
  await stopNext(demo);
  await stopNext(live);
  mock?.server.close();
  if (dbDir) rmSync(dbDir, { recursive: true, force: true });
});

const json = (res) => res.json();
const post = (base, path, body, headers = {}) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

describe("页面与元信息", () => {
  test("首页 SSR 只输出首屏 / 项目 / 联系三块，每个项目都有痛点 / 难点 / 亮点", async () => {
    const res = await fetch(`${live.base}/`);
    assert.equal(res.status, 200);
    const html = await res.text();

    for (const id of ["hero", "projects", "contact"]) {
      assert.match(html, new RegExp(`id="${id}"`), `缺少区块 #${id}`);
    }

    // 内容唯一数据源：项目名来自 content/resume.ts
    const projectNames = [
      "AI + Agent 研发工作流落地",
      "一键复刻的 AI Agent 开发机",
      "小哈换电 C 端多端合一业务",
      "武汉市民热线平台（后台管理 + 市民端）",
    ];
    for (const name of projectNames) {
      assert.ok(html.includes(name), `首页未渲染项目：${name}`);
    }
    for (const label of ["痛点", "难点", "亮点"]) {
      const count = html.split(`>${label}</dt>`).length - 1;
      assert.equal(count, projectNames.length, `「${label}」应在每个项目各出现一次，实际 ${count} 次`);
    }
    // 个人项目附公开仓库，访客可直接核验
    assert.match(html, /href="https:\/\/github\.com\/webxiongda\/ai-workstation"/);
    // 首屏名片列出全部三段经历（履历区块删去后，经历只在这里出现）
    for (const company of ["哈啰出行", "吉奥时空股份有限公司", "东深智水科技（深圳）股份有限公司"]) {
      assert.ok(html.includes(company), `首屏名片缺少经历：${company}`);
    }
    // 加粗标记必须全部渲染成 <strong>，页面上不能残留裸 **（回归：句尾加粗曾漏渲染）
    const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    assert.ok(!visible.includes("**"), "页面残留未渲染的 ** 加粗标记");

    assert.match(html, /<html lang="zh-CN"/);
    assert.match(html, /application\/ld\+json/);
    assert.match(html, /"@type":"Person"/);
    assert.match(html, /熊阔彪/);
  });

  test("sitemap / robots / canonical 使用构建期 SITE_URL", async () => {
    const sitemap = await (await fetch(`${live.base}/sitemap.xml`)).text();
    assert.ok(sitemap.includes(`<loc>${BUILD_SITE_URL}</loc>`), sitemap);

    const robots = await (await fetch(`${live.base}/robots.txt`)).text();
    assert.match(robots, new RegExp(`Sitemap: ${BUILD_SITE_URL}/sitemap\\.xml`));

    const html = await (await fetch(`${live.base}/`)).text();
    assert.match(html, /<meta property="og:url" content="https:\/\/portfolio\.example\.com"/);
    assert.match(html, /"url":"https:\/\/portfolio\.example\.com"/);
  });

  test("Open Graph 图片可生成", async () => {
    const res = await fetch(`${live.base}/opengraph-image`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /image\/png/);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.length > 1000, "OG 图片内容为空");
    assert.deepEqual([...buf.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  });

  test("未知路由返回 404", async () => {
    const res = await fetch(`${live.base}/no-such-page`);
    assert.equal(res.status, 404);
  });
});

describe("访客计数 /api/visitors", () => {
  test("POST 自增、GET 只读", async () => {
    const first = await json(await fetch(`${live.base}/api/visitors`));
    assert.equal(first.ok, true);

    const afterPost = await json(
      await fetch(`${live.base}/api/visitors`, { method: "POST" }),
    );
    assert.equal(afterPost.count, first.count + 1);

    const readOnly = await json(await fetch(`${live.base}/api/visitors`));
    assert.equal(readOnly.count, afterPost.count);
  });

  test("响应带 Server-Timing（db 段）", async () => {
    const res = await fetch(`${live.base}/api/visitors`);
    assert.match(res.headers.get("server-timing") ?? "", /^db;dur=[\d.]+/);
  });
});

describe("全栈体检 /api/stack", () => {
  test("只读返回运行时 / 数据库 / AI 上下文，并逐段写 Server-Timing", async () => {
    const before = await json(await fetch(`${live.base}/api/visitors`));
    const res = await fetch(`${live.base}/api/stack`, {
      headers: { "x-forwarded-for": "10.9.0.1" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const timing = res.headers.get("server-timing") ?? "";
    for (const name of ["ratelimit", "db", "prompt"]) {
      assert.match(timing, new RegExp(`${name};dur=`), `缺少 ${name} 段`);
    }
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.db.ok, true);
    assert.equal(body.db.visitors, before.count, "体检不应改动访客数");
    assert.equal(typeof body.db.approvedMessages, "number");
    assert.equal(body.ai.mode, "live");
    assert.ok(body.ai.promptChars > 500, "AI 上下文应来自完整简历");
    assert.match(body.runtime.node, /^\d+\./);
    assert.ok(!JSON.stringify(body).includes("test-deepseek-key"), "不得泄露密钥");

    const after = await json(await fetch(`${live.base}/api/visitors`));
    assert.equal(after.count, before.count);
  });

  test("未配置 AI 时如实报告 demo 模式", async () => {
    const body = await json(
      await fetch(`${demo.base}/api/stack`, { headers: { "x-forwarded-for": "10.9.0.2" } }),
    );
    assert.equal(body.ai.mode, "demo");
  });

  test("超过限流阈值返回 429 且仍带 Server-Timing", async () => {
    const headers = { "x-forwarded-for": "10.9.0.3" };
    let last;
    for (let i = 0; i < 21; i += 1) {
      last = await fetch(`${live.base}/api/stack`, { headers });
      if (i < 20) assert.equal(last.status, 200);
    }
    assert.equal(last.status, 429);
    assert.match(last.headers.get("server-timing") ?? "", /ratelimit;dur=/);
  });
});

describe("留言墙 /api/guestbook", () => {
  const ip = (n) => ({ "x-forwarded-for": `10.0.0.${n}` });

  test("提交后默认不展示，审核通过才出现在列表", async () => {
    const message = `e2e-留言-${Date.now()}`;
    const created = await post(
      live.base,
      "/api/guestbook",
      { name: "E2E", message },
      ip(1),
    );
    assert.equal(created.status, 200);
    assert.deepEqual(await created.json(), { ok: true, pending: true });

    const before = await json(await fetch(`${live.base}/api/guestbook`));
    assert.ok(
      !before.entries.some((e) => e.message === message),
      "未审核留言不应出现在公开列表",
    );

    const entry = await findPendingEntry(message);
    const approved = await fetch(`${live.base}/api/guestbook`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-key": "test-admin-key" },
      body: JSON.stringify({ id: entry.id }),
    });
    assert.equal(approved.status, 200);

    const after = await json(await fetch(`${live.base}/api/guestbook`));
    assert.ok(after.entries.some((e) => e.message === message));
  });

  test("审核接口拒绝缺失或错误的管理员密钥", async () => {
    for (const headers of [
      { "Content-Type": "application/json" },
      { "Content-Type": "application/json", "x-admin-key": "wrong" },
    ]) {
      const res = await fetch(`${live.base}/api/guestbook`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ id: "whatever" }),
      });
      assert.equal(res.status, 401);
    }
  });

  test("入参校验：空昵称、超长留言、非 JSON", async () => {
    const empty = await post(live.base, "/api/guestbook", { name: " ", message: "x" }, ip(2));
    assert.equal(empty.status, 400);
    assert.equal((await empty.json()).error, "请填写昵称");

    const long = await post(
      live.base,
      "/api/guestbook",
      { name: "E2E", message: "x".repeat(501) },
      ip(3),
    );
    assert.equal(long.status, 400);
    assert.equal((await long.json()).error, "留言过长");

    const bad = await fetch(`${live.base}/api/guestbook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...ip(4) },
      body: "not-json",
    });
    assert.equal(bad.status, 400);
  });

  test("限流：同 IP 一分钟内第 4 次提交返回 429", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) {
      const res = await post(
        live.base,
        "/api/guestbook",
        { name: "E2E", message: `limit-${i}` },
        ip(9),
      );
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 429]);
  });
});

/** 留言默认不公开，审核前只能通过管理员视角从数据库读取。 */
async function findPendingEntry(message) {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const { PrismaClient } = require("../app/generated/prisma");
  const prisma = new PrismaClient({
    datasources: { db: { url: `file:${join(dbDir, "test.db")}` } },
  });
  try {
    const entry = await prisma.guestbookEntry.findFirst({ where: { message } });
    assert.ok(entry, "留言未写入数据库");
    return entry;
  } finally {
    await prisma.$disconnect();
  }
}

describe("联系表单 /api/contact", () => {
  const ip = (n) => ({ "x-forwarded-for": `10.1.0.${n}` });

  test("配置完整时通过 Resend 真实发信（mock 上游）", async () => {
    emails.length = 0;
    const res = await post(
      live.base,
      "/api/contact",
      { name: "招聘方", email: "hr@example.com", message: "想聊聊机会" },
      ip(1),
    );
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, mode: "email" });

    assert.equal(emails.length, 1);
    const { auth, body } = emails[0];
    assert.equal(auth, "Bearer test-resend-key");
    assert.equal(body.from, "Portfolio <onboarding@resend.dev>");
    assert.deepEqual(body.to, ["owner@example.com"]);
    assert.equal(body.reply_to, "hr@example.com");
    assert.match(body.subject, /招聘方/);
    assert.match(body.text, /hr@example\.com/);
    assert.match(body.text, /想聊聊机会/);
  });

  test("未配置收件人时降级为 demo，不调用上游", async () => {
    emails.length = 0;
    const res = await post(demo.base, "/api/contact", {
      name: "访客",
      email: "visitor@example.com",
      message: "你好",
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, mode: "demo" });
    assert.equal(emails.length, 0);
  });

  test("上游失败时降级为 fallback，仍对访客返回成功", async () => {
    emails.length = 0;
    const res = await post(
      live.base,
      "/api/contact",
      { name: "访客", email: "visitor@example.com", message: "FORCE_FAIL" },
      ip(4),
    );
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, mode: "fallback" });
    assert.equal(emails.length, 1, "应尝试过一次上游调用");
  });

  test("入参校验：非法邮箱、空内容", async () => {
    const badEmail = await post(
      live.base,
      "/api/contact",
      { name: "A", email: "not-an-email", message: "x" },
      ip(2),
    );
    assert.equal(badEmail.status, 400);
    assert.equal((await badEmail.json()).error, "请填写有效邮箱");

    const empty = await post(
      live.base,
      "/api/contact",
      { name: "A", email: "a@b.com", message: "" },
      ip(3),
    );
    assert.equal(empty.status, 400);
    assert.equal((await empty.json()).error, "请填写留言内容");
  });

  test("限流：同 IP 一分钟内第 4 次提交返回 429", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) {
      const res = await post(
        live.base,
        "/api/contact",
        { name: "A", email: "a@b.com", message: `spam-${i}` },
        ip(8),
      );
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 429]);
  });
});

describe("AI 问答 /api/chat", () => {
  test("配置密钥时流式转发上游内容，且不泄露 reasoning_content", async () => {
    chatRequests.length = 0;
    const res = await post(
      live.base,
      "/api/chat",
      { message: "他会鸿蒙开发吗？" },
      { "x-forwarded-for": "10.2.0.1" },
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-mode"), "live");
    const timing = res.headers.get("server-timing") ?? "";
    for (const name of ["validate", "prompt", "upstream"]) {
      assert.match(timing, new RegExp(`${name};dur=`), `缺少 ${name} 段`);
    }

    const text = await res.text();
    assert.equal(text, "你好，世界");
    assert.ok(!text.includes("内部推理不应泄露"), "推理内容不应暴露给前端");

    const sent = chatRequests[0].body;
    assert.equal(chatRequests[0].auth, "Bearer test-deepseek-key");
    assert.equal(sent.model, "deepseek-flash");
    assert.equal(sent.stream, true);
    assert.deepEqual(sent.thinking, { type: "enabled" });
    assert.equal(sent.reasoning_effort, "high");
    assert.match(sent.messages[0].content, /熊阔彪/);
    assert.equal(sent.messages[1].content, "他会鸿蒙开发吗？");
  });

  test("未配置密钥时进入演示模式并命中预设回答", async () => {
    const res = await post(
      demo.base,
      "/api/chat",
      { message: "他会鸿蒙开发吗？" },
      { "x-forwarded-for": "10.2.0.2" },
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-mode"), "demo");
    assert.match(res.headers.get("server-timing") ?? "", /validate;dur=.*answer;dur=/);
    const text = await res.text();
    assert.match(text, /鸿蒙/);
    assert.match(text, /哈啰小哈换电/);
  });

  test("演示模式对未知问题给出兜底话术", async () => {
    const res = await post(
      demo.base,
      "/api/chat",
      { message: "你的薪资期望是多少？" },
      { "x-forwarded-for": "10.2.0.3" },
    );
    assert.match(await res.text(), /演示模式/);
  });

  test("入参校验：空消息返回 400", async () => {
    const res = await post(
      live.base,
      "/api/chat",
      { message: "" },
      { "x-forwarded-for": "10.2.0.4" },
    );
    assert.equal(res.status, 400);
  });

  test("限流：同 IP 一分钟内第 9 次请求返回 429", async () => {
    const statuses = [];
    for (let i = 0; i < 9; i++) {
      const res = await post(
        demo.base,
        "/api/chat",
        { message: `q-${i}` },
        { "x-forwarded-for": "10.2.0.9" },
      );
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 200, 200, 200, 429]);
  });
});

describe("可选能力的降级", () => {
  test("已移除的区块与经历不再出现在首页", async () => {
    const html = await (await fetch(`${live.base}/`)).text();
    // 2026-12-22 精简：关于 / 履历 / 能力 / 问答四块移出页面（/api/chat 接口保留）
    for (const id of ["stack", "panel", "playground", "about", "timeline", "skills", "ask"]) {
      assert.doesNotMatch(html, new RegExp(`id="${id}"`), `不应再有区块 #${id}`);
      assert.doesNotMatch(html, new RegExp(`href="#${id}"`), `不应再有指向 #${id} 的链接`);
    }
    for (const text of [
      "白熊数字科技",
      "reqflow",
      "同一个请求，前后端各做了什么",
      "留下一句话",
      "关于我，可以直接问",
      "常用的技术与工具",
      "水利开发后台与年报系统",
    ]) {
      assert.ok(!html.includes(text), `首页不应再出现：${text}`);
    }
  });

  test("服务端 HTML 不预先隐藏任何内容（JS 未运行时也完整可读）", async () => {
    const html = await (await fetch(`${live.base}/`)).text();
    assert.doesNotMatch(html, /style="[^"]*opacity:\s*0[;"]/, "SSR 输出里不应出现 opacity:0 的内联样式");
    assert.doesNotMatch(html, /data-reveal="hidden"/, "待淡入标记只能由客户端挂载后添加");
  });

  test("背景音乐使用新曲目且不预加载，音频文件可访问", async () => {
    const html = await (await fetch(`${live.base}/`)).text();
    assert.match(html, /<audio[^>]*src="\/audio\/bach-goldberg-aria\.mp3"[^>]*preload="none"/);
    assert.ok(!html.includes("site-theme.mp3"), "旧曲目引用应已移除");
    const res = await fetch(`${live.base}/audio/bach-goldberg-aria.mp3`, { headers: { Range: "bytes=0-1023" } });
    assert.ok(res.status === 200 || res.status === 206, `音频状态码 ${res.status}`);
    assert.match(res.headers.get("content-type") ?? "", /audio\/mpeg/);
    const head = new Uint8Array(await res.arrayBuffer()).subarray(0, 3);
    assert.equal(String.fromCharCode(...head), "ID3", "应是带 ID3 标签的 MP3");
  });

  test("联系区直接给出 mailto 邮箱与 tel 电话，不再有表单", async () => {
    const html = await (await fetch(`${live.base}/`)).text();
    const contact = html.slice(html.indexOf('id="contact"'));
    assert.match(contact, /href="mailto:17671724747@163\.com\?subject=/);
    assert.match(contact, /href="tel:17671724747"/);
    assert.doesNotMatch(contact, /<form/);
  });

  test("首页不包含未审核留言", async () => {
    const html = await (await fetch(`${live.base}/`)).text();
    assert.ok(!html.includes("e2e-留言-"), "未审核留言不应出现在 SSR 输出中");
  });
});
