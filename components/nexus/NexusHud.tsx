"use client";

import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";
import { About } from "@/components/sections/About";
import { Chat } from "@/components/sections/Chat";
import { Contact } from "@/components/sections/Contact";
import { Guestbook } from "@/components/sections/Guestbook";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Timeline } from "@/components/sections/Timeline";
import { NEXUS_STATIONS, type NexusStationId } from "@/lib/nexus";

export function NexusHud({
  activeId,
  onClose,
  onStep,
  contentRef,
}: {
  activeId: NexusStationId | null;
  onClose: () => void;
  onStep: (direction: -1 | 1) => void;
  contentRef: RefObject<HTMLDivElement | null>;
}) {
  const station = NEXUS_STATIONS.find((item) => item.id === activeId);

  return (
    <AnimatePresence>
      {station && (
        <motion.aside
          key={station.id}
          initial={{ opacity: 0, x: 56, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 44, scale: 0.98 }}
          transition={{ duration: 0.38, ease: "easeOut" }}
          className="nexus-hud"
        >
          <div className="nexus-hud__header">
            <div>
              <p className="nexus-kicker">
                节点 {station.code}
                {" // 已连接"}
              </p>
              <h2>{station.label}</h2>
              <p>{station.description}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="返回 Nexus 核心">
              ×
            </button>
          </div>
          <div ref={contentRef} className="nexus-hud__content">
            <HudContent id={station.id} />
          </div>
          <div className="nexus-hud__footer">
            <button type="button" onClick={() => onStep(-1)}>← 上一页</button>
            <button type="button" onClick={() => onStep(1)}>下一页 →</button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function HudContent({ id }: { id: NexusStationId }) {
  if (id === "profile") return <About />;
  if (id === "skills") return <Skills />;
  if (id === "career") return <Timeline />;
  if (id === "projects") return <Projects />;
  if (id === "data") return <Guestbook />;
  if (id === "ai") return <Chat />;
  return <Contact />;
}
