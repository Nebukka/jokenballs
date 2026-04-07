import { Router, type IRouter } from "express";
import { db, chatMessagesTable, usersTable, notificationsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router: IRouter = Router();

router.get("/chat/messages", async (_req, res) => {
  try {
    res.set("Cache-Control", "no-cache, no-store, must-revalidate");
    res.set("Pragma", "no-cache");
    const messages = await db.select().from(chatMessagesTable).orderBy(desc(chatMessagesTable.createdAt)).limit(50);
    const reversed = messages.reverse();

    // Gather unique userIds and fetch their current avatars in one query
    const uniqueUserIds = [...new Set(reversed.map((m) => m.userId))];
    const userAvatars: Record<number, string | null> = {};
    if (uniqueUserIds.length > 0) {
      const allUsers = await Promise.all(
        uniqueUserIds.map((uid) =>
          db.select({ id: usersTable.id, avatar: usersTable.avatar })
            .from(usersTable)
            .where(eq(usersTable.id, uid))
            .limit(1)
            .then((r) => r[0])
        )
      );
      for (const u of allUsers) {
        if (u) userAvatars[u.id] = u.avatar;
      }
    }

    res.json(reversed.map((m) => ({
      id: String(m.id),
      userId: String(m.userId),
      username: m.username,
      avatar: userAvatars[m.userId] ?? null,
      message: m.message,
      createdAt: m.createdAt?.toISOString(),
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/chat/messages", requireAuth, async (req: any, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim().length === 0) {
      res.status(400).json({ error: "Message cannot be empty" });
      return;
    }
    if (message.length > 200) {
      res.status(400).json({ error: "Message too long" });
      return;
    }
    const trimmed = message.trim();
    const [msg] = await db.insert(chatMessagesTable).values({
      userId: req.user.id,
      username: req.user.username,
      avatar: req.user.avatar,
      message: trimmed,
    }).returning();

    // Detect @username mentions and notify each mentioned user
    const mentionMatches = [...trimmed.matchAll(/@([a-zA-Z0-9_]+)/g)];
    if (mentionMatches.length > 0) {
      // Deduplicate mentions case-insensitively
      const lowered = new Set(mentionMatches.map((m) => m[1].toLowerCase()));

      // Fetch all users and match case-insensitively in JS
      const allUsers = await db
        .select({ id: usersTable.id, username: usersTable.username })
        .from(usersTable);

      const toNotify = allUsers.filter(
        (u) => u.id !== req.user.id && lowered.has(u.username.toLowerCase())
      );

      if (toNotify.length > 0) {
        await db.insert(notificationsTable).values(
          toNotify.map((u) => ({
            userId: u.id,
            type: "mention",
            message: `${req.user.username} mentioned you in chat!`,
          }))
        );
      }
    }

    res.json({
      id: String(msg.id),
      userId: String(msg.userId),
      username: msg.username,
      avatar: msg.avatar,
      message: msg.message,
      createdAt: msg.createdAt?.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
