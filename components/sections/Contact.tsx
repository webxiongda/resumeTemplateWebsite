"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Status = "idle" | "submitting" | "success" | "error";

export function Contact() {
  const { resume, t } = useLanguage();
  const { name, email, phone, location } = resume.profile;
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || t("提交失败", "Submission failed"));
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : t("提交失败，请稍后再试", "Submission failed. Please try again later."));
    }
  }

  return (
    <section
      id="contact"
      className="relative mx-auto w-full max-w-5xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("联系我", "Contact")}
      </p>
      <h2 className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("一起做点有意思的东西", "Let's build something interesting")}
      </h2>

      <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* 左：联系方式 */}
        <ul className="space-y-5">
          <ContactRow label={t("邮箱", "Email")} value={email} href={`mailto:${email}`} />
          <ContactRow label={t("电话", "Phone")} value={phone} href={`tel:${phone}`} />
          <ContactRow label={t("城市", "City")} value={location} />
          <ContactRow label={t("姓名", "Name")} value={name} />
        </ul>

        {/* 右：留言表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field name="name" label={t("你的称呼", "Your name")} placeholder={t("如何称呼你", "How should I address you?")} />
          <Field
            name="email"
            label={t("联系邮箱", "Email")}
            type="email"
            placeholder="you@example.com"
          />
          <div>
            <label
              htmlFor="message"
              className="mb-1.5 block font-mono text-xs text-fg-muted"
            >
              {t("留言", "Message")}
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              placeholder={t("想聊聊什么？", "What would you like to discuss?")}
              className="w-full resize-none rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-fg outline-none transition-all placeholder:text-fg-muted/80 focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
            />
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full rounded-xl bg-[linear-gradient(110deg,var(--aurora-1),var(--aurora-3))] px-6 py-3 text-sm font-medium text-white shadow-[0_0_32px_-8px_var(--aurora-1)] transition-all hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "submitting" ? t("发送中…", "Sending…") : t("发送留言", "Send message")}
          </button>

          <div aria-live="polite" className="min-h-[1.5rem] text-xs">
            <AnimatePresence mode="wait">
              {status === "success" && (
                <motion.p
                  key="ok"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-accent-glow"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 14 }}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white"
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </motion.span>
                  {t("已收到，谢谢你的留言！我会尽快回复。", "Thanks for your message. I will reply soon.")}
                </motion.p>
              )}
              {status === "error" && (
                <motion.p
                  key="err"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-red-400"
                >
                  {errorMsg}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      <footer className="mt-24 border-t border-border pt-8 text-center font-mono text-xs text-fg-muted">
        © {new Date().getFullYear()} {name} · Built with Next.js
      </footer>
    </section>
  );
}

function ContactRow({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <div className="surface-card flex items-baseline justify-between rounded-xl border border-border bg-bg-elevated/50 px-5 py-4 transition-colors hover:border-accent/50">
      <span className="font-mono text-xs text-fg-muted">{label}</span>
      <span className="text-sm text-fg">{value}</span>
    </div>
  );
  return (
    <li>
      {href ? (
        <a href={href} className="block">
          {inner}
        </a>
      ) : (
        inner
      )}
    </li>
  );
}

function Field({
  name,
  label,
  type = "text",
  placeholder,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block font-mono text-xs text-fg-muted"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-fg outline-none transition-all placeholder:text-fg-muted/80 focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
      />
    </div>
  );
}
