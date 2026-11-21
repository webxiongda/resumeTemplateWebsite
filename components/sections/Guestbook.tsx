"use client";

import { useEffect, useState } from "react";
import { NumberTicker } from "@/components/effects/NumberTicker";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Entry = { id: string; name: string; message: string; createdAt: string };

export function Guestbook() {
  const { t } = useLanguage();
  const [count, setCount] = useState<number | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // 首屏访客自增（仅一次）
    fetch("/api/visitors", { method: "POST" })
      .then((r) => r.json())
      .then((d) => setCount(typeof d.count === "number" ? d.count : null))
      .catch(() => setCount(null));
    // 已审核留言
    fetch("/api/guestbook")
      .then((r) => r.json())
      .then((d) => setEntries(d.entries ?? []))
      .catch(() => setEntries([]));
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setMsg("");
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || t("提交失败", "Submission failed"));
      setStatus("done");
      setMsg(t("留言已提交，审核通过后会显示在这里，谢谢！", "Thanks! Your message will appear after moderation."));
      form.reset();
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : t("提交失败", "Submission failed"));
    }
  }

  return (
    <div className="surface-card rounded-2xl border border-border bg-bg-elevated/50 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-fg">{t("留言墙", "Guestbook")}</h3>
        {count !== null && (
          <span className="font-mono text-xs text-fg-muted">
            {t("访客", "Visitors")}{" "}
            <NumberTicker
              value={count}
              className="text-accent-glow"
              duration={1000}
            />
          </span>
        )}
      </div>

      <form onSubmit={submit} className="mt-4 space-y-2">
        <input
          name="name"
          required
          maxLength={40}
          placeholder={t("昵称", "Name")}
          className="w-full rounded-lg bg-bg px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-muted/80 focus:ring-1 focus:ring-accent"
        />
        <textarea
          name="message"
          required
          maxLength={500}
          rows={2}
          placeholder={t("留句话…（审核后展示）", "Leave a note… (shown after moderation)")}
          className="w-full resize-none rounded-lg bg-bg px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-muted/80 focus:ring-1 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-lg bg-[linear-gradient(110deg,var(--aurora-1),var(--aurora-3))] px-4 py-2 text-sm font-medium text-white shadow-[0_0_24px_-10px_var(--aurora-1)] transition-all hover:scale-[1.01] disabled:opacity-50"
        >
          {status === "sending" ? t("提交中…", "Submitting…") : t("签名留言", "Sign guestbook")}
        </button>
        {msg && (
          <p
            className={`text-xs ${status === "error" ? "text-red-400" : "text-accent-glow"}`}
          >
            {msg}
          </p>
        )}
      </form>

      <ul className="mt-5 space-y-3 border-t border-border pt-4">
        {entries.length === 0 ? (
          <li className="text-xs text-fg-muted">
            {t("还没有已审核的留言，来当第一个？", "No approved messages yet. Be the first?")}
          </li>
        ) : (
          entries.map((e) => (
            <li key={e.id} className="text-sm">
              <span className="font-medium text-fg">{e.name}</span>
              <span className="ml-2 text-fg-muted">{e.message}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
