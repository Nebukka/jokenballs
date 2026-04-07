import React, { useState } from "react";
import { Layout } from "../components/Layout";
import { useAuth } from "../contexts/AuthContext";
import { GemIcon } from "../components/GemIcon";
import { useCurrency } from "../contexts/CurrencyContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { useToast } from "../hooks/use-toast";
import { motion } from "framer-motion";
import navalMineSrc from "@assets/naval_mine_1775529823663.webp";

// Frontend mock for Cross game since there's no backend API
export default function Cross() {
  const { user, deltaBalance } = useAuth();
  const { displayToDl, dlToDisplay, label } = useCurrency();
  const [betAmount, setBetAmount] = useState<number>(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentRow, setCurrentRow] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [mineTile, setMineTile] = useState<{ row: number; tile: number } | null>(null);
  const [revealedTraps, setRevealedTraps] = useState<{ row: number; tile: number }[]>([]);
  const { toast } = useToast();

  const ROWS = 10;
  const TILES_PER_ROW = 3;

  const handleStart = () => {
    if (!user) {
      toast({ title: "Login required", variant: "destructive" });
      return;
    }
    deltaBalance(-displayToDl(betAmount));
    setIsPlaying(true);
    setCurrentRow(0);
    setMultiplier(1.0);
    setMineTile(null);
    setRevealedTraps([]);
  };

  const handleStep = (tileIndex: number) => {
    const isMine = Math.random() < 0.33;
    
    if (isMine) {
      setMineTile({ row: currentRow, tile: tileIndex });
      toast({ title: "Oh no! You got exploded!", variant: "destructive" });
      setIsPlaying(false);
    } else {
      // Reveal a trap in the current row (one of the other tiles)
      const otherTiles = Array.from({ length: TILES_PER_ROW }, (_, i) => i).filter(i => i !== tileIndex);
      const trapTile = otherTiles[Math.floor(Math.random() * otherTiles.length)];
      setRevealedTraps(prev => [...prev, { row: currentRow, tile: trapTile }]);

      const newMult = multiplier * 1.3;
      setMultiplier(newMult);
      setCurrentRow(prev => prev + 1);
      
      if (currentRow === ROWS - 1) {
        deltaBalance(displayToDl(betAmount) * newMult);
        toast({
          title: <span className="text-2xl font-black text-green-400">You made it across!</span>,
          description: <span className="text-xl font-bold flex items-center gap-1">Won {(betAmount * newMult).toFixed(0)} <GemIcon size={18} /></span>
        });
        setIsPlaying(false);
      }
    }
  };

  const handleCashout = () => {
    deltaBalance(displayToDl(betAmount) * multiplier);
    toast({
      title: <span className="text-2xl font-black text-green-400">Cashed out!</span>,
      description: <span className="text-xl font-bold flex items-center gap-1">Won {(betAmount * multiplier).toFixed(0)} <GemIcon size={18} /></span>
    });
    setIsPlaying(false);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          Tower
        </h1>
        <p className="text-muted-foreground">Get across without hitting a trap. Cash out anytime.</p>

        <Card className="bg-card/80 border-border overflow-hidden">
          <CardContent className="p-0 flex flex-col md:flex-row">
            
            <div className="flex-1 p-8 flex flex-col items-center justify-end min-h-[500px] bg-[#0d0d1a] gap-2">
              {[...Array(ROWS)].map((_, rowIndex) => {
                // Reverse index so row 0 is at the bottom visually
                const r = ROWS - 1 - rowIndex;
                const isActive = isPlaying && currentRow === r;
                const isPassed = currentRow > r;

                return (
                  <div key={r} className="flex gap-4 w-full max-w-[300px] opacity-100">
                    {[...Array(TILES_PER_ROW)].map((_, t) => {
                      const isMineSpot = mineTile?.row === r && mineTile?.tile === t;
                      const isRevealedTrap = !isMineSpot && revealedTraps.some(rt => rt.row === r && rt.tile === t);
                      return (
                        <motion.button
                          whileHover={isActive ? { scale: 1.05 } : {}}
                          whileTap={isActive ? { scale: 0.95 } : {}}
                          key={t}
                          disabled={!isActive}
                          onClick={() => handleStep(t)}
                          className={`h-12 flex-1 rounded-md border transition-all flex items-center justify-center ${
                            isMineSpot
                              ? 'bg-red-500/20 border-red-500/60'
                              : isRevealedTrap
                                ? 'bg-orange-500/10 border-orange-500/40'
                                : isPassed
                                  ? 'bg-green-500/20 border-green-500/50'
                                  : isActive
                                    ? 'bg-primary/20 border-primary cursor-pointer hover:bg-primary/40 animate-pulse'
                                    : 'bg-card border-border opacity-50'
                          }`}
                        >
                          {(isMineSpot || isRevealedTrap) && (
                            <img
                              src={navalMineSrc}
                              alt="mine"
                              className="w-8 h-8 object-contain"
                              style={{ imageRendering: "pixelated", opacity: isRevealedTrap ? 0.55 : 1 }}
                            />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="w-full md:w-80 bg-sidebar p-6 border-t md:border-t-0 md:border-l border-border flex flex-col gap-6">
              <div className="space-y-3">
                <label className="text-lg font-bold text-foreground flex items-center gap-1.5">Bet Amount (<GemIcon size={16} /> {label})</label>
                <div className="flex gap-2">
                  <Input 
                    type="number" 
                    value={betAmount} 
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    disabled={isPlaying}
                    className="bg-input border-border font-mono text-xl h-12"
                  />
                </div>
              </div>

              {isPlaying && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-md text-center">
                  <div className="text-sm text-primary mb-1 font-semibold">Current Multiplier</div>
                  <div className="text-2xl font-bold font-mono text-white">{multiplier.toFixed(2)}x</div>
                </div>
              )}

              {isPlaying ? (
                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold mt-auto bg-green-500 hover:bg-green-600 text-white"
                  onClick={handleCashout}
                  disabled={currentRow === 0}
                >
                  Cashout
                </Button>
              ) : (
                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold mt-auto bg-primary hover:bg-primary/90"
                  onClick={handleStart}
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
