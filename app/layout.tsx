import type { Metadata } from "next";
import { Geist_Mono, Noto_Serif_SC, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { ReducedMotionProvider } from "@/components/providers/ReducedMotionProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { UiStoreHydrator } from "@/components/providers/UiStoreHydrator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { CommandPalette } from "@/components/terminal/CommandPalette";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MusicPlayer } from "@/components/ui/MusicPlayer";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { SectionNav } from "@/components/ui/SectionNav";
import { BootScreen } from "@/components/terminal/BootScreen";
import { resume } from "@/content/resume";

// 防止亮/暗主题闪烁：水合前先恢复用户显式选择的暗色主题
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

// 拉丁字形：Source Serif 4（与 Noto Serif SC 同源的 Adobe 衬线，带光学尺寸轴）
const serifLatin = Source_Serif_4({
  variable: "--font-serif-latin",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// 汉字：Noto Serif SC 可变字重（一套切片覆盖 400–600，避免三套静态字重各下一遍）。
// Google Fonts 按 unicode-range 切片，next/font 构建期自托管，浏览器只下载页面用到的切片；
// 切片很多，不做 preload，避免首屏抢带宽
const serifSC = Noto_Serif_SC({
  variable: "--font-serif-sc",
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const { name, titles, summary, location } = resume.profile;

const siteUrl = process.env.SITE_URL || "http://localhost:3000";

// JSON-LD 结构化数据（Person）——利于搜索引擎富结果
const personJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name,
  jobTitle: titles[0],
  description: summary,
  email: `mailto:${resume.profile.email}`,
  telephone: resume.profile.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: location,
    addressCountry: "CN",
  },
  url: siteUrl,
  knowsAbout: Object.values(resume.skills).flat(),
  worksFor: { "@type": "Organization", name: resume.experience[0].company },
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${name} · ${titles[0]}`,
    template: `%s · ${name}`,
  },
  description: summary,
  keywords: [
    name,
    "AI Agent 开发工程师",
    "FDE",
    "AI 交付工程师",
    "AI 应用开发",
    "Agent 工作流",
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "Spring Boot",
    "Taro",
    "多端合一",
    "鸿蒙",
    "LLM",
    "Agent",
    location,
  ],
  authors: [{ name }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    title: `${name} · ${titles.join(" / ")}`,
    description: summary,
    siteName: `${name} · 个人履历`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${name} · ${titles[0]}`,
    description: summary,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${serifLatin.variable} ${serifSC.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personJsonLd }}
        />
      </head>
      <body className="min-h-full">
        <TooltipProvider>
          <ReducedMotionProvider>
            <LanguageProvider>
              <UiStoreHydrator />
              <SmoothScroll />
              {/* 顶部胶囊导航：左侧署名 + 章节链接，右侧放音乐 / 主题 / 语言三个开关 */}
              <SectionNav>
                <MusicPlayer />
                <ThemeToggle />
                <LanguageToggle />
              </SectionNav>
              <BootScreen />
              {children}
              <CommandPalette />
            </LanguageProvider>
          </ReducedMotionProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
