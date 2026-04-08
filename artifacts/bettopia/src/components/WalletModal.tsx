import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Wallet, Loader2, CheckCircle2, Copy } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../contexts/AuthContext";
import dlSrc from "@assets/dl_1775514218033.webp";

type Tab = "deposit" | "withdraw";
type DepositStep = "form" | "loading" | "ready";
type WithdrawStep = "form" | "loading" | "done";

interface WalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletModal({ open, onOpenChange }: WalletModalProps) {
  const { user, token, updateUser } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("deposit");

  const [growId, setGrowId] = useState("");
  const [depositStep, setDepositStep] = useState<DepositStep>("form");
  const [depositWorld, setDepositWorld] = useState("");

  const [wGrowId, setWGrowId] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawStep, setWithdrawStep] = useState<WithdrawStep>("form");

  const resetDeposit = () => { setGrowId(""); setDepositStep("form"); setDepositWorld(""); };
  const resetWithdraw = () => { setWGrowId(""); setWithdrawAmount(""); setWithdrawStep("form"); };

  const handleTabChange = (t: Tab) => {
    setTab(t);
    resetDeposit();
    resetWithdraw();
  };

  const handleDeposit = async () => {
    if (!growId.trim()) {
      toast({ title: "Enter your GrowID", variant: "destructive" });
      return;
    }
    setDepositStep("loading");
    try {
      const res = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ growId: growId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setDepositWorld(data.worldName);
      setDepositStep("ready");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
      setDepositStep("form");
    }
  };

  const handleWithdraw = async () => {
    if (!wGrowId.trim()) {
      toast({ title: "Enter your GrowID", variant: "destructive" });
      return;
    }
    const amt = parseFloat(withdrawAmount);
    if (!amt || amt <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    if (amt > 2000) {
      toast({ title: "Maximum withdrawal is 2,000 DL at a time", variant: "destructive" });
      return;
    }
    if (user && amt > (user.balance ?? 0)) {
      toast({ title: "Insufficient balance", variant: "destructive" });
      return;
    }
    setWithdrawStep("loading");
    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ growId: wGrowId.trim(), amountDl: amt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      if (typeof data.newBalance === "number") updateUser({ balance: data.newBalance });
      setWithdrawStep("done");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
      setWithdrawStep("form");
    }
  };

  const copyWorld = () => {
    navigator.clipboard.writeText(depositWorld).then(() =>
      toast({ title: "Copied!", description: depositWorld })
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { resetDeposit(); resetWithdraw(); } onOpenChange(v); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border border-border bg-[#1a1a2e]" style={{ zIndex: 9999 }}>
        <div className="px-6 pt-5 pb-1">
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-white mb-4">
            <Wallet className="w-5 h-5 text-primary" />
            Wallet
          </DialogTitle>

          {/* Tabs */}
          <div className="flex gap-1 bg-[#12122a] rounded-lg p-1 mb-5">
            {(["deposit", "withdraw"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => handleTabChange(t)}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all capitalize ${
                  tab === t
                    ? "bg-primary text-white shadow"
                    : "text-muted-foreground hover:text-white"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {/* DEPOSIT */}
          {tab === "deposit" && (
            <div className="space-y-4 pb-6">
              {depositStep === "form" && (
                <>
                  <div>
                    <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Grow ID</label>
                    <Input
                      value={growId}
                      onChange={(e) => setGrowId(e.target.value)}
                      placeholder="YourGrowID"
                      className="bg-[#12122a] border-border text-white"
                      onKeyDown={(e) => e.key === "Enter" && handleDeposit()}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="mt-0.5 text-primary shrink-0">ℹ</span>
                    You will be given a world name, join it and{" "}
                    <span className="text-primary font-bold">TRADE</span>&nbsp;the bot.
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    Max deposit at once is <span className="font-bold text-white">3,000</span>{" "}
                    <img src={dlSrc} alt="DL" width={14} height={14} style={{ imageRendering: "pixelated", display: "inline-block" }} />
                  </p>
                  <Button onClick={handleDeposit} className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2.5">
                    DEPOSIT
                  </Button>
                </>
              )}

              {depositStep === "loading" && (
                <div className="flex flex-col items-center gap-4 py-6">
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  <p className="text-white font-semibold">Loading deposit world…</p>
                  <p className="text-xs text-muted-foreground">Setting up your personal deposit world</p>
                </div>
              )}

              {depositStep === "ready" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    <span className="text-green-400 text-sm font-semibold">World is ready!</span>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Your deposit world</label>
                    <div className="flex gap-2">
                      <div className="flex-1 bg-[#12122a] border border-border rounded-md px-3 py-2 font-mono font-bold text-primary text-sm tracking-widest">
                        {depositWorld}
                      </div>
                      <Button variant="outline" size="icon" onClick={copyWorld} className="shrink-0 border-border">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Go to <span className="font-bold text-primary">{depositWorld}</span> in Growtopia, then <span className="font-bold text-white">TRADE</span> the bot your items. Your balance will be updated automatically once the bot confirms.
                  </p>
                  <Button variant="outline" onClick={resetDeposit} className="w-full border-border text-muted-foreground">
                    Start New Deposit
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* WITHDRAW */}
          {tab === "withdraw" && (
            <div className="space-y-4 pb-6">
              {withdrawStep === "form" && (
                <>
                  <div>
                    <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Grow ID</label>
                    <Input
                      value={wGrowId}
                      onChange={(e) => setWGrowId(e.target.value)}
                      placeholder="YourGrowID"
                      className="bg-[#12122a] border-border text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Amount (DL)</label>
                    <Input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="0"
                      min={1}
                      max={2000}
                      className="bg-[#12122a] border-border text-white"
                      onKeyDown={(e) => e.key === "Enter" && handleWithdraw()}
                    />
                    {user && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Available: <span className="text-white font-semibold">{user.balance?.toLocaleString(undefined, { maximumFractionDigits: 2 })} DL</span>
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="mt-0.5 text-primary shrink-0">ℹ</span>
                    The Growtopia bot will deliver your winnings to your GrowID in-game.
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    Max withdrawal at once is <span className="font-bold text-white">2,000</span>{" "}
                    <img src={dlSrc} alt="DL" width={14} height={14} style={{ imageRendering: "pixelated", display: "inline-block" }} />
                  </p>
                  <Button onClick={handleWithdraw} className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2.5">
                    WITHDRAW
                  </Button>
                </>
              )}

              {withdrawStep === "loading" && (
                <div className="flex flex-col items-center gap-4 py-6">
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  <p className="text-white font-semibold">Processing withdrawal…</p>
                  <p className="text-xs text-muted-foreground">The bot is preparing your items</p>
                </div>
              )}

              {withdrawStep === "done" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    <span className="text-green-400 text-sm font-semibold">Withdrawal submitted!</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The Growtopia bot will trade{" "}
                    <span className="text-white font-bold">{parseFloat(withdrawAmount).toLocaleString()} DL</span> worth of items to{" "}
                    <span className="text-primary font-bold">{wGrowId}</span> shortly.
                  </p>
                  <Button variant="outline" onClick={resetWithdraw} className="w-full border-border text-muted-foreground">
                    New Withdrawal
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
