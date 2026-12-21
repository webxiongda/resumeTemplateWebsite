"use client";

import { Seal } from "@/components/ui/Seal";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 首屏各行的入场错峰（毫秒），纯 CSS 动画，水合前就会播放
const DELAY = { eyebrow: 0, name: 40, role: 100, tagline: 150, keywords: 185, cta: 230, facts: 250 };

function delay(ms: number) {
  return { "--rise-delay": `${ms}ms` } as React.CSSProperties;
}

export function Hero() {
  const { resume, t } = useLanguage();
  const { name, titles, tagline, location, yearsOfExperience, education, email } =
    resume.profile;
  const { keywords } = resume.profile;
  const { experience } = resume;
  // 英文名「Xiong Kuobiao」拆成「Xiong 」+「Kuobiao」；中文名没有空格，整体作为末词
  const cut = name.lastIndexOf(" ") + 1;
  const nameHead = name.slice(0, cut);
  const nameTail = name.slice(cut);

  // 右侧「履历名片」：全部取自简历数据，不在组件里另写事实。履历区块删去后，三段经历只在这里列出
  const facts: { label: string; value: readonly string[] }[] = [
    { label: t("经验", "Experience"), value: [yearsOfExperience] },
    { label: t("学历", "Education"), value: education.split(" · ").slice(0, 3) },
    { label: t("城市", "Based in"), value: [location] },
  ];

  return (
    <section id="hero" className="page-wrap hero">
      {/* 名片栏 344px：最长的公司名「东深智水科技（深圳）股份有限公司」能排在一行；
          栏间距 56px，左栏宽度与改版前（320px + 80px）保持一致，关键词释义不会被挤到两行 */}
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,344px)] lg:items-end">
        <div>
          <p className="rise section-index" style={delay(DELAY.eyebrow)}>
            <span>{t("个人履历", "Curriculum Vitae")}</span>
            <span aria-hidden className="section-index-rule" />
            <span>{location}</span>
          </p>

          {/* 姓名逐字揭示：每个字复用纯 CSS 的 rise 动画、递增 --rise-delay。
              外层不再整行 rise，避免与逐字动画叠加；SSR 输出完整文字，水合前即可播完 */}
          <div className="hero-name-line mt-7">
            <h1 className="hero-name" aria-label={name}>
              <span aria-hidden>
                {Array.from(nameHead).map((ch, i) => (
                  <span
                    className="hero-char"
                    key={`head-${i}`}
                    style={delay(DELAY.name + i * 55)}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                ))}
              </span>
              <span aria-hidden className="whitespace-nowrap">
                {Array.from(nameTail).map((ch, i) => (
                  <span
                    className="hero-char"
                    key={`tail-${i}`}
                    style={delay(DELAY.name + (nameHead.length + i) * 55)}
                  >
                    {ch}
                    {/* 名章随末字一起入场，保持原来「紧跟最后一个字」的位置关系 */}
                    {i === nameTail.length - 1 && (
                      <Seal size={56} className="hero-seal" />
                    )}
                  </span>
                ))}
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

          {/* 三个关键词：首屏亮出，项目区逐个标出印证的词，页脚回扣主题 */}
          <div className="rise keyword-block mt-9" style={delay(DELAY.keywords)}>
            <p className="keyword-block-label">{t("三个关键词", "In three words")}</p>
            <ul className="keyword-strip">
              {keywords.map((k, i) => (
                <li key={k.word} className="keyword-strip-item">
                  <p className="keyword-strip-word">
                    <span className="numeral" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {k.word}
                  </p>
                  <p className="keyword-strip-gloss">{k.thesis}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rise mt-10 flex flex-wrap gap-3" style={delay(DELAY.cta)}>
            <a href="#contact" className="btn btn-primary">
              {t("联系我", "Contact me")}
            </a>
            <a href="#projects" className="btn btn-ghost">
              {t("看项目", "View projects")}
            </a>
          </div>
        </div>

        <dl className="rise colophon" style={delay(DELAY.facts)}>
          <div className="colophon-row">
            <dt>{t("履历", "Career")}</dt>
            <dd>
              <ol className="career-list">
                {experience.map((e) => (
                  <li key={e.company}>
                    <p>{e.company}</p>
                    {/* 分隔号列表：放不下时时间段整体换行，行首的「·」被裁掉 */}
                    <p className="career-meta sep-list">
                      <span>{e.role}</span>
                      <span className="tabular whitespace-nowrap">{e.period}</span>
                    </p>
                  </li>
                ))}
              </ol>
            </dd>
          </div>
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
