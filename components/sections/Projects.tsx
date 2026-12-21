"use client";

import { Reveal } from "@/components/effects/Reveal";
import { RichLines, RichText } from "@/components/ui/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { flattenProjects } from "@/lib/projects";

/**
 * 作品：每个项目一行两栏。左栏序号、公司与时间；右栏名称、概述、业务链路、
 * 可折叠的贡献清单（原生 details，SSR 输出完整内容）与技术栈。
 * key 用稳定的锚点而不是项目名，切换语言时折叠状态不会被重置。
 */
export function Projects() {
  const { resume, t } = useLanguage();
  const projects = flattenProjects(resume);

  return (
    <section id="projects" className="page-wrap section">
      <SectionHeader
        index="03"
        label={t("作品", "Work")}
        title={t("代表项目", "Selected projects")}
        lede={
          <RichText
            text={t(
              `**${projects.length} 个项目**，写清楚做了什么、怎么做、解决了什么问题。展开可查看完整的贡献清单。`,
              `**${projects.length} projects**, each with what was built, how, and which problem it solved. Expand any of them for the full list of contributions.`,
            )}
          />
        }
      />

      <ol className="ledger">
        {projects.map((p) => (
          <Reveal as="li" key={p.anchor} id={p.anchor} className="ledger-row scroll-mt-24">
            {/* 手机上序号、公司、时间排成一行，省出纵向空间；桌面恢复左栏竖排 */}
            <div className="ledger-aside flex flex-wrap items-baseline gap-x-3 gap-y-1 md:block">
              <p className="numeral">{String(p.index + 1).padStart(2, "0")}</p>
              <p className="text-ink-soft md:mt-3">{p.company}</p>
              <p className="tabular">{p.period}</p>
              {p.highlight && <p className="status-mark md:mt-2">{t("主线", "Featured")}</p>}
            </div>

            <div className="min-w-0">
              <h3 className="item-title">{p.name}</h3>
              <RichLines text={p.summary} className="point-list item-body mt-4" />

              <ol className="flow mt-5" aria-label={t("业务链路", "Flow")}>
                {p.flow.map((step, k) => (
                  <li key={k}>{step}</li>
                ))}
              </ol>

              <details className="fold mt-7" open={p.index === 0 || undefined}>
                <summary>
                  <span>
                    {t(
                      `关键贡献 · ${p.contributions.length} 项`,
                      `Key contributions · ${p.contributions.length}`,
                    )}
                  </span>
                  <span aria-hidden className="fold-icon" />
                </summary>
                <ul className="ink-list pb-4">
                  {p.contributions.map((c, k) => (
                    <li key={k}>
                      <RichText text={c} />
                    </li>
                  ))}
                </ul>
              </details>

              <ul className="stack-line mt-5" aria-label={t("技术栈", "Tech stack")}>
                {p.stack.map((s, k) => (
                  <li key={k}>{s}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
