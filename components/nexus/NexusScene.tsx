"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import type { NexusStationId } from "@/lib/nexus";
import { NexusWorld } from "./NexusWorld";

export function NexusScene({
  activeId,
  compact,
  onSelect,
}: {
  activeId: NexusStationId | null;
  compact: boolean;
  onSelect: (id: NexusStationId) => void;
}) {
  const reduced = useReducedMotionPref();

  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={compact ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 1.1, 14], fov: compact ? 58 : 48 }}
        gl={{ antialias: !compact, alpha: false, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <NexusWorld
            activeId={activeId}
            reduced={reduced}
            compact={compact}
            onSelect={onSelect}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
