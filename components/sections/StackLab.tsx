"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AgentTrace, formatMs, stageLabel, type TraceStep } from "@/components/effects/AgentTrace";
import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SUGGESTED_QUESTIONS } from "@/lib/ai-context";
import { parseServerTiming } from "@/lib/server-timing";

/**
 * 实验室：同一个真实请求，左栏记录浏览器做了什么，右栏记录服务端做了什么，底部一行给出三段耗时与结论。
 * 前端耗时用 performance.now() 实测，后端耗时来自响应头 Server-Timing。
 */

type ActionKey = "visitors" | "guestbook" | "stack" | "chat";

const ACTIONS: { key: ActionKey; zh: string; en: string; method: "GET" | "POST"; path: string }[] = [
  { key: "visitors", zh: "读访客数", en: "Read visitors", method: "GET", path: "/api/visitors" },
  { key: "guestbook", zh: "拉留言墙", en: "Load guestbook", method: "GET", path: "/api/guestbook" },
  { key: "stack", zh: "后端体检", en: "Backend health", method: "GET", path: "/api/stack" },
  { key: "chat", zh: "问 AI 一句", en: "Ask the AI", method: "POST", path: "/api/chat" },
];

type Phase = "idle" | "request" | "response" | "render" | "done" | "error";

type RunResult = {
  id: number;
  action: ActionKey;
  phase: Phase;
  fe: TraceStep[];
  be: TraceStep[];
  feMs: number;
  beMs: number;
  netMs: number;
  status?: number;
  preview?: string;
};

export function StackLab() {
  const { language } = useLanguage();
  // 切换语言时整块重建：轨迹里的文案在写入 state 时已翻译，重建比逐条重译简单可靠
  return <StackLabInner key={language} />;
}

