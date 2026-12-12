import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReducedMotionProvider } from "@/components/providers/ReducedMotionProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { UiStoreHydrator } from "@/components/providers/UiStoreHydrator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { CommandPalette } from "@/components/terminal/CommandPalette";
import { MagneticCursor } from "@/components/effects/MagneticCursor";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MusicPlayer } from "@/components/ui/MusicPlayer";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { SectionNav } from "@/components/ui/SectionNav";
import { BootScreen } from "@/components/terminal/BootScreen";
import { resume } from "@/content/resume";

// 防止亮/暗主题闪烁：水合前先恢复用户显式选择的暗色主题
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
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
    "AI 全栈工程师",
    "AI 应用开发工程师",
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
    siteName: `${name} 的个人技术品牌站`,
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personJsonLd }}
        />
      </head>
      <body className="min-h-full bg-bg text-fg">
        <TooltipProvider>
          <ReducedMotionProvider>
            <LanguageProvider>
              <UiStoreHydrator />
              <SmoothScroll />
              <MagneticCursor />
              <SectionNav />
              <div className="site-chrome fixed right-4 top-4 z-40 flex items-center gap-2">
                <MusicPlayer />
                <ThemeToggle />
                <LanguageToggle />
              </div>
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
