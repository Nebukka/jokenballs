import React, { useState } from "react";
import navalMineSrc from "@assets/naval_mine_1775530215571.webp";
import { Layout } from "../components/Layout";
import { useStartMines, useRevealMines, useCashoutMines } from "@workspace/api-client-react";
import { GemIcon } from "../components/GemIcon";
import { useAuth } from "../contexts/AuthContext";
import { useCurrency } from "../contexts/CurrencyContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { useToast } from "../hooks/use-toast";
import { Diamond } from "lucide-react";
import { motion } from "framer-motion";

export default function Mines() {
  const { user, updateUser, deltaBalance } = useAuth();
  const { displayToDl, dlToDisplay, label } = useCurrency();
  const [betAmount, setBetAmount] = useState<number>(10);
  const [mineCount, setMineCount] = useState<number>(3);
  
  const [gameId, setGameId] = useState<string | null>(null);
  const [revealedTiles, setRevealedTiles] = useState<Record<number, 'diamond' | 'mine'>>({});
  const [currentMultiplier, setCurrentMultiplier] = useState<number>(1.0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [allMines, setAllMines] = useState<number[]>([]);

  const startMutation = useStartMines();
  const revealMutation = useRevealMines();
  const cashoutMutation = useCashoutMines();
  const { toast } = useToast();

  const handleStart = () => {
    if (!user) {
      toast({ title: "Login required", variant: "destructive" });
      return;
    }
    
    startMutation.mutate({ data: { amount: displayToDl(betAmount), mineCount } }, {
      onSuccess: (res) => {
        deltaBalance(-displayToDl(betAmount));
        setGameId(res.gameId);
        setRevealedTiles({});
        setIsGameOver(false);
        setCurrentMultiplier(1.0);
        setAllMines([]);
      },
      onError: (err: any) => {
        toast({ title: "Error starting game", description: err.error || "Unknown error", variant: "destructive" });
      }
    });
  };

  const handleReveal = (index: number) => {
    if (!gameId || isGameOver || revealedTiles[index]) return;

    revealMutation.mutate({ data: { gameId, tileIndex: index } }, {
      onSuccess: (res) => {
        setRevealedTiles(prev => ({
          ...prev,
          [index]: res.isMine ? 'mine' : 'diamond'
        }));
        
        if (typeof (res as any).newBalance === "number") {
          updateUser({ balance: (res as any).newBalance });
        }
        if (res.gameOver) {
          setIsGameOver(true);
          setGameId(null);
          if (res.minePositions) setAllMines(res.minePositions);
          toast({ 
            title: res.isMine ? "BOOM! You hit a mine!" : "Game Over", 
            variant: "destructive" 
          });
        } else {
          setCurrentMultiplier(res.currentMultiplier);
        }
      },
      onError: (err: any) => {
        toast({ title: "Error revealing tile", description: err.error || "Unknown error", variant: "destructive" });
      }
    });
  };

  const handleCashout = () => {
    if (!gameId || isGameOver) return;
    
    cashoutMutation.mutate({ data: { gameId } }, {
      onSuccess: (res) => {
        if (typeof (res as any).newBalance === "number") {
          updateUser({ balance: (res as any).newBalance });
        }
        setIsGameOver(true);
        setGameId(null);
        if (res.minePositions) setAllMines(res.minePositions);
        toast({ 
          title: <span className="text-2xl font-black text-green-400">Cashed out!</span>,
          description: (
            <span className="text-xl font-bold flex items-center gap-1">
              Won {Math.floor(betAmount + dlToDisplay(res.profit)).toLocaleString()} <GemIcon size={18} />
            </span>
          ),
        });
      },
      onError: (err: any) => {
        toast({ title: "Error cashing out", description: err.error || "Unknown error", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <img src={navalMineSrc} alt="mine" className="w-8 h-8 object-contain" style={{ imageRendering: "pixelated" }} />
          Mines
        </h1>

        <Card className="bg-card/80 border-border overflow-hidden">
          <CardContent className="p-0 flex flex-col md:flex-row">
            
            {/* Grid Area */}
            <div className="flex-1 p-8 flex items-center justify-center min-h-[400px] bg-background">
              <div className="grid grid-cols-5 gap-2 max-w-[400px] w-full aspect-square">
                {Array.from({ length: 25 }).map((_, i) => {
                  const isRevealed = !!revealedTiles[i];
                  const type = revealedTiles[i];
                  const isMineEndgame = isGameOver && allMines.includes(i) && !isRevealed;

                  return (
                    <motion.button
                      whileHover={!isGameOver && !isRevealed && gameId ? { scale: 1.05 } : {}}
                      whileTap={!isGameOver && !isRevealed && gameId ? { scale: 0.95 } : {}}
                      key={i}
                      onClick={() => handleReveal(i)}
                      disabled={isGameOver || isRevealed || !gameId}
                      className={`relative w-full h-full rounded-md shadow-md flex items-center justify-center transition-colors
                        ${isRevealed 
                          ? type === 'diamond' 
                            ? 'bg-green-500/20 border-2 border-green-500 shadow-[inset_0_0_15px_rgba(34,197,94,0.3)]' 
                            : 'bg-destructive/20 border-2 border-destructive shadow-[inset_0_0_15px_rgba(239,68,68,0.3)]'
                          : isMineEndgame
                            ? 'bg-destructive/10 border border-destructive/50 opacity-50'
                            : 'bg-card border border-border hover:bg-card/80'
                        }
                      `}
                    >
                      {isRevealed && type === 'diamond' && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                          <Diamond className="w-8 h-8 text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                        </motion.div>
                      )}
                      {isRevealed && type === 'mine' && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                          <img src={navalMineSrc} alt="mine" className="w-8 h-8 object-contain drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" style={{ imageRendering: "pixelated" }} />
                        </motion.div>
                      )}
                      {isMineEndgame && (
                        <img src={navalMineSrc} alt="mine" className="w-6 h-6 object-contain opacity-50" style={{ imageRendering: "pixelated" }} />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Controls */}
            <div className="w-full md:w-80 bg-sidebar p-6 border-t md:border-t-0 md:border-l border-border flex flex-col gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">Bet Amount (<GemIcon size={12} /> {label})</label>
                <div className="flex gap-2">
                  <Input 
                    type="number" 
                    value={betAmount} 
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    disabled={!!gameId}
                    className="bg-input border-border font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground">Mines</label>
                <Input 
                  type="number" 
                  value={mineCount} 
                  onChange={(e) => setMineCount(Number(e.target.value))}
                  disabled={!!gameId}
                  min={1}
                  max={24}
                  className="bg-input border-border font-mono"
                />
              </div>

              {gameId && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-md text-center">
                  <div className="text-sm text-primary mb-1 font-semibold">Current Multiplier</div>
                  <div className="text-2xl font-bold font-mono text-white">{currentMultiplier.toFixed(2)}x</div>
                </div>
              )}

              {gameId ? (
                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold mt-auto bg-green-500 hover:bg-green-600 text-white"
                  onClick={handleCashout}
                  disabled={cashoutMutation.isPending || Object.keys(revealedTiles).length === 0}
                >
                  Cashout
                </Button>
              ) : (
                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold mt-auto bg-primary hover:bg-primary/90"
                  onClick={handleStart}
                  disabled={startMutation.isPending}
                >
                  Bet
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
