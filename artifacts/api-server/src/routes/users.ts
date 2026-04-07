import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "./auth";

const router: IRouter = Router();

router.post("/users/:id/tip", requireAuth, async (req: any, res) => {
  try {
    const recipientId = parseInt(req.params.id, 10);
    const senderId = req.user.id;

    if (isNaN(recipientId)) {
      res.status(400).json({ error: "Invalid user id" });
      return;
    }
    if (recipientId === senderId) {
      res.status(400).json({ error: "You cannot tip yourself" });
      return;
    }

    const amount = parseFloat(req.body.amount);
    if (!amount || !isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: "Invalid tip amount" });
      return;
    }
    if (amount < 0.01) {
      res.status(400).json({ error: "Minimum tip is 0.01 DL" });
      return;
    }
    if (req.user.balance < amount) {
      res.status(400).json({ error: "Insufficient balance" });
      return;
    }

    const recipients = await db.select().from(usersTable).where(eq(usersTable.id, recipientId)).limit(1);
    if (!recipients.length) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    await db.transaction(async (tx) => {
      await tx.update(usersTable)
        .set({ balance: sql`${usersTable.balance} - ${amount}` })
        .where(eq(usersTable.id, senderId));
      await tx.update(usersTable)
        .set({ balance: sql`${usersTable.balance} + ${amount}` })
        .where(eq(usersTable.id, recipientId));
    });

    res.json({ success: true, tipped: amount, recipient: recipients[0].username });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid user id" });
      return;
    }
    const users = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!users.length) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const u = users[0];
    res.json({
      id: String(u.id),
      username: u.username,
      avatar: u.avatar,
      level: u.level,
      totalWagered: u.totalWagered,
      allTimeLow: u.allTimeLow,
      allTimeHigh: u.allTimeHigh,
      createdAt: u.createdAt?.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
