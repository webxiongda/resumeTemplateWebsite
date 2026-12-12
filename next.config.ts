import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// 本机当前的局域网 IPv4（如 192.168.31.216）。手机用这个地址打开 dev server 时，
// Next.js 16 默认只信任 localhost，会拦截 HMR 等 dev 资源（403），页面停在未水合状态、下方内容一直是空白。
// 写死 IP 会在 DHCP 换地址后失效，所以每次启动 dev server 时按网卡实时读取；只放行本机地址，不用通配符。
function lanIPv4s(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && net.family === "IPv4" && !net.internal)
    .map((net) => net!.address);
}

const nextConfig: NextConfig = {
  allowedDevOrigins: lanIPv4s(),
  // 为阿里云 ECS + PM2 部署准备：产出最小化 standalone server
  output: "standalone",
  // 端到端测试用独立产物目录，避免与本地 dev server 的 .next 争用
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // monorepo 下有多个 lockfile，显式锁定本应用为 Turbopack 根目录
  turbopack: {
    root: __dirname,
  },
};

// ─── Java Backend Proxy ───────────────────────────────────────────
// Set USE_JAVA_BACKEND=true to proxy /api/* to the Java Spring Boot backend.
const useJavaBackend = process.env.USE_JAVA_BACKEND === "true";
const javaBackendUrl = process.env.JAVA_BACKEND_URL || "http://localhost:8080";

if (useJavaBackend) {
  nextConfig.rewrites = async () => ({
    beforeFiles: [
      {
        source: "/api/:path*",
        destination: `${javaBackendUrl}/api/:path*`,
      },
    ],
  });
}

export default nextConfig;
