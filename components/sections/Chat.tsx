"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { SUGGESTED_QUESTIONS } from "@/lib/ai-context";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

const EN_SUGGESTED_QUESTIONS = [
  "Can he build HarmonyOS apps?",
  "What AI engineering practices has he implemented?",
  "What multi-platform projects has he worked on?",
];

type Msg = { role: "user" | "assistant"; content: string };

export function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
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

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      if (!res.ok || !res.body) {
        throw new Error(await res.text());
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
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
    } catch (err) {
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
    <section
      id="ask"
      className="relative mx-auto w-full max-w-3xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("问问 AI", "Ask AI")}
      </p>
      <h2 className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("关于我的一切，直接问", "Ask anything about my experience")}
      </h2>
      <p className="mt-3 text-sm text-fg-muted">
        {t(
          "基于真实简历回答（如「他会不会鸿蒙开发」）。未配置 AI 服务时进入演示模式。",
          "Answers are grounded in my resume. If the AI service is unavailable, the site falls back to demo mode.",
        )}
      </p>

      <div className="surface-card mt-8 overflow-hidden rounded-2xl border border-border bg-bg-elevated/50">
        <div ref={scrollRef} className="max-h-80 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-fg-muted">
                {t("试试这些问题：", "Try one of these questions:")}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => ask(q)}
                    className="rounded-full border border-border bg-bg-elevated/60 px-3 py-1.5 text-xs text-fg-muted transition-all hover:border-accent hover:text-fg hover:shadow-[0_0_20px_-10px_var(--aurora-1)]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <motion.div
                key={i}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={m.role === "user" ? "text-right" : "text-left"}
              >
                <span
                  className={`inline-block max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-accent text-white"
                      : "bg-bg text-fg"
                  }`}
                >
                  {m.content || (
                    <span className="inline-flex gap-1">
                      <Dot /> <Dot /> <Dot />
                    </span>
                  )}
                </span>
              </motion.div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2 border-t border-border p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("输入你的问题…", "Type your question…")}
            className="flex-1 rounded-xl bg-bg px-4 py-2.5 text-sm text-fg outline-none transition-all placeholder:text-fg-muted/80 focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="rounded-xl bg-[linear-gradient(110deg,var(--aurora-1),var(--aurora-3))] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-10px_var(--aurora-1)] transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            {streaming ? "…" : t("发送", "Send")}
          </button>
        </form>
      </div>
    </section>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-muted" />;
}
