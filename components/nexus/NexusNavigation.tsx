"use client";

import { NEXUS_STATIONS, type NexusStationId } from "@/lib/nexus";

export function NexusNavigation({
  activeId,
  onSelect,
  onHome,
}: {
  activeId: NexusStationId | null;
  onSelect: (id: NexusStationId) => void;
  onHome: () => void;
}) {
  return (
    <>
      <aside className="nexus-nav" aria-label="Nexus 空间站导航">
        <button type="button" className="nexus-nav__home" onClick={onHome}>
          <span className="nexus-nav__pulse" />
          NEXUS 核心
        </button>
        <div className="nexus-nav__line" />
        {NEXUS_STATIONS.map((station) => (
          <button
            type="button"
            key={station.id}
            onClick={() => onSelect(station.id)}
            className={`nexus-nav__item ${activeId === station.id ? "is-active" : ""}`}
          >
            <span>{station.code}</span>
            <strong>{station.label}</strong>
          </button>
        ))}
      </aside>

      <nav className="nexus-mobile-nav" aria-label="手机端 Nexus 空间站导航">
        <button type="button" className={!activeId ? "is-active" : ""} onClick={onHome}>
          核心
        </button>
        {NEXUS_STATIONS.map((station) => (
          <button
            type="button"
            key={station.id}
            className={activeId === station.id ? "is-active" : ""}
            onClick={() => onSelect(station.id)}
          >
            {station.code}
          </button>
        ))}
      </nav>
    </>
  );
}
