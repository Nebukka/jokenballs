import { Router, type IRouter } from "express";
import { db, gameBetsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/bets/recent", async (_req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const bets = await db
      .select()
      .from(gameBetsTable)
      .orderBy(desc(gameBetsTable.createdAt))
      .limit(50);

    res.json(
      bets.map((b) => ({
        id: String(b.id),
        username: b.username,
        game: b.game,
        amount: b.amount,
        profit: b.profit,
        multiplier: b.multiplier ?? null,
        detail: b.detail ?? null,
        createdAt: b.createdAt?.toISOString(),
      }))
    );
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
