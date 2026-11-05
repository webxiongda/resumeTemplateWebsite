import { resume } from "@/content/resume";

/**
 * GitHub 公开数据。
 * 用户名优先取 GITHUB_USERNAME，其次取简历里的 profile.github；两者都为空时返回 null，
 * 调用方据此隐藏整个面板。用 Next.js revalidate 缓存，避免触发 API 限流。
 */
export type GitHubStats = {
  username: string;
  name: string | null;
  bio: string | null;
  followers: number;
  publicRepos: number;
  topLanguages: { name: string; count: number }[];
  totalStars: number;
};

export async function getGitHubStats(): Promise<GitHubStats | null> {
  const username =
    process.env.GITHUB_USERNAME?.trim() || resume.profile.github.trim();
  if (!username) return null;

  const headers: HeadersInit = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const userRes = await fetch(`https://api.github.com/users/${username}`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!userRes.ok) throw new Error(`github user ${userRes.status}`);
    const user = await userRes.json();

    const reposRes = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
      { headers, next: { revalidate: 3600 } },
    );
    const repos: Array<{ language: string | null; stargazers_count: number }> =
      reposRes.ok ? await reposRes.json() : [];

    const langCount = new Map<string, number>();
    let totalStars = 0;
    for (const repo of repos) {
      totalStars += repo.stargazers_count ?? 0;
      if (repo.language) {
        langCount.set(repo.language, (langCount.get(repo.language) ?? 0) + 1);
      }
    }
    const topLanguages = [...langCount.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      username,
      name: user.name ?? null,
      bio: user.bio ?? null,
      followers: user.followers ?? 0,
      publicRepos: user.public_repos ?? 0,
      topLanguages,
      totalStars,
    };
  } catch (err) {
    console.error("[github] fetch failed:", err);
    return null;
  }
}
