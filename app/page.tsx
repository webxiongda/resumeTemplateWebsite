import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { SiteFooter } from "@/components/sections/SiteFooter";

// 阅读顺序：首屏（姓名、三个关键词、履历名片）→ 项目（痛点 / 难点 / 亮点）→ 联系
export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Projects />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
