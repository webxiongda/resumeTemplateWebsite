import { getGitHubStats } from "@/lib/github";
import { LocalizedText } from "@/components/providers/LanguageProvider";

/** GITHUB_USERNAME 未配置或拉取失败时返回 null，整块面板自动隐藏。 */
export async function GitHubPanel() {
  const stats = await getGitHubStats();
  if (!stats) return null;

  const maxCount = Math.max(1, ...stats.topLanguages.map((l) => l.count));

  return (
    <div className="surface-card rounded-2xl border border-border bg-bg-elevated/50 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-fg">
          <LocalizedText zh="GitHub 活跃" en="GitHub Activity" />
        </h3>
        <a
          href={`https://github.com/${stats.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-xs text-accent transition-colors hover:text-accent-glow"
        >
          @{stats.username}
        </a>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <Metric label={<LocalizedText zh="仓库" en="Repos" />} value={stats.publicRepos} />
        <Metric label="Stars" value={stats.totalStars} />
        <Metric label="Followers" value={stats.followers} />
      </div>

      {stats.topLanguages.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-xs text-fg-muted">
            <LocalizedText zh="主要语言" en="Top languages" />
          </p>
          {stats.topLanguages.map((l) => (
            <div key={l.name} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-fg">{l.name}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--aurora-2),var(--aurora-1),var(--aurora-3))]"
                  style={{ width: `${(l.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: React.ReactNode; value: number }) {
  return (
    <div className="rounded-xl bg-bg p-3">
      <div className="font-mono text-xl font-semibold text-accent-glow">
        {value}
      </div>
      <div className="mt-1 text-[11px] text-fg-muted">{label}</div>
    </div>
  );
}
