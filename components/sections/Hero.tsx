"use client";

import { Seal } from "@/components/ui/Seal";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 首屏各行的入场错峰（毫秒），纯 CSS 动画，水合前就会播放
const DELAY = { eyebrow: 0, name: 40, role: 100, tagline: 150, cta: 200, facts: 240 };

function delay(ms: number) {
  return { "--rise-delay": `${ms}ms` } as React.CSSProperties;
}

export function Hero() {
  const { resume, t } = useLanguage();
  const { name, titles, tagline, location, yearsOfExperience, education, email } =
    resume.profile;
  const current = resume.experience[0]!;
  // 英文名「Xiong Kuobiao」拆成「Xiong 」+「Kuobiao」；中文名没有空格，整体作为末词
  const cut = name.lastIndexOf(" ") + 1;
  const nameHead = name.slice(0, cut);
  const nameTail = name.slice(cut);

  // 右侧「履历名片」：全部取自简历数据，不在组件里另写事实
  const facts: { label: string; value: readonly string[] }[] = [
    { label: t("现任", "Now"), value: [current.company, current.role] },
    { label: t("经验", "Experience"), value: [yearsOfExperience] },
    { label: t("擅长", "Strengths"), value: (titles[2] ?? "").split(" · ") },
    { label: t("学历", "Education"), value: education.split(" · ").slice(0, 3) },
    { label: t("城市", "Based in"), value: [location] },
  ];

  return (
    <section id="hero" className="page-wrap hero">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-end lg:gap-20">
        <div>
          <p className="rise section-index" style={delay(DELAY.eyebrow)}>
            <span>{t("个人履历", "Curriculum Vitae")}</span>
            <span aria-hidden className="section-index-rule" />
            <span>{location}</span>
          </p>

          {/* 最后一个词与名章放进同一个不换行组：名字折行时名章跟着末词走，不会单独掉到下一行 */}
          <div className="rise hero-name-line mt-7" style={delay(DELAY.name)}>
            <h1 className="hero-name">
              {nameHead}
              <span className="whitespace-nowrap">
                {nameTail}
                <Seal size={56} className="hero-seal" />
              </span>
            </h1>
          </div>

          {/* 两个头衔各自不断行；放不下时第二个整体换行，分隔号随之被裁掉，行首行尾都不会悬着「·」 */}
          <p className="rise hero-role sep-list mt-7" style={delay(DELAY.role)}>
            <span className="whitespace-nowrap">{titles[0]}</span>
            <span className="whitespace-nowrap">{titles[1]}</span>
          </p>

          <p className="rise hero-tagline mt-5" style={delay(DELAY.tagline)}>
            {tagline}
          </p>

          <div className="rise mt-10 flex flex-wrap gap-3" style={delay(DELAY.cta)}>
            <a href="#contact" className="btn btn-primary">
              {t("联系我", "Contact me")}
            </a>
            <a href="#timeline" className="btn btn-ghost">
              {t("阅读履历", "Read my career")}
            </a>
          </div>
        </div>

        <dl className="rise colophon" style={delay(DELAY.facts)}>
          {facts.map((f) => (
            <div key={f.label} className="colophon-row">
              <dt>{f.label}</dt>
              {f.value.length > 1 ? (
                <dd className="sep-list">
                  {f.value.map((part) => (
                    <span key={part}>{part}</span>
                  ))}
                </dd>
              ) : (
                <dd>{f.value[0]}</dd>
              )}
            </div>
          ))}
          <div className="colophon-row">
            <dt>{t("邮箱", "Email")}</dt>
            <dd>
              <a href={`mailto:${email}`} className="ink-link">
                {email}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
