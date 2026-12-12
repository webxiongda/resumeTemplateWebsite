import type { Resume } from "@/content/resume";

/** 作品区每个项目的锚点 id：project-01、project-02……（履历区据此链接到对应项目） */
export function projectAnchor(index: number): string {
  return `project-${String(index + 1).padStart(2, "0")}`;
}

/**
 * 把「经历 → 项目」拍平成作品列表，保留所属公司、时间段与是否主线。
 * 顺序与 experience 一致（新 → 旧），序号与锚点在中英文之间保持稳定。
 */
export function flattenProjects(resume: Resume) {
  return resume.experience.flatMap((exp) =>
    exp.projects.map((project) => ({
      ...project,
      company: exp.company,
      period: exp.period,
      highlight: exp.highlight,
    })),
  ).map((project, index) => ({ ...project, index, anchor: projectAnchor(index) }));
}

export type FlatProject = ReturnType<typeof flattenProjects>[number];
