import { GitHubPanel } from "@/components/sections/GitHubPanel";
import { Guestbook } from "@/components/sections/Guestbook";

/** 数据面板：访客计数 + 留言墙 + GitHub 活跃（用户名为空则自动隐藏 GitHub 块）。 */
export async function DataPanel() {
  const github = await GitHubPanel();

  return (
    <section
      id="panel"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / 实时数据
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        这个站本身就是一个全栈作品
      </h2>
      <p className="mt-3 text-sm text-fg-muted">
        访客计数与留言墙由 Next.js API Routes + SQLite 驱动，留言带审核闭环。
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Guestbook />
        {github}
      </div>
    </section>
  );
}
