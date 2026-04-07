import React, { useEffect, useState, useRef } from "react";
import heroCharSrc from "@assets/set_1775523134325.png";
import caseBattleSrc from "@assets/casebattle_1775523643333.png";
import treasureChestSrc from "@assets/treasure_chest_1775523748232.webp";
import blueGemLockSrc from "@assets/blue_gem_lock_1775524290398.webp";
import dlIconSrc from "@assets/dl_1775524826427.webp";
import dlBetIconSrc from "@assets/dl_1775529914183.webp";
import raceCharSrc from "@assets/set_(1)_1775524992049.png";
import raceChar2Src from "@assets/set_(2)_1775525312705.png";
import raceChar3Src from "@assets/set_(3)_1775525462665.png";
import { Layout } from "../components/Layout";
import { Link } from "wouter";
import { Button } from "../components/ui/button";
import { useAuth } from "../contexts/AuthContext";
import { Card, CardContent } from "../components/ui/card";
import { Trophy, Gift, Users, Coins, Box, Swords, TrendingUp, Target, Zap, Crosshair, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE_URL = import.meta.env.BASE_URL ?? "/";

const GAME_COLORS: Record<string, string> = {
  crash: "#ef4444",
  limbo: "#8b5cf6",
  mines: "#f59e0b",
  tower: "#10b981",
  cases: "#3b82f6",
};

const GAME_LABELS: Record<string, string> = {
  crash: "Crash",
  limbo: "Limbo",
  mines: "Mines",
  tower: "Tower",
  cases: "Cases",
};

interface RecentBet {
  id: string;
  username: string;
  game: string;
  amount: number;
  profit: number;
  multiplier: number | null;
  detail: string | null;
  createdAt: string;
}

interface DailyRaceEntry {
  rank: number;
  userId: string;
  username: string;
  wagered: number;
  prize: number;
}

interface DailyRaceData {
  leaders: DailyRaceEntry[];
  endsAt: string;
}

function formatCountdown(endsAt: string): string {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${h}H ${String(m).padStart(2, "0")}M ${String(s).padStart(2, "0")}S`;
}

const RANK_COLORS: Record<number, string> = { 1: "#f59e0b", 2: "#94a3b8", 3: "#cd7f32" };
const RANK_BG: Record<number, string> = { 1: "rgba(245,158,11,0.08)", 2: "rgba(148,163,184,0.06)", 3: "rgba(205,127,50,0.06)" };
const RACE_PRIZES = [300, 200, 100, 75, 75, 50, 50, 50, 50, 50];

function GemIcon({ size = 14 }: { size?: number }) {
  return (
    <img
      src={`${BASE_URL}dl_1775514218033.webp`}
      alt="gem"
      style={{ width: size, height: size, display: "inline-block", verticalAlign: "middle", flexShrink: 0 }}
    />
  );
}

export default function Home() {
  const { user } = useAuth();
  const [recentBets, setRecentBets] = useState<RecentBet[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [raceData, setRaceData] = useState<DailyRaceData | null>(null);
  const [countdown, setCountdown] = useState("");

  const fetchBets = async () => {
    try {
      const res = await fetch("/api/bets/recent");
      if (res.ok) {
        const data = await res.json();
        setRecentBets(data);
      }
    } catch {}
  };

  const fetchRace = async () => {
    try {
      const res = await fetch("/api/leaderboard/daily-race");
      if (res.ok) {
        const data: DailyRaceData = await res.json();
        setRaceData(data);
      }
    } catch {}
  };

  useEffect(() => {
    fetchBets();
    pollRef.current = setInterval(fetchBets, 6000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  useEffect(() => {
    fetchRace();
    const raceInterval = setInterval(fetchRace, 30000);
    return () => clearInterval(raceInterval);
  }, []);

  useEffect(() => {
    if (!raceData) return;
    const tick = () => setCountdown(formatCountdown(raceData.endsAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [raceData?.endsAt]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero */}
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary/20 to-purple-900/20 border border-primary/20 p-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

          {/* Smoke blobs */}
          <div className="smoke-blob-1 absolute -left-16 top-1/4 w-80 h-56 rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(139,92,246,1) 0%, rgba(109,40,217,0.65) 50%, transparent 75%)", filter: "blur(24px)" }} />
          <div className="smoke-blob-2 absolute right-1/4 -bottom-10 w-96 h-64 rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(168,85,247,0.95) 0%, rgba(139,92,246,0.55) 55%, transparent 80%)", filter: "blur(28px)" }} />
          <div className="smoke-blob-3 absolute right-8 top-4 w-64 h-48 rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(192,132,252,0.9) 0%, rgba(168,85,247,0.5) 55%, transparent 80%)", filter: "blur(24px)" }} />
          <div className="smoke-blob-4 absolute left-1/3 top-0 w-72 h-44 rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(109,40,217,0.85) 0%, rgba(88,28,135,0.5) 55%, transparent 80%)", filter: "blur(32px)" }} />
          <div className="smoke-blob-5 absolute left-1/2 bottom-0 w-60 h-40 rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(167,139,250,0.85) 0%, rgba(139,92,246,0.45) 60%, transparent 80%)", filter: "blur(22px)" }} />

          <div className="relative z-10 space-y-6 max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.9)" }}>
              WELCOME TO{" "}
              <span style={{ fontFamily: "'Chango', cursive", fontSize: "1.15em", textShadow: "0 0 12px rgba(168,85,247,0.4), 0 0 28px rgba(168,85,247,0.18)" }}>
                <span className="text-primary">Case</span><span style={{ color: "#f472b6" }}>Topia</span>
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              The premium Growtopia gaming platform. Play original games, open cases, and win massive prizes.
            </p>
            <div className="flex gap-4 justify-center md:justify-start">
              {user ? (
                <div className="text-2xl md:text-3xl font-bold text-white">
                  Hi, <span className="text-primary">{user.username}</span>! 👋
                </div>
              ) : (
                <Link href="/register">
                  <Button size="lg" className="text-lg px-8 h-14 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(155,89,182,0.5)]">
                    Register Now
                  </Button>
                </Link>
              )}
            </div>
          </div>
          
          <div className="relative z-10 hidden md:block">
            <div className="w-56 h-56 relative flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/15 rounded-full blur-3xl" />
              <motion.img
                src={heroCharSrc}
                alt="Hero Character"
                className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(100,60,200,0.6)]"
                style={{ imageRendering: "pixelated" }}
                animate={{ y: [0, -18, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="text-primary" /> Check this out
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card
              className="bg-card/50 hover:bg-card border-border hover:border-primary/50 transition-all cursor-pointer group"
              onClick={() => {
                const el = document.getElementById("daily-race");
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 72;
                  window.scrollTo({ top, behavior: "smooth" });
                }
              }}
            >
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-primary/10 rounded-full text-primary group-hover:scale-110 transition-transform">
                  <Trophy className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Daily Race</h3>
                  <p className="text-sm text-muted-foreground mt-1">Join our daily race, players with highest total wagers win</p>
                  {countdown && (
                    <p className="text-xs font-bold text-yellow-400 mt-2">Ends in {countdown}</p>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/50 transition-all cursor-pointer group">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-blue-500/10 rounded-full text-blue-500 group-hover:scale-110 transition-transform">
                  <Coins className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Claim Rakeback</h3>
                  <p className="text-sm text-muted-foreground mt-1">Wager and get a part of your bet back instantly</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/50 transition-all cursor-pointer group">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-green-500/10 rounded-full text-green-500 group-hover:scale-110 transition-transform">
                  <Gift className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Daily Bonus</h3>
                  <p className="text-sm text-muted-foreground mt-1">Earn free rewards daily! Come back every 24h</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/50 transition-all cursor-pointer group">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-orange-500/10 rounded-full text-orange-500 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Be an Affiliate</h3>
                  <p className="text-sm text-muted-foreground mt-1">Earn a part of your affiliate's wagers forever</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Games */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">
            Original Games
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

            {/* Case Battles */}
            <Link href="/battles">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <img src={caseBattleSrc} alt="Case Battles" className="w-full h-full object-contain opacity-60 group-hover:opacity-90 transition-opacity" style={{ mixBlendMode: "screen" }} />
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Case Battles</h3>
                </div>
              </div>
            </Link>

            {/* Cases */}
            <Link href="/cases">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <img src={treasureChestSrc} alt="Cases" className="w-full h-full object-contain opacity-60 group-hover:opacity-90 transition-opacity" style={{ imageRendering: "pixelated" }} />
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Cases</h3>
                </div>
              </div>
            </Link>

            {/* Mines */}
            <Link href="/mines">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center z-0 p-6">
                  <div className="grid grid-cols-5 gap-1 w-full opacity-20 group-hover:opacity-40 transition-opacity">
                    {[...Array(25)].map((_, i) => (
                      <div key={i} className={`aspect-square rounded-sm ${[2, 8, 12, 18, 22].includes(i) ? "bg-primary" : "bg-current"}`} />
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Mines</h3>
                </div>
              </div>
            </Link>

            {/* Crash */}
            <Link href="/crash">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-end justify-start p-6 pb-10 z-0">
                  <svg viewBox="0 0 100 60" className="w-full opacity-20 group-hover:opacity-40 transition-opacity" fill="none">
                    <polyline points="0,55 20,45 40,30 55,35 65,10 80,5 100,2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="55" y="28" fill="currentColor" fontSize="14" fontWeight="bold" fontFamily="monospace">1000x</text>
                  </svg>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Crash</h3>
                </div>
              </div>
            </Link>

            {/* Limbo */}
            <Link href="/limbo">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center z-0">
                  <div className="text-center opacity-20 group-hover:opacity-40 transition-opacity">
                    <div className="text-5xl font-black font-mono">700x</div>
                    <div className="text-sm font-bold mt-1">TARGET</div>
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Limbo</h3>
                </div>
              </div>
            </Link>

            {/* Tower */}
            <Link href="/tower">
              <div className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-border hover:border-primary transition-all cursor-pointer bg-card">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center p-6 z-0">
                  <div className="grid grid-cols-3 gap-1.5 w-3/4 opacity-20 group-hover:opacity-40 transition-opacity">
                    {[...Array(12)].map((_, i) => (
                      <div key={i} className={`aspect-square rounded-md ${[9, 10, 11].includes(i) ? "bg-primary" : "bg-current"}`} />
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">Tower</h3>
                </div>
              </div>
            </Link>

          </div>
        </div>

        {/* Daily Race */}
        <div id="daily-race" className="space-y-0 rounded-2xl overflow-hidden border border-yellow-500/20">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-[#0d0820] via-[#120d2a] to-[#0d0820] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-yellow-500/10 overflow-hidden">
            <div className="flex flex-col gap-1 relative z-10">
              <span className="text-xs font-bold text-yellow-400/70 tracking-widest uppercase">
                ENDS IN {countdown || "…"}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white flex items-center gap-2 leading-none">
                <span className="text-yellow-400">10</span>
                <img src={blueGemLockSrc} alt="gem lock" className="w-9 h-9 object-contain" style={{ imageRendering: "pixelated" }} />
                <span className="tracking-tight">DAILY RACE</span>
              </h2>
              <p className="text-xs text-muted-foreground/60 mt-1">Top 10 players with the highest total wagers win prizes every 24 hours</p>
            </div>
            {/* Race character 2 — left of char 1 */}
            <div className="absolute top-0 h-full w-36 overflow-hidden pointer-events-none hidden sm:block" style={{ right: "calc(27% + 9rem)" }}>
              <img
                src={raceChar2Src}
                alt="race character 2"
                style={{
                  imageRendering: "pixelated",
                  position: "absolute",
                  width: 160,
                  bottom: "-30%",
                  right: 0,
                }}
              />
            </div>
            {/* Race character 3 — right of char 1 */}
            <div className="absolute top-0 h-full w-36 overflow-hidden pointer-events-none hidden sm:block" style={{ right: "calc(27% - 9rem)" }}>
              <img
                src={raceChar3Src}
                alt="race character 3"
                style={{
                  imageRendering: "pixelated",
                  position: "absolute",
                  width: 160,
                  bottom: "-42%",
                  right: 0,
                }}
              />
            </div>
            {/* Race character 1 */}
            <div className="absolute right-[27%] top-0 h-full w-36 overflow-hidden pointer-events-none hidden sm:block">
              <img
                src={raceCharSrc}
                alt="race character"
                style={{
                  imageRendering: "pixelated",
                  position: "absolute",
                  width: 160,
                  bottom: "-30%",
                  right: 0,
                }}
              />
            </div>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-[60px_1fr_1fr_1fr] gap-0 text-[11px] uppercase tracking-wider font-bold text-muted-foreground/40 px-6 py-3 bg-background/60 border-b border-border/20">
            <span>Rank</span>
            <span>Player</span>
            <span className="text-right">Wagered</span>
            <span className="text-right">Prize</span>
          </div>

          {/* Rows — always 10 slots */}
          <div className="bg-card/20 divide-y divide-border/10">
            {!raceData && (
              <div className="flex items-center justify-center py-12 text-muted-foreground/30 text-sm">Loading race…</div>
            )}
            {raceData && Array.from({ length: 10 }, (_, i) => {
              const rank = i + 1;
              const entry = raceData.leaders.find(l => l.rank === rank) ?? null;
              const rankColor = RANK_COLORS[rank];
              const rowBg = RANK_BG[rank];
              const prize = RACE_PRIZES[i];
              return (
                <div
                  key={rank}
                  className="grid grid-cols-[56px_1fr_1fr_1fr] gap-0 items-center px-6 py-3 hover:bg-white/[0.02] transition-colors"
                  style={rowBg ? { background: rowBg } : undefined}
                >
                  <span className="font-extrabold text-sm" style={{ color: rankColor ?? "#9ca3af" }}>
                    #{rank}
                  </span>
                  <div className="flex items-center gap-2 min-w-0">
                    {entry ? (
                      <>
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black flex-shrink-0"
                          style={{ backgroundColor: (rankColor ?? "#6b7280") + "33", color: rankColor ?? "#9ca3af" }}
                        >
                          {entry.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold truncate text-sm">{entry.username}</span>
                      </>
                    ) : (
                      <>
                        <div
                          className="w-7 h-7 rounded-full flex-shrink-0 border border-dashed border-border/30"
                          style={{ backgroundColor: "transparent" }}
                        />
                        <span className="text-sm text-muted-foreground/30 italic">—</span>
                      </>
                    )}
                  </div>
                  <div className="text-right text-sm font-semibold text-muted-foreground flex items-center justify-end gap-1">
                    {entry ? (
                      <>
                        {entry.wagered.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        <img src={dlIconSrc} alt="DL" style={{ width: 16, height: 16, objectFit: "contain", imageRendering: "pixelated" }} />
                      </>
                    ) : (
                      <span className="text-muted-foreground/20">—</span>
                    )}
                  </div>
                  <div className="text-right font-bold text-sm flex items-center justify-end gap-1" style={{ color: entry ? (rankColor ?? "#9ca3af") : "#4b5563" }}>
                    +{prize}
                    <img src={dlIconSrc} alt="DL" style={{ width: 16, height: 16, objectFit: "contain", imageRendering: "pixelated", opacity: entry ? 1 : 0.3 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Bets */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <History className="text-primary" /> Recent Bets
          </h2>

          <div className="rounded-xl border border-border/40 overflow-hidden bg-card/30">
            <div className="grid grid-cols-[2fr_1fr_2fr_1fr_1fr] gap-0 text-[11px] uppercase tracking-wider font-bold text-muted-foreground/50 border-b border-border/30 px-4 py-2 bg-background/40">
              <span>Player</span>
              <span>Game</span>
              <span className="hidden sm:block">Detail</span>
              <span className="text-right">Bet</span>
              <span className="text-right">Profit</span>
            </div>

            {recentBets.length === 0 && (
              <div className="flex items-center justify-center py-12 text-muted-foreground/30 text-sm">
                No bets yet — play a game to see them here!
              </div>
            )}

            <div className="divide-y divide-border/20">
              <AnimatePresence initial={false}>
                {recentBets.slice(0, 25).map((bet) => {
                  const color = GAME_COLORS[bet.game] ?? "#888";
                  const won = bet.profit >= 0;
                  return (
                    <motion.div
                      key={bet.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="grid grid-cols-[2fr_1fr_2fr_1fr_1fr] gap-0 items-center px-4 py-2.5 hover:bg-white/[0.02] transition-colors text-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0" style={{ backgroundColor: color + "33", color }}>
                          {bet.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold truncate">{bet.username}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide" style={{ backgroundColor: color + "22", color }}>
                          {GAME_LABELS[bet.game] ?? bet.game}
                        </span>
                      </div>
                      <div className="hidden sm:block text-xs text-muted-foreground/60 truncate pr-4">{bet.detail ?? "—"}</div>
                      <div className="text-right text-xs font-semibold text-muted-foreground flex items-center justify-end gap-0.5">
                        {bet.amount.toLocaleString()} <img src={dlBetIconSrc} alt="DL" style={{ width: 14, height: 14, objectFit: "contain", imageRendering: "pixelated" }} />
                      </div>
                      <div className={`text-right text-sm font-bold flex items-center justify-end gap-0.5 ${won ? "text-green-400" : "text-red-400"}`}>
                        {won ? "+" : ""}{bet.profit.toLocaleString()} <img src={dlBetIconSrc} alt="DL" style={{ width: 14, height: 14, objectFit: "contain", imageRendering: "pixelated" }} />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
