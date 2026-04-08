// Threshold formula: floor(C * (K^n - 1))
// Dual-anchored: Level 50 = 100,000 DL, Level 150 = 10,000,000 DL
// Math: let x = K^50. Constraint ratio gives x^2+x+1=100 → x=(sqrt(397)-1)/2
// Key milestones: Lv10≈6.7K, Lv30≈33K, Lv50≈100K, Lv100≈1M, Lv150≈10M

const x50 = (Math.sqrt(397) - 1) / 2; // K^50 exactly satisfying both anchors
const K = Math.pow(x50, 1 / 50);
const C = 100_000 / (x50 - 1);

function threshold(n: number): number {
  return Math.floor(C * (Math.pow(K, n) - 1));
}

export const LEVEL_THRESHOLDS: number[] = [
  0, // level 0 placeholder
  ...Array.from({ length: 150 }, (_, i) => threshold(i + 1)),
];

export function getLevelForWagered(totalWagered: number): number {
  let level = 1;
  for (let i = 1; i <= 150; i++) {
    if (totalWagered >= LEVEL_THRESHOLDS[i]) level = i;
    else break;
  }
  return Math.min(level, 150);
}

export function getProgressPercent(totalWagered: number, level: number): number {
  if (level >= 150) return 100;
  const current = LEVEL_THRESHOLDS[level];
  const next = LEVEL_THRESHOLDS[level + 1];
  if (!next || next <= current) return 100;
  return Math.min(100, Math.floor(((totalWagered - current) / (next - current)) * 100));
}

export interface TierInfo {
  tier: number;
  requiredLevel: number;
  label: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  dailyMin: number;
  dailyMax: number;
}

export const TIERS: TierInfo[] = [
  { tier: 1,  requiredLevel: 10,  label: "Tier 1",  color: "#94a3b8", gradientFrom: "#334155", gradientTo: "#475569", dailyMin: 1,       dailyMax: 5        },
  { tier: 2,  requiredLevel: 20,  label: "Tier 2",  color: "#4ade80", gradientFrom: "#14532d", gradientTo: "#166534", dailyMin: 3,       dailyMax: 12       },
  { tier: 3,  requiredLevel: 30,  label: "Tier 3",  color: "#22d3ee", gradientFrom: "#164e63", gradientTo: "#155e75", dailyMin: 8,       dailyMax: 30       },
  { tier: 4,  requiredLevel: 40,  label: "Tier 4",  color: "#60a5fa", gradientFrom: "#1e3a8a", gradientTo: "#1e40af", dailyMin: 20,      dailyMax: 75       },
  { tier: 5,  requiredLevel: 50,  label: "Tier 5",  color: "#a78bfa", gradientFrom: "#3b0764", gradientTo: "#4c1d95", dailyMin: 50,      dailyMax: 200      },
  { tier: 6,  requiredLevel: 60,  label: "Tier 6",  color: "#f472b6", gradientFrom: "#500724", gradientTo: "#831843", dailyMin: 120,     dailyMax: 500      },
  { tier: 7,  requiredLevel: 70,  label: "Tier 7",  color: "#fb923c", gradientFrom: "#431407", gradientTo: "#7c2d12", dailyMin: 300,     dailyMax: 1200     },
  { tier: 8,  requiredLevel: 80,  label: "Tier 8",  color: "#fbbf24", gradientFrom: "#451a03", gradientTo: "#78350f", dailyMin: 750,     dailyMax: 3000     },
  { tier: 9,  requiredLevel: 90,  label: "Tier 9",  color: "#f87171", gradientFrom: "#450a0a", gradientTo: "#7f1d1d", dailyMin: 2000,    dailyMax: 8000     },
  { tier: 10, requiredLevel: 100, label: "Tier 10", color: "#e11d48", gradientFrom: "#4c0519", gradientTo: "#881337", dailyMin: 5000,    dailyMax: 20000    },
  { tier: 11, requiredLevel: 110, label: "Tier 11", color: "#c084fc", gradientFrom: "#2e1065", gradientTo: "#3b0764", dailyMin: 12000,   dailyMax: 50000    },
  { tier: 12, requiredLevel: 120, label: "Tier 12", color: "#67e8f9", gradientFrom: "#083344", gradientTo: "#164e63", dailyMin: 30000,   dailyMax: 120000   },
  { tier: 13, requiredLevel: 130, label: "Tier 13", color: "#fde68a", gradientFrom: "#422006", gradientTo: "#713f12", dailyMin: 75000,   dailyMax: 300000   },
  { tier: 14, requiredLevel: 140, label: "Tier 14", color: "#f9a8d4", gradientFrom: "#4a044e", gradientTo: "#6b21a8", dailyMin: 200000,  dailyMax: 800000   },
  { tier: 15, requiredLevel: 150, label: "Tier 15", color: "#ffffff", gradientFrom: "#0f0f1a", gradientTo: "#1e1e3a", dailyMin: 500000,  dailyMax: 2000000  },
];

export function getTierForLevel(level: number): TierInfo | null {
  const tiers = TIERS.filter((t) => level >= t.requiredLevel);
  return tiers.length ? tiers[tiers.length - 1] : null;
}

export function getUnlockedTiers(level: number): TierInfo[] {
  return TIERS.filter((t) => level >= t.requiredLevel);
}

// ── Monthly Rakeback ─────────────────────────────────────────────────────────
export const RAKEBACK_TIERS = [
  { minLoss: 0,       maxLoss: 100,     percent: 0,  label: "No Rakeback"   },
  { minLoss: 100,     maxLoss: 1000,    percent: 5,  label: "Bronze"        },
  { minLoss: 1000,    maxLoss: 5000,    percent: 8,  label: "Silver"        },
  { minLoss: 5000,    maxLoss: 25000,   percent: 12, label: "Gold"          },
  { minLoss: 25000,   maxLoss: 100000,  percent: 15, label: "Platinum"      },
  { minLoss: 100000,  maxLoss: Infinity, percent: 20, label: "Diamond"      },
];

export function getRakebackPercent(totalLoss: number): number {
  for (let i = RAKEBACK_TIERS.length - 1; i >= 0; i--) {
    if (totalLoss >= RAKEBACK_TIERS[i].minLoss) return RAKEBACK_TIERS[i].percent;
  }
  return 0;
}

export function getRakebackLabel(totalLoss: number): string {
  for (let i = RAKEBACK_TIERS.length - 1; i >= 0; i--) {
    if (totalLoss >= RAKEBACK_TIERS[i].minLoss) return RAKEBACK_TIERS[i].label;
  }
  return "No Rakeback";
}

export function canClaimMonthlyRakeback(lastClaim: Date | null): boolean {
  if (!lastClaim) return true;
  const now = new Date();
  return (
    lastClaim.getMonth() !== now.getMonth() ||
    lastClaim.getFullYear() !== now.getFullYear()
  );
}
