import React, { useEffect, useState, useRef, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../hooks/use-toast";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Loader2, TrendingDown, Gift, Zap } from "lucide-react";
import dlSrc from "@assets/dl_1775514218033.webp";

// ─── Types ────────────────────────────────────────────────────────────────────
interface TierStatus {
  tier: number;
  requiredLevel: number;
  label: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  dailyMin: number;
  dailyMax: number;
  unlocked: boolean;
  claimed: boolean;
}

interface MonthlyStatus {
  monthlyLoss: number;
  rakebackPercent: number;
  rakebackLabel: string;
  rakebackAmount: number;
  canClaim: boolean;
}

interface StatusData {
  level: number;
  progress: number;
  totalWagered: number;
  nextThreshold: number | null;
  tiers: TierStatus[];
  monthly: MonthlyStatus;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function fmtDl(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  if (v % 1 !== 0) return v.toFixed(1);
  return String(v);
}

function fmtWagered(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return String(Math.floor(v));
}

const RAKEBACK_COLORS: Record<string, string> = {
  "No Rakeback": "#6b7280",
  "Bronze":      "#cd7f32",
  "Silver":      "#a8a9ad",
  "Gold":        "#fbbf24",
  "Platinum":    "#60a5fa",
  "Diamond":     "#c084fc",
};

// ─── Tier Case Card ────────────────────────────────────────────────────────────
function TierCard({
  tier,
  onClaim,
  claiming,
}: {
  tier: TierStatus;
  onClaim: (t: number) => void;
  claiming: boolean;
}) {
  return (
    <div
      className="relative rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col"
      style={{
        background: `linear-gradient(135deg, ${tier.gradientFrom}, ${tier.gradientTo})`,
        borderColor: tier.unlocked ? `${tier.color}55` : "#1f2937",
        boxShadow: tier.unlocked && !tier.claimed
          ? `0 0 16px ${tier.color}33`
          : "none",
        opacity: tier.unlocked ? 1 : 0.55,
      }}
    >
      {/* Tier number badge */}
      <div className="absolute top-2 left-2 text-[10px] font-black px-1.5 py-0.5 rounded-md"
        style={{ background: `${tier.color}33`, color: tier.color, border: `1px solid ${tier.color}55` }}>
        {tier.label}
      </div>

      {/* Chest image area */}
      <div className="flex items-center justify-center pt-7 pb-2 px-3 relative">
        <div
          className="relative w-20 h-20 flex items-center justify-center"
          style={{
            filter: !tier.unlocked ? "grayscale(0.8) brightness(0.4)" : tier.claimed ? "brightness(0.6) saturate(0.5)" : "none",
          }}
        >
          <img
            src={`/chests/tier${tier.tier}.png`}
            alt={tier.label}
            className="w-full h-full object-contain drop-shadow-lg"
            style={{
              filter: tier.unlocked && !tier.claimed ? `drop-shadow(0 0 10px ${tier.color}88)` : "none",
            }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
              (e.currentTarget.nextSibling as HTMLElement).style.display = "flex";
            }}
          />
          <div
            className="absolute inset-0 items-center justify-center rounded-xl hidden"
            style={{ background: `${tier.color}22`, border: `1.5px solid ${tier.color}44` }}
          >
            {tier.claimed ? (
              <CheckCircle2 className="w-7 h-7" style={{ color: tier.color }} />
            ) : tier.unlocked ? (
              <Gift className="w-7 h-7" style={{ color: tier.color }} />
            ) : (
              <Lock className="w-5 h-5 text-gray-500" />
            )}
          </div>
        </div>
        {tier.claimed && (
          <div className="absolute top-1 right-1">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
          </div>
        )}
        {!tier.unlocked && (
          <div className="absolute inset-0 flex items-end justify-center pb-1">
            <Lock className="w-4 h-4 text-gray-500" />
          </div>
        )}
      </div>

      {/* Reward range */}
      <div className="text-center px-2 pb-1">
        <p className="text-[10px] text-gray-400 font-medium">Daily reward</p>
        <p className="text-xs font-bold flex items-center justify-center gap-0.5" style={{ color: tier.color }}>
          {fmtDl(tier.dailyMin)}
          <img src={dlSrc} alt="DL" width={11} height={11} style={{ imageRendering: "pixelated" }} />
          {" — "}
          {fmtDl(tier.dailyMax)}
          <img src={dlSrc} alt="DL" width={11} height={11} style={{ imageRendering: "pixelated" }} />
        </p>
      </div>

      {/* Footer */}
      <div className="mt-auto px-2 pb-3 pt-1">
        {!tier.unlocked ? (
          <p className="text-center text-[10px] text-gray-500 font-semibold">
            Requires Level {tier.requiredLevel}
          </p>
        ) : tier.claimed ? (
          <div className="text-center text-[10px] font-bold text-gray-400 bg-black/30 rounded-lg py-1.5">
            CLAIMED
          </div>
        ) : (
          <button
            onClick={() => onClaim(tier.tier)}
            disabled={claiming}
            className="w-full text-[11px] font-black py-1.5 rounded-lg transition-all active:scale-95 disabled:opacity-50"
            style={{
              background: `linear-gradient(135deg, ${tier.color}cc, ${tier.color}88)`,
              color: "#fff",
              boxShadow: `0 2px 8px ${tier.color}44`,
            }}
          >
            {claiming ? <Loader2 className="w-3 h-3 animate-spin mx-auto" /> : "OPEN"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DailyClaim() {
  const { user, token, updateUser } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [status, setStatus] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimingTier, setClaimingTier] = useState<number | null>(null);
  const [claimingAll, setClaimingAll] = useState(false);
  const [claimingMonthly, setClaimingMonthly] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/daily/status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      setStatus(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const handleClaimTier = async (tierNum: number) => {
    if (!token || claimingTier !== null) return;
    setClaimingTier(tierNum);
    try {
      const res = await fetch("/api/daily/claim-tier", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tier: tierNum }),
      });
      const data = await res.json();
      if (!res.ok) { toast({ title: data.error, variant: "destructive" }); return; }
      updateUser({ balance: data.newBalance });
      toast({ title: `+${fmtDl(data.reward)} DL from Tier ${data.tier}!` });
      await fetchStatus();
    } finally { setClaimingTier(null); }
  };

  const handleClaimAll = async () => {
    if (!token || claimingAll) return;
    setClaimingAll(true);
    try {
      const res = await fetch("/api/daily/claim-all", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) { toast({ title: data.error, variant: "destructive" }); return; }
      updateUser({ balance: data.newBalance });
      toast({ title: `+${fmtDl(data.totalReward)} DL claimed from ${data.claims.length} case${data.claims.length !== 1 ? "s" : ""}!` });
      await fetchStatus();
    } finally { setClaimingAll(false); }
  };

  const handleClaimMonthly = async () => {
    if (!token || claimingMonthly) return;
    setClaimingMonthly(true);
    try {
      const res = await fetch("/api/daily/claim-monthly", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) { toast({ title: data.error, variant: "destructive" }); return; }
      updateUser({ balance: data.newBalance });
      toast({ title: `+${fmtDl(data.amount)} DL monthly rakeback (${data.percent}%)!` });
      await fetchStatus();
    } finally { setClaimingMonthly(false); }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Please log in to claim rewards.</p>
      </div>
    );
  }

  if (loading || !status) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const { tiers, monthly } = status;
  const availableCount = tiers.filter((t) => t.unlocked && !t.claimed).length;
  const rakebackColor = RAKEBACK_COLORS[monthly.rakebackLabel] ?? "#a78bfa";

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/")}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-white hover:bg-card border border-transparent hover:border-border transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-white">Rewards</h1>
      </div>

      {/* Level Progress */}
      <div className="bg-card border border-border rounded-xl px-5 py-4 flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-base font-black border-2 shrink-0"
          style={{ borderColor: "#a78bfa", color: "#a78bfa", background: "#a78bfa18" }}
        >
          {status.level}
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="font-semibold text-white">Level {status.level}</span>
            {status.nextThreshold && (
              <span>{fmtWagered(status.totalWagered)} / {fmtWagered(status.nextThreshold)} DL wagered</span>
            )}
            {!status.nextThreshold && <span className="text-yellow-400 font-bold">MAX LEVEL</span>}
          </div>
          <div className="h-2 bg-[#12122a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${status.progress}%`, background: "linear-gradient(90deg, #a78bfa, #7c3aed)" }}
            />
          </div>
          {status.nextThreshold && (
            <p className="text-[10px] text-muted-foreground">
              {fmtWagered(status.nextThreshold - status.totalWagered)} DL more to reach Level {status.level + 1}
            </p>
          )}
        </div>
      </div>

      {/* Monthly Rakeback */}
      <div
        className="rounded-2xl border p-5 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #0f0f1a 0%, ${rakebackColor}18 100%)`,
          borderColor: `${rakebackColor}44`,
          boxShadow: monthly.canClaim && monthly.rakebackAmount > 0 ? `0 0 24px ${rakebackColor}33` : "none",
        }}
      >
        <div className="flex items-start gap-4 relative z-10">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${rakebackColor}22`, border: `1.5px solid ${rakebackColor}55` }}
          >
            <TrendingDown className="w-7 h-7" style={{ color: rakebackColor }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="font-black text-xl uppercase tracking-wide" style={{ color: rakebackColor }}>
                Monthly Rakeback
              </p>
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${rakebackColor}22`, color: rakebackColor }}
              >
                {monthly.rakebackLabel}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {monthly.rakebackPercent > 0
                ? `${monthly.rakebackPercent}% of your monthly losses returned`
                : "Lose 100+ DL this month to unlock rakeback"}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-xs text-muted-foreground">
                Lost this month:
                <span className="text-white font-bold ml-1">{fmtWagered(monthly.monthlyLoss)} DL</span>
              </span>
              {monthly.rakebackPercent > 0 && (
                <span className="text-xs text-muted-foreground">
                  → Rakeback:
                  <span className="font-bold ml-1 flex items-center inline-flex gap-0.5" style={{ color: rakebackColor }}>
                    {fmtDl(monthly.rakebackAmount)}
                    <img src={dlSrc} alt="DL" width={12} height={12} style={{ imageRendering: "pixelated", display: "inline-block" }} />
                  </span>
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleClaimMonthly}
            disabled={!monthly.canClaim || monthly.rakebackAmount <= 0 || claimingMonthly}
            className="shrink-0 px-5 py-2.5 rounded-xl font-black text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: monthly.canClaim && monthly.rakebackAmount > 0
                ? `linear-gradient(135deg, ${rakebackColor}, ${rakebackColor}aa)`
                : "#1f2937",
              color: "#fff",
              boxShadow: monthly.canClaim && monthly.rakebackAmount > 0 ? `0 4px 12px ${rakebackColor}44` : "none",
            }}
          >
            {claimingMonthly ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : monthly.canClaim ? (
              "CLAIM"
            ) : (
              "CLAIMED"
            )}
          </button>
        </div>
      </div>

      {/* Open All button */}
      {availableCount > 0 && (
        <button
          onClick={handleClaimAll}
          disabled={claimingAll}
          className="w-full py-3 rounded-xl font-black text-white text-sm transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg, #7c3aed, #a855f7)",
            boxShadow: "0 4px 16px rgba(168,85,247,0.35)",
          }}
        >
          {claimingAll ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Zap className="w-4 h-4" />
              OPEN ALL AVAILABLE CASES ({availableCount})
            </>
          )}
        </button>
      )}

      {/* Tier Cases Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {tiers.map((tier) => (
          <TierCard
            key={tier.tier}
            tier={tier}
            onClaim={handleClaimTier}
            claiming={claimingTier === tier.tier}
          />
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Tier cases reset daily at midnight. Level up by wagering more DL to unlock higher tiers.
        Monthly rakeback resets on the 1st of each month.
      </p>
    </div>
  );
}
