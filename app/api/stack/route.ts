import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildSystemPrompt } from "@/lib/ai-context";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { createTimings } from "@/lib/server-timing";

export const dynamic = "force-dynamic";

/**
 * 只读体检接口（页面已不再调用，保留供运维自检）：一次请求走完「限流 → 数据库 → AI 上下文」三段，
 * 每段耗时写进 Server-Timing，前端据此画出后端面板。不写库、不暴露任何密钥。
 */
export async function GET(request: Request) {
  const timings = createTimings();

  const limit = await timings.time(
    "ratelimit",
    () => rateLimit(`stack:${clientIp(request)}`, { limit: 20, windowMs: 60_000 }),
    "in-memory fixed window",
  );
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: `请求过于频繁，请 ${limit.retryAfter}s 后再试` },
      { status: 429, headers: { "Server-Timing": timings.header() } },
    );
  }

  const db = await timings.time(
    "db",
    async () => {
      try {
        const [stat, approvedMessages] = await Promise.all([
          prisma.visitorStat.findUnique({ where: { id: 1 } }),
          prisma.guestbookEntry.count({ where: { approved: true } }),
        ]);
        return { ok: true, visitors: stat?.count ?? 0, approvedMessages };
      } catch (err) {
        console.error("[stack] db probe failed:", err);
        return { ok: false, visitors: null, approvedMessages: null };
      }
    },
    "Prisma + SQLite",
  );

  const promptChars = await timings.time(
    "prompt",
    () => buildSystemPrompt().length,
    "resume grounded system prompt",
  );

  return NextResponse.json(
    {
      ok: true,
      runtime: {
        node: process.versions.node,
        uptimeSec: Math.round(process.uptime()),
      },
      db,
      ai: {
        mode: process.env.DEEPSEEK_API_KEY ? "live" : "demo",
        promptChars,
      },
    },
    {
      headers: {
        "Server-Timing": timings.header(),
        "Cache-Control": "no-store",
      },
    },
  );
}
