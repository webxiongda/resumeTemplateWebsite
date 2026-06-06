import { About } from "@/components/sections/About";
import { Chat } from "@/components/sections/Chat";
import { Contact } from "@/components/sections/Contact";
import { DataPanel } from "@/components/sections/DataPanel";
import { Hero } from "@/components/sections/Hero";
import { Playground } from "@/components/sections/Playground";
import { Skills } from "@/components/sections/Skills";
import { Timeline } from "@/components/sections/Timeline";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Skills />
      <Timeline />
      <Playground />
      <DataPanel />
      <Chat />
      <Contact />
    </main>
  );
}
