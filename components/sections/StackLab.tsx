"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import { MonitorSmartphone, Server } from "lucide-react";
import { AgentSwarmText } from "@/components/effects/AgentSwarmText";
import { AgentTrace, formatMs, stageLabel, type TraceStep } from "@/components/effects/AgentTrace";
import { DitherField } from "@/components/effects/DitherField";
import { SpringToast, type ToastState } from "@/components/effects/SpringToast";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { SUGGESTED_QUESTIONS } from "@/lib/ai-context";
import { parseServerTiming } from "@/lib/server-timing";

/**
 * 全栈实验室：同一个真实请求，左边看浏览器做了什么，右边看服务端做了什么，中间是来回的数据包，
 * 底部天平按两侧真实耗时倾斜。前端耗时用 performance.now() 实测，后端耗时来自响应头 Server-Timing。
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
  const [toast, setToast] = useState<ToastState | null>(null);
  const runId = useRef(0);
  const toastTimer = useRef<number | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);
  // 等待 React 提交的那一次运行：在 useLayoutEffect 里量「setState → DOM 提交」耗时
  const pendingCommit = useRef<{ id: number; tSet: number; finish: (renderMs: number) => void } | null>(null);
  const busy = run?.phase === "request" || run?.phase === "response" || run?.phase === "render";

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      abortRef.current?.abort();
    },
    [],
  );

  useLayoutEffect(() => {
    const pending = pendingCommit.current;
    if (!pending || run?.id !== pending.id || run.phase !== "render") return;
    pendingCommit.current = null;
    pending.finish(performance.now() - pending.tSet);
  }, [run]);

  function showToast(next: Omit<ToastState, "id">, hideAfter?: number) {
    window.clearTimeout(toastTimer.current);
    setToast({ id: runId.current, ...next });
    if (hideAfter) toastTimer.current = window.setTimeout(() => setToast(null), hideAfter);
  }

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
    showToast({ status: "loading", title: label });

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
      const beSteps: TraceStep[] = timings.map((s) => {
        return {
          id: `be-${s.name}`,
          side: s.name === "upstream" || s.name === "answer" ? "ai" : "be",
          label: stageLabel(s.name, t),
          detail: s.desc,
          status: "done",
          ms: s.dur,
        };
      });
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

      if (id !== runId.current) return;
      showToast(
        res.ok
          ? {
              status: "success",
              title: `${res.status} ${action.path}`,
              detail: `FE ${formatMs(feMs)} · BE ${formatMs(beTotal)} · NET ${formatMs(netMs)}`,
            }
          : { status: "error", title: `${res.status} ${action.path}`, detail: preview.slice(0, 40) },
        res.ok ? 3200 : 4200,
      );
    } catch (err) {
      if (id !== runId.current) return;
      setRun((prev) =>
        prev && prev.id === id
          ? {
              ...prev,
              phase: "error",
              fe: prev.fe.map((s) => (s.status === "running" ? { ...s, status: "error" } : s)),
              preview: err instanceof Error ? err.message : String(err),
            }
          : prev,
      );
      const timedOut = err instanceof DOMException && err.name === "AbortError";
      showToast(
        { status: "error", title: timedOut ? t("请求超时", "Request timed out") : t("请求失败", "Request failed"), detail: label },
        4200,
      );
    } finally {
      window.clearTimeout(timeout);
    }
  }

  return (
    <section
      id="stack"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 overflow-x-clip px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("全栈实验室", "Full-stack lab")}
      </p>
      <AgentSwarmText
        text={t("前端和后端，各占一半舞台", "Frontend and backend share the stage")}
        className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl"
      />
      <p className="mt-3 max-w-2xl text-sm text-fg-muted">
        {t(
          "点一个按钮，同一个真实请求会在左右两侧同时展开：左边是浏览器里的 React 做了什么，右边是 Route Handler 和数据库做了什么。所有数字都是这次请求实测的，后端耗时来自 Server-Timing 响应头。",
          "Press a button and one real request unfolds on both sides: React in the browser on the left, the Route Handler and database on the right. Every number is measured for this request; backend timings come from the Server-Timing header.",
        )}
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {ACTIONS.map((a) => (
          <button
            key={a.key}
            type="button"
            disabled={busy}
            onClick={() => fire(a.key)}
            className={`group relative rounded-full border px-4 py-2 text-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              run?.action === a.key
                ? "border-accent bg-accent/10 text-fg shadow-[0_0_24px_-10px_var(--aurora-1)]"
                : "border-border bg-bg-elevated/60 text-fg-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            <span className="mr-2 font-mono text-[10px] text-accent">{a.method}</span>
            {t(a.zh, a.en)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-[1fr_96px_1fr] md:gap-0">
        {/* 前端面板 */}
        <Pane
          side="fe"
          icon={<MonitorSmartphone size={15} aria-hidden />}
          title={t("浏览器 · React 19", "Browser · React 19")}
          subtitle="Next.js 16 · Client Component"
          totalMs={run?.feMs}
        >
          {run ? (
            <>
              <AgentTrace steps={run.fe} />
              <StatePreview run={run} t={t} />
            </>
          ) : (
            <Placeholder text={t("等待一次点击", "Waiting for a click")} />
          )}
        </Pane>

        <Wire phase={run?.phase ?? "idle"} status={run?.status} />

        {/* 后端面板 */}
        <Pane
          side="be"
          icon={<Server size={15} aria-hidden />}
          title={t("服务端 · Route Handler", "Server · Route Handler")}
          subtitle="Node.js · Prisma · SQLite · DeepSeek"
          totalMs={run?.beMs}
          background={<DitherField colorVar="--aurora-3" intensity={0.32} cell={5} />}
        >
          {run ? (
            <AgentTrace steps={run.be} />
          ) : (
            <Placeholder text={t("还没有请求进来", "No request yet")} />
          )}
        </Pane>
      </div>

      <BalanceScale feMs={run?.phase === "done" ? run.feMs : undefined} beMs={run?.phase === "done" ? run.beMs : undefined} netMs={run?.netMs} />

      <SpringToast toast={toast} />
    </section>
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

