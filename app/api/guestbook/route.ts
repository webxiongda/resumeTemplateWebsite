import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { guestbookSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { createTimings } from "@/lib/server-timing";

export const dynamic = "force-dynamic";

/** 访客只读已审核留言；站长带 x-admin-key 可检索全部（含待审核），便于查收与审核。 */
export async function GET(request: Request) {
  const timings = createTimings();
  try {
    const adminKey = process.env.ADMIN_API_KEY;
    const isAdmin = Boolean(
      adminKey && request.headers.get("x-admin-key") === adminKey,
    );
    const entries = await timings.time(
      "db",
      () =>
        prisma.guestbookEntry.findMany({
          where: isAdmin ? {} : { approved: true },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: { id: true, name: true, message: true, createdAt: true, approved: true },
        }),
      "Prisma findMany",
    );
    return NextResponse.json(
      { ok: true, entries },
      { headers: { "Server-Timing": timings.header() } },
    );
  } catch (err) {
    console.error("[guestbook] GET failed:", err);
    return NextResponse.json({ ok: true, entries: [] });
  }
}

/** 提交留言：默认未审核，等待后台审核后展示。 */
export async function POST(request: Request) {
  const limit = rateLimit(`guestbook:${clientIp(request)}`, {
    limit: 3,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: `提交过于频繁，请 ${limit.retryAfter}s 后再试` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 },
    );
  }

  const parsed = guestbookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "参数有误" },
      { status: 400 },
    );
  }

  try {
    await prisma.guestbookEntry.create({ data: parsed.data });
    return NextResponse.json({ ok: true, pending: true });
  } catch (err) {
    console.error("[guestbook] POST failed:", err);
    return NextResponse.json(
      { ok: false, error: "服务暂时不可用，请稍后再试" },
      { status: 500 },
    );
  }
}

/** 后台审核：通过 x-admin-key 校验后将留言置为已审核（approve）。 */
export async function PATCH(request: Request) {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey || request.headers.get("x-admin-key") !== adminKey) {
    return NextResponse.json({ ok: false, error: "无权限" }, { status: 401 });
  }

  let body: { id?: string; approved?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 },
    );
  }
  if (!body.id) {
    return NextResponse.json({ ok: false, error: "缺少 id" }, { status: 400 });
  }

  try {
    const updated = await prisma.guestbookEntry.update({
      where: { id: body.id },
      data: { approved: body.approved ?? true },
    });
    return NextResponse.json({ ok: true, entry: updated });
  } catch (err) {
    console.error("[guestbook] PATCH failed:", err);
    return NextResponse.json(
      { ok: false, error: "更新失败（id 可能不存在）" },
      { status: 404 },
    );
  }
}
