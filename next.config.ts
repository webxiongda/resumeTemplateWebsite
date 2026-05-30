import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 为阿里云 ECS + PM2 部署准备：产出最小化 standalone server
  output: "standalone",
  // monorepo 下有多个 lockfile，显式锁定本应用为 Turbopack 根目录
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
