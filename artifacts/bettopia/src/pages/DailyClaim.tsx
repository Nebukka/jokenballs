import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../hooks/use-toast";
import { useLocation } from "wouter";
import { Gift, Star, Clock, CheckCircle2, Loader2, TrendingUp, ArrowLeft } from "lucide-react";
import dlSrc from "@assets/dl_1775514218033.webp";

interface LevelInfo {
  level: number;
  label: string;
  minWagered: number;
  nextWagered: number | null;
  color: string;
  dailyMin: number;
  dailyMax: number;
}

interface DailyStatus {
  level: number;
  levelInfo: LevelInfo;
  progress: number;
  totalWagered: number;
  canClaim: boolean;
  msUntilNextClaim: number;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

function formatDl(val: number): string {
  if (val >= 1000) return `${(val / 1000).toFixed(0)}K`;
  if (val % 1 === 0) return String(val);
  return val.toFixed(1);
}

function formatWagered(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return String(Math.floor(val));
}

const LEVELS = [
  { level: 1,  label: "Newcomer",  minWagered: 0,       nextWagered: 100,     color: "#9ca3af" },
  { level: 2,  label: "Beginner",  minWagered: 100,     nextWagered: 500,     color: "#4ade80" },
  { level: 3,  label: "Player",    minWagered: 500,     nextWagered: 1500,    color: "#22d3ee" },
  { level: 4,  label: "Veteran",   minWagered: 1500,    nextWagered: 5000,    color: "#60a5fa" },
  { level: 5,  label: "Expert",    minWagered: 5000,    nextWagered: 15000,   color: "#a78bfa" },
  { level: 6,  label: "Elite",     minWagered: 15000,   nextWagered: 50000,   color: "#f472b6" },
  { level: 7,  label: "Master",    minWagered: 50000,   nextWagered: 150000,  color: "#fb923c" },
  { level: 8,  label: "Legend",    minWagered: 150000,  nextWagered: 500000,  color: "#fbbf24" },
  { level: 9,  label: "Mythic",    minWagered: 500000,  nextWagered: 1000000, color: "#f87171" },
  { level: 10, label: "Godlike",   minWagered: 1000000, nextWagered: null,    color: "#e11d48" },
];

export default function DailyClaim() {
  const { user, token, updateUser } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [status, setStatus] = useState<DailyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [reward, setReward] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/daily/status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data: DailyStatus = await res.json();
      setStatus(data);
      setCountdown(data.msUntilNextClaim);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [token]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          const next = prev - 1000;
          if (next <= 0) {
            clearInterval(timerRef.current!);
            setStatus((s) => s ? { ...s, canClaim: true, msUntilNextClaim: 0 } : s);
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [countdown]);

  const handleClaim = async () => {
    if (!token || claiming) return;
    setClaiming(true);
    setReward(null);
    try {
      const res = await fetch("/api/daily/claim", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Can't claim yet", description: data.error, variant: "destructive" });
        if (data.msUntilNextClaim) setCountdown(data.msUntilNextClaim);
        return;
      }
      setReward(data.reward);
      updateUser({ balance: data.newBalance });
      toast({ title: `+${data.reward} DL claimed!`, description: "See you tomorrow!" });
      await fetchStatus();
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    } finally {
      setClaiming(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Please log in to claim your daily case.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const lvl = status?.level ?? 1;
  const lvlInfo = LEVELS.find((l) => l.level === lvl) ?? LEVELS[0];
  const nextLvlInfo = LEVELS.find((l) => l.level === lvl + 1) ?? null;
  const progress = status?.progress ?? 0;
  const totalWagered = status?.totalWagered ?? 0;
  const canClaim = status?.canClaim ?? false;
  const dailyInfo = status?.levelInfo;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/")}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-white hover:bg-card border border-transparent hover:border-border transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Gift className="w-6 h-6 text-primary" /> Daily Case
        </h1>
      </div>

      {/* Level Card */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black border-2"
              style={{ borderColor: lvlInfo.color, color: lvlInfo.color, background: `${lvlInfo.color}18` }}
            >
              {lvl}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Current Level</p>
              <p className="text-lg font-bold text-white" style={{ color: lvlInfo.color }}>
                {lvlInfo.label}
              </p>
            </div>
          </div>
          {nextLvlInfo && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Next: {nextLvlInfo.label}</p>
              <p className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                <TrendingUp className="w-3 h-3" />
                {formatWagered(totalWagered)} / {formatWagered(nextLvlInfo.minWagered)} DL wagered
              </p>
            </div>
          )}
          {!nextLvlInfo && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">MAX LEVEL</p>
              <p className="text-xs font-bold" style={{ color: lvlInfo.color }}>Godlike</p>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="h-2 bg-[#12122a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: lvlInfo.color }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{lvlInfo.label} (Lv. {lvl})</span>
            {nextLvlInfo && <span>{nextLvlInfo.label} (Lv. {lvl + 1})</span>}
          </div>
        </div>

        {/* All levels */}
        <div className="flex items-center gap-1 flex-wrap">
          {LEVELS.map((l) => (
            <div
              key={l.level}
              title={`Lv.${l.level} ${l.label}`}
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold"
              style={{
                borderColor: l.color,
                background: lvl >= l.level ? `${l.color}33` : "transparent",
                color: lvl >= l.level ? l.color : "#4b5563",
              }}
            >
              {l.level}
            </div>
          ))}
        </div>
      </div>

      {/* Daily Case Claim */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-5 h-5 text-yellow-400" />
          <h2 className="text-base font-bold text-white">Daily Case — Level {lvl} Reward</h2>
        </div>

        {dailyInfo && (
          <div className="bg-[#12122a] rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Today's reward range</p>
              <p className="text-lg font-black text-white flex items-center gap-1">
                {formatDl(dailyInfo.dailyMin)}
                <img src={dlSrc} alt="DL" width={16} height={16} style={{ imageRendering: "pixelated" }} />
                <span className="text-muted-foreground text-sm font-normal mx-1">—</span>
                {formatDl(dailyInfo.dailyMax)}
                <img src={dlSrc} alt="DL" width={16} height={16} style={{ imageRendering: "pixelated" }} />
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: `${lvlInfo.color}22`, border: `1.5px solid ${lvlInfo.color}` }}
            >
              <Gift className="w-6 h-6" style={{ color: lvlInfo.color }} />
            </div>
          </div>
        )}

        {/* Reward display after claiming */}
        {reward !== null && (
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
            <span className="text-green-300 font-bold">
              You received {reward} DL!
            </span>
            <img src={dlSrc} alt="DL" width={16} height={16} style={{ imageRendering: "pixelated" }} />
          </div>
        )}

        {canClaim ? (
          <button
            onClick={handleClaim}
            disabled={claiming}
            className="w-full py-3.5 rounded-xl font-black text-white text-base transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ background: `linear-gradient(135deg, ${lvlInfo.color}, ${lvlInfo.color}bb)`, boxShadow: `0 4px 20px ${lvlInfo.color}44` }}
          >
            {claiming ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Opening…</>
            ) : (
              <><Gift className="w-5 h-5" /> Claim Daily Case</>
            )}
          </button>
        ) : (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Next claim in</span>
            </div>
            <p className="text-3xl font-black font-mono text-white tracking-widest">
              {formatCountdown(countdown)}
            </p>
            <p className="text-xs text-muted-foreground">Come back tomorrow!</p>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Level up by wagering more DL across any game to earn better daily rewards.
        </p>
      </div>
    </div>
  );
}
