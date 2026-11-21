import { Suspense } from "react";
import { GitHubPanel } from "@/components/sections/GitHubPanel";
import { Guestbook } from "@/components/sections/Guestbook";
import { LocalizedText } from "@/components/providers/LanguageProvider";

/** 数据面板：访客计数 + 留言墙 + GitHub 活跃（GitHub 用 Suspense 流式，慢/未配置不阻塞整段）。 */
export function DataPanel() {
  return (
    <section
      id="panel"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / <LocalizedText zh="实时数据" en="Live data" />
      </p>
      <h2 className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        <LocalizedText
          zh="这个站本身就是一个全栈作品"
          en="This site is a full-stack project"
        />
      </h2>
      <p className="mt-3 text-sm text-fg-muted">
        <LocalizedText
          zh="访客计数与留言墙由 Next.js API Routes + SQLite 驱动，留言带审核闭环。"
          en="Visitor counts and the guestbook are powered by Next.js API Routes and SQLite, with a moderation workflow."
        />
      </p>

      <div className="panel-grid mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Guestbook />
        <Suspense fallback={<GitHubSkeleton />}>
          <GitHubPanel />
        </Suspense>
      </div>
    </section>
  );
}

function GitHubSkeleton() {
  return (
    <div className="surface-card rounded-2xl border border-border bg-bg-elevated/50 p-6">
      <div className="h-5 w-24 animate-pulse rounded bg-bg" />
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-bg" />
        ))}
      </div>
    </div>
  );
}
