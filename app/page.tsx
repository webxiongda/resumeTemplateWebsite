import { About } from "@/components/sections/About";
import { Chat } from "@/components/sections/Chat";
import { Contact } from "@/components/sections/Contact";
import { DataPanel } from "@/components/sections/DataPanel";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { Skills } from "@/components/sections/Skills";
import { StackLab } from "@/components/sections/StackLab";
import { Timeline } from "@/components/sections/Timeline";

// 阅读顺序：首屏 → 关于 → 履历 → 作品 → 能力 → 实验室 → 问答 → 留言簿 → 联系
export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <About />
        <Timeline />
        <Projects />
        <Skills />
        <StackLab />
        <Chat />
        <DataPanel />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
