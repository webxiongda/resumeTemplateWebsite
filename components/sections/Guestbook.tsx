"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Entry = { id: string; name: string; message: string; createdAt: string };

export function Guestbook() {
  const { language, t } = useLanguage();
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
      setMsg(t("留言已提交，审核通过后会显示在这里，谢谢！", "Thanks! Your note will appear after moderation."));
      form.reset();
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : t("提交失败", "Submission failed"));
    }
  }

  const locale = language === "zh" ? "zh-CN" : "en-US";

  return (
    <div className="@container border-t border-rule pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="item-title">{t("留言墙", "Guestbook")}</h3>
        {count !== null && (
          <p className="text-[14px] text-ink-faint">
            {t("访客", "Visitors")}{" "}
            <span className="tabular text-ink">{count.toLocaleString(locale)}</span>
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-10 @xl:grid-cols-2">
        <form onSubmit={submit} className="space-y-3">
          <input
            name="name"
            required
            maxLength={40}
            placeholder={t("昵称", "Name")}
            aria-label={t("昵称", "Name")}
            className="field"
          />
          <textarea
            name="message"
            required
            maxLength={500}
            rows={3}
            placeholder={t("留句话…（审核后展示）", "Leave a note… (shown after moderation)")}
            aria-label={t("留言内容", "Message")}
            className="field"
          />
          <button type="submit" disabled={status === "sending"} className="btn btn-ghost btn-sm">
            {status === "sending" ? t("提交中…", "Submitting…") : t("签名留言", "Sign the guestbook")}
          </button>
          <p
            aria-live="polite"
            className={`min-h-[1.5em] text-[14px] ${status === "error" ? "text-destructive" : "text-ink-soft"}`}
          >
            {msg}
          </p>
        </form>

        <ul className="divide-y divide-rule">
          {entries.length === 0 ? (
            <li className="py-2 text-[15px] text-ink-faint">
              {t("还没有已审核的留言，来当第一个？", "No approved notes yet. Be the first?")}
            </li>
          ) : (
            entries.map((e) => (
              <li key={e.id} className="py-3">
                <p className="text-[16px] leading-relaxed text-ink">{e.message}</p>
                <p className="mt-1 text-[13px] text-ink-faint">
                  — {e.name}
                  <span className="tabular ml-2">
                    {new Date(e.createdAt).toLocaleDateString(locale)}
                  </span>
                </p>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
