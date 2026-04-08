import { db, casesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./lib/logger";

const OFFICIAL_CASES = [
  {
    name: "Lucky Day",
    imageUrl: "chest:#7C3AED|/api/assets/l_drag_1775619570342.webp",
    price: 0.1808,
    category: "community",
    isCommunity: false,
    createdById: null,
    createdByName: null,
    items: [
      { id: "dirt_block", name: "Dirt Block", color: "#795548", value: 0.01, chance: 99.988, rarity: "common", imageUrl: "/api/assets/ItemSprites_1775515530120.webp" },
      { id: "toxic_waste", name: "Toxic Waste", color: "#76ff03", value: 800, chance: 0.01, rarity: "legendary", imageUrl: "/api/assets/toxic_waste_1775542150980.webp" },
      { id: "dragon_of_legend", name: "Dragon Of Legend", color: "#9c27b0", value: 3000, chance: 0.001, rarity: "legendary", imageUrl: "/api/assets/l_drag_1775619570342.webp" },
      { id: "raymans_fist", name: "Rayman's Fist", color: "#e0e0e0", value: 5000, chance: 0.001, rarity: "legendary", imageUrl: "/api/assets/raymans_fist_1775521703679.webp" },
    ],
  },
  {
    name: "Super Summer",
    imageUrl: "chest:#DC2626|/api/assets/neptune's_tridemt_1775542674170.webp",
    price: 334.8805,
    category: "community",
    isCommunity: false,
    createdById: 1,
    createdByName: "Cylax",
    items: [
      { id: "atomic_fireball", name: "Atomic Fireball", color: "#ff3d00", value: 0.7, chance: 66.1, rarity: "common", imageUrl: "/api/assets/atomic_firebal_1775620063492.webp" },
      { id: "sandcastle", name: "Sandcastle", color: "#fbc02d", value: 120, chance: 8, rarity: "epic", imageUrl: "/api/assets/sandcastle_1775619849193.webp" },
      { id: "phoenix_mantle", name: "Phoenix Mantle", color: "#ef6c00", value: 250, chance: 5, rarity: "epic", imageUrl: "/api/assets/p_mantle_1775542738537.webp" },
      { id: "phoenix_pacifier", name: "Phoenix Pacifier", color: "#ff6f00", value: 400, chance: 3.5, rarity: "mythic", imageUrl: "/api/assets/phoenix_pacifier_1775619864774.webp" },
      { id: "phoenix_sword", name: "Phoenix Sword", color: "#ef5350", value: 550, chance: 2.75, rarity: "mythic", imageUrl: "/api/assets/p_sword_1775619879406.webp" },
      { id: "phoenix_feet", name: "Phoenix Feet", color: "#ff7043", value: 600, chance: 2.25, rarity: "mythic", imageUrl: "/api/assets/phoenix_feet_1775542710878.webp" },
      { id: "neptunes_trident", name: "Neptune's Trident", color: "#00acc1", value: 60000, chance: 0.4, rarity: "legendary", imageUrl: "/api/assets/neptune's_tridemt_1775542674170.webp" },
      { id: "occeans_eternal_wake", name: "Occean's Eternal Wake", color: "#00bcd4", value: 80, chance: 12, rarity: "epic", imageUrl: "/api/assets/occean's_eternal_wake_1775619718793.webp" },
    ],
  },
  {
    name: "Starter Pack",
    imageUrl: "chest:#7B4A1E|/api/assets/Chimera_1775542535003.webp",
    price: 0.9809,
    category: "community",
    isCommunity: false,
    createdById: 1,
    createdByName: "Cylax",
    items: [
      { id: "dirt_block", name: "Dirt Block", color: "#795548", value: 0.01, chance: 40, rarity: "uncommon", imageUrl: "/api/assets/ItemSprites_1775515530120.webp" },
      { id: "dragon_hand", name: "Dragon Hand", color: "#f44336", value: 0.5, chance: 20, rarity: "rare", imageUrl: "/api/assets/dragon_hand_1775515732814.webp" },
      { id: "crystal_block", name: "Crystal Block", color: "#80deea", value: 1, chance: 10, rarity: "epic", imageUrl: "/api/assets/crystal_block_1775540410174.webp" },
      { id: "heartbow", name: "Heartbow", color: "#ec407a", value: 1.2, chance: 9, rarity: "epic", imageUrl: "/api/assets/heartbow_1775540975265.webp" },
      { id: "white_crystal", name: "White Crystal", color: "#eceff1", value: 1.5, chance: 7, rarity: "epic", imageUrl: "/api/assets/white_cryst_1775540530922.webp" },
      { id: "harvester", name: "Harvester", color: "#ef5350", value: 2.5, chance: 5, rarity: "epic", imageUrl: "/api/assets/harvester_1775540959608.webp" },
      { id: "silver_idol", name: "Silver Idol", color: "#b0bec5", value: 3, chance: 4, rarity: "mythic", imageUrl: "/api/assets/silver_idol_1775540512878.webp" },
      { id: "floating_leaf", name: "Floating Leaf", color: "#8bc34a", value: 4, chance: 3, rarity: "mythic", imageUrl: "/api/assets/floating_leaf_1775540948636.webp" },
      { id: "chimera_wings", name: "Chimera Wings", color: "#1e88e5", value: 7, chance: 2, rarity: "mythic", imageUrl: "/api/assets/Chimera_1775542535003.webp" },
    ],
  },
] as const;

async function getSummerCaseItems(superSummerId: number) {
  return [
    { id: "sand_block", name: "Sand", color: "#f9a825", value: 0.01, chance: 24.8, rarity: "uncommon", imageUrl: "/api/assets/sand_block_1775619832644.webp" },
    { id: "growmoji_fireworks", name: "Growmoji Fireworks", color: "#e53935", value: 0.3, chance: 19, rarity: "rare", imageUrl: "/api/assets/growmoji_fireworks_1775620050288.webp" },
    { id: "summer_surprise", name: "Summer Surprise", color: "#1565c0", value: 0.5, chance: 15, rarity: "rare", imageUrl: "/api/assets/summer_surprise_1775620006977.webp" },
    { id: "atomic_fireball", name: "Atomic Fireball", color: "#ff3d00", value: 0.7, chance: 10, rarity: "epic", imageUrl: "/api/assets/atomic_firebal_1775620063492.webp" },
    { id: "summer_artifact_chest", name: "Summer Artifact Chest", color: "#ff7043", value: 0.9, chance: 10, rarity: "epic", imageUrl: "/api/assets/summer_artifact_chest_1775619818188.webp" },
    { id: "super_summer_surprise", name: "Super Summer Surprise", color: "#f9a825", value: 3.5, chance: 6, rarity: "epic", imageUrl: "/api/assets/super_summer_surprise_1775620035680.webp" },
    { id: "super_firework", name: "Super Firework", color: "#e53935", value: 4, chance: 5, rarity: "epic", imageUrl: "/api/assets/super_firework_1775620023666.webp" },
    { id: "occeans_eternal_wake", name: "Occean's Eternal Wake", color: "#00bcd4", value: 80, chance: 2, rarity: "mythic", imageUrl: "/api/assets/occean's_eternal_wake_1775619718793.webp" },
    { id: "sandcastle", name: "Sandcastle", color: "#fbc02d", value: 120, chance: 1, rarity: "legendary", imageUrl: "/api/assets/sandcastle_1775619849193.webp" },
    { id: "barbecue_grill", name: "Barbecue Grill", color: "#424242", value: 1.8, chance: 7, rarity: "epic", imageUrl: "/api/assets/barbecue_grill_1775620074952.webp" },
    { id: "nested_case_" + superSummerId, name: "Super Summer", color: "#ffa726", value: 334.8805, chance: 0.2, rarity: "legendary", imageUrl: "chest:#DC2626|/api/assets/neptune's_tridemt_1775542674170.webp", nestedCaseId: superSummerId },
  ];
}

export async function seedOfficialCases() {
  try {
    const existing = await db.select({ name: casesTable.name }).from(casesTable).where(eq(casesTable.isCommunity, false));
    const existingNames = new Set(existing.map((r: { name: string }) => r.name));

    let superSummerId: number | null = null;

    for (const c of OFFICIAL_CASES) {
      if (existingNames.has(c.name)) {
        if (c.name === "Super Summer") {
          const rows = await db.select({ id: casesTable.id }).from(casesTable).where(eq(casesTable.name, "Super Summer"));
          if (rows.length > 0) superSummerId = rows[0].id;
        }
        continue;
      }
      const [inserted] = await db.insert(casesTable).values({
        name: c.name,
        imageUrl: c.imageUrl,
        price: c.price,
        category: c.category,
        items: c.items as any,
        isCommunity: false,
        createdById: c.createdById,
        createdByName: c.createdByName,
      }).returning({ id: casesTable.id });

      if (c.name === "Super Summer") {
        superSummerId = inserted.id;
      }
      logger.info({ name: c.name, id: inserted.id }, "Seeded official case");
    }

    if (!existingNames.has("Summer Case")) {
      const sid = superSummerId ?? 9;
      const summerItems = await getSummerCaseItems(sid);
      const [inserted] = await db.insert(casesTable).values({
        name: "Summer Case",
        imageUrl: "chest:#EA580C|/api/assets/sandcastle_1775619849193.webp",
        price: 4.5747,
        category: "community",
        items: summerItems as any,
        isCommunity: false,
        createdById: 1,
        createdByName: "Cylax",
      }).returning({ id: casesTable.id });
      logger.info({ name: "Summer Case", id: inserted.id }, "Seeded official case");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed official cases");
  }
}
