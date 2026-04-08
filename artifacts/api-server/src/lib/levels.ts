export interface LevelInfo {
  level: number;
  label: string;
  minWagered: number;
  nextWagered: number | null;
  color: string;
  dailyMin: number;
  dailyMax: number;
}

export const LEVELS: LevelInfo[] = [
  { level: 1,  label: "Newcomer",   minWagered: 0,         nextWagered: 100,       color: "#9ca3af", dailyMin: 0.5,    dailyMax: 2      },
  { level: 2,  label: "Beginner",   minWagered: 100,       nextWagered: 500,       color: "#4ade80", dailyMin: 2,      dailyMax: 8      },
  { level: 3,  label: "Player",     minWagered: 500,       nextWagered: 1500,      color: "#22d3ee", dailyMin: 5,      dailyMax: 20     },
  { level: 4,  label: "Veteran",    minWagered: 1500,      nextWagered: 5000,      color: "#60a5fa", dailyMin: 15,     dailyMax: 50     },
  { level: 5,  label: "Expert",     minWagered: 5000,      nextWagered: 15000,     color: "#a78bfa", dailyMin: 40,     dailyMax: 150    },
  { level: 6,  label: "Elite",      minWagered: 15000,     nextWagered: 50000,     color: "#f472b6", dailyMin: 100,    dailyMax: 400    },
  { level: 7,  label: "Master",     minWagered: 50000,     nextWagered: 150000,    color: "#fb923c", dailyMin: 250,    dailyMax: 1000   },
  { level: 8,  label: "Legend",     minWagered: 150000,    nextWagered: 500000,    color: "#fbbf24", dailyMin: 500,    dailyMax: 2500   },
  { level: 9,  label: "Mythic",     minWagered: 500000,    nextWagered: 1000000,   color: "#f87171", dailyMin: 1000,   dailyMax: 5000   },
  { level: 10, label: "Godlike",    minWagered: 1000000,   nextWagered: null,      color: "#e11d48", dailyMin: 2000,   dailyMax: 10000  },
];

export function getLevelForWagered(totalWagered: number): number {
  let level = 1;
  for (const l of LEVELS) {
    if (totalWagered >= l.minWagered) level = l.level;
    else break;
  }
  return level;
}

export function getLevelInfo(level: number): LevelInfo {
  return LEVELS.find((l) => l.level === level) ?? LEVELS[0];
}

export function getProgressPercent(totalWagered: number, level: number): number {
  const info = getLevelInfo(level);
  if (!info.nextWagered) return 100;
  const progress = totalWagered - info.minWagered;
  const range = info.nextWagered - info.minWagered;
  return Math.min(100, Math.floor((progress / range) * 100));
}
