import React, { useState } from "react";
import { Layout } from "../components/Layout";
import { usePlayLimbo } from "@workspace/api-client-react";
import { GemIcon } from "../components/GemIcon";
import { useAuth } from "../contexts/AuthContext";
import { useCurrency } from "../contexts/CurrencyContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { useToast } from "../hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Limbo() {
  const { user, updateUser } = useAuth();
  const { displayToDl, dlToDisplay, label } = useCurrency();
  const [betAmount, setBetAmount] = useState<number>(10);
  const [targetMultiplier, setTargetMultiplier] = useState<number>(2.0);
  const [lastResult, setLastResult] = useState<any>(null);
  const [isRolling, setIsRolling] = useState(false);
  const playMutation = usePlayLimbo();
  const { toast } = useToast();

  const handlePlay = () => {
    if (!user) {
      toast({ title: "Login required", variant: "destructive" });
      return;
    }
    
    if (betAmount <= 0 || targetMultiplier <= 1) {
      toast({ title: "Invalid bet or multiplier", variant: "destructive" });
      return;
    }

    setIsRolling(true);
    setLastResult(null);

    playMutation.mutate({ data: { amount: displayToDl(betAmount), targetMultiplier } }, {
      onSuccess: (res) => {
        if (typeof (res as any).newBalance === "number") {
          updateUser({ balance: (res as any).newBalance });
        }
        setTimeout(() => {
          setLastResult(res);
          setIsRolling(false);
        }, 500);
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err.error || "Failed to play", variant: "destructive" });
        setIsRolling(false);
      }
    });
  };

  const winChance = targetMultiplier > 1 ? (99 / targetMultiplier).toFixed(2) : "0.00";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Limbo</h1>
        
        <Card className="bg-card/80 border-border overflow-hidden">
          <CardContent className="p-0 flex flex-col md:flex-row">
            {/* Game Area */}
            <div className="flex-1 p-6 md:p-12 flex items-center justify-center relative min-h-[240px] md:min-h-[400px]">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
              
              <div className="relative z-10 text-center">
                <AnimatePresence mode="wait">
                  {isRolling ? (
                    <motion.div
                      key="rolling"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.2 }}
                      className="text-6xl md:text-8xl font-black font-mono text-muted-foreground animate-pulse"
                    >
                      0.00x
                    </motion.div>
                  ) : lastResult ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`text-6xl md:text-8xl font-black font-mono ${lastResult.win ? 'text-green-500 drop-shadow-[0_0_20px_rgba(34,197,94,0.5)]' : 'text-destructive drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]'}`}
                    >
                      {lastResult.result.toFixed(2)}x
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle"
                      className="text-6xl md:text-8xl font-black font-mono text-muted-foreground"
                    >
                      {targetMultiplier.toFixed(2)}x
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {lastResult && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 text-5xl font-bold ${lastResult.win ? 'text-green-500' : 'text-destructive'}`}
                  >
                    {lastResult.win ? <>{`Won ${Math.floor(betAmount + dlToDisplay(lastResult.profit)).toLocaleString()} `}<GemIcon size={36} /></> : <>{`Lost ${betAmount} `}<GemIcon size={36} /></>}
                  </motion.div>
                )}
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
                    className="bg-input border-border font-mono"
                  />
                  <Button variant="outline" onClick={() => setBetAmount(betAmount / 2)}>1/2</Button>
                  <Button variant="outline" onClick={() => setBetAmount(betAmount * 2)}>2x</Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground">Target Multiplier</label>
                <Input 
                  type="number" 
                  step="0.01"
                  value={targetMultiplier} 
                  onChange={(e) => setTargetMultiplier(Number(e.target.value))}
                  className="bg-input border-border font-mono text-primary font-bold"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground">Win Chance</label>
                <div className="bg-input/50 border border-border rounded-md px-3 py-2 font-mono text-muted-foreground">
                  {winChance}%
                </div>
              </div>

              <Button 
                size="lg" 
                className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 mt-auto"
                onClick={handlePlay}
                disabled={isRolling || playMutation.isPending}
              >
                {isRolling ? "Rolling..." : "Play"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
