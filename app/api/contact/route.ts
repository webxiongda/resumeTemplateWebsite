import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/ratelimit";

/** 统一错误响应格式。 */
function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function POST(request: Request) {
  const limit = rateLimit(`contact:${clientIp(request)}`, {
    limit: 3,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return fail(`提交过于频繁，请 ${limit.retryAfter}s 后再试`, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("请求体不是合法 JSON");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "参数有误");
  }
  const { name, email, message } = parsed.data;

  // 无 RESEND_API_KEY 时静默降级：仅记录，不发邮件，仍返回成功。
  if (!process.env.RESEND_API_KEY) {
    console.log("[contact] (demo, no email) ", {
      name,
      email,
      message: message.slice(0, 200),
    });
    return NextResponse.json({ ok: true, mode: "demo" });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "portfolio@resend.dev",
        to: ["17671724747@163.com"],
        subject: `品牌站留言 · 来自 ${name}`,
        text: `姓名：${name}\n邮箱：${email}\n\n${message}`,
      }),
    });
    if (!res.ok) throw new Error(`resend ${res.status}`);
    return NextResponse.json({ ok: true, mode: "email" });
  } catch (err) {
    // 邮件失败也不阻断用户：记录并返回成功降级。
    console.error("[contact] email failed, fallback to log:", err);
    console.log("[contact] (fallback) ", { name, email });
    return NextResponse.json({ ok: true, mode: "fallback" });
  }
}
