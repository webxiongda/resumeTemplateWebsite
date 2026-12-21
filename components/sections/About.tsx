"use client";

import { Reveal } from "@/components/effects/Reveal";
import { RichText } from "@/components/ui/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function About() {
  const { resume, t } = useLanguage();
  const { summaryPoints, keywords } = resume.profile;
  const { strengths } = resume;
  // 六项亮点按关键词归组（2+2+2）：每个关键词先亮论点，再给两条证据
  const groups = keywords.map((k) => ({
    ...k,
    points: strengths.filter((s) => s.keyword === k.word),
  }));

  return (
    <section id="about" className="page-wrap section">
      <SectionHeader
        index="01"
        label={t("关于", "About")}
        title={t("把 AI\u00a0Agent 做成能交付的工程", "Turning AI\u00a0agents into work that ships")}
      />

      <Reveal>
        <ul className="about-points">
          {summaryPoints.map((point) => (
            <li key={point}>
              <RichText text={point} />
            </li>
          ))}
        </ul>
      </Reveal>

      {/* 三个关键词逐词展开：每个词领两条亮点，最后在页脚回扣主题 */}
      <ol className="keyword-groups mt-16 md:mt-24">
        {groups.map((g, gi) => (
          <li key={g.word} className="keyword-group">
            <Reveal className="keyword-group-head">
              <p className="numeral">{String(gi + 1).padStart(2, "0")}</p>
              <h3 className="keyword-group-word">{g.word}</h3>
              <p className="keyword-group-thesis">{g.thesis}</p>
            </Reveal>
            <ol className="keyword-group-points">
              {g.points.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 0.06} className="keyword-point">
                  <h4 className="keyword-point-title">{s.title}</h4>
                  <p className="keyword-point-desc">
                    <RichText text={s.desc} />
                  </p>
                </Reveal>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
}
