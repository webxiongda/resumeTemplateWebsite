"use client";

import { Reveal } from "@/components/effects/Reveal";
import { RichText } from "@/components/ui/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { projectAnchor } from "@/lib/projects";

/**
 * 履历：两栏账本式排版。左栏时间段与在职状态，右栏公司 / 职位 / 职责，
 * 末行列出该段经历的代表项目，链接到「作品」区对应条目。
 */
export function Timeline() {
  const { resume, t } = useLanguage();
  const { experience } = resume;
  const { yearsOfExperience } = resume.profile;

  // 每段经历的第一个项目在作品列表里的序号（作品区按经历顺序拍平）
  const firstProjectIndex = experience.map((_, i) =>
    experience.slice(0, i).reduce((sum, e) => sum + e.projects.length, 0),
  );

  return (
    <section id="timeline" className="page-wrap section">
      <SectionHeader
        index="02"
        label={t("履历", "Career")}
        title={t("从中后台到 C\u00a0端，再到 AI\u00a0Agent 与交付", "From admin systems to consumer apps, and on to AI\u00a0agents and delivery")}
        lede={
          <RichText
            text={t(
              `**${yearsOfExperience} 研发经历**，横跨水利数据、政务热线与出行换电，近两年把 **AI Agent 工作流与任务部署**带进真实的研发流程。做的始终是同一件事：把复杂的业务，做成**稳定可用、能交付**的东西。`,
              `**${yearsOfExperience}** across water data, government hotlines, and battery-swap mobility, and for the past two years, bringing **AI agent workflows and task deployment** into real engineering. The job has always been the same: turn complex business into something **stable, usable, and deliverable**.`,
            )}
          />
        }
      />

      <ol className="ledger">
        {experience.map((exp, i) => (
          <Reveal as="li" key={i} className="ledger-row">
            <div className="ledger-aside flex flex-row flex-wrap items-baseline gap-x-4 gap-y-1 md:flex-col">
              <p className="tabular text-[15px] text-ink-soft">{exp.period}</p>
              {exp.highlight && <p className="status-mark">{t("现任", "Current")}</p>}
            </div>

            <div>
              <h3 className="item-title">{exp.company}</h3>
              <p className="item-sub mt-1">{exp.role}</p>
              <p className="item-body mt-5">
                <RichText text={exp.focus} />
              </p>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[15px]">
                <span className="text-ink-faint">{t("代表项目", "Key projects")}</span>
                {exp.projects.map((p, k) => (
                  <a
                    key={k}
                    href={`#${projectAnchor(firstProjectIndex[i]! + k)}`}
                    className="ink-link"
                  >
                    {p.name}
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
