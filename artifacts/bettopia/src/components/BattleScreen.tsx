import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Package, Crown, Eye, Bot, Loader2, LogOut, Volume2, VolumeX } from "lucide-react";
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
  battleType?: string;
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
  { border: "border-blue-500",  bg: "bg-blue-500/10",  text: "text-blue-400",  glow: "shadow-[0_0_18px_rgba(59,130,246,0.6)]",  hex: "#3B82F6" },
  { border: "border-red-500",   bg: "bg-red-500/10",   text: "text-red-400",   glow: "shadow-[0_0_18px_rgba(239,68,68,0.6)]",   hex: "#EF4444" },
  { border: "border-green-500", bg: "bg-green-500/10", text: "text-green-400", glow: "shadow-[0_0_18px_rgba(34,197,94,0.6)]",   hex: "#22C55E" },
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

const REEL_VISIBLE = 3;
const REEL_STRIP_COUNT = 28;

// ─── Value formatting ─────────────────────────────────────────────────────────

function formatVal(v: number) {
  if (v >= 100) return { n: +(v / 100).toFixed(2), unit: "BGL" };
  if (v >= 1)   return { n: +v.toFixed(2),          unit: "DL"  };
  return          { n: Math.round(v * 100),           unit: "WL"  };
}

function ValDisplay({ value, size = 11 }: { value: number; size?: number }) {
  const { n, unit } = formatVal(value);
  return (
    <span className="flex items-center gap-0.5 font-bold">
      {n.toLocaleString()}
      {unit === "BGL" ? <span className="text-yellow-400 font-black" style={{ fontSize: size }}>BGL</span>
       : unit === "WL" ? <span className="text-blue-400 font-bold" style={{ fontSize: size }}>WL</span>
       : <GemIcon size={size} />}
    </span>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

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
  for (let i = 0; i < REEL_STRIP_COUNT - 3; i++) {
    random.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  const pad1 = pool[Math.floor(Math.random() * pool.length)];
  const pad2 = pool[Math.floor(Math.random() * pool.length)];
  return [...shuffle(random), result, pad1, pad2];
}

function computeItemH(maxPlayers: number): number {
  if (maxPlayers <= 2) return 118;
  if (maxPlayers <= 3) return 100;
  if (maxPlayers <= 4) return 84;
  return 70;
}

// ─── Audio ───────────────────────────────────────────────────────────────────

function createAudioCtx(): AudioContext | null {
  try { return new (window.AudioContext || (window as any).webkitAudioContext)(); } catch { return null; }
}

function playTick(ctx: AudioContext, muted: boolean) {
  if (muted) return;
  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);
  const sr = ctx.sampleRate;
  const snapLen = Math.floor(sr * 0.008);
  const snapBuf = ctx.createBuffer(1, snapLen, sr);
  const sd = snapBuf.getChannelData(0);
  for (let i = 0; i < snapLen; i++) sd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 3);
  const snap = ctx.createBufferSource();
  snap.buffer = snapBuf;
  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = "bandpass"; snapFilter.frequency.value = 3200; snapFilter.Q.value = 0.8;
  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.25, t); snapGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.008);
  snap.connect(snapFilter); snapFilter.connect(snapGain); snapGain.connect(master);
  snap.start(t);
  const fund = ctx.createOscillator();
  fund.type = "sine";
  fund.frequency.setValueAtTime(260, t); fund.frequency.exponentialRampToValueAtTime(120, t + 0.045);
  const fundGain = ctx.createGain();
  fundGain.gain.setValueAtTime(0, t); fundGain.gain.linearRampToValueAtTime(0.5, t + 0.002);
  fundGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  fund.connect(fundGain); fundGain.connect(master);
  fund.start(t); fund.stop(t + 0.08);
  const harm = ctx.createOscillator();
  harm.type = "sine";
  harm.frequency.setValueAtTime(520, t); harm.frequency.exponentialRampToValueAtTime(240, t + 0.03);
  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0, t); harmGain.gain.linearRampToValueAtTime(0.18, t + 0.002);
  harmGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  harm.connect(harmGain); harmGain.connect(master);
  harm.start(t); harm.stop(t + 0.05);
}

