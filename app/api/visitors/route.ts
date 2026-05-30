import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** 首屏访问自增并返回总数。DB 不可用时返回 null，前端隐藏计数即可。 */
export async function POST() {
  try {
    const stat = await prisma.visitorStat.upsert({
      where: { id: 1 },
      create: { id: 1, count: 1 },
      update: { count: { increment: 1 } },
    });
    return NextResponse.json({ ok: true, count: stat.count });
  } catch (err) {
    console.error("[visitors] POST failed:", err);
    return NextResponse.json({ ok: true, count: null });
  }
}

export async function GET() {
  try {
    const stat = await prisma.visitorStat.findUnique({ where: { id: 1 } });
    return NextResponse.json({ ok: true, count: stat?.count ?? 0 });
  } catch (err) {
    console.error("[visitors] GET failed:", err);
    return NextResponse.json({ ok: true, count: null });
  }
}
