/**
 * Server-Timing 工具：后端把每段耗时写进响应头，前端（全栈实验室 / AI 执行轨迹）解析后可视化。
 * 规范：https://www.w3.org/TR/server-timing/
 * HTTP 头只能是 ByteString，name 只保留 token 字符、desc 只保留可打印 ASCII，避免中文导致 Headers 抛错。
 */

export type TimingEntry = { name: string; dur: number; desc?: string };

const round = (ms: number) => Math.round(ms * 100) / 100;

function sanitizeName(name: string): string {
  return name.replace(/[^A-Za-z0-9!#$%&'*+.^_`|~-]/g, "") || "step";
}

function sanitizeDesc(desc: string): string {
  // 只保留可打印 ASCII，再转义引号与反斜杠
  return desc
    .replace(/[^\x20-\x7e]/g, "")
    .trim()
    .replace(/[\\"]/g, (ch) => `\\${ch}`);
}

/** 序列化为 `db;dur=1.2;desc="Prisma", prompt;dur=0.3`。 */
export function formatServerTiming(entries: readonly TimingEntry[]): string {
  return entries
    .map(({ name, dur, desc }) => {
      const parts = [sanitizeName(name), `dur=${round(Math.max(0, dur))}`];
      const safeDesc = desc ? sanitizeDesc(desc) : "";
      if (safeDesc) parts.push(`desc="${safeDesc}"`);
      return parts.join(";");
    })
    .join(", ");
}

/** 解析 Server-Timing 头；缺失或格式不对的段落直接跳过，不抛错。 */
export function parseServerTiming(header: string | null | undefined): TimingEntry[] {
  if (!header) return [];
  const entries: TimingEntry[] = [];
  // 按逗号切段，但忽略引号内的逗号
  const metrics = header.match(/(?:[^,"]|"(?:\\.|[^"\\])*")+/g) ?? [];
  for (const metric of metrics) {
    const [rawName, ...params] = metric.split(";").map((p) => p.trim());
    if (!rawName) continue;
    const entry: TimingEntry = { name: rawName, dur: 0 };
    for (const param of params) {
      const eq = param.indexOf("=");
      if (eq < 0) continue;
      const key = param.slice(0, eq).trim().toLowerCase();
      const value = param.slice(eq + 1).trim();
      if (key === "dur") {
        const n = Number(value);
        if (Number.isFinite(n)) entry.dur = n;
      } else if (key === "desc") {
        entry.desc = value.startsWith('"')
          ? value.slice(1, -1).replace(/\\(.)/g, "$1")
          : value;
      }
    }
    entries.push(entry);
  }
  return entries;
}

/** 在 Route Handler 里逐段计时：`await timings.time("db", () => prisma...)`。 */
export function createTimings() {
  const entries: TimingEntry[] = [];
  return {
    entries,
    async time<T>(name: string, fn: () => T | Promise<T>, desc?: string): Promise<T> {
      const start = performance.now();
      try {
        return await fn();
      } finally {
        entries.push({ name, dur: round(performance.now() - start), desc });
      }
    },
    add(name: string, dur: number, desc?: string) {
      entries.push({ name, dur: round(dur), desc });
    },
    header: () => formatServerTiming(entries),
  };
}
