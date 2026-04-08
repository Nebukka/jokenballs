import { Router, type IRouter } from "express";
import { db, usersTable, gameBetsTable, tierClaimsTable } from "@workspace/db";
import { eq, sql, and, gte } from "drizzle-orm";
import { requireAuth } from "./auth";
import {
  getLevelForWagered,
  getProgressPercent,
  TIERS,
  getUnlockedTiers,
  getRakebackPercent,
  getRakebackLabel,
  canClaimMonthlyRakeback,
  LEVEL_THRESHOLDS,
} from "../lib/levels";

const router: IRouter = Router();

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
}

// ── Rewards status (level + tiers + monthly) ──────────────────────────────────
router.get("/daily/status", requireAuth, async (req: any, res) => {
  try {
    const user = req.user;
    const level = user.level ?? 1;
    const progress = getProgressPercent(user.totalWagered ?? 0, level);
    const nextThreshold = level < 150 ? LEVEL_THRESHOLDS[level + 1] : null;

    // Which tiers claimed today?
    const claimedToday = await db
      .select({ tier: tierClaimsTable.tier })
      .from(tierClaimsTable)
      .where(
        and(
          eq(tierClaimsTable.userId, user.id),
          gte(tierClaimsTable.claimedAt, startOfToday())
        )
      );
    const claimedTierNums = new Set(claimedToday.map((c) => c.tier));

    // Monthly rakeback
    const monthlyBets = await db
      .select({ profit: gameBetsTable.profit })
      .from(gameBetsTable)
      .where(
        and(
          eq(gameBetsTable.userId, user.id),
          gte(gameBetsTable.createdAt, startOfMonth())
        )
      );
    const monthlyLoss = monthlyBets.reduce(
      (sum, b) => sum + (b.profit < 0 ? Math.abs(b.profit) : 0),
      0
    );
    const rakebackPercent = getRakebackPercent(monthlyLoss);
    const rakebackLabel = getRakebackLabel(monthlyLoss);
    const rakebackAmount = parseFloat((monthlyLoss * rakebackPercent / 100).toFixed(2));
    const canClaimRakeback = canClaimMonthlyRakeback(user.lastMonthlyRakeback);

    const tiers = TIERS.map((t) => ({
      ...t,
      unlocked: level >= t.requiredLevel,
      claimed: claimedTierNums.has(t.tier),
    }));

    res.json({
      level,
      progress,
      totalWagered: user.totalWagered ?? 0,
      nextThreshold,
      tiers,
      monthly: {
        monthlyLoss,
        rakebackPercent,
        rakebackLabel,
        rakebackAmount,
        canClaim: canClaimRakeback && rakebackAmount > 0,
      },
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Claim a single tier case ─────────────────────────────────────────────────
router.post("/daily/claim-tier", requireAuth, async (req: any, res) => {
  try {
    const { tier: tierNum } = req.body ?? {};
    if (!tierNum) {
      res.status(400).json({ error: "tier required" });
      return;
    }
    const tier = TIERS.find((t) => t.tier === tierNum);
    if (!tier) {
      res.status(400).json({ error: "Invalid tier" });
      return;
    }
    const user = req.user;
    if ((user.level ?? 1) < tier.requiredLevel) {
      res.status(403).json({ error: `Requires Level ${tier.requiredLevel}` });
      return;
    }

    // Check already claimed today
    const already = await db
      .select({ id: tierClaimsTable.id })
      .from(tierClaimsTable)
      .where(
        and(
          eq(tierClaimsTable.userId, user.id),
          eq(tierClaimsTable.tier, tierNum),
          gte(tierClaimsTable.claimedAt, startOfToday())
        )
      )
      .limit(1);

    if (already.length) {
      res.status(429).json({ error: "Already claimed this tier today" });
      return;
    }

    const reward = parseFloat(
      (tier.dailyMin + Math.random() * (tier.dailyMax - tier.dailyMin)).toFixed(2)
    );

    const [updated] = await db.transaction(async (tx) => {
      await tx.insert(tierClaimsTable).values({
        userId: user.id,
        tier: tierNum,
        reward,
      });
      return tx
        .update(usersTable)
        .set({ balance: sql`${usersTable.balance} + ${reward}` })
        .where(eq(usersTable.id, user.id))
        .returning({ balance: usersTable.balance });
    });

    res.json({ reward, newBalance: updated.balance, tier: tierNum });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Claim ALL available tier cases ───────────────────────────────────────────
router.post("/daily/claim-all", requireAuth, async (req: any, res) => {
  try {
    const user = req.user;
    const level = user.level ?? 1;
    const unlocked = TIERS.filter((t) => level >= t.requiredLevel);

    const claimedToday = await db
      .select({ tier: tierClaimsTable.tier })
      .from(tierClaimsTable)
      .where(
        and(
          eq(tierClaimsTable.userId, user.id),
          gte(tierClaimsTable.claimedAt, startOfToday())
        )
      );
    const claimedSet = new Set(claimedToday.map((c) => c.tier));
    const toClaimTiers = unlocked.filter((t) => !claimedSet.has(t.tier));

    if (!toClaimTiers.length) {
      res.status(429).json({ error: "All available cases already claimed today" });
      return;
    }

    const claims = toClaimTiers.map((t) => ({
      tier: t.tier,
      reward: parseFloat(
        (t.dailyMin + Math.random() * (t.dailyMax - t.dailyMin)).toFixed(2)
      ),
    }));
    const totalReward = claims.reduce((s, c) => s + c.reward, 0);

    const [updated] = await db.transaction(async (tx) => {
      await tx.insert(tierClaimsTable).values(
        claims.map((c) => ({ userId: user.id, tier: c.tier, reward: c.reward }))
      );
      return tx
        .update(usersTable)
        .set({ balance: sql`${usersTable.balance} + ${totalReward}` })
        .where(eq(usersTable.id, user.id))
        .returning({ balance: usersTable.balance });
    });

    res.json({ claims, totalReward, newBalance: updated.balance });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Claim monthly rakeback ───────────────────────────────────────────────────
router.post("/daily/claim-monthly", requireAuth, async (req: any, res) => {
  try {
    const user = req.user;

    if (!canClaimMonthlyRakeback(user.lastMonthlyRakeback)) {
      res.status(429).json({ error: "Already claimed this month's rakeback" });
      return;
    }

    const monthlyBets = await db
      .select({ profit: gameBetsTable.profit })
      .from(gameBetsTable)
      .where(
        and(
          eq(gameBetsTable.userId, user.id),
          gte(gameBetsTable.createdAt, startOfMonth())
        )
      );
    const monthlyLoss = monthlyBets.reduce(
      (sum, b) => sum + (b.profit < 0 ? Math.abs(b.profit) : 0),
      0
    );
    const pct = getRakebackPercent(monthlyLoss);
    const amount = parseFloat((monthlyLoss * pct / 100).toFixed(2));

    if (amount <= 0) {
      res.status(400).json({ error: "No rakeback available (minimum 100 DL loss required)" });
      return;
    }

    const [updated] = await db
      .update(usersTable)
      .set({
        balance: sql`${usersTable.balance} + ${amount}`,
        lastMonthlyRakeback: new Date(),
      })
      .where(eq(usersTable.id, user.id))
      .returning({ balance: usersTable.balance });

    res.json({ amount, percent: pct, newBalance: updated.balance });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
