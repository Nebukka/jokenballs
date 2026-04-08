import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Package, Crown, Eye, Bot, Loader2, LogOut } from "lucide-react";
import { GemIcon } from "./GemIcon";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BattleItem {
  id: string;
  name: string;
  color: string;
  value: number;
  rarity: string;
  imageUrl?: string;
}

interface BattlePlayer {
  userId: string;
  username: string;
  teamIndex: number;
  slotIndex: number;
  items: BattleItem[];
  totalValue: number;
  isBot?: boolean;
}

interface BattleRound {
  roundNumber: number;
  caseId: number;
  results: { userId: string | number; item: BattleItem }[];
}

interface CaseData {
  id: string;
  name: string;
  price: number;
  items: (BattleItem & { chance: number })[];
}

interface BattleResult {
  id: string;
  status: string;
  gameMode: string;
  isShared?: boolean;
  maxPlayers: number;
  isDraw?: boolean;
  winnerId?: string;
  winnerTeamIndex?: number;
  players: BattlePlayer[];
  cases: CaseData[];
  rounds: BattleRound[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TEAM_COLORS = [
  { border: "border-blue-500",  bg: "bg-blue-500/10",  text: "text-blue-400",  glow: "shadow-[0_0_14px_rgba(59,130,246,0.5)]",  hex: "#3B82F6", label: "Team Blue" },
  { border: "border-red-500",   bg: "bg-red-500/10",   text: "text-red-400",   glow: "shadow-[0_0_14px_rgba(239,68,68,0.5)]",   hex: "#EF4444", label: "Team Red" },
  { border: "border-green-500", bg: "bg-green-500/10", text: "text-green-400", glow: "shadow-[0_0_14px_rgba(34,197,94,0.5)]",   hex: "#22C55E", label: "Team Green" },
];

const RARITY_COLOR: Record<string, string> = {
  common:    "#9E9E9E",
  uncommon:  "#2196F3",
  rare:      "#4CAF50",
  epic:      "#9C27B0",
  legendary: "#FF9800",
  mythic:    "#FFD700",
  divine:    "#FFFFFF",
};

const REEL_VISIBLE = 5;
const REEL_STRIP_COUNT = 26;

function computeReelDims(maxPlayers: number): { itemW: number; reelH: number } {
  if (maxPlayers <= 2) return { itemW: 68, reelH: 104 };
  if (maxPlayers <= 3) return { itemW: 56, reelH: 86 };
  if (maxPlayers <= 4) return { itemW: 48, reelH: 74 };
  return { itemW: 40, reelH: 62 };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getTeamIndex(slotIndex: number, gameMode: string): number {
  const modes: Record<string, { ppTeam: number }> = {
    "1v1": { ppTeam: 1 }, "1v1v1": { ppTeam: 1 },
    "2v2": { ppTeam: 2 }, "2v2v2": { ppTeam: 2 }, "3v3": { ppTeam: 3 },
  };
  const ppTeam = modes[gameMode]?.ppTeam ?? 1;
  return Math.floor(slotIndex / ppTeam);
}

function getNumTeams(gameMode: string): number {
  return ({ "1v1": 2, "1v1v1": 3, "2v2": 2, "2v2v2": 3, "3v3": 2 } as any)[gameMode] ?? 2;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildStrip(caseItems: BattleItem[], result: BattleItem): BattleItem[] {
  const pool = caseItems.length > 0 ? caseItems : [result];
  const random: BattleItem[] = [];
  for (let i = 0; i < REEL_STRIP_COUNT - 1; i++) {
    random.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return [...shuffle(random), result];
}

// ─── Reel Strip ───────────────────────────────────────────────────────────────

interface ReelProps {
  caseItems: BattleItem[];
  result: BattleItem;
  spin: boolean;
  won: boolean;
  itemW: number;
  reelH: number;
}

function Reel({ caseItems, result, spin, won, itemW, reelH }: ReelProps) {
  const strip = useRef<BattleItem[]>(buildStrip(caseItems, result));
  const containerW = itemW * REEL_VISIBLE;
  const targetX = -(REEL_STRIP_COUNT - 1 - Math.floor(REEL_VISIBLE / 2)) * itemW;

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-border/50 flex-shrink-0"
      style={{ width: containerW, minWidth: containerW, maxWidth: containerW, height: reelH }}
    >
      <div
        className="absolute inset-y-0 z-10 border-2 border-primary/70 rounded pointer-events-none"
        style={{ left: itemW * Math.floor(REEL_VISIBLE / 2), width: itemW }}
      />
      <div className="absolute inset-y-0 left-0 w-5 z-10 bg-gradient-to-r from-card to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-5 z-10 bg-gradient-to-l from-card to-transparent pointer-events-none" />
      <motion.div
        className="absolute top-0 left-0 flex h-full"
        style={{ x: 0 }}
        animate={spin ? { x: targetX } : { x: 0 }}
        transition={spin ? { duration: 2.2, ease: [0.05, 0.35, 0.15, 1.0] } : { duration: 0 }}
      >
        {strip.current.map((item, i) => {
          const c = RARITY_COLOR[item.rarity] ?? "#888";
          const isResult = i === REEL_STRIP_COUNT - 1;
          const boxW = itemW - 8;
          const boxH = Math.round(itemW * 0.68);
          return (
            <div
              key={i}
              className="flex-shrink-0 flex flex-col items-center justify-center gap-1 px-0.5"
              style={{
                width: itemW,
                height: reelH,
                backgroundColor: isResult && won ? c + "18" : undefined,
              }}
            >
              <div
                className="rounded-md flex items-center justify-center border-2 flex-shrink-0"
                style={{
                  width: boxW,
                  height: boxH,
                  backgroundColor: c + "28",
                  borderColor: c + (isResult && won ? "cc" : "55"),
                  boxShadow: isResult && won ? `0 0 12px ${c}99` : undefined,
                }}
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    style={{ width: boxW * 0.7, height: boxH * 0.7, objectFit: "contain", imageRendering: "pixelated" }}
                  />
                ) : (
                  <div className="rounded" style={{ width: boxW * 0.55, height: boxH * 0.55, backgroundColor: c, opacity: 0.9 }} />
                )}
              </div>
              <div className="text-[7px] text-muted-foreground truncate w-full text-center leading-tight px-0.5">{item.name}</div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ─── Player Column (Animation) ────────────────────────────────────────────────

interface PlayerColProps {
  player: BattlePlayer;
  caseItems: BattleItem[];
  currentRoundResult: BattleItem | null;
  revealedItems: BattleItem[];
  spinning: boolean;
  isWinner: boolean;
  isLoser: boolean;
  showWinner: boolean;
  itemW: number;
  reelH: number;
}

function PlayerColumn({ player, caseItems, currentRoundResult, revealedItems, spinning, isWinner, isLoser, showWinner, itemW, reelH }: PlayerColProps) {
  const tc = TEAM_COLORS[player.teamIndex] ?? TEAM_COLORS[0];

  return (
    <motion.div
      className={`flex flex-col items-center flex-1 min-w-0 overflow-hidden transition-all duration-500 ${
        showWinner && isLoser ? "opacity-40" : ""
      }`}
    >
      {/* ── Reel box — border only here, not on the whole column ── */}
      <div
        className={`flex-shrink-0 flex items-center justify-center rounded-lg border-2 overflow-hidden transition-all duration-500 ${
          showWinner && isWinner ? `${tc.border} ${tc.glow}` : "border-border/30"
        }`}
        style={{ background: "rgba(0,0,0,0.35)" }}
      >
        {currentRoundResult ? (
          <Reel caseItems={caseItems} result={currentRoundResult} spin={spinning} won={isWinner} itemW={itemW} reelH={reelH} />
        ) : (
          <div
            className="flex items-center justify-center text-muted-foreground/20"
            style={{ width: itemW * REEL_VISIBLE, minWidth: itemW * REEL_VISIBLE, height: reelH }}
          >
            <Package className="w-12 h-12" />
          </div>
        )}
      </div>

      {/* ── Player name — directly below reel ── */}
      <div className="flex-shrink-0 w-full flex items-center justify-between gap-2 px-2 pt-2.5 pb-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-7 h-7 rounded-full border-2 ${tc.border} flex items-center justify-center font-bold text-xs flex-shrink-0 ${tc.text} ${tc.bg}`}>
            {player.username.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-bold truncate">{player.username}</span>
          {showWinner && isWinner && <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />}
        </div>
        <span className={`text-sm font-bold ${tc.text} flex-shrink-0 flex items-center gap-0.5`}>
          {player.totalValue.toLocaleString()} <GemIcon size={12} />
        </span>
      </div>

      {/* ── Won items — below name ── */}
      <div className="w-full flex flex-col gap-1 px-1 pb-2 overflow-y-auto" style={{ maxHeight: 160 }}>
        {revealedItems.length === 0 && (
          <div className="text-center text-muted-foreground/20 text-xs py-1">no pulls yet</div>
        )}
        {revealedItems.map((item, i) => {
          const c = RARITY_COLOR[item.rarity] ?? "#888";
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1.5 bg-background/50 rounded px-2 py-1 text-xs border border-border/20 flex-shrink-0"
            >
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} style={{ width: 14, height: 14, objectFit: "contain", imageRendering: "pixelated", flexShrink: 0 }} />
              ) : (
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: c, opacity: 0.9 }} />
              )}
              <span className="truncate text-muted-foreground flex-1">{item.name}</span>
              <span className="font-bold text-primary/90 flex-shrink-0">{item.value.toLocaleString()}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Waiting Lobby Slot ───────────────────────────────────────────────────────

interface LobbySlotProps {
  player?: BattlePlayer;
  slotIndex: number;
  teamIndex: number;
  isCreator: boolean;
  addingBot: boolean;
  onAddBot: () => void;
}

function LobbySlot({ player, slotIndex, teamIndex, isCreator, addingBot, onAddBot }: LobbySlotProps) {
  const tc = TEAM_COLORS[teamIndex] ?? TEAM_COLORS[0];
  const isEmpty = !player;

  return (
    <div className={`flex flex-col items-center gap-3 flex-1 min-w-0 rounded-xl border-2 p-4 transition-all ${
      isEmpty ? "border-dashed border-border/30 bg-background/20" : `${tc.border} ${tc.bg}`
    }`}>
      {isEmpty ? (
        <>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-border/30 flex items-center justify-center">
            <div className="text-muted-foreground/30 text-2xl font-bold">?</div>
          </div>
          <div className="text-sm text-muted-foreground/50">Waiting...</div>
          {isCreator && (
            <Button
              size="sm"
              variant="outline"
              onClick={onAddBot}
              disabled={addingBot}
              className="border-dashed border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 gap-1.5"
            >
              {addingBot ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />}
              Add Bot
            </Button>
          )}
        </>
      ) : (
        <>
          <div className={`w-16 h-16 rounded-full border-2 ${tc.border} flex items-center justify-center font-bold text-2xl ${tc.text} ${tc.bg}`}>
            {player.username.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm font-semibold truncate max-w-full text-center">{player.username}</div>
          {player.isBot && (
            <Badge variant="outline" className={`text-[10px] ${tc.text} border-current`}>
              <Bot className="w-2.5 h-2.5 mr-1" />
              Bot
            </Badge>
          )}
          {!player.isBot && (
            <div className="flex items-center gap-1 text-xs text-green-400">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Ready
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Main BattleScreen ────────────────────────────────────────────────────────

interface Props {
  battle: BattleResult;
  currentUserId?: number;
  isCreator?: boolean;
  onAddBot?: (id: string) => Promise<BattleResult | void>;
  onLeave?: (id: string) => Promise<void>;
  onCopyBattle?: (battle: BattleResult) => void;
  onModifyBattle?: (battle: BattleResult) => void;
  onClose: () => void;
}

export function BattleScreen({ battle: initialBattle, currentUserId, isCreator = false, onAddBot, onLeave, onCopyBattle, onModifyBattle, onClose }: Props) {
  const [liveBattle, setLiveBattle] = useState<BattleResult>(initialBattle);
  const [animBattle, setAnimBattle] = useState<BattleResult | null>(
    initialBattle.status === "completed" ? initialBattle : null
  );
  const [phase, setPhase] = useState<"waiting" | "countdown" | "playing" | "tiebreaker" | "done">(
    initialBattle.status === "completed" ? "countdown" : "waiting"
  );
  const [countdown, setCountdown] = useState(3);
  const [currentRound, setCurrentRound] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [tiebreakerSpinning, setTiebreakerSpinning] = useState(false);
  const [revealedRounds, setRevealedRounds] = useState(0);
  const [showWinner, setShowWinner] = useState(false);
  const [addingBot, setAddingBot] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tick = (fn: () => void, ms: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fn, ms);
  };

  // Poll while waiting for players
  useEffect(() => {
    if (phase !== "waiting") return;
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/battles/${liveBattle.id}`);
        if (res.ok) {
          const data: BattleResult = await res.json();
          setLiveBattle(data);
          if (data.status === "completed") {
            setAnimBattle(data);
            setPhase("countdown");
            if (pollRef.current) clearInterval(pollRef.current);
          }
        }
      } catch { /* ignore */ }
    }, 1500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [phase, liveBattle.id]);

  // Countdown 3-2-1 → start playing
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) { setPhase("playing"); return; }
    tick(() => setCountdown((c) => c - 1), 900);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, countdown]);

  // Play each round
  useEffect(() => {
    if (phase !== "playing" || !animBattle) return;
    const totalRounds = animBattle.rounds?.length ?? 0;
    if (currentRound >= totalRounds) {
      if (animBattle.isDraw) {
        tick(() => setPhase("tiebreaker"), 800);
      } else {
        tick(() => { setShowWinner(true); setPhase("done"); }, 1000);
      }
      return;
    }
    setSpinning(true);
    tick(() => {
      setSpinning(false);
      tick(() => {
        setRevealedRounds((r) => r + 1);
        tick(() => setCurrentRound((r) => r + 1), 800);
      }, 400);
    }, 2400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, currentRound, animBattle]);

  // Tiebreaker spin when battle ends in a draw
  useEffect(() => {
    if (phase !== "tiebreaker" || !animBattle) return;
    tick(() => {
      setTiebreakerSpinning(true);
      tick(() => {
        setTiebreakerSpinning(false);
        tick(() => { setShowWinner(true); setPhase("done"); }, 600);
      }, 3000);
    }, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, animBattle]);

  const handleAddBot = useCallback(async () => {
    if (!onAddBot || addingBot) return;
    setAddingBot(true);
    try {
      const result = await onAddBot(liveBattle.id);
      if (result) {
        setLiveBattle(result as BattleResult);
        if ((result as BattleResult).status === "completed") {
          setAnimBattle(result as BattleResult);
          setPhase("countdown");
        }
      }
    } finally {
      setAddingBot(false);
    }
  }, [onAddBot, addingBot, liveBattle.id]);

  const handleLeave = useCallback(async () => {
    if (!onLeave || leaving) return;
    setLeaving(true);
    try {
      await onLeave(liveBattle.id);
      onClose();
    } finally {
      setLeaving(false);
      setLeaveConfirm(false);
    }
  }, [onLeave, leaving, liveBattle.id, onClose]);

  // Data for animation phase
  const battle = animBattle ?? liveBattle;
  const players = (phase === "waiting" ? liveBattle : battle).players;
  const rounds = animBattle?.rounds ?? [];
  const totalRounds = rounds.length;
  const winnerTeamIndex = animBattle?.winnerTeamIndex ?? battle.winnerTeamIndex;
  const gameMode = liveBattle.gameMode || "1v1";
  const battleType = liveBattle.battleType ?? (liveBattle.isShared ? "shared" : "normal");
  const maxPlayers = liveBattle.maxPlayers;
  const numTeams = getNumTeams(gameMode);

  const currentRoundData = rounds[currentRound] ?? null;
  const caseForRound = animBattle?.cases?.[currentRound] ?? animBattle?.cases?.[0];
  const caseItemsForRound = (caseForRound?.items ?? []) as BattleItem[];
  const teamIndices = [...new Set(players.map((p) => p.teamIndex))].sort();
  const { itemW, reelH } = computeReelDims(maxPlayers);
  const lastRoundResult = rounds[rounds.length - 1] ?? null;

  // Build slot map for waiting lobby
  const occupiedSlots = new Map<number, BattlePlayer>();
  for (const p of liveBattle.players) {
    occupiedSlots.set(p.slotIndex ?? 0, p);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background overflow-hidden">

      {/* ── Waiting Lobby ──────────────────────────────────────────── */}
      {phase === "waiting" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 py-6">
          {/* Controls row inside the battle area */}
          <div className="w-full max-w-3xl flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onClose} className="gap-1.5 text-muted-foreground hover:text-foreground font-bold uppercase tracking-wide text-xs">
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-bold text-xs">{gameMode}</Badge>
              {battleType !== "normal" && (
                <Badge className={`font-bold text-xs border ${
                  battleType === "shared"   ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" :
                  battleType === "top_pull" ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/40" :
                  battleType === "terminal" ? "bg-orange-500/20 text-orange-300 border-orange-500/40" :
                  "bg-primary/20 text-primary border-primary/40"
                }`}>
                  {battleType === "shared" ? "SHARED" : battleType === "top_pull" ? "TOP PULL" : battleType === "terminal" ? "TERMINAL" : battleType.toUpperCase()}
                </Badge>
              )}
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                {liveBattle.players.length} / {maxPlayers} players
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black mb-1">Waiting for players...</div>
            <div className="text-sm text-muted-foreground">
              {isCreator ? "Add bots to fill empty slots, or wait for real players to join." : "Waiting for the host to start the battle."}
            </div>
          </div>
          <div className="flex gap-3 w-full max-w-3xl">
            {Array.from({ length: numTeams }, (_, teamIdx) => {
              const ppTeam = maxPlayers / numTeams;
              return (
                <React.Fragment key={teamIdx}>
                  {teamIdx > 0 && (
                    <div className="flex items-center justify-center px-1">
                      <div className="text-2xl font-black text-muted-foreground/30">VS</div>
                    </div>
                  )}
                  <div className="flex gap-2 flex-1">
                    {Array.from({ length: ppTeam }, (_, pi) => {
                      const slotIdx = teamIdx * ppTeam + pi;
                      return (
                        <LobbySlot
                          key={slotIdx}
                          slotIndex={slotIdx}
                          teamIndex={teamIdx}
                          player={occupiedSlots.get(slotIdx)}
                          isCreator={isCreator}
                          addingBot={addingBot}
                          onAddBot={handleAddBot}
                        />
                      );
                    })}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <div className="text-xs text-muted-foreground/50 text-center">
            Prize pool: <span className="text-primary font-bold">{(liveBattle.cases?.[0]?.price ?? 0) * maxPlayers} <GemIcon size={13} /></span>
            {" · "}Bots are free to add
          </div>

          {/* Leave battle */}
          {onLeave && (
            <div className="flex flex-col items-center gap-2">
              {!leaveConfirm ? (
                <button
                  onClick={() => setLeaveConfirm(true)}
                  className="text-xs text-muted-foreground/40 hover:text-red-400 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave battle
                </button>
              ) : (
                <div className="flex flex-col items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-6 py-4">
                  <div className="text-sm font-semibold text-red-400">
                    {isCreator ? "Cancel battle and refund everyone?" : "Leave and get refunded?"}
                  </div>
                  <div className="text-xs text-muted-foreground/70 text-center">
                    {isCreator
                      ? "All players will be refunded. This cannot be undone."
                      : <>{`Your entry fee of ${(liveBattle.cases?.[0]?.price ?? 0).toLocaleString()} `}<GemIcon size={12} />{` will be returned.`}</>}
                  </div>
                  <div className="flex gap-2 mt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setLeaveConfirm(false)}
                      disabled={leaving}
                      className="border-border text-muted-foreground"
                    >
                      Stay
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleLeave}
                      disabled={leaving}
                      className="bg-red-600 hover:bg-red-700 text-white gap-1.5"
                    >
                      {leaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
                      {isCreator ? "Cancel Battle" : "Leave"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Countdown overlay ──────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "countdown" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={countdown}
                initial={{ scale: 2.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="text-9xl font-black text-primary drop-shadow-[0_0_60px_rgba(139,92,246,0.9)]"
              >
                {countdown === 0 ? "GO!" : countdown}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Tiebreaker overlay ─────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "tiebreaker" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="text-5xl">🤝</div>
              <div className="text-3xl font-black text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.8)] tracking-wide text-center">
                DRAW!
              </div>
              <div className="text-base font-bold text-muted-foreground animate-pulse">
                Tiebreaker spin...
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Round number flash ─────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "playing" && spinning && currentRound < totalRounds && (
          <motion.div
            key={`round-${currentRound}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.15, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none"
          >
            <span className="text-[20rem] font-black text-foreground leading-none select-none">
              {currentRound + 1}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Player columns (animation phase) ──────────────────────── */}
      {phase !== "waiting" && animBattle && (
        <div className="flex-1 flex flex-col items-center justify-center overflow-hidden px-6 py-4">

        {/* Controls row — directly above the columns */}
        <div className="w-full max-w-4xl flex-shrink-0 flex items-center justify-between px-1 pb-3">
          <Button variant="ghost" size="sm" onClick={onClose} className="gap-1.5 text-muted-foreground hover:text-foreground font-bold uppercase tracking-wide text-xs">
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>
          {/* Case chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto flex-1 min-w-0 px-3">
            {liveBattle.cases?.map((c, i) => {
              const isCurrent = phase === "playing" && i === currentRound;
              return (
                <div
                  key={c.id}
                  className={`flex-shrink-0 flex items-center gap-1 rounded-md px-2 py-1 border text-xs font-semibold transition-all ${
                    isCurrent ? "border-primary bg-primary/15 text-foreground" : "border-border/30 bg-background/30 text-muted-foreground/60"
                  }`}
                >
                  <Package className={`w-3 h-3 flex-shrink-0 ${isCurrent ? "text-primary" : ""}`} />
                  <span className="truncate max-w-[72px]">{c.name}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 text-xs">
            <Badge variant="outline" className="font-bold">{gameMode}</Badge>
            {battleType !== "normal" && (
              <Badge className={`font-bold text-xs border ${
                battleType === "shared"   ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" :
                battleType === "top_pull" ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/40" :
                "bg-orange-500/20 text-orange-300 border-orange-500/40"
              }`}>
                {battleType === "shared" ? "SHARED" : battleType === "top_pull" ? "TOP PULL" : "TERMINAL"}
              </Badge>
            )}
            {totalRounds > 0 && (
              <span className="text-muted-foreground">
                Round <span className="text-foreground font-bold">{Math.min(currentRound + 1, totalRounds)}</span>/{totalRounds}
              </span>
            )}
            <div className="flex items-center gap-1 text-muted-foreground">
              <Eye className="w-3.5 h-3.5" /><span>0</span>
            </div>
          </div>
        </div>

        {/* Column grid */}
        <div className="flex items-start gap-4 w-full max-w-4xl overflow-hidden">
          {teamIndices.map((teamIdx, ti) => {
            const teamPlayers = players.filter((p) => p.teamIndex === teamIdx);
            return (
              <React.Fragment key={teamIdx}>
                {ti > 0 && (
                  <div
                    className="flex-shrink-0 flex items-center justify-center"
                    style={{ width: 40, height: reelH + 16 }}
                  >
                    <span className="text-base font-black text-muted-foreground/30 tracking-widest">VS</span>
                  </div>
                )}
                {teamPlayers.map((player) => {
                  const isWinner = winnerTeamIndex !== undefined && player.teamIndex === winnerTeamIndex;
                  const isLoser = winnerTeamIndex !== undefined && player.teamIndex !== winnerTeamIndex;
                  const tiebreakerResult = lastRoundResult?.results.find(
                    (r) => String(r.userId) === String(player.userId)
                  )?.item ?? null;
                  const roundResult = phase === "tiebreaker"
                    ? tiebreakerResult
                    : currentRoundData?.results.find((r) => String(r.userId) === String(player.userId))?.item ?? null;
                  const revealedItems = rounds
                    .slice(0, revealedRounds)
                    .flatMap((r) =>
                      r.results.filter((res) => String(res.userId) === String(player.userId)).map((res) => res.item)
                    );
                  return (
                    <PlayerColumn
                      key={player.userId}
                      player={player}
                      caseItems={caseItemsForRound}
                      currentRoundResult={roundResult}
                      revealedItems={revealedItems}
                      spinning={(spinning && phase === "playing") || tiebreakerSpinning}
                      isWinner={isWinner}
                      isLoser={isLoser}
                      showWinner={showWinner}
                      itemW={itemW}
                      reelH={reelH}
                    />
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
        </div>
      )}

      {/* ── Winner Banner ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showWinner && animBattle && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="flex-shrink-0 border-t border-border bg-card/90 backdrop-blur px-6 py-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              {battleType === "shared" ? (
                <>
                  <span className="text-2xl">🤝</span>
                  {(() => {
                    const realPlayers = animBattle.players.filter((p) => !p.isBot);
                    const totalPrize = (animBattle.cases ?? []).reduce((s: number, c: any) => s + (c.price ?? 0), 0) * maxPlayers;
                    const shareEach = Math.floor(totalPrize / Math.max(realPlayers.length, 1));
                    const isCurrentUserIn = realPlayers.some((p) => String(p.userId) === String(currentUserId));
                    return (
                      <div>
                        <div className="font-bold text-lg text-cyan-300">
                          {isCurrentUserIn ? "Everyone shares the prize!" : "Shared — everyone wins equally!"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Each player receives: <span className="text-cyan-300 font-bold">{shareEach.toLocaleString()} <GemIcon size={14} /></span>
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : battleType === "top_pull" ? (
                <>
                  <span className="text-2xl">🎯</span>
                  {winnerTeamIndex !== undefined ? (() => {
                    const winnerPlayers = animBattle.players.filter((p: any) => p.teamIndex === winnerTeamIndex);
                    const winnerName = winnerPlayers.map((p: any) => p.username).join(" & ");
                    const isCurrentUserWinner = winnerPlayers.some((p: any) => String(p.userId) === String(currentUserId));
                    return (
                      <div>
                        <div className="font-bold text-lg text-yellow-300">
                          {isCurrentUserWinner ? "🏆 Your top pull wins!" : `${winnerName} had the best pull!`}
                        </div>
                        <div className="text-xs text-muted-foreground">Top Pull mode — highest single item across all cases wins</div>
                      </div>
                    );
                  })() : <div className="font-bold text-lg text-yellow-300">Top Pull — no winner determined</div>}
                </>
              ) : battleType === "terminal" ? (
                <>
                  <span className="text-2xl">🏁</span>
                  {winnerTeamIndex !== undefined ? (() => {
                    const winnerPlayers = animBattle.players.filter((p: any) => p.teamIndex === winnerTeamIndex);
                    const winnerName = winnerPlayers.map((p: any) => p.username).join(" & ");
                    const isCurrentUserWinner = winnerPlayers.some((p: any) => String(p.userId) === String(currentUserId));
                    return (
                      <div>
                        <div className="font-bold text-lg text-orange-300">
                          {isCurrentUserWinner ? "🏆 Your last case wins!" : `${winnerName} won the last case!`}
                        </div>
                        <div className="text-xs text-muted-foreground">Terminal mode — highest pull in the final case wins</div>
                      </div>
                    );
                  })() : <div className="font-bold text-lg text-orange-300">Terminal — no winner determined</div>}
                </>
              ) : (
                <>
                  <Crown className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                  {winnerTeamIndex !== undefined ? (() => {
                    const tc = TEAM_COLORS[winnerTeamIndex] ?? TEAM_COLORS[0];
                    const winnerTeamPlayers = animBattle.players.filter((p) => p.teamIndex === winnerTeamIndex);
                    const realWinners = winnerTeamPlayers.filter((p) => !p.isBot);
                    const isMyTeam = realWinners.some((p) => String(p.userId) === String(currentUserId));
                    const prizePool = (animBattle.cases ?? []).reduce((s: number, c: any) => s + (c.price ?? 0), 0) * maxPlayers;
                    return (
                      <div>
                        <div className={`font-bold text-lg ${isMyTeam ? "text-yellow-400" : tc.text}`}>
                          {isMyTeam
                            ? "🏆 You win!"
                            : `${winnerTeamPlayers.map((p) => p.username).join(" & ")} wins!`}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Prize pool: <span className="text-yellow-400 font-bold">{prizePool.toLocaleString()} <GemIcon size={14} /></span>
                          {realWinners.length > 1 && (
                            <span className="ml-1">({Math.floor(prizePool / realWinners.length).toLocaleString()} <GemIcon size={12} /> each)</span>
                          )}
                        </div>
                      </div>
                    );
                  })() : null}
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {onCopyBattle && animBattle && (
                <Button
                  onClick={() => { onCopyBattle(animBattle); onClose(); }}
                  className="bg-violet-600 hover:bg-violet-700 font-bold gap-1.5 text-sm"
                >
                  <Package className="w-4 h-4" />
                  Copy Battle
                </Button>
              )}
              {onModifyBattle && animBattle && (
                <Button
                  onClick={() => { onModifyBattle(animBattle); onClose(); }}
                  variant="outline"
                  className="border-border font-bold gap-1.5 text-sm"
                >
                  Modify Battle
                </Button>
              )}
              <Button onClick={onClose} className="bg-primary hover:bg-primary/90 font-bold px-6">
                Close
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip button */}
      {(phase === "playing" || phase === "countdown") && (
        <button onClick={onClose} className="absolute bottom-4 right-4 text-xs text-muted-foreground/50 hover:text-muted-foreground underline">
          Skip
        </button>
      )}
    </div>
  );
}
