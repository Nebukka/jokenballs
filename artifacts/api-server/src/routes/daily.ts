import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "./auth";
import { getLevelInfo, getLevelForWagered, getProgressPercent } from "../lib/levels";

const router: IRouter = Router();

function canClaim(lastClaim: Date | null): boolean {
  if (!lastClaim) return true;
  const now = new Date();
  const diff = now.getTime() - lastClaim.getTime();
  return diff >= 24 * 60 * 60 * 1000;
}

function msUntilNextClaim(lastClaim: Date | null): number {
  if (!lastClaim) return 0;
  const next = lastClaim.getTime() + 24 * 60 * 60 * 1000;
  return Math.max(0, next - Date.now());
}

// ── Get daily case status ─────────────────────────────────────────────────────
router.get("/daily/status", requireAuth, async (req: any, res) => {
  try {
    const user = req.user;
    const level = user.level ?? 1;
    const levelInfo = getLevelInfo(level);
    const progress = getProgressPercent(user.totalWagered ?? 0, level);

    res.json({
      level,
      levelInfo,
      progress,
      totalWagered: user.totalWagered ?? 0,
      canClaim: canClaim(user.lastDailyClaim),
      msUntilNextClaim: msUntilNextClaim(user.lastDailyClaim),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Claim daily case ─────────────────────────────────────────────────────────
router.post("/daily/claim", requireAuth, async (req: any, res) => {
  try {
    const user = req.user;

    if (!canClaim(user.lastDailyClaim)) {
      res.status(429).json({
        error: "Already claimed today",
        msUntilNextClaim: msUntilNextClaim(user.lastDailyClaim),
      });
      return;
    }

    const level = user.level ?? 1;
    const info = getLevelInfo(level);

    // Random reward in range for this level
    const reward = parseFloat(
      (info.dailyMin + Math.random() * (info.dailyMax - info.dailyMin)).toFixed(2)
    );

    const [updated] = await db
      .update(usersTable)
      .set({
        balance: sql`${usersTable.balance} + ${reward}`,
        lastDailyClaim: new Date(),
      })
      .where(eq(usersTable.id, user.id))
      .returning({ balance: usersTable.balance });

    res.json({ reward, newBalance: updated.balance, level, levelInfo: info });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
