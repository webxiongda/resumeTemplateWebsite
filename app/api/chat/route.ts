import { buildSystemPrompt, demoAnswerFor } from "@/lib/ai-context";
import { chatSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { createTimings } from "@/lib/server-timing";

export const dynamic = "force-dynamic";

const encoder = new TextEncoder();

/** DeepSeek 兼容端点；测试可用 DEEPSEEK_API_URL 指向本地 mock。 */
const DEEPSEEK_ENDPOINT =
  process.env.DEEPSEEK_API_URL?.trim() ||
  "https://api.deepseek.com/chat/completions";

/** 把一段文本伪流式地逐字推送（用于演示模式）。 */
function textToStream(text: string): ReadableStream {
  const chars = Array.from(text);
  let i = 0;
  return new ReadableStream({
    async pull(controller) {
      if (i >= chars.length) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(chars[i]));
      i += 1;
      await new Promise((r) => setTimeout(r, 18));
    },
  });
}

export async function POST(request: Request) {
  // 每段耗时写进 Server-Timing，前端「Agent 执行轨迹」据此展示后端各阶段
  const timings = createTimings();
  const validateStart = performance.now();
  const limit = rateLimit(`chat:${clientIp(request)}`, {
    limit: 8,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return new Response(`请求过于频繁，请 ${limit.retryAfter}s 后再试`, {
      status: 429,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("请求体不是合法 JSON", { status: 400 });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(parsed.error.issues[0]?.message ?? "参数有误", {
      status: 400,
    });
  }
  const { message } = parsed.data;
  timings.add("validate", performance.now() - validateStart, "ratelimit + zod");

  // —— 降级：未配置 DEEPSEEK_API_KEY → 演示模式，绝不崩 ——
  if (!process.env.DEEPSEEK_API_KEY) {
    const answer = await timings.time("answer", () => demoAnswerFor(message), "demo preset");
    return new Response(textToStream(answer), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "x-mode": "demo",
        "Server-Timing": timings.header(),
      },
    });
  }

  try {
    const systemPrompt = await timings.time("prompt", () => buildSystemPrompt(), "resume context");
    const upstream = await timings.time("upstream", () => fetch(DEEPSEEK_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-flash",
        thinking: { type: "enabled" },
        reasoning_effort: "high",
        stream: true,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
      }),
    }), "LLM time to headers");

    if (!upstream.ok || !upstream.body) {
      throw new Error(`deepseek ${upstream.status}`);
    }

    // 解析上游 SSE，仅将最终答案 delta.content 推给前端，不暴露 reasoning_content。
    const stream = new ReadableStream({
      async start(controller) {
        const reader = upstream.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const data = trimmed.slice(5).trim();
              if (data === "[DONE]") continue;
              try {
                const json = JSON.parse(data);
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) controller.enqueue(encoder.encode(delta));
              } catch {
                // 忽略不完整片段
              }
            }
          }
        } catch (err) {
          console.error("[chat] stream error:", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "x-mode": "live",
        "Server-Timing": timings.header(),
      },
    });
  } catch (err) {
    console.error("[chat] failed, fallback to demo:", err);
    return new Response(textToStream(demoAnswerFor(message)), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "x-mode": "fallback",
        "Server-Timing": timings.header(),
      },
    });
  }
}
