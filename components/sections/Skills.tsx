"use client";

import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 技能分类的展示名：数据里的 key 被测试与 AI 提示词依赖，展示名在这里单独维护
const CATEGORY_LABELS: Record<string, [string, string]> = {
  前端工程: ["前端工程", "Frontend"],
  多端移动端: ["多端与移动端", "Multi-platform & Mobile"],
  AI应用开发: ["AI 应用与 Agent", "AI Applications & Agents"],
  后端服务: ["后端服务", "Backend"],
  数据与DevOps: ["数据与 DevOps", "Data & DevOps"],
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
        lede={t(
          "前端与多端是根基，AI 应用与 Agent 是这两年投入最多的方向，后端与工程化保证事情能完整落地。",
          "Frontend and multi-platform work is the foundation, AI applications and agents are where the last two years went, and backend and engineering practice make sure things ship end to end.",
        )}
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
