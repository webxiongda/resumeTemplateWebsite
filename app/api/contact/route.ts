import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/ratelimit";

/** 统一错误响应格式。 */
function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/** Resend 官方端点；测试可用 RESEND_API_URL 覆盖为本地 mock。 */
const RESEND_ENDPOINT =
  process.env.RESEND_API_URL?.trim() || "https://api.resend.com/emails";

/** 默认发件人：Resend 测试域名，只能投递到账号注册邮箱，正式域名请用 CONTACT_FROM_EMAIL 覆盖。 */
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

/**
 * 邮件是否已完整配置。
 * RESEND_API_KEY 与 CONTACT_TO_EMAIL 缺一不可——没有收件人时发信必然失败，
 * 与其打一次注定 422 的请求，不如直接进演示模式并在日志里说明原因。
 */
function emailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
  return { apiKey, to, from, ready: Boolean(apiKey && to) };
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

  const { apiKey, to, from, ready } = emailConfig();

  // 未配置：仅记录到服务端日志，仍对访客返回成功（不暴露内部配置状态）。
  if (!ready) {
    console.log("[contact] (demo, email not configured)", {
      hasKey: Boolean(apiKey),
      hasRecipient: Boolean(to),
      name,
      email,
      message: message.slice(0, 200),
    });
    return NextResponse.json({ ok: true, mode: "demo" });
  }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        // 站长点「回复」直接回到访客邮箱
        reply_to: email,
        subject: `品牌站留言 · 来自 ${name}`,
        text: `姓名：${name}\n邮箱：${email}\n\n${message}`,
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`resend ${res.status}: ${detail.slice(0, 300)}`);
    }
    return NextResponse.json({ ok: true, mode: "email" });
  } catch (err) {
    // 邮件失败也不阻断访客：记录完整内容到日志并返回成功降级。
    console.error("[contact] email failed, fallback to log:", err);
    console.log("[contact] (fallback)", { name, email, message });
    return NextResponse.json({ ok: true, mode: "fallback" });
  }
}
