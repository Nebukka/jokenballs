import { Router, type IRouter } from "express";
import { db, usersTable, gameBetsTable } from "@workspace/db";
import { desc, gte, sql } from "drizzle-orm";

const router: IRouter = Router();

const PRIZES = [300, 200, 100, 75, 75, 50, 50, 50, 50, 50];

function getRaceWindow() {
  const now = new Date();
  const today9am = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9, 0, 0, 0));
  let raceStart: Date;
  let raceEnd: Date;
  if (now >= today9am) {
    raceStart = today9am;
    raceEnd = new Date(today9am.getTime() + 24 * 60 * 60 * 1000);
  } else {
    raceStart = new Date(today9am.getTime() - 24 * 60 * 60 * 1000);
    raceEnd = today9am;
  }
  return { raceStart, raceEnd };
}

router.get("/leaderboard", async (_req, res) => {
  try {
    const users = await db.select({
      id: usersTable.id,
      username: usersTable.username,
      avatar: usersTable.avatar,
      totalWagered: usersTable.totalWagered,
      level: usersTable.level,
    }).from(usersTable).orderBy(desc(usersTable.totalWagered)).limit(20);

    res.json(users.map((u) => ({
      userId: String(u.id),
      username: u.username,
      avatar: u.avatar,
      totalWagered: u.totalWagered,
      level: u.level,
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leaderboard/daily-race", async (_req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const { raceStart, raceEnd } = getRaceWindow();

    const rows = await db
      .select({
        userId: gameBetsTable.userId,
        username: gameBetsTable.username,
        wagered: sql<number>`sum(${gameBetsTable.amount})`.as("wagered"),
      })
      .from(gameBetsTable)
      .where(gte(gameBetsTable.createdAt, raceStart))
      .groupBy(gameBetsTable.userId, gameBetsTable.username)
      .orderBy(sql`wagered desc`)
      .limit(10);

    const leaders = rows.map((row, i) => ({
      rank: i + 1,
      userId: String(row.userId),
      username: row.username,
      wagered: Number(row.wagered ?? 0),
      prize: PRIZES[i] ?? 0,
    }));

    res.json({ leaders, endsAt: raceEnd.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
