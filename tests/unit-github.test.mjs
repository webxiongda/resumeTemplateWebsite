import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { getGitHubStats } from "../lib/github.ts";

const REAL_FETCH = globalThis.fetch;
const SAVED_ENV = {
  username: process.env.GITHUB_USERNAME,
  token: process.env.GITHUB_TOKEN,
};

/** 每个用例独立 mock fetch / env，结束后恢复，避免污染其它测试文件。 */
function isolate(t) {
  t.after(() => {
    globalThis.fetch = REAL_FETCH;
    if (SAVED_ENV.username === undefined) delete process.env.GITHUB_USERNAME;
    else process.env.GITHUB_USERNAME = SAVED_ENV.username;
    if (SAVED_ENV.token === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = SAVED_ENV.token;
  });
}

const jsonResponse = (data, ok = true) => ({
  ok,
  json: async () => data,
});

describe("lib/github · getGitHubStats", () => {
  test("未配置用户名时返回 null，且不请求上游", async (t) => {
    isolate(t);
    process.env.GITHUB_USERNAME = "";
    delete process.env.GITHUB_TOKEN;
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      throw new Error("不应发起请求");
    };

    assert.equal(await getGitHubStats(), null);
    assert.equal(called, false);
  });

  test("聚合语言 Top5 降序、星标总数与用户资料", async (t) => {
    isolate(t);
    process.env.GITHUB_USERNAME = "  testuser  ";
    delete process.env.GITHUB_TOKEN;
    const calls = [];
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), init });
      if (String(url).includes("/repos")) {
        return jsonResponse([
          { language: "TypeScript", stargazers_count: 10 },
          { language: "TypeScript", stargazers_count: 5 },
          { language: "Rust", stargazers_count: 3 },
          { language: "Go", stargazers_count: 1 },
          { language: "Python", stargazers_count: 1 },
          { language: "Shell", stargazers_count: 1 },
          { language: null, stargazers_count: 100 },
        ]);
      }
      return jsonResponse({
        name: "Test User",
        bio: null,
        followers: 42,
        public_repos: 7,
      });
    };

    const stats = await getGitHubStats();
    assert.equal(stats.username, "testuser");
    assert.equal(stats.name, "Test User");
    assert.equal(stats.bio, null);
    assert.equal(stats.followers, 42);
    assert.equal(stats.publicRepos, 7);
    assert.equal(stats.totalStars, 121);
    assert.equal(stats.topLanguages.length, 5);
    assert.deepEqual(stats.topLanguages[0], { name: "TypeScript", count: 2 });
    assert.ok(
      stats.topLanguages.every((l, i, arr) => i === 0 || arr[i - 1].count >= l.count),
    );
    assert.equal(calls.length, 2);
    assert.equal(calls[0].init.next.revalidate, 3600);
    assert.equal(calls[0].init.headers.Accept, "application/vnd.github+json");
  });

  test("配置 token 时携带 Authorization 头，且仍走正常聚合分支", async (t) => {
    isolate(t);
    process.env.GITHUB_USERNAME = "testuser";
    process.env.GITHUB_TOKEN = "ghp_test_token";
    let auth;
    globalThis.fetch = async (url, init) => {
      if (String(url).includes("/repos")) return jsonResponse([]);
      auth ??= init.headers.Authorization;
      return jsonResponse({ name: null, followers: 0, public_repos: 0 });
    };

    const stats = await getGitHubStats();
    assert.equal(auth, "Bearer ghp_test_token");
    assert.notEqual(stats, null, "不应因 mock 数据形状错误而走异常降级");
    assert.deepEqual(stats.topLanguages, []);
    assert.equal(stats.totalStars, 0);
  });

  test("repos 接口失败时仍返回用户资料，语言列表为空", async (t) => {
    isolate(t);
    process.env.GITHUB_USERNAME = "testuser";
    globalThis.fetch = async (url) =>
      String(url).includes("/repos")
        ? jsonResponse([], false)
        : jsonResponse({ name: "T", followers: 1, public_repos: 0 });

    const stats = await getGitHubStats();
    assert.equal(stats.followers, 1);
    assert.deepEqual(stats.topLanguages, []);
    assert.equal(stats.totalStars, 0);
  });

  test("上游异常时优雅降级返回 null，不抛出", async (t) => {
    isolate(t);
    t.mock.method(console, "error", () => {});
    process.env.GITHUB_USERNAME = "testuser";
    globalThis.fetch = async () => {
      throw new Error("network down");
    };

    assert.equal(await getGitHubStats(), null);
  });
});
