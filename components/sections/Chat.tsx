"use client";

import { Fragment, useRef, useState } from "react";
import { motion } from "motion/react";
import { SUGGESTED_QUESTIONS } from "@/lib/ai-context";
import { parseServerTiming } from "@/lib/server-timing";
import { AgentTrace, formatMs, stageLabel, type TraceStep } from "@/components/effects/AgentTrace";
import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

const EN_SUGGESTED_QUESTIONS = [
  "Can he build HarmonyOS apps?",
  "What AI applications has he built?",
  "Can he deliver full-stack on his own?",
];

type Msg = { role: "user" | "assistant"; content: string };

/** 把模型文本里的 **加粗** 渲染成真实加粗；全程 React 节点，不注入 HTML。 */
function RichText({ text }: { text: string }) {
  // 流式未结束时会残留单个未闭合的 **，先去掉，避免闪烁出裸星号
  const clean = text.replace(/\*\*$/, "");
  return (
    <>
      {clean.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  // 最近一次提问的执行轨迹：前端发送 → 后端各阶段（Server-Timing）→ AI 流式生成
  const [trace, setTrace] = useState<TraceStep[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const { language, t } = useLanguage();
  const suggestedQuestions =
    language === "zh" ? SUGGESTED_QUESTIONS : EN_SUGGESTED_QUESTIONS;

  async function ask(question: string) {
    const q = question.trim();
    if (!q || streaming) return;
    setInput("");
    setMessages((m) => [
      ...m,
      { role: "user", content: q },
      { role: "assistant", content: "" },
    ]);
    setStreaming(true);
    const t0 = performance.now();
    setTrace([
      { id: "send", side: "fe", label: "POST /api/chat", detail: t("发送问题", "send question"), status: "running" },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const tHeaders = performance.now();
      const mode = res.headers.get("x-mode") ?? "?";
      const stages: TraceStep[] = parseServerTiming(res.headers.get("server-timing")).map((s) => ({
        id: `be-${s.name}`,
        side: s.name === "upstream" || s.name === "answer" ? "ai" : "be",
        label: stageLabel(s.name, t),
        detail: s.desc,
        status: "done",
        ms: s.dur,
      }));
      setTrace([
        {
          id: "send",
          side: "fe",
          label: "POST /api/chat",
          detail: `${res.status}`,
          status: res.ok ? "done" : "error",
          ms: tHeaders - t0,
        },
        ...stages,
        ...(res.ok
          ? [{ id: "stream", side: "ai", label: t("流式生成", "streaming"), detail: mode, status: "running" } as TraceStep]
          : []),
      ]);
      if (!res.ok || !res.body) {
        throw new Error(await res.text());
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let firstChunkAt = 0;
      let chars = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        chars += Array.from(chunk).length;
        if (!firstChunkAt) firstChunkAt = performance.now();
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = {
            role: "assistant",
            content: next[next.length - 1]!.content + chunk,
          };
          return next;
        });
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
      }
      const tEnd = performance.now();
      setTrace((steps) =>
        steps.map((step) =>
          step.id === "stream"
            ? {
                ...step,
                status: "done",
                ms: tEnd - tHeaders,
                detail: `${mode} · ${chars} chars · TTFT ${formatMs((firstChunkAt || tEnd) - t0)}`,
              }
            : step,
        ),
      );
    } catch (err) {
      setTrace((steps) => steps.map((step) => (step.status === "running" ? { ...step, status: "error" } : step)));
      setMessages((m) => {
        const next = [...m];
        next[next.length - 1] = {
          role: "assistant",
          content:
            err instanceof Error && err.message
              ? err.message
              : t("暂时无法回答，请稍后再试。", "Unable to answer right now. Please try again later."),
        };
        return next;
      });
    } finally {
      setStreaming(false);
    }
  }

  return (
    <section id="ask" className="page-wrap section">
      <SectionHeader
        index="05"
        label={t("问答", "Ask")}
        title={t("关于我，可以直接问", "Ask anything about my experience")}
        lede={t(
          "回答只依据这份简历，不会编造经历。每次提问都附一份执行记录：请求、校验、组装上下文、模型首包与流式生成各用了多久。未配置模型时为演示模式。",
          "Answers come only from this resume and never invent experience. Each question comes with an execution trace: how long the request, validation, context building, first token, and streaming took. Without a model configured, the site runs in demo mode.",
        )}
      />

      <Reveal className="paper-card max-w-3xl overflow-hidden">
        <div ref={scrollRef} className="max-h-[26rem] overflow-y-auto px-6 py-4 md:px-8">
          {messages.length === 0 ? (
            <div className="py-3">
              <p className="text-[14px] text-ink-faint">
                {t("可以从这些问题开始：", "Start with one of these:")}
              </p>
              <ul className="mt-1 grid">
                {suggestedQuestions.map((q) => (
                  <li key={q}>
                    <button type="button" onClick={() => ask(q)} className="qa-suggest">
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <dl>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="qa-row"
                >
                  <dt className={`qa-mark ${m.role === "user" ? "qa-mark--q" : "qa-mark--a"}`}>
                    {m.role === "user" ? t("问", "Q") : t("答", "A")}
                  </dt>
                  <dd className={`qa-text ${m.role === "user" ? "qa-text--q" : "qa-text--a"}`}>
                    {m.content ? (
                      m.role === "assistant" ? <RichText text={m.content} /> : m.content
                    ) : (
                      <span aria-label={t("正在生成", "Generating")}>
                        <Dot /> <Dot /> <Dot />
                      </span>
                    )}
                  </dd>
                </motion.div>
              ))}
            </dl>
          )}
        </div>

        {trace.length > 0 && (
          <div className="border-t border-rule bg-paper-sunk/60 px-6 py-4 md:px-8">
            <AgentTrace steps={trace} title={t("执行记录", "Execution trace")} />
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-3 border-t border-rule p-4 md:px-6"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("写下你的问题…", "Write your question…")}
            aria-label={t("你的问题", "Your question")}
            className="field flex-1"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="btn btn-primary btn-sm"
          >
            {streaming ? t("回答中…", "Answering…") : t("发送", "Send")}
          </button>
        </form>
      </Reveal>
    </section>
  );
}

function Dot() {
  return <span aria-hidden className="typing-dot" />;
}