function StackLabInner() {
  const { t } = useLanguage();
  const [run, setRun] = useState<RunResult | null>(null);
  const runId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  // 等待 React 提交的那一次运行：在 useLayoutEffect 里量「setState → DOM 提交」耗时
  const pendingCommit = useRef<{ id: number; tSet: number; finish: (renderMs: number) => void } | null>(null);
  const busy = run?.phase === "request" || run?.phase === "response" || run?.phase === "render";

  useEffect(() => () => abortRef.current?.abort(), []);

  useLayoutEffect(() => {
    const pending = pendingCommit.current;
    if (!pending || run?.id !== pending.id || run.phase !== "render") return;
    pendingCommit.current = null;
    pending.finish(performance.now() - pending.tSet);
  }, [run]);

  async function fire(key: ActionKey) {
    if (busy) return;
    const action = ACTIONS.find((a) => a.key === key)!;
    const id = ++runId.current;
    const t0 = performance.now();
    const label = `${action.method} ${action.path}`;

    setRun({
      id,
      action: key,
      phase: "request",
      fe: [
        { id: "click", side: "fe", label: "onClick → setState", detail: "pending", status: "done" },
        { id: "fetch", side: "fe", label: `fetch ${label}`, status: "running" },
      ],
      be: [{ id: "wait", side: "be", label: t("等待请求到达…", "Waiting for request…"), status: "pending" }],
      feMs: 0,
      beMs: 0,
      netMs: 0,
    });

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    // 卡住的请求最多等这么久，避免按钮永久禁用
    const timeout = window.setTimeout(() => controller.abort(), key === "chat" ? 30_000 : 10_000);

    try {
      const tFetch = performance.now();
      const res = await fetch(action.path, {
        method: action.method,
        cache: "no-store",
        signal: controller.signal,
        headers: action.method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body:
          action.method === "POST"
            ? JSON.stringify({ message: SUGGESTED_QUESTIONS[1] ?? SUGGESTED_QUESTIONS[0] })
            : undefined,
      });
      const tHeaders = performance.now();

      // 后端各阶段：来自 Server-Timing
      const timings = parseServerTiming(res.headers.get("server-timing"));
      const beSteps: TraceStep[] = timings.map((s) => ({
        id: `be-${s.name}`,
        side: s.name === "upstream" || s.name === "answer" ? "ai" : "be",
        label: stageLabel(s.name, t),
        detail: s.desc,
        status: "done",
        ms: s.dur,
      }));
      const serverMs = timings.reduce((sum, s) => sum + s.dur, 0);
      const mode = res.headers.get("x-mode");

      setRun((prev) =>
        prev && prev.id === id
          ? {
              ...prev,
              phase: "response",
              status: res.status,
              be: beSteps.length
                ? beSteps
                : [{ id: "be-none", side: "be", label: t("无 Server-Timing", "No Server-Timing"), status: "done" }],
            }
          : prev,
      );

      // 前端解析：JSON 一次性解析；AI 流式逐块解码，只累计我们自己代码的耗时
      let parseMs = 0;
      let streamMs = 0;
      let preview = "";
      let bytes = 0;
      if (key === "chat" && res.ok && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        const tStream = performance.now();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const p0 = performance.now();
          bytes += value.byteLength;
          preview += decoder.decode(value, { stream: true });
          parseMs += performance.now() - p0;
        }
        streamMs = performance.now() - tStream - parseMs;
        beSteps.push({
          id: "ai-stream",
          side: "ai",
          label: t("流式生成", "Streaming tokens"),
          detail: `${Array.from(preview).length} chars · ${mode ?? "?"}`,
          status: "done",
          ms: streamMs,
        });
        preview = preview.slice(0, 140) + (preview.length > 140 ? "…" : "");
      } else {
        // 下载正文算网络，只有 JSON.parse 算前端
        const text = await res.text();
        bytes = new TextEncoder().encode(text).byteLength;
        const p0 = performance.now();
        let data: unknown = null;
        try {
          data = JSON.parse(text);
        } catch {
          data = null;
        }
        parseMs = performance.now() - p0;
        preview = describe(key, data, res.status, text, t);
      }
      const tBody = performance.now();

      // 提交状态后在 useLayoutEffect 里量出 React 提交耗时
      const handlerMs = tFetch - t0;
      const downloadMs = key === "chat" ? 0 : tBody - tHeaders - parseMs;
      const netMs = Math.max(0, tHeaders - tFetch - serverMs + downloadMs);
      const beTotal = serverMs + streamMs;
      const renderMs = await new Promise<number>((resolve) => {
        pendingCommit.current = { id, tSet: performance.now(), finish: resolve };
        setRun((prev) =>
          prev && prev.id === id
            ? {
                ...prev,
                phase: "render",
                preview,
                be: beSteps,
                beMs: beTotal,
                netMs,
                fe: [
                  { id: "click", side: "fe", label: "onClick → setState", detail: "pending", status: "done", ms: handlerMs },
                  { id: "fetch", side: "fe", label: `fetch ${label}`, detail: `${res.status}`, status: res.ok ? "done" : "error" },
                  {
                    id: "parse",
                    side: "fe",
                    label: key === "chat" ? "ReadableStream decode" : "JSON.parse",
                    detail: `${bytes} B`,
                    status: "done",
                    ms: parseMs,
                  },
                  { id: "render", side: "fe", label: t("React 提交到 DOM", "React commit to DOM"), status: "running" },
                ],
              }
            : prev,
        );
      });
      const feMs = handlerMs + parseMs + renderMs;
      setRun((prev) =>
        prev && prev.id === id
          ? {
              ...prev,
              phase: res.ok ? "done" : "error",
              feMs,
              fe: prev.fe.map((s) => (s.id === "render" ? { ...s, status: "done", ms: renderMs } : s)),
            }
          : prev,
      );
    } catch (err) {
      if (id !== runId.current) return;
      const timedOut = err instanceof DOMException && err.name === "AbortError";
      setRun((prev) =>
        prev && prev.id === id
          ? {
              ...prev,
              phase: "error",
              fe: prev.fe.map((s) => (s.status === "running" ? { ...s, status: "error" } : s)),
              preview: timedOut
                ? t("请求超时", "Request timed out")
                : err instanceof Error
                  ? err.message
                  : String(err),
            }
          : prev,
      );
    } finally {
      window.clearTimeout(timeout);
    }
  }

  return (
    <section id="stack" className="page-wrap section">
      <SectionHeader
        index="05"
        label={t("实验室", "Lab")}
        title={t("同一个请求，前后端各做了什么", "One request, both sides of the stack")}
        lede={t(
          "点一项，发出一个真实请求：左栏记录浏览器里 React 的每一步，右栏记录 Route Handler、数据库与大模型的每一步。数字都是这次实测，后端耗时取自 Server-Timing 响应头。",
          "Pick one to send a real request. The left column logs each step React takes in the browser; the right logs the Route Handler, database, and LLM. Every number is measured for this request, with backend timings taken from the Server-Timing header.",
        )}
      />

      <Reveal>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label={t("选择一个请求", "Choose a request")}>
          {ACTIONS.map((a) => (
            <button
              key={a.key}
              type="button"
              disabled={busy}
              onClick={() => fire(a.key)}
              aria-pressed={run?.action === a.key}
              className="lab-action"
            >
              <span className="lab-method">{a.method}</span>
              {t(a.zh, a.en)}
            </button>
          ))}
        </div>

        <div className="paper-card mt-8 grid grid-cols-1 md:grid-cols-2">
          <LabColumn
            title={t("浏览器 · React 19", "Browser · React 19")}
            subtitle="Next.js 16 · Client Component"
            totalMs={run?.phase === "done" || run?.phase === "error" ? run.feMs : undefined}
          >
            {run ? (
              <>
                <AgentTrace steps={run.fe} />
                {run.preview && (
                  <p className="mt-5 border-l-2 border-rule-strong pl-4 text-[15px] leading-relaxed text-ink">
                    {run.preview}
                  </p>
                )}
              </>
            ) : (
              <Placeholder text={t("等待一次点击", "Waiting for a click")} />
            )}
          </LabColumn>

          <LabColumn
            title={t("服务端 · Route Handler", "Server · Route Handler")}
            subtitle="Node.js · Prisma · SQLite · DeepSeek"
            totalMs={run?.phase === "done" || run?.phase === "error" ? run.beMs : undefined}
            className="border-t border-rule md:border-l md:border-t-0"
          >
            {run ? <AgentTrace steps={run.be} /> : <Placeholder text={t("还没有请求进来", "No request yet")} />}
          </LabColumn>
        </div>

        <p className="mt-5 text-[15px] text-ink-soft" aria-live="polite">
          {summarize(run, t)}
        </p>
      </Reveal>
    </section>
  );
}

