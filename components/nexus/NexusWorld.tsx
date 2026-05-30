"use client";

import { useMemo, useRef } from "react";
import { Float, Grid, Line, OrbitControls, Stars, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { NEXUS_STATIONS, type NexusStationId } from "@/lib/nexus";

type Props = {
  activeId: NexusStationId | null;
  reduced: boolean;
  compact: boolean;
  onSelect: (id: NexusStationId) => void;
};

const ORIGIN = new THREE.Vector3(0, 0, 0);

export function NexusWorld({ activeId, reduced, compact, onSelect }: Props) {
  return (
    <>
      <color attach="background" args={["#03030a"]} />
      <fog attach="fog" args={["#03030a", 12, 34]} />
      <ambientLight intensity={0.3} />
      <pointLight color="#818cf8" intensity={compact ? 35 : 52} distance={24} />
      <pointLight position={[7, 5, 4]} color="#22d3ee" intensity={18} distance={20} />
      <CameraFlight activeId={activeId} reduced={reduced} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minDistance={7}
        maxDistance={18}
        autoRotate={!reduced && activeId === null}
        autoRotateSpeed={0.35}
      />
      <Stars
        radius={45}
        depth={28}
        count={compact ? 900 : 2200}
        factor={3}
        saturation={0.4}
        fade
        speed={reduced ? 0 : 0.35}
      />
      <Grid
        position={[0, -5.4, 0]}
        args={[36, 36]}
        cellSize={0.7}
        cellThickness={0.45}
        cellColor="#312e81"
        sectionSize={4.2}
        sectionThickness={0.9}
        sectionColor="#4f46e5"
        fadeDistance={28}
        fadeStrength={1.2}
        infiniteGrid
      />
      <EnergyCore reduced={reduced} />
      {NEXUS_STATIONS.map((station) => (
        <group key={station.id}>
          <Line
            points={[[0, 0, 0], station.position]}
            color={station.color}
            lineWidth={activeId === station.id ? 1.8 : 0.65}
            transparent
            opacity={activeId === station.id ? 0.95 : 0.25}
          />
          <StationNode
            station={station}
            active={activeId === station.id}
            reduced={reduced}
            onSelect={onSelect}
          />
        </group>
      ))}
      <DataFragments compact={compact} reduced={reduced} />
    </>
  );
}

function CameraFlight({
  activeId,
  reduced,
}: {
  activeId: NexusStationId | null;
  reduced: boolean;
}) {
  const { camera } = useThree();
  const lookAt = useRef(new THREE.Vector3());

  useFrame(() => {
    const station = NEXUS_STATIONS.find((item) => item.id === activeId);
    const target = station
      ? new THREE.Vector3(...station.position).multiplyScalar(0.44)
      : ORIGIN;
    const destination = station
      ? new THREE.Vector3(...station.position).multiplyScalar(0.86).add(new THREE.Vector3(0, 0.6, 8.4))
      : new THREE.Vector3(0, 1.1, 14);
    const amount = reduced ? 1 : 0.045;
    camera.position.lerp(destination, amount);
    lookAt.current.lerp(target, amount);
    camera.lookAt(lookAt.current);
  });

  return null;
}

function EnergyCore({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y += delta * 0.3;
    ref.current.rotation.x += delta * 0.08;
  });

  return (
    <group ref={ref}>
      <Float speed={reduced ? 0 : 1.5} rotationIntensity={0.22} floatIntensity={0.5}>
        <mesh>
          <icosahedronGeometry args={[1.45, 2]} />
          <meshStandardMaterial color="#4338ca" emissive="#6366f1" emissiveIntensity={2.6} wireframe />
        </mesh>
        <mesh scale={0.72}>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshStandardMaterial color="#c4b5fd" emissive="#818cf8" emissiveIntensity={2.2} />
        </mesh>
      </Float>
      <OrbitalRing scale={2.2} rotation={[Math.PI / 2.4, 0.2, 0]} />
      <OrbitalRing scale={2.7} rotation={[0.3, Math.PI / 2, 0.4]} />
      <OrbitalRing scale={3.2} rotation={[Math.PI / 2, 0, 0.6]} />
    </group>
  );
}

function OrbitalRing({
  scale,
  rotation,
}: {
  scale: number;
  rotation: [number, number, number];
}) {
  return (
    <mesh scale={scale} rotation={rotation}>
      <torusGeometry args={[1, 0.012, 8, 120]} />
      <meshBasicMaterial color="#818cf8" transparent opacity={0.42} />
    </mesh>
  );
}

function StationNode({
  station,
  active,
  reduced,
  onSelect,
}: {
  station: (typeof NEXUS_STATIONS)[number];
  active: boolean;
  reduced: boolean;
  onSelect: (id: NexusStationId) => void;
}) {
  return (
    <Float speed={reduced ? 0 : 1.8} floatIntensity={active ? 0.45 : 0.22}>
      <group position={station.position}>
        <mesh
          onClick={(event) => {
            event.stopPropagation();
            onSelect(station.id);
          }}
          onPointerEnter={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerLeave={() => {
            document.body.style.cursor = "";
          }}
          scale={active ? 1.28 : 1}
        >
          <octahedronGeometry args={[0.66, 0]} />
          <meshStandardMaterial
            color={station.color}
            emissive={station.color}
            emissiveIntensity={active ? 3.2 : 1.25}
            wireframe={!active}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[active ? 1.05 : 0.9, 0.025, 6, 64]} />
          <meshBasicMaterial color={station.color} transparent opacity={active ? 0.95 : 0.45} />
        </mesh>
        <Text
          position={[0, -1.35, 0]}
          fontSize={0.28}
          letterSpacing={0.12}
          color={active ? "#ffffff" : station.color}
          anchorX="center"
          anchorY="middle"
        >
          {station.label}
        </Text>
      </group>
    </Float>
  );
}

function DataFragments({ compact, reduced }: { compact: boolean; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const fragments = useMemo(
    () =>
      Array.from({ length: compact ? 28 : 64 }, (_, index) => ({
        key: index,
        position: [
          (seeded(index, 1) - 0.5) * 22,
          (seeded(index, 2) - 0.5) * 15,
          (seeded(index, 3) - 0.5) * 12,
        ] as [number, number, number],
        scale: 0.025 + seeded(index, 4) * 0.055,
      })),
    [compact],
  );

  useFrame((_, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y -= delta * 0.025;
  });

  return (
    <group ref={group}>
      {fragments.map((fragment) => (
        <mesh key={fragment.key} position={fragment.position} scale={fragment.scale}>
          <boxGeometry />
          <meshBasicMaterial color="#818cf8" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function seeded(index: number, salt: number) {
  const value = Math.sin(index * 93.17 + salt * 17.31) * 43758.5453;
  return value - Math.floor(value);
}
