/** 项目区每个项目的锚点 id：project-01、project-02……（按 resume.projects 的顺序，中英文一致） */
export function projectAnchor(index: number): string {
  return `project-${String(index + 1).padStart(2, "0")}`;
}
