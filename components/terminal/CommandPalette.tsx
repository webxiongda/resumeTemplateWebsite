"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  useLanguage,
  type Language,
} from "@/components/providers/LanguageProvider";
import type { Resume } from "@/content/resume";

type Line = { type: "in" | "out" | "ready"; text: string };

function getReadyLine(language: Language) {
  return language === "zh"
    ? "终端就绪。输入 help 查看命令，Esc 关闭。"
    : "Terminal ready. Type help for commands, Esc to close.";
}

function getHelp(t: (zh: string, en: string) => string) {
  return [
    t("可用命令：", "Available commands:"),
    t("  whoami    — 一句话自我介绍", "  whoami    — short profile"),
    t("  skills    — 技能栈概览", "  skills    — skill overview"),
    t("  resume    — 经历摘要", "  resume    — experience summary"),
    t("  contact   — 联系方式", "  contact   — contact details"),
    t(
      "  goto <区> — 跳转区块（about/skills/timeline/playground/projects/panel/ask/contact）",
      "  goto <id> — jump to section (about/skills/timeline/playground/projects/panel/ask/contact)",
    ),
    t("  clear     — 清屏", "  clear     — clear terminal"),
    t("  help      — 显示本帮助", "  help      — show this help"),
    t("  exit      — 关闭终端（或按 Esc）", "  exit      — close terminal (or press Esc)"),
  ];
}

function run(
  cmd: string,
  resume: Resume,
  t: (zh: string, en: string) => string,
): { out: string[]; clear?: boolean; close?: boolean; goto?: string } {
  const [name, ...args] = cmd.trim().split(/\s+/);
  const p = resume.profile;
  switch (name) {
    case "":
      return { out: [] };
    case "help":
      return { out: getHelp(t) };
    case "whoami":
      return { out: [`${p.name} · ${p.titles.join(" / ")}`, p.objective] };
    case "skills":
      return {
        out: Object.entries(resume.skills).map(
          ([k, v]) => `${k}: ${(v as readonly string[]).join(", ")}`,
        ),
      };
    case "resume":
      return {
        out: resume.experience.map(
          (e) => `${e.period}  ${e.company} · ${e.role} — ${e.focus}`,
        ),
      };
    case "contact":
      return {
        out: [
          `email   ${p.email}`,
          `phone   ${p.phone}`,
          `city    ${p.location}`,
        ],
      };
    case "goto": {
      const target = args[0] ?? "";
      const valid = [
        "about",
        "skills",
        "timeline",
        "playground",
        "projects",
        "panel",
        "ask",
        "contact",
      ];
      if (!valid.includes(target)) {
        return {
          out: [
            t(
              `未知区块：${target}。可选：${valid.join("/")}`,
              `Unknown section: ${target}. Options: ${valid.join("/")}`,
            ),
          ],
        };
      }
      return {
        out: [t(`→ 跳转到 #${target}`, `→ Jumping to #${target}`)],
        goto: target,
        close: true,
      };
    }
    case "clear":
      return { out: [], clear: true };
    case "exit":
      return { out: [], close: true };
    default:
      return {
        out: [
          t(
            `command not found: ${name}（输入 help 查看可用命令）`,
            `command not found: ${name} (type help to list commands)`,
          ),
        ],
      };
  }
}

export function CommandPalette() {
  const { language, resume, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([
    { type: "ready", text: "" },
  ]);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
      if ((e.key === "~" || e.key === "`") && !typing) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = value;
    const res = run(cmd, resume, t);
    setValue("");
    if (res.clear) {
      setLines([]);
      return;
    }
    setLines((prev) => [
      ...prev,
      { type: "in", text: `$ ${cmd}` },
      ...res.out.map((t) => ({ type: "out" as const, text: t })),
    ]);
    if (res.goto) {
      document.getElementById(res.goto)?.scrollIntoView({ behavior: "smooth" });
    }
    if (res.close) setTimeout(() => setOpen(false), 250);
  }

  return (
    <>
      {/* 提示徽标 */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-40 hidden rounded-md border border-border bg-bg-elevated/80 px-2.5 py-1 font-mono text-[10px] text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg md:block"
        aria-label={t("打开命令行终端", "Open command terminal")}
      >
        press ~ for terminal
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[min(92vw,640px)] overflow-hidden rounded-xl border border-border bg-bg-elevated shadow-2xl"
            >
              <div className="flex items-center gap-1.5 border-b border-border px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-red-500/70" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
                <span className="h-3 w-3 rounded-full bg-green-500/70" />
                <span className="ml-2 font-mono text-[11px] text-fg-muted">
                  xiongkuobiao@portfolio ~ %
                </span>
              </div>
              <div
                ref={bodyRef}
                className="max-h-[50vh] space-y-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
              >
                {lines.map((l, i) => (
                  <div
                    key={i}
                    className={l.type === "in" ? "text-accent-glow" : "text-fg-muted"}
                  >
                    {l.type === "ready" ? getReadyLine(language) : l.text}
                  </div>
                ))}
                <form onSubmit={submit} className="flex items-center gap-2 pt-1">
                  <span className="text-accent">$</span>
                  <input
                    ref={inputRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    spellCheck={false}
                    autoComplete="off"
                    className="flex-1 bg-transparent font-mono text-xs text-fg outline-none"
                  />
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
