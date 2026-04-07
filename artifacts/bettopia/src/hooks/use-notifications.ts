import { useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "./use-toast";

export function useNotifications() {
  const { token, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const seenIds = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const poll = async () => {
      try {
        const res = await fetch("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const notifications: { id: number; type: string; message: string; createdAt: string }[] = await res.json();

        const fresh = notifications.filter((n) => !seenIds.current.has(n.id));
        if (!fresh.length) return;

        for (const n of fresh) {
          seenIds.current.add(n.id);
          const titles: Record<string, string> = {
            tip: "💎 Tip Received!",
            mention: "💬 You were mentioned!",
          };
          toast({
            title: titles[n.type] ?? "Notification",
            description: n.message,
          });
        }

        await fetch("/api/notifications/mark-read", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // silently ignore network errors
      }
    };

    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated, token, toast]);
}
