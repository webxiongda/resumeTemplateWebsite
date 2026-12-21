"use client";

import { Reveal } from "@/components/effects/Reveal";
import { RichText } from "@/components/ui/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 技能分类的展示名：数据里的 key 被测试与 AI 提示词依赖，展示名在这里单独维护
const CATEGORY_LABELS: Record<string, [string, string]> = {
  "AI Agent 工程": ["AI Agent 工程", "AI Agent Engineering"],
  "AI 工具链": ["AI 工具链", "AI Toolchain"],
  后端与集成: ["后端与集成", "Backend & Integration"],
  "数据与 DevOps": ["数据与 DevOps", "Data & DevOps"],
  端侧工程: ["端侧工程（前端）", "Client Engineering (Frontend)"],
};

export function Skills() {
  const { resume, t } = useLanguage();
  const categories = Object.entries(resume.skills) as [string, readonly string[]][];

  return (
    <section id="skills" className="page-wrap section">
      <SectionHeader
        index="04"
        label={t("能力", "Skills")}
        title={t("常用的技术与工具", "Tools of the trade")}
        lede={
          <RichText
            text={t(
              "**AI Agent 工程与交付是主线**，后端与数据保证能落地，前端与多端是八年的工程底子。",
              "**AI agent engineering and delivery are the main line**, backend and data make it land, and frontend and multi-platform work is the eight-year foundation.",
            )}
          />
        }
      />

      <dl className="ledger">
        {categories.map(([cat, items]) => {
          const label = CATEGORY_LABELS[cat];
          return (
            <Reveal key={cat} className="ledger-row ledger-row--tight">
              <dt className="item-title text-[1.125rem]">{label ? t(label[0], label[1]) : cat}</dt>
              <dd>
                <ul className="skill-list">
                  {items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </Reveal>
          );
        })}
      </dl>
    </section>
  );
}
