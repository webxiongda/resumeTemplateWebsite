import { About } from "@/components/sections/About";
import { Chat } from "@/components/sections/Chat";
import { Contact } from "@/components/sections/Contact";
import { DataPanel } from "@/components/sections/DataPanel";
import { Hero } from "@/components/sections/Hero";
import { Playground } from "@/components/sections/Playground";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { StackLab } from "@/components/sections/StackLab";
import { Timeline } from "@/components/sections/Timeline";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Skills />
      <StackLab />
      <Timeline />
      <Playground />
      <Projects />
      <DataPanel />
      <Chat />
      <Contact />
    </main>
  );
}
