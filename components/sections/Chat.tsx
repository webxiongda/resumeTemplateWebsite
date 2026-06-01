"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { SUGGESTED_QUESTIONS } from "@/lib/ai-context";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

type Msg = { role: "user" | "assistant"; content: string };

export function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();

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
              : "暂时无法回答，请稍后再试。",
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
      className="relative mx-auto w-full max-w-3xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / 问问 AI
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        关于我的一切，直接问
      </h2>
      <p className="mt-3 text-sm text-fg-muted">
        基于真实简历回答（如「他会不会鸿蒙开发」）。未配置 AI 服务时进入演示模式。
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-bg-elevated/50">
        <div ref={scrollRef} className="max-h-80 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-fg-muted">试试这些问题：</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => ask(q)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-accent hover:text-fg"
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
            placeholder="输入你的问题…"
            className="flex-1 rounded-xl bg-bg px-4 py-2.5 text-sm text-fg outline-none placeholder:text-fg-muted/60"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          >
            {streaming ? "…" : "发送"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-muted" />;
}
