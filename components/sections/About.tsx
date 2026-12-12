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
        title={t("前端是本行，AI\u00a0Agent 是新的手艺", "Frontend is my trade. AI\u00a0agents are my new craft.")}
      />

      <Reveal>
        <p className="about-summary">{summary}</p>
      </Reveal>

      {/* 六项亮点：前端两项、AI 两项、工程两项，三列细线排版 */}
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