function Pane({
  side,
  icon,
  title,
  subtitle,
  totalMs,
  background,
  children,
}: {
  side: "fe" | "be";
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  totalMs?: number;
  background?: React.ReactNode;
  children: React.ReactNode;
}) {
  const color = side === "fe" ? "var(--aurora-2)" : "var(--aurora-3)";
  return (
    <div
      className="surface-card relative min-h-[300px] overflow-hidden rounded-2xl border border-border bg-bg-elevated/70 p-5"
      style={{ "--pane-color": color } as React.CSSProperties}
    >
      {background && <div className="absolute inset-0 opacity-70">{background}</div>}
      <div className="relative z-10">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-fg">
              <span style={{ color }}>{icon}</span>
              {title}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-fg-muted">{subtitle}</p>
          </div>
          <span
            className="rounded-full border px-2 py-0.5 font-mono text-[11px]"
            style={{ borderColor: color, color }}
          >
            {totalMs ? formatMs(totalMs) : "—"}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border font-mono text-xs text-fg-muted">
      {text}
    </div>
  );
}

function StatePreview({ run, t }: { run: RunResult; t: (zh: string, en: string) => string }) {
  return (
    <div className="mt-4 rounded-xl border border-border bg-bg/70 p-3 font-mono text-[11px] leading-relaxed">
      <p className="text-fg-muted">{t("// React 状态", "// React state")}</p>
      <p className="text-fg">
        {"{ "}
        <span className="text-accent">phase</span>: &quot;{run.phase}&quot;
        {run.status !== undefined && (
          <>
            , <span className="text-accent">status</span>: {run.status}
          </>
        )}
        {" }"}
      </p>
      <AnimatePresence mode="wait">
        {run.preview && (
          <motion.p
            key={run.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 whitespace-pre-wrap break-words font-sans text-xs text-fg"
          >
            {run.preview}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** 两个面板之间的数据包：请求时从左飞到右，响应时从右飞回左。 */
function Wire({ phase, status }: { phase: Phase; status?: number }) {
  const reduced = useReducedMotionPref();
  const atServer = phase === "request";
  const visible = phase === "request" || phase === "response" || phase === "render";
  const label = phase === "request" ? "REQ" : `${status ?? ""}`;
  const transition = reduced ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div aria-hidden className="relative z-20 flex items-center justify-center py-2 md:py-0">
      {/* 桌面：横向导线 */}
      <div className="relative hidden h-px w-full md:block">
        <div className="hairline-glow absolute inset-0 opacity-50" />
        <AnimatePresence>
          {visible && (
            <motion.div
              key="packet-h"
              className="absolute top-1/2 -translate-y-1/2"
              initial={{ left: atServer ? "0%" : "100%", opacity: 0 }}
              animate={{ left: atServer ? "100%" : "0%", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
            >
              <Packet label={label} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* 移动端：纵向导线 */}
      <div className="relative h-10 w-px md:hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--aurora-2),var(--aurora-3))] opacity-60" />
        <AnimatePresence>
          {visible && (
            <motion.div
              key="packet-v"
              className="absolute left-1/2 -translate-x-1/2"
              initial={{ top: atServer ? "0%" : "100%", opacity: 0 }}
              animate={{ top: atServer ? "100%" : "0%", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
            >
              <Packet label={label} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Packet({ label }: { label: string }) {
  return (
    <span className="-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1 whitespace-nowrap rounded-full bg-[linear-gradient(110deg,var(--aurora-2),var(--aurora-1),var(--aurora-3))] px-2 py-0.5 font-mono text-[9px] font-semibold text-white shadow-[0_0_18px_var(--aurora-1)]">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
      {label}
    </span>
  );
}

/** 天平：两侧真实耗时决定倾角；接近平衡时给出「各司其职」提示。 */
function BalanceScale({ feMs, beMs, netMs }: { feMs?: number; beMs?: number; netMs?: number }) {
  const { t } = useLanguage();
  const reduced = useReducedMotionPref();
  const weighed = feMs !== undefined && beMs !== undefined;
  const fe = feMs ?? 0;
  const be = beMs ?? 0;
  const share = weighed ? (be - fe) / Math.max(be + fe, 0.001) : 0;
  const angle = Math.max(-14, Math.min(14, share * 14));

  const spring = useSpring(0, { stiffness: 90, damping: 11 });
  useEffect(() => {
    if (reduced) spring.jump(angle);
    else spring.set(angle);
  }, [angle, reduced, spring]);

  const ARM = 118;
  const rad = (a: number) => (a * Math.PI) / 180;
  const leftX = useTransform(spring, (a) => 160 - ARM * Math.cos(rad(a)));
  const leftY = useTransform(spring, (a) => 46 - ARM * Math.sin(rad(a)));
  const rightX = useTransform(spring, (a) => 160 + ARM * Math.cos(rad(a)));
  const rightY = useTransform(spring, (a) => 46 + ARM * Math.sin(rad(a)));
  const verdict = !weighed
    ? t("还没称重：点上面任意一个请求", "Not weighed yet: send any request above")
    : Math.abs(share) < 0.25
      ? t("⚖ 接近平衡：前端与后端各司其职", "⚖ Nearly balanced: each side does its share")
      : share > 0
        ? t("这次后端更重：数据库 / 大模型在干活", "Backend heavier this time: the database or LLM did the work")
        : t("这次前端更重：解析与渲染在干活", "Frontend heavier this time: parsing and rendering did the work");

  return (
    <div className="surface-card mt-6 flex flex-col items-center gap-2 rounded-2xl border border-border bg-bg-elevated/50 px-4 py-5">
      <svg viewBox="0 0 320 176" className="h-auto w-full max-w-md" role="img" aria-label={verdict}>
        <defs>
          {/* 横梁是一条线，objectBoundingBox 下高度为 0 会让渐变失效，必须用 userSpaceOnUse */}
          <linearGradient id="beam-grad" gradientUnits="userSpaceOnUse" x1={160 - ARM} x2={160 + ARM} y1="0" y2="0">
            <stop offset="0%" stopColor="var(--aurora-2)" />
            <stop offset="50%" stopColor="var(--aurora-1)" />
            <stop offset="100%" stopColor="var(--aurora-3)" />
          </linearGradient>
        </defs>
        {/* 底座与立柱 */}
        <path d="M128 168 L192 168 L174 150 L146 150 Z" fill="var(--fg-muted)" opacity="0.25" />
        <rect x="158" y="46" width="4" height="106" rx="2" fill="var(--fg-muted)" opacity="0.45" />
        {/* 横梁：两端坐标由弹簧角度推导 */}
        <motion.line
          x1={leftX}
          y1={leftY}
          x2={rightX}
          y2={rightY}
          stroke="url(#beam-grad)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="160" cy="46" r="6" fill="var(--accent)" />
        {/* 左盘：前端；右盘：后端 */}
        <motion.g style={{ x: leftX, y: leftY }}>
          <Pan color="var(--aurora-2)" label={t("前端", "FE")} value={weighed ? formatMs(fe) : "—"} />
        </motion.g>
        <motion.g style={{ x: rightX, y: rightY }}>
          <Pan color="var(--aurora-3)" label={t("后端", "BE")} value={weighed ? formatMs(be) : "—"} />
        </motion.g>
      </svg>
      <p className="text-center text-sm text-fg">{verdict}</p>
      {weighed && netMs !== undefined && (
        <p className="font-mono text-[11px] text-fg-muted">
          {t("网络往返另计", "Network round trip, not weighed")} {formatMs(netMs)}
        </p>
      )}
    </div>
  );
}

function Pan({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <g>
      <line x1="0" y1="0" x2="-28" y2="34" stroke={color} strokeWidth="1.2" />
      <line x1="0" y1="0" x2="28" y2="34" stroke={color} strokeWidth="1.2" />
      <path d="M-34 34 Q0 56 34 34 Z" fill={color} opacity="0.85" />
      <text x="0" y="66" textAnchor="middle" fontSize="11" fill="var(--fg)" fontWeight="600">
        {label}
      </text>
      <text x="0" y="80" textAnchor="middle" fontSize="10" fill="var(--fg-muted)" fontFamily="var(--font-geist-mono)">
        {value}
      </text>
    </g>
  );
}
