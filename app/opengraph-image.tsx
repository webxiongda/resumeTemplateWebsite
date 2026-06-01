import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resume } from "@/content/resume";

const { name, titles, location, yearsOfExperience } = resume.profile;

export const alt = `${name} · ${titles[0]}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 字体子集（仅含本图所需字形，~7KB，随仓库走，构建/运行都无需联网）
// 重生成：见 README/部署说明里的 Google Fonts &text= 订阅命令
export default async function Image() {
  const font = await readFile(
    join(process.cwd(), "assets/noto-sc-subset.woff"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070710",
          color: "#e8e8f0",
          fontFamily: "Noto Sans SC",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "radial-gradient(ellipse at 50% 32%, rgba(99,102,241,0.4), transparent 62%)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 10, color: "#818cf8" }}>
            {`${location} · ${yearsOfExperience}经验`}
          </div>
          <div style={{ fontSize: 150, fontWeight: 700, marginTop: 6 }}>
            {name}
          </div>
          <div style={{ fontSize: 46, color: "#818cf8", marginTop: 4 }}>
            {titles[0]}
          </div>
          <div style={{ fontSize: 28, color: "#8a8a9a", marginTop: 30 }}>
            React · TypeScript · Taro · Next.js
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Noto Sans SC", data: font, weight: 700, style: "normal" },
      ],
    },
  );
}
