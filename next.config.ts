import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 为阿里云 ECS + PM2 部署准备：产出最小化 standalone server
  output: "standalone",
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
  // @ts-expect-error - rewrites is valid in NextConfig but type may not include it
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
