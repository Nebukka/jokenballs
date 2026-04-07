import { Router, type IRouter } from "express";
import { db, casesTable, caseOpeningsTable, usersTable, gameBetsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "./auth";
import type { CaseItem } from "@workspace/db";

const router: IRouter = Router();

const GROWTOPIA_CASES = [
  {
    name: "Starter Case",
    imageUrl: "https://static.wikia.nocookie.net/growtopia/images/9/9e/ItemSprites.png/revision/latest?cb=20211123030456",
    price: 50,
    category: "standard",
    items: [
      { id: "world_lock", name: "World Lock", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "common", value: 10, chance: 60, color: "#9e9e9e" },
      { id: "diamond_lock", name: "Diamond Lock", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "uncommon", value: 50, chance: 25, color: "#2196f3" },
      { id: "magplant", name: "Magplant", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "rare", value: 200, chance: 10, color: "#4caf50" },
      { id: "magplant5000", name: "Legendary Magplant 5000", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 800, chance: 4, color: "#9c27b0" },
      { id: "golden_world_lock", name: "Golden World Lock", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "mythic", value: 3000, chance: 1, color: "#ffd700" },
    ] as CaseItem[]
  },
  {
    name: "Rare Finds",
    imageUrl: "https://static.wikia.nocookie.net/growtopia/images/9/9e/ItemSprites.png/revision/latest?cb=20211123030456",
    price: 150,
    category: "standard",
    items: [
      { id: "diamond_lock", name: "Diamond Lock", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "uncommon", value: 50, chance: 50, color: "#2196f3" },
      { id: "magplant", name: "Magplant", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "rare", value: 200, chance: 25, color: "#4caf50" },
      { id: "halloween_bat", name: "Halloween Bat", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "legendary", value: 400, chance: 12, color: "#ff9800" },
      { id: "legendary_wings", name: "Legendary Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 1000, chance: 8, color: "#9c27b0" },
      { id: "angel_wings", name: "Angel Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "mythic", value: 5000, chance: 5, color: "#ffd700" },
    ] as CaseItem[]
  },
  {
    name: "Legendary Box",
    imageUrl: "https://static.wikia.nocookie.net/growtopia/images/9/9e/ItemSprites.png/revision/latest?cb=20211123030456",
    price: 500,
    category: "premium",
    items: [
      { id: "magplant", name: "Magplant", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "rare", value: 200, chance: 40, color: "#4caf50" },
      { id: "halloween_bat", name: "Halloween Bat", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "legendary", value: 400, chance: 25, color: "#ff9800" },
      { id: "angel_wings", name: "Angel Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 5000, chance: 20, color: "#9c27b0" },
      { id: "dragon_hand", name: "Dragon Hand", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 3000, chance: 10, color: "#f44336" },
      { id: "celestial_dragon", name: "Celestial Dragon", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "mythic", value: 15000, chance: 5, color: "#e040fb" },
    ] as CaseItem[]
  },
  {
    name: "Diamond Case",
    imageUrl: "https://static.wikia.nocookie.net/growtopia/images/9/9e/ItemSprites.png/revision/latest?cb=20211123030456",
    price: 1000,
    category: "premium",
    items: [
      { id: "angel_wings", name: "Angel Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 5000, chance: 35, color: "#9c27b0" },
      { id: "dragon_hand", name: "Dragon Hand", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "epic", value: 3000, chance: 30, color: "#f44336" },
      { id: "celestial_dragon", name: "Celestial Dragon", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "mythic", value: 15000, chance: 20, color: "#e040fb" },
      { id: "nether_wings", name: "Nether Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "legendary", value: 8000, chance: 12, color: "#37474f" },
      { id: "legendary_celestial", name: "Legendary Celestial", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "divine", value: 50000, chance: 3, color: "#ffd700" },
    ] as CaseItem[]
  },
  {
    name: "Celestial Crate",
    imageUrl: "https://static.wikia.nocookie.net/growtopia/images/9/9e/ItemSprites.png/revision/latest?cb=20211123030456",
    price: 2500,
    category: "exclusive",
    items: [
      { id: "celestial_dragon", name: "Celestial Dragon", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "mythic", value: 15000, chance: 40, color: "#e040fb" },
      { id: "nether_wings", name: "Nether Wings", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "legendary", value: 8000, chance: 30, color: "#37474f" },
      { id: "legendary_celestial", name: "Legendary Celestial", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "divine", value: 50000, chance: 15, color: "#ffd700" },
      { id: "god_of_destruction", name: "God of Destruction", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "divine", value: 100000, chance: 10, color: "#ff1744" },
      { id: "ultimate_legendary", name: "Ultimate Legendary", imageUrl: "https://static.wikia.nocookie.net/growtopia/images/0/09/ItemSprites.png/revision/latest/scale-to-width-down/20?cb=20211123030456", rarity: "divine", value: 250000, chance: 5, color: "#ffffff" },
    ] as CaseItem[]
  },
];

async function seedCases() {
  const existing = await db.select().from(casesTable).limit(1);
  if (existing.length) return;
  for (const c of GROWTOPIA_CASES) {
    await db.insert(casesTable).values(c);
  }
}

seedCases().catch(console.error);

function formatCase(c: any) {
  return {
    id: String(c.id),
    name: c.name,
    imageUrl: c.imageUrl,
    price: c.price,
    category: c.category,
    isCommunity: c.isCommunity ?? false,
    createdById: c.createdById ?? null,
    createdByName: c.createdByName ?? null,
    items: (c.items as CaseItem[]).map((item) => ({
      ...item,
      imageUrl: item.imageUrl || "",
    })),
  };
}

// One-time forced rarest-item override per case (dev tool)
const forceRarestOnce = new Set<number>();

function rollItem(items: CaseItem[], caseId?: number): CaseItem {
  if (caseId !== undefined && forceRarestOnce.has(caseId)) {
    forceRarestOnce.delete(caseId);
    return items.reduce((min, item) => item.chance < min.chance ? item : min, items[0]);
  }
  const rand = Math.random() * 100;
  let cumulative = 0;
  for (const item of items) {
    cumulative += item.chance;
    if (rand <= cumulative) return item;
  }
  return items[items.length - 1];
}

router.post("/cases/:id/force-next-rarest", requireAuth, async (req: any, res) => {
  const caseId = parseInt(req.params.id);
  forceRarestOnce.add(caseId);
  res.json({ ok: true, caseId });
});

router.get("/cases", async (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    const cases = await db.select().from(casesTable);
    const openCounts = await db
      .select({ caseId: caseOpeningsTable.caseId, count: sql<number>`count(*)::int` })
      .from(caseOpeningsTable)
      .groupBy(caseOpeningsTable.caseId);
    const openCountMap = new Map(openCounts.map((r) => [r.caseId, r.count]));
    res.json(cases.map((c) => ({ ...formatCase(c), openCount: openCountMap.get(c.id) ?? 0 })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/cases/:id", async (req, res) => {
  try {
    const cases = await db.select().from(casesTable).where(eq(casesTable.id, parseInt(req.params.id))).limit(1);
    if (!cases.length) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    res.json(formatCase(cases[0]));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cases/:id/open", requireAuth, async (req: any, res) => {
  try {
    const caseId = parseInt(req.params.id);
    const cases = await db.select().from(casesTable).where(eq(casesTable.id, caseId)).limit(1);
    if (!cases.length) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    const c = cases[0];
    if (req.user.balance < c.price) {
      res.status(400).json({ error: "Insufficient balance" });
      return;
    }
    const items = c.items as CaseItem[];
    const wonItem = rollItem(items, caseId);
    const newBalance = req.user.balance - c.price + wonItem.value;
    await db.update(usersTable).set({
      balance: newBalance,
      totalWagered: req.user.totalWagered + c.price,
    }).where(eq(usersTable.id, req.user.id));
    await db.insert(caseOpeningsTable).values({
      userId: req.user.id,
      caseId,
      itemId: wonItem.id,
      itemName: wonItem.name,
      itemValue: wonItem.value,
      itemRarity: wonItem.rarity,
    });
    await db.insert(gameBetsTable).values({
      userId: req.user.id,
      username: req.user.username,
      game: "cases",
      amount: c.price,
      profit: wonItem.value - c.price,
      detail: `Won ${wonItem.name} from ${c.name}`,
    });
    res.json({
      item: wonItem,
      newBalance,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cases/:id", requireAuth, async (req: any, res) => {
  try {
    const caseId = parseInt(req.params.id);
    const cases = await db.select().from(casesTable).where(eq(casesTable.id, caseId)).limit(1);
    if (!cases.length) { res.status(404).json({ error: "Case not found" }); return; }
    const c = cases[0];
    if (!c.isCommunity) { res.status(403).json({ error: "Cannot delete official cases" }); return; }
    if (c.createdById !== req.user.id) { res.status(403).json({ error: "Not your case" }); return; }
    await db.delete(casesTable).where(eq(casesTable.id, caseId));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cases", requireAuth, async (req: any, res) => {
  try {
    const { name, items, imageUrl } = req.body as { name: string; items: CaseItem[]; imageUrl?: string };

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      res.status(400).json({ error: "Case name must be at least 2 characters" });
      return;
    }
    if (!Array.isArray(items) || items.length < 2) {
      res.status(400).json({ error: "A case must have at least 2 items" });
      return;
    }
    const totalChance = items.reduce((s, i) => s + (i.chance ?? 0), 0);
    if (Math.abs(totalChance - 100) > 0.0001) {
      res.status(400).json({ error: `Drop rates must sum to exactly 100% (got ${totalChance.toFixed(4)}%)` });
      return;
    }

    // Price = EV / 0.94  →  6% house edge
    const expectedValue = items.reduce((s, i) => s + i.value * (i.chance / 100), 0);
    const price = parseFloat((expectedValue / 0.94).toFixed(4));

    const [created] = await db.insert(casesTable).values({
      name: name.trim(),
      imageUrl: imageUrl ?? "",
      price,
      category: "community",
      items,
      isCommunity: true,
      createdById: req.user.id,
      createdByName: req.user.username,
    }).returning();

    res.status(201).json(formatCase(created));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
