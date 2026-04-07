import React, { useRef, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";
import { useCurrency } from "../contexts/CurrencyContext";
import { Button } from "./ui/button";
import { LogOut } from "lucide-react";
import { UserAvatar } from "./UserAvatar";
import { useLogout } from "@workspace/api-client-react";

function useAnimatedBalance(target: number, duration = 450): number {
  const [displayed, setDisplayed] = useState(target);
  const displayedRef = useRef(target);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (displayedRef.current === target) return;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    const from = displayedRef.current;

    const step = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (target - from) * eased;
      displayedRef.current = current;
      setDisplayed(current);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return displayed;
}

interface NavbarProps {
  sidebarOpen?: boolean;
}

export function Navbar({ sidebarOpen = true }: NavbarProps) {
  const { user, logout } = useAuth();
  const { formatBalance, iconSrc, label, cycleCurrency } = useCurrency();
  const [, setLocation] = useLocation();
  const logoutMutation = useLogout();

  const rawBalance = user?.balance ?? 0;
  const animatedBalance = useAnimatedBalance(rawBalance);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
        setLocation("/");
      }
    });
  };

  return (
    <nav
      className={`h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 fixed top-0 right-0 z-40 flex items-center px-6 transition-all duration-300 ${sidebarOpen ? "left-72" : "left-0"}`}
    >
      {/* Left — logo */}
      <div className="flex-1 flex items-center">
        <Link href="/" className="text-3xl tracking-tight" style={{ fontFamily: "'Chango', cursive" }}>
          <span className="text-primary" style={{ textShadow: "0 0 8px #a855f7, 0 0 20px #9b59b680" }}>Case</span><span style={{ color: "#f472b6", textShadow: "0 0 8px #f472b6, 0 0 20px #ec489980" }}>Topia</span>
        </Link>
      </div>

      {/* Center — balance */}
      <div className="flex items-center gap-2">
        {user && (
          <>
            <div className="bg-card border border-border px-4 py-1.5 rounded-full flex items-center gap-2 font-bold text-sm" style={{ fontVariantNumeric: "tabular-nums", fontFeatureSettings: '"tnum"', fontFamily: "'Open Sans', sans-serif" }}>
              {formatBalance(animatedBalance)}
              <button
                onClick={cycleCurrency}
                title={`Switch currency (currently ${label})`}
                className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
              >
                <img
                  src={iconSrc}
                  alt={label}
                  width={18}
                  height={18}
                  style={{ imageRendering: "pixelated", display: "inline-block" }}
                />
              </button>
            </div>
            <button
              className="w-8 h-8 rounded-md flex items-center justify-center text-white font-black text-lg leading-none"
              style={{ background: "#7c3aed", boxShadow: "0 0 12px #7c3aed88" }}
            >
              +
            </button>
          </>
        )}
      </div>

      {/* Right — profile / auth */}
      <div className="flex-1 flex items-center justify-end gap-4">
        {user ? (
          <>
            <Link href="/profile" className="flex items-center gap-2 hover:bg-card px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-border">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center overflow-hidden">
                <UserAvatar avatar={user.avatar} size={32} />
              </div>
              <span className="font-semibold text-sm">{user.username}</span>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
              <LogOut className="h-5 w-5" />
            </Button>
          </>
        ) : (
          <>
            <Link href="/login">
              <Button variant="ghost" className="font-semibold">Login</Button>
            </Link>
            <Link href="/register">
              <Button className="font-semibold bg-primary hover:bg-primary/90 text-primary-foreground">Register</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
