import { Suspense } from "react";
import { GitHubPanel } from "@/components/sections/GitHubPanel";
import { Guestbook } from "@/components/sections/Guestbook";
import { LocalizedText } from "@/components/providers/LanguageProvider";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** 留言簿：访客计数 + 留言墙 + GitHub 活跃（GitHub 用 Suspense 流式，慢 / 未配置不阻塞整段）。 */
export function DataPanel() {
  return (
    <section id="panel" className="page-wrap section">
      <SectionHeader
        index="07"
        label={<LocalizedText zh="留言簿" en="Guestbook" />}
        title={<LocalizedText zh="留下一句话" en="Leave a note" />}
        lede={
          <LocalizedText
            zh="留言与访客计数由 Next.js Route Handlers + Prisma / SQLite 驱动，留言经审核后展示。"
            en="Notes and visitor counts are powered by Next.js Route Handlers with Prisma and SQLite. Notes appear after moderation."
          />
        }
      />

      <div className="panel-grid grid grid-cols-1 gap-12 md:grid-cols-2">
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
    <div className="border-t border-rule pt-6">
      <div className="h-5 w-24 animate-pulse rounded bg-paper-sunk" />
      <div className="mt-5 grid grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded bg-paper-sunk" />
        ))}
      </div>
    </div>
  );
}