function playStopClick(ctx: AudioContext, muted: boolean) {
  if (muted) return;
  const t = ctx.currentTime;
  const sr = ctx.sampleRate;
  const master = ctx.createGain();
  master.gain.value = 0.75;
  master.connect(ctx.destination);
  const transientLen = Math.floor(sr * 0.010);
  const transientBuf = ctx.createBuffer(1, transientLen, sr);
  const td = transientBuf.getChannelData(0);
  for (let i = 0; i < transientLen; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / transientLen, 2);
  const transient = ctx.createBufferSource();
  transient.buffer = transientBuf;
  const tf = ctx.createBiquadFilter();
  tf.type = "bandpass"; tf.frequency.value = 3800; tf.Q.value = 0.8;
  const tg = ctx.createGain();
  tg.gain.setValueAtTime(0.45, t); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.010);
  transient.connect(tf); tf.connect(tg); tg.connect(master);
  transient.start(t);
  const thud = ctx.createOscillator();
  thud.type = "sine";
  thud.frequency.setValueAtTime(300, t); thud.frequency.exponentialRampToValueAtTime(75, t + 0.10);
  const thudGain = ctx.createGain();
  thudGain.gain.setValueAtTime(0, t); thudGain.gain.linearRampToValueAtTime(0.9, t + 0.003);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  thud.connect(thudGain); thudGain.connect(master);
  thud.start(t); thud.stop(t + 0.18);
  const shimmer = ctx.createOscillator();
  shimmer.type = "sine"; shimmer.frequency.value = 640;
  const shimmerGain = ctx.createGain();
  shimmerGain.gain.setValueAtTime(0, t); shimmerGain.gain.linearRampToValueAtTime(0.14, t + 0.003);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  shimmer.connect(shimmerGain); shimmerGain.connect(master);
  shimmer.start(t); shimmer.stop(t + 0.11);
}

function playWinSound(ctx: AudioContext, muted: boolean) {
  if (muted) return;
  const t = ctx.currentTime;
  const sr = ctx.sampleRate;
  const crackLen = Math.floor(sr * 0.018);
  const crackBuf = ctx.createBuffer(1, crackLen, sr);
  const cd = crackBuf.getChannelData(0);
  for (let i = 0; i < crackLen; i++) cd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / crackLen, 1.5);
  const crackSrc = ctx.createBufferSource();
  crackSrc.buffer = crackBuf;
  const crackBp = ctx.createBiquadFilter();
  crackBp.type = "bandpass"; crackBp.frequency.value = 5000; crackBp.Q.value = 0.6;
  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.35, t); crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
  crackSrc.connect(crackBp); crackBp.connect(crackGain); crackGain.connect(ctx.destination);
  crackSrc.start(t);
  [311, 415, 523, 622, 784].forEach((freq, i) => {
    const sp = ctx.createOscillator();
    sp.type = "sine"; sp.frequency.value = freq;
    const spGain = ctx.createGain();
    const onset = 0.05 + i * 0.07;
    spGain.gain.setValueAtTime(0, t + onset);
    spGain.gain.linearRampToValueAtTime(0.06, t + onset + 0.02);
    spGain.gain.exponentialRampToValueAtTime(0.0001, t + onset + 0.5);
    sp.connect(spGain); spGain.connect(ctx.destination);
    sp.start(t + onset); sp.stop(t + onset + 0.55);
  });
}

// ─── Vertical Reel ───────────────────────────────────────────────────────────

interface VerticalReelProps {
  caseItems: BattleItem[];
  result: BattleItem;
  spin: boolean;
  won: boolean;
  itemH: number;
  audioCtx: AudioContext | null;
  muted: boolean;
}

