import { getGitHubStats } from "@/lib/github";
import { LocalizedText } from "@/components/providers/LanguageProvider";

/** GITHUB_USERNAME 未配置或拉取失败时返回 null，整块面板自动隐藏。 */
export async function GitHubPanel() {
  const stats = await getGitHubStats();
  if (!stats) return null;

  const maxCount = Math.max(1, ...stats.topLanguages.map((l) => l.count));

  return (
    <div className="border-t border-rule pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="item-title">
          <LocalizedText zh="GitHub 活跃" en="GitHub Activity" />
        </h3>
        <a
          href={`https://github.com/${stats.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-link text-[14px]"
        >
          @{stats.username}
        </a>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-6">
        <Metric label={<LocalizedText zh="仓库" en="Repos" />} value={stats.publicRepos} />
        <Metric label="Stars" value={stats.totalStars} />
        <Metric label="Followers" value={stats.followers} />
      </dl>

      {stats.topLanguages.length > 0 && (
        <div className="mt-8 space-y-3">
          <p className="text-[14px] text-ink-faint">
            <LocalizedText zh="主要语言" en="Top languages" />
          </p>
          {stats.topLanguages.map((l) => (
            <div key={l.name} className="flex items-center gap-4">
              <span className="w-28 shrink-0 text-[15px] text-ink">{l.name}</span>
              <div className="h-px flex-1 bg-rule">
                <div className="h-px bg-brand" style={{ width: `${(l.count / maxCount) * 100}%` }} />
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
    <div>
      <dt className="text-[13px] text-ink-faint">{label}</dt>
      <dd className="tabular mt-1 text-[1.75rem] leading-tight text-ink-strong">{value}</dd>
    </div>
  );
}
