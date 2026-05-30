export type NexusStationId =
  | "profile"
  | "skills"
  | "career"
  | "projects"
  | "data"
  | "ai"
  | "contact";

export type NexusStation = {
  id: NexusStationId;
  code: string;
  label: string;
  description: string;
  position: readonly [number, number, number];
  color: string;
};

export const NEXUS_STATIONS: readonly NexusStation[] = [
  {
    id: "profile",
    code: "01",
    label: "个人简介",
    description: "身份档案与技术方向",
    position: [-5.6, 2.4, -1.4],
    color: "#818cf8",
  },
  {
    id: "skills",
    code: "02",
    label: "技能矩阵",
    description: "多端技术能力矩阵",
    position: [5.8, 2.1, -1.8],
    color: "#22d3ee",
  },
  {
    id: "career",
    code: "03",
    label: "职业轨迹",
    description: "五年研发轨迹",
    position: [-6.2, -1.8, -0.8],
    color: "#a78bfa",
  },
  {
    id: "projects",
    code: "04",
    label: "代表项目",
    description: "代表项目实验舱",
    position: [6.4, -1.7, -0.5],
    color: "#f472b6",
  },
  {
    id: "data",
    code: "05",
    label: "实时数据",
    description: "实时访客与留言墙",
    position: [-3.5, -4.5, -2.3],
    color: "#34d399",
  },
  {
    id: "ai",
    code: "06",
    label: "问问 AI",
    description: "AI 简历问答终端",
    position: [0, 5, -2.8],
    color: "#fbbf24",
  },
  {
    id: "contact",
    code: "07",
    label: "联系我",
    description: "建立通讯连接",
    position: [3.8, -4.3, -2.5],
    color: "#fb7185",
  },
] as const;

export const NEXUS_STATION_MAP = new Map(
  NEXUS_STATIONS.map((station) => [station.id, station]),
);
