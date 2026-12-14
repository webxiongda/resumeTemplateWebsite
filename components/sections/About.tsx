"use client";

import { Reveal } from "@/components/effects/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function About() {
  const { resume, t } = useLanguage();
  const { summary } = resume.profile;
  const { strengths } = resume;

  return (
    <section id="about" className="page-wrap section">
      <SectionHeader
        index="01"
        label={t("关于", "About")}
        title={t("把 AI\u00a0Agent 做成能交付的工程", "Turning AI\u00a0agents into work that ships")}
      />

      <Reveal>
        <p className="about-summary">{summary}</p>
      </Reveal>

      {/* 六项亮点：AI 工作流、任务部署、FDE 交付、AI 上线、全栈闭环、工程质量，三列细线排版 */}
      <ol className="strengths mt-16 md:mt-24">
        {strengths.map((s, i) => (
          <Reveal as="li" key={i} delay={(i % 3) * 0.06} className="strength">
            <span className="numeral">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="strength-title">{s.title}</h3>
            <p className="strength-desc">{s.desc}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