function VerticalReel({ caseItems, result, spin, won, itemH, audioCtx, muted }: VerticalReelProps) {
  const strip = useMemo(() => buildStrip(caseItems, result), []);
  const reelH = itemH * REEL_VISIBLE;
  const RESULT_IDX = REEL_STRIP_COUNT - 3;
  const center = Math.floor(REEL_VISIBLE / 2);
  const targetY = -(RESULT_IDX - center) * itemH;
  const stripRef = useRef<HTMLDivElement>(null);
  const lastTickIdx = useRef(-1);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!spin || !stripRef.current || !audioCtx) return;
    lastTickIdx.current = -1;
    const el = stripRef.current;
    const loop = () => {
      const mat = window.getComputedStyle(el).transform;
      if (mat && mat !== "none") {
        const vals = mat.match(/matrix.*\((.+)\)/)?.[1].split(",");
        const rawY = vals ? parseFloat(vals[5] ?? "0") : 0;
        const pos = Math.abs(rawY);
        const idx = Math.floor(pos / itemH);
        if (idx !== lastTickIdx.current && idx > 0) {
          lastTickIdx.current = idx;
          playTick(audioCtx, muted);
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [spin]);

  useEffect(() => {
    if (!spin && audioCtx) {
      playStopClick(audioCtx, muted);
    }
  }, [spin]);

  return (
    <div
      className="relative overflow-hidden w-full"
      style={{ height: reelH }}
    >
      {/* Selector highlight on center slot */}
      <div
        className="absolute inset-x-0 z-10 border-2 border-primary/80 pointer-events-none"
        style={{ top: center * itemH, height: itemH }}
      />
      {/* Top fade */}
      <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-background/60 to-transparent pointer-events-none" style={{ height: itemH * 0.6 }} />
      {/* Bottom fade */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background/60 to-transparent pointer-events-none" style={{ height: itemH * 0.6 }} />

      <motion.div
        ref={stripRef}
        className="absolute top-0 left-0 w-full"
        style={{ y: 0 }}
        animate={spin ? { y: targetY } : { y: 0 }}
        transition={spin ? { duration: 2.2, ease: [0.05, 0.35, 0.15, 1.0] } : { duration: 0 }}
      >
        {strip.map((item, i) => {
          const c = RARITY_COLOR[item.rarity] ?? "#888";
          const isResult = i === RESULT_IDX;
          const imgSize = Math.round(itemH * 0.62);
          return (
            <div
              key={i}
              className="w-full flex items-center justify-center"
              style={{
                height: itemH,
                backgroundColor: isResult && won ? c + "18" : "transparent",
              }}
            >
              <div
                className="rounded-xl flex items-center justify-center border-2 flex-shrink-0"
                style={{
                  width: imgSize + 14,
                  height: imgSize + 14,
                  backgroundColor: c + "22",
                  borderColor: isResult && won ? c + "cc" : c + "44",
                  boxShadow: isResult && won ? `0 0 18px ${c}88` : undefined,
                }}
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    style={{ width: imgSize, height: imgSize, objectFit: "contain", imageRendering: "pixelated" }}
                  />
                ) : (
                  <div className="rounded" style={{ width: imgSize * 0.7, height: imgSize * 0.7, backgroundColor: c, opacity: 0.85 }} />
                )}
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ─── Player Column ────────────────────────────────────────────────────────────

interface PlayerColProps {
  player: BattlePlayer;
  caseItems: BattleItem[];
  currentRoundResult: BattleItem | null;
  revealedItems: { item: BattleItem; chance?: number }[];
  spinning: boolean;
  isWinner: boolean;
  isLoser: boolean;
  showWinner: boolean;
  itemH: number;
  round: number;
  audioCtx: AudioContext | null;
  muted: boolean;
}

function PlayerColumn({
  player, caseItems, currentRoundResult, revealedItems,
  spinning, isWinner, isLoser, showWinner, itemH, round, audioCtx, muted
}: PlayerColProps) {
  const tc = TEAM_COLORS[player.teamIndex] ?? TEAM_COLORS[0];

  return (
    <div className={`flex flex-col flex-1 min-w-0 transition-all duration-500 ${showWinner && isLoser ? "opacity-35" : ""}`}>
      {/* ── Player header ── */}
      <div className={`flex-shrink-0 flex items-center justify-between gap-1 px-2 py-1.5 border-b border-border/20 ${showWinner && isWinner ? tc.bg : ""}`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <div className={`w-6 h-6 rounded-full border-2 ${tc.border} flex items-center justify-center font-bold text-[10px] flex-shrink-0 ${tc.text} ${tc.bg}`}>
            {player.username.charAt(0).toUpperCase()}
          </div>
          <span className={`text-xs font-bold truncate ${tc.text}`}>{player.username}</span>
          {showWinner && isWinner && <Crown className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" />}
          {player.isBot && <Bot className="w-2.5 h-2.5 text-muted-foreground/50 flex-shrink-0" />}
        </div>
        <span className={`text-xs flex-shrink-0 ${tc.text}`}>
          <ValDisplay value={player.totalValue} size={10} />
        </span>
      </div>

      {/* ── Vertical Reel ── */}
      <div
        className={`flex-shrink-0 border-2 transition-all duration-500 ${showWinner && isWinner ? `${tc.border} ${tc.glow}` : "border-border/20"}`}
        style={{ background: "rgba(0,0,0,0.4)" }}
      >
        {currentRoundResult ? (
          <VerticalReel
            key={round}
            caseItems={caseItems}
            result={currentRoundResult}
            spin={spinning}
            won={isWinner}
            itemH={itemH}
            audioCtx={audioCtx}
            muted={muted}
          />
        ) : (
          <div
            className="w-full flex items-center justify-center text-muted-foreground/20"
            style={{ height: itemH * REEL_VISIBLE }}
          >
            <Package className="w-10 h-10" />
          </div>
        )}
      </div>

      {/* ── Pulled items ── */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {revealedItems.length === 0 ? (
          <div className="text-center text-muted-foreground/20 text-[10px] py-3">no pulls yet</div>
        ) : (
          [...revealedItems].reverse().map(({ item, chance }, i) => {
            const c = RARITY_COLOR[item.rarity] ?? "#888";
            return (
              <motion.div
                key={revealedItems.length - 1 - i}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 border-b border-border/10 px-2 py-1.5 hover:bg-white/5 transition-colors"
              >
                <div
                  className="w-8 h-8 flex-shrink-0 rounded-lg flex items-center justify-center border"
                  style={{ backgroundColor: c + "22", borderColor: c + "55" }}
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} style={{ width: 22, height: 22, objectFit: "contain", imageRendering: "pixelated" }} />
                  ) : (
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: c }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold text-foreground truncate leading-tight">{item.name}</div>
                  <div className="text-[10px] text-muted-foreground"><ValDisplay value={item.value} size={9} /></div>
                </div>
                {chance != null && (
                  <div className="text-[9px] text-muted-foreground/60 flex-shrink-0">{chance.toFixed(2)}%</div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Lobby Slot ───────────────────────────────────────────────────────────────

function LobbySlot({ player, teamIndex, isCreator, addingBot, onAddBot }: {
  player?: BattlePlayer; slotIndex: number; teamIndex: number;
  isCreator: boolean; addingBot: boolean; onAddBot: () => void;
}) {
  const tc = TEAM_COLORS[teamIndex] ?? TEAM_COLORS[0];
  return (
    <div className={`flex flex-col items-center gap-3 flex-1 min-w-0 rounded-xl border-2 p-4 transition-all ${
      !player ? "border-dashed border-border/30 bg-background/20" : `${tc.border} ${tc.bg}`
    }`}>
      {!player ? (
        <>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-border/30 flex items-center justify-center">
            <div className="text-muted-foreground/30 text-2xl font-bold">?</div>
          </div>
          <div className="text-sm text-muted-foreground/50">Waiting...</div>
          {isCreator && (
            <Button size="sm" variant="outline" onClick={onAddBot} disabled={addingBot}
              className="border-dashed border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 gap-1.5">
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
          {player.isBot
            ? <Badge variant="outline" className={`text-[10px] ${tc.text} border-current`}><Bot className="w-2.5 h-2.5 mr-1" />Bot</Badge>
            : <div className="flex items-center gap-1 text-xs text-green-400"><div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />Ready</div>
          }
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
  const [muted, setMuted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);

  const initAudio = () => {
    if (!audioCtxRef.current) audioCtxRef.current = createAudioCtx();
    if (audioCtxRef.current?.state === "suspended") audioCtxRef.current.resume();
  };

  const toggleMute = () => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  };

  const tick = (fn: () => void, ms: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fn, ms);
  };

  // Poll while waiting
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

  // Countdown
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) { setPhase("playing"); return; }
    tick(() => setCountdown((c) => c - 1), 900);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, countdown]);

  // Play rounds
  useEffect(() => {
    if (phase !== "playing" || !animBattle) return;
    const totalRounds = animBattle.rounds?.length ?? 0;
    if (currentRound >= totalRounds) {
      if (animBattle.isDraw) {
        tick(() => setPhase("tiebreaker"), 800);
      } else {
        tick(() => {
          setShowWinner(true);
          setPhase("done");
          if (audioCtxRef.current) playWinSound(audioCtxRef.current, mutedRef.current);
        }, 1000);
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

  // Tiebreaker
  useEffect(() => {
    if (phase !== "tiebreaker" || !animBattle) return;
    tick(() => {
      setTiebreakerSpinning(true);
      tick(() => {
        setTiebreakerSpinning(false);
        tick(() => {
          setShowWinner(true);
          setPhase("done");
          if (audioCtxRef.current) playWinSound(audioCtxRef.current, mutedRef.current);
        }, 600);
      }, 3000);
    }, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, animBattle]);

  const handleAddBot = useCallback(async () => {
    if (!onAddBot || addingBot) return;
    initAudio();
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
    } finally { setAddingBot(false); }
  }, [onAddBot, addingBot, liveBattle.id]);

  const handleLeave = useCallback(async () => {
    if (!onLeave || leaving) return;
    setLeaving(true);
    try { await onLeave(liveBattle.id); onClose(); }
    finally { setLeaving(false); setLeaveConfirm(false); }
  }, [onLeave, leaving, liveBattle.id, onClose]);

  // ── Derived data ──────────────────────────────────────────────────────────

  const battle = animBattle ?? liveBattle;
  const players = (phase === "waiting" ? liveBattle : battle).players;
  const rounds = animBattle?.rounds ?? [];
  const totalRounds = rounds.length;
  const winnerTeamIndex = animBattle?.winnerTeamIndex ?? battle.winnerTeamIndex;
  const gameMode = liveBattle.gameMode || "1v1";
  const battleType = liveBattle.battleType ?? (liveBattle.isShared ? "shared" : "normal");
  const maxPlayers = liveBattle.maxPlayers;
  const numTeams = getNumTeams(gameMode);
  const itemH = computeItemH(maxPlayers);

  const currentRoundData = rounds[currentRound] ?? null;
  const tiebreakerRoundData = rounds[rounds.length - 1] ?? null;
  const caseForRound = animBattle?.cases?.[currentRound] ?? animBattle?.cases?.[0];
  const caseItemsForRound = (caseForRound?.items ?? []) as BattleItem[];
  const teamIndices = [...new Set(players.map((p) => p.teamIndex))].sort();

  const occupiedSlots = new Map<number, BattlePlayer>();
  for (const p of liveBattle.players) occupiedSlots.set(p.slotIndex ?? 0, p);

  const totalPrize = (liveBattle.cases ?? []).reduce((s, c) => s + (c.price ?? 0), 0) * maxPlayers;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background overflow-hidden" onClick={initAudio}>

      {/* ── Top bar ───────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center gap-2 px-3 py-2 border-b border-border/20 bg-card/40 backdrop-blur">
        <Button variant="ghost" size="sm" onClick={onClose}
          className="gap-1 text-muted-foreground hover:text-foreground font-bold uppercase tracking-wide text-xs px-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {/* Case strip */}
        <div className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
          {liveBattle.cases?.map((c, i) => {
            const isCurrent = phase === "playing" && i === currentRound;
            return (
              <div key={c.id}
                className={`flex-shrink-0 flex items-center gap-1 rounded-md px-2 py-1 border text-xs font-semibold transition-all ${
                  isCurrent ? "border-primary bg-primary/15 text-foreground" : "border-border/30 bg-background/30 text-muted-foreground/60"
                }`}>
                <Package className={`w-3 h-3 ${isCurrent ? "text-primary" : ""}`} />
                <span className="truncate max-w-[70px]">{c.name}</span>
              </div>
            );
          })}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="w-3.5 h-3.5" /><span>0</span>
          </div>
          <Badge variant="outline" className="font-bold text-xs">{gameMode}</Badge>
          {battleType !== "normal" && (
            <Badge className={`font-bold text-xs border ${
              battleType === "shared"   ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" :
              battleType === "top_pull" ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/40" :
              "bg-orange-500/20 text-orange-300 border-orange-500/40"
            }`}>
              {battleType === "shared" ? "SHARED" : battleType === "top_pull" ? "TOP PULL" : "TERMINAL"}
            </Badge>
          )}
          <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
            Prize: <ValDisplay value={totalPrize} size={11} />
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); toggleMute(); initAudio(); }}
            className="w-7 h-7 rounded-lg border border-border/30 bg-background/40 flex items-center justify-center hover:border-primary/40 hover:bg-primary/10 transition-all"
            title={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-muted-foreground" /> : <Volume2 className="w-3.5 h-3.5 text-foreground" />}
          </button>
        </div>
      </div>

      {/* ── Waiting Lobby ─────────────────────────────────────────────── */}
      {phase === "waiting" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 py-6">
          <div className="text-center">
            <div className="text-2xl font-black mb-1">Waiting for players...</div>
            <div className="text-sm text-muted-foreground">
              {isCreator ? "Add bots to fill empty slots, or wait for real players." : "Waiting for the host to start."}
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
                        <LobbySlot key={slotIdx} slotIndex={slotIdx} teamIndex={teamIdx}
                          player={occupiedSlots.get(slotIdx)} isCreator={isCreator}
                          addingBot={addingBot} onAddBot={handleAddBot} />
                      );
                    })}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <div className="text-xs text-muted-foreground/50 flex items-center gap-1">
            Prize pool: <ValDisplay value={totalPrize} size={12} />
            {" · "}Bots are free to add
          </div>
          {onLeave && (
            <div className="flex flex-col items-center gap-2">
              {!leaveConfirm ? (
                <button onClick={() => setLeaveConfirm(true)}
                  className="text-xs text-muted-foreground/40 hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <LogOut className="w-3.5 h-3.5" />Leave battle
                </button>
              ) : (
                <div className="flex flex-col items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-6 py-4">
                  <div className="text-sm font-semibold text-red-400">
                    {isCreator ? "Cancel battle and refund everyone?" : "Leave and get refunded?"}
                  </div>
                  <div className="flex gap-2 mt-1">
                    <Button size="sm" variant="outline" onClick={() => setLeaveConfirm(false)} disabled={leaving}
                      className="border-border text-muted-foreground">Stay</Button>
                    <Button size="sm" onClick={handleLeave} disabled={leaving}
                      className="bg-red-600 hover:bg-red-700 text-white gap-1.5">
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

      {/* ── Countdown overlay ─────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "countdown" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <AnimatePresence mode="wait">
              <motion.div key={countdown}
                initial={{ scale: 2.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.5 }}
                className="text-9xl font-black text-primary drop-shadow-[0_0_60px_rgba(139,92,246,0.9)]">
                {countdown === 0 ? "GO!" : countdown}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Tiebreaker overlay ────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "tiebreaker" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="flex flex-col items-center gap-3">
              <div className="text-5xl">🤝</div>
              <div className="text-3xl font-black text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.8)] tracking-wide">DRAW!</div>
              <div className="text-sm font-bold text-muted-foreground animate-pulse">Tiebreaker spin...</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Round number flash ────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "playing" && spinning && currentRound < totalRounds && (
          <motion.div key={`round-${currentRound}`}
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 0.1, scale: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <span className="text-[18rem] font-black text-foreground leading-none select-none">
              {currentRound + 1}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Battle animation area ──────────────────────────────────────── */}
      {phase !== "waiting" && animBattle && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Round indicator */}
          {totalRounds > 0 && (
            <div className="flex-shrink-0 flex items-center justify-center gap-3 py-1.5 border-b border-border/10">
              {rounds.map((_, i) => (
                <div key={i}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i < revealedRounds ? "bg-primary" : i === currentRound && spinning ? "bg-primary/50 animate-pulse" : "bg-border/40"
                  }`}
                />
              ))}
              <span className="text-xs text-muted-foreground">
                Round <span className="text-foreground font-bold">{Math.min(currentRound + 1, totalRounds)}</span>/{totalRounds}
              </span>
            </div>
          )}

          {/* Player columns */}
          <div className="flex-shrink-0 flex items-stretch border-b border-border/20" style={{ height: itemH * REEL_VISIBLE + 36 }}>
            {teamIndices.map((teamIdx, ti) => {
              const teamPlayers = players.filter((p) => p.teamIndex === teamIdx);
              return (
                <React.Fragment key={teamIdx}>
                  {ti > 0 && (
                    <div className="flex-shrink-0 flex items-center justify-center border-x border-border/20 bg-background/20" style={{ width: 32 }}>
                      <span className="text-xs font-black text-muted-foreground/40 [writing-mode:vertical-lr]">VS</span>
                    </div>
                  )}
                  {teamPlayers.map((player) => {
                    const isWinner = winnerTeamIndex !== undefined && player.teamIndex === winnerTeamIndex;
                    const isLoser = winnerTeamIndex !== undefined && player.teamIndex !== winnerTeamIndex;
                    const roundResult = phase === "tiebreaker"
                      ? tiebreakerRoundData?.results.find((r) => String(r.userId) === String(player.userId))?.item ?? null
                      : currentRoundData?.results.find((r) => String(r.userId) === String(player.userId))?.item ?? null;
                    const revealedItems = rounds.slice(0, revealedRounds).map((r, ri) => {
                      const item = r.results.find((res) => String(res.userId) === String(player.userId))?.item;
                      if (!item) return null;
                      const caseForRi = animBattle.cases?.[ri];
                      const catalogItem = caseForRi?.items.find((ci) => ci.id === item.id || (ci.name === item.name && ci.value === item.value));
                      return { item, chance: catalogItem?.chance };
                    }).filter(Boolean) as { item: BattleItem; chance?: number }[];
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
                        itemH={itemH}
                        round={phase === "tiebreaker" ? currentRound + 1000 : currentRound}
                        audioCtx={audioCtxRef.current}
                        muted={mutedRef.current}
                      />
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>

          {/* Item history section — per player scrollable */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            {teamIndices.map((teamIdx, ti) => {
              const teamPlayers = players.filter((p) => p.teamIndex === teamIdx);
              return (
                <React.Fragment key={teamIdx}>
                  {ti > 0 && <div className="flex-shrink-0 w-8 border-x border-border/20 bg-background/20" />}
                  {teamPlayers.map((player) => {
                    const revealedItems = rounds.slice(0, revealedRounds).map((r, ri) => {
                      const item = r.results.find((res) => String(res.userId) === String(player.userId))?.item;
                      if (!item) return null;
                      const caseForRi = animBattle.cases?.[ri];
                      const catalogItem = caseForRi?.items.find((ci) => ci.id === item.id || (ci.name === item.name && ci.value === item.value));
                      return { item, chance: catalogItem?.chance };
                    }).filter(Boolean) as { item: BattleItem; chance?: number }[];
                    const tc = TEAM_COLORS[player.teamIndex] ?? TEAM_COLORS[0];
                    const isWinner = winnerTeamIndex !== undefined && player.teamIndex === winnerTeamIndex;
                    return (
                      <div key={player.userId} className="flex-1 min-w-0 flex flex-col border-r border-border/10 last:border-r-0 overflow-hidden">
                        {/* history header */}
                        <div className="flex-shrink-0 flex items-center justify-between px-2 py-1.5 border-b border-border/10 bg-background/30">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className={`w-5 h-5 rounded-full border ${tc.border} ${tc.bg} flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${tc.text}`}>
                              {player.username.charAt(0).toUpperCase()}
                            </div>
                            <span className={`text-[10px] font-bold truncate ${tc.text}`}>{player.username}</span>
                            {showWinner && isWinner && <Crown className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />}
                          </div>
                          <span className={`text-[10px] flex-shrink-0 ${tc.text}`}>
                            <ValDisplay value={player.totalValue} size={9} />
                          </span>
                        </div>
                        {/* history items */}
                        <div className="flex-1 overflow-y-auto">
                          {revealedItems.length === 0 ? (
                            <div className="text-[10px] text-muted-foreground/20 text-center py-4">—</div>
                          ) : (
                            [...revealedItems].reverse().map(({ item, chance }, i) => {
                              const c = RARITY_COLOR[item.rarity] ?? "#888";
                              return (
                                <motion.div key={revealedItems.length - 1 - i}
                                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                  className="flex items-center gap-1.5 border-b border-border/10 px-2 py-1.5 hover:bg-white/[0.03]">
                                  <div className="w-7 h-7 flex-shrink-0 rounded-md flex items-center justify-center border"
                                    style={{ backgroundColor: c + "22", borderColor: c + "44" }}>
                                    {item.imageUrl
                                      ? <img src={item.imageUrl} alt={item.name} style={{ width: 18, height: 18, objectFit: "contain", imageRendering: "pixelated" }} />
                                      : <div className="w-3.5 h-3.5 rounded" style={{ backgroundColor: c }} />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-[9px] font-semibold text-foreground truncate leading-tight">{item.name}</div>
                                    <div className="text-[9px] text-muted-foreground/70"><ValDisplay value={item.value} size={8} /></div>
                                  </div>
                                  {chance != null && (
                                    <div className="text-[8px] text-muted-foreground/50 flex-shrink-0">{chance.toFixed(2)}%</div>
                                  )}
                                </motion.div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Winner Banner ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {showWinner && animBattle && (
          <motion.div
            initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="flex-shrink-0 border-t border-border bg-card/90 backdrop-blur px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              {battleType === "shared" ? (
                <>
                  <span className="text-xl">🤝</span>
                  <div>
                    <div className="font-bold text-base text-cyan-300">Everyone shares the prize!</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      Each player receives: <ValDisplay value={Math.floor(totalPrize / Math.max(animBattle.players.filter((p) => !p.isBot).length, 1))} size={12} />
                    </div>
                  </div>
                </>
              ) : winnerTeamIndex !== undefined ? (
                <>
                  <span className="text-xl">🏆</span>
                  {(() => {
                    const wp = animBattle.players.filter((p) => p.teamIndex === winnerTeamIndex);
                    const isMe = wp.some((p) => String(p.userId) === String(currentUserId));
                    const label = isMe ? "You win!" : `${wp.map((p) => p.username).join(" & ")} wins!`;
                    const tc = TEAM_COLORS[winnerTeamIndex] ?? TEAM_COLORS[0];
                    return (
                      <div>
                        <div className={`font-bold text-base ${tc.text}`}>{label}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          Prize: <ValDisplay value={totalPrize} size={12} />
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="font-bold text-base text-muted-foreground">Battle complete</div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {onCopyBattle && (
                <Button size="sm" variant="outline" onClick={() => onCopyBattle(animBattle)}
                  className="text-xs gap-1 border-border/50">
                  Replay
                </Button>
              )}
              <Button size="sm" onClick={onClose} className="text-xs bg-primary hover:bg-primary/90">
                Close
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