/** 底部一行：三段耗时 + 这次谁更「重」。 */
function summarize(run: RunResult | null, t: (zh: string, en: string) => string): string {
  if (!run) return t("尚未发出请求：点上方任意一项。", "No request yet: pick any of the options above.");
  if (run.phase === "error") return t("这次请求没有成功，可以再试一次。", "This request did not succeed. Try again.");
  if (run.phase !== "done") return t("请求进行中…", "Request in flight…");
  const { feMs, beMs, netMs } = run;
  const share = (beMs - feMs) / Math.max(beMs + feMs, 0.001);
  const verdict =
    Math.abs(share) < 0.25
      ? t("前后端接近平衡，各司其职。", "Frontend and backend are close to even.")
      : share > 0
        ? t("这次后端更重：数据库或大模型在干活。", "The backend did more this time: the database or LLM was working.")
        : t("这次前端更重：解析与渲染在干活。", "The frontend did more this time: parsing and rendering.");
  return t(
    `前端 ${formatMs(feMs)} · 网络 ${formatMs(netMs)} · 后端 ${formatMs(beMs)}。${verdict}`,
    `Frontend ${formatMs(feMs)} · network ${formatMs(netMs)} · backend ${formatMs(beMs)}. ${verdict}`,
  );
}

function describe(
  key: ActionKey,
  data: unknown,
  status: number,
  raw: string,
  t: (zh: string, en: string) => string,
): string {
  const d = (data ?? {}) as Record<string, unknown>;
  if (status >= 400) return typeof d.error === "string" ? d.error : raw.slice(0, 80);
  if (key === "visitors") return t(`访客总数 ${d.count ?? "—"}`, `Total visitors ${d.count ?? "—"}`);
  if (key === "guestbook") {
    const n = Array.isArray(d.entries) ? d.entries.length : 0;
    return t(`已审核留言 ${n} 条`, `${n} approved messages`);
  }
  if (key === "stack") {
    const runtime = (d.runtime ?? {}) as Record<string, unknown>;
    const db = (d.db ?? {}) as Record<string, unknown>;
    const ai = (d.ai ?? {}) as Record<string, unknown>;
    return t(
      `Node ${runtime.node ?? "?"} · 数据库${db.ok ? "正常" : "不可用"} · AI ${ai.mode ?? "?"} · 上下文 ${ai.promptChars ?? "?"} 字`,
      `Node ${runtime.node ?? "?"} · DB ${db.ok ? "ok" : "down"} · AI ${ai.mode ?? "?"} · context ${ai.promptChars ?? "?"} chars`,
    );
  }
  return raw.slice(0, 140);
}

function LabColumn({
  title,
  subtitle,
  totalMs,
  className = "",
  children,
}: {
  title: string;
  subtitle: string;
  totalMs?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`min-w-0 p-6 md:p-7 ${className}`}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[16px] text-ink-strong">{title}</p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-faint">{subtitle}</p>
        </div>
        <span className="tabular font-mono text-[13px] text-ink-soft">
          {totalMs !== undefined ? formatMs(totalMs) : "—"}
        </span>
      </div>
      {children}
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-rule-strong text-[14px] text-ink-faint">
      {text}
    </div>
  );
}
