"use client";

import { Reveal } from "@/components/effects/Reveal";
import { RichText } from "@/components/ui/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { projectAnchor } from "@/lib/projects";

/**
 * 项目：页面主体。每个项目一行两栏：左栏序号、所属公司、时间与它印证的关键词；
 * 右栏名称、一句话概述（个人项目附公开仓库），再按「痛点 / 难点 / 亮点」三段展开，末行技术栈。
 * 三段全部直接展开、不折叠：招聘方扫一遍就能看到重点。key 用稳定锚点，切换语言不会重排。
 */
export function Projects() {
  const { resume, t } = useLanguage();
  const { projects } = resume;

  return (
    <section id="projects" className="page-wrap section">
      <SectionHeader
        index="01"
        label={t("项目", "Work")}
        title={t("代表项目", "Selected projects")}
        lede={
          <RichText
            text={t(
              `**${projects.length} 个项目**，每个只讲三件事：业务的**痛点**、技术的**难点**、做出来的**亮点**。`,
              `**${projects.length} projects**, each in three parts: the business **problem**, the technical **challenge**, and the **highlights** of what I built.`,
            )}
          />
        }
      />

      <ol className="ledger">
        {projects.map((p, i) => {
          const anchor = projectAnchor(i);
          return (
            <Reveal as="li" key={anchor} id={anchor} className="ledger-row scroll-mt-24">
              {/* 手机上序号、公司、时间、关键词排成一行，省出纵向空间；桌面恢复左栏竖排 */}
              <div className="ledger-aside flex flex-wrap items-baseline gap-x-3 gap-y-1 md:block">
                <p className="numeral">{String(i + 1).padStart(2, "0")}</p>
                <p className="text-ink-soft md:mt-3">{p.org}</p>
                <p className="tabular">{p.period}</p>
                <p
                  className="status-mark md:mt-2"
                  title={t(`印证关键词：${p.keyword}`, `Keyword: ${p.keyword}`)}
                >
                  {p.keyword}
                </p>
              </div>

              <div className="min-w-0">
                <h3 className="item-title">{p.name}</h3>
                <p className="item-body mt-3">
                  <RichText text={p.summary} />
                </p>
                {p.link && (
                  <p className="project-link mt-3">
                    <span className="text-ink-faint">{t("公开仓库", "Public repo")}</span>
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="ink-link">
                      {p.link.replace(/^https:\/\//, "")}
                    </a>
                  </p>
                )}

                <dl className="case mt-6">
                  <dt className="case-label">{t("痛点", "Problem")}</dt>
                  <dd className="case-text">
                    <RichText text={p.pain} />
                  </dd>
                  <dt className="case-label">{t("难点", "Challenge")}</dt>
                  <dd>
                    <ul className="ink-list">
                      {p.challenges.map((c, k) => (
                        <li key={k}>
                          <RichText text={c} />
                        </li>
                      ))}
                    </ul>
                  </dd>
                  <dt className="case-label case-label--accent">{t("亮点", "Highlights")}</dt>
                  <dd>
                    <ul className="ink-list">
                      {p.highlights.map((h, k) => (
                        <li key={k}>
                          <RichText text={h} />
                        </li>
                      ))}
                    </ul>
                  </dd>
                </dl>

                <ul className="stack-line mt-6" aria-label={t("技术栈", "Tech stack")}>
                  {p.stack.map((s, k) => (
                    <li key={k}>{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}
