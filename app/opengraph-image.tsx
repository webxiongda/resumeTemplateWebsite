import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resume } from "@/content/resume";

const { name, titles, location, yearsOfExperience, tagline } = resume.profile;

export const alt = `${name} · ${titles[0]} · ${titles[1]}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 「纸与墨」配色，与 app/globals.css 亮色 token 一致
const PAPER = "#fbfaf6";
const RULE = "#e6e3d9";
const INK = "#1f4566";
const INK_STRONG = "#2f2e2b";
const INK_SOFT = "#54524c";
const INK_FAINT = "#6f6d65";
const SEAL = "#b13e29";
const SEAL_INK = "#fbf6ee";

// 字体子集：Noto Serif SC 500，只含本图用到的字形（随仓库走，构建 / 运行都无需联网）。
// 改了姓名 / 城市 / 年限 / 前两个 titles / tagline 后，在仓库根目录重新生成：
//   TEXT=$(node -e 'import("./content/resume.ts").then(({resume:{profile:p}})=>process.stdout.write(encodeURIComponent(`${p.location} · ${p.yearsOfExperience}${p.name}熊阔彪印${p.titles[0]} · ${p.titles[1]}${p.tagline}`)))')
//   URL=$(curl -s "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@500&text=$TEXT" | grep -o 'https://[^)]*')
//   curl -s "$URL" -o assets/noto-serif-sc-og.ttf
export default async function Image() {
  const font = await readFile(join(process.cwd(), "assets/noto-serif-sc-og.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          backgroundColor: PAPER,
          color: INK,
          fontFamily: "Noto Serif SC",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: INK_FAINT }}>
          {`${location} · ${yearsOfExperience}`}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ fontSize: 148, letterSpacing: 10, color: INK_STRONG, lineHeight: 1 }}>
              {name}
            </div>
            {/* 白文名章：左列「彪印」、右列「熊阔」（Satori 不支持竖排，用两列 flex 摆出右起顺序） */}
            <div
              style={{
                display: "flex",
                marginLeft: 36,
                width: 104,
                height: 104,
                padding: 12,
                borderRadius: 6,
                backgroundColor: SEAL,
                color: SEAL_INK,
                fontSize: 34,
                lineHeight: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: "100%",
                  height: "100%",
                  border: `2px solid ${SEAL_INK}`,
                  borderRadius: 3,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", marginRight: 2 }}>
                  <span>彪</span>
                  <span>印</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span>熊</span>
                  <span>阔</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 44, color: INK }}>
            {`${titles[0]} · ${titles[1]}`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            paddingTop: 26,
            borderTop: `1px solid ${RULE}`,
            fontSize: 24,
            lineHeight: 1.6,
            color: INK_SOFT,
          }}
        >
          {tagline}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Noto Serif SC", data: font, weight: 500, style: "normal" }],
    },
  );
}
