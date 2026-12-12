import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createTimings } from "@/lib/server-timing";

export const dynamic = "force-dynamic";

/** 首屏访问自增并返回总数。DB 不可用时返回 null，前端隐藏计数即可。 */
export async function POST() {
  const timings = createTimings();
  try {
    const stat = await timings.time(
      "db",
      () =>
        prisma.visitorStat.upsert({
          where: { id: 1 },
          create: { id: 1, count: 1 },
          update: { count: { increment: 1 } },
        }),
      "Prisma upsert",
    );
    return NextResponse.json(
      { ok: true, count: stat.count },
      { headers: { "Server-Timing": timings.header() } },
    );
  } catch (err) {
    console.error("[visitors] POST failed:", err);
    return NextResponse.json({ ok: true, count: null });
  }
}

export async function GET() {
  const timings = createTimings();
  try {
    const stat = await timings.time(
      "db",
      () => prisma.visitorStat.findUnique({ where: { id: 1 } }),
      "Prisma findUnique",
    );
    return NextResponse.json(
      { ok: true, count: stat?.count ?? 0 },
      { headers: { "Server-Timing": timings.header() } },
    );
  } catch (err) {
    console.error("[visitors] GET failed:", err);
    return NextResponse.json({ ok: true, count: null });
  }
}
