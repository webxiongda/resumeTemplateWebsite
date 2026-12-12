"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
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
    <section id="contact" className="page-wrap section">
      <SectionHeader
        index="08"
        label={t("联系", "Contact")}
        title={t("期待与你聊聊", "Let's talk")}
        lede={t(
          "工作机会、项目合作或技术交流，都欢迎来信。",
          "Job opportunities, collaborations, or a technical conversation are all welcome.",
        )}
      />

      <div className="grid grid-cols-1 gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-20">
        {/* 左：联系方式，邮箱放大成信头 */}
        <Reveal>
          <p className="text-[14px] text-ink-faint">{t("邮箱", "Email")}</p>
          <a
            href={`mailto:${email}`}
            className="ink-link mt-2 inline-block text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-snug"
          >
            {email}
          </a>
          <dl className="colophon mt-10">
            <ContactRow label={t("电话", "Phone")} value={phone} href={`tel:${phone}`} />
            <ContactRow label={t("城市", "City")} value={location} />
            <ContactRow label={t("姓名", "Name")} value={name} />
          </dl>
        </Reveal>

        {/* 右：留言表单 */}
        <Reveal delay={0.06}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="name" label={t("你的称呼", "Your name")} placeholder={t("如何称呼你", "How should I address you?")} />
              <Field name="email" label={t("联系邮箱", "Email")} type="email" placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="message" className="field-label">
                {t("留言", "Message")}
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                placeholder={t("想聊聊什么？", "What would you like to discuss?")}
                className="field"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="submit" disabled={status === "submitting"} className="btn btn-primary">
                {status === "submitting" ? t("发送中…", "Sending…") : t("发送留言", "Send message")}
              </button>

              <div aria-live="polite" className="min-h-[1.5rem] text-[14px]">
                <AnimatePresence mode="wait">
                  {status === "success" && (
                    <motion.p
                      key="ok"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 text-ink"
                    >
                      <Check className="size-4 text-brand" strokeWidth={2} aria-hidden />
                      {t("已收到，谢谢你的留言！我会尽快回复。", "Thanks for your message. I will reply soon.")}
                    </motion.p>
                  )}
                  {status === "error" && (
                    <motion.p
                      key="err"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-destructive"
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </form>
        </Reveal>
      </div>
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
  return (
    <div className="colophon-row">
      <dt>{label}</dt>
      <dd>
        {href ? (
          <a href={href} className="ink-link">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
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
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required
        placeholder={placeholder}
        className="field"
      />
    </div>
  );
}
