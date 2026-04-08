import dirtBlockSrc from "@assets/ItemSprites_1775515530120.webp";
import dragonHandSrc from "@assets/dragon_hand_1775515732814.webp";
import worldLockSrc from "@assets/world_lock_1775516155016.webp";
import raymansFistSrc from "@assets/raymans_fist_1775521703679.webp";
import nightmareDevilWingsSrc from "@assets/ndev_1775521828746.webp";
import blueGemLockSrc from "@assets/blue_gem_lock_1775525781696.webp";
import emeraldBlockSrc from "@assets/e_block_1775540386581.webp";
import crystalBlockSrc from "@assets/crystal_block_1775540410174.webp";
import rubyBlockSrc from "@assets/ruby_block_1775540427818.webp";
import silverIdolSrc from "@assets/silver_idol_1775540512878.webp";
import whiteCrystSrc from "@assets/white_cryst_1775540530922.webp";
import northernLightsSrc from "@assets/northern_lights_1775540546841.webp";
import goldenAuraSrc from "@assets/Golden_Aura_1775540722047.webp";
import blueAuraSrc from "@assets/blue_aura_1775540734935.webp";
import blackAuraSrc from "@assets/black_aura_1775540755128.webp";
import galaxyAuraSrc from "@assets/galaxy_aura_1775540770966.webp";
import infinityAuraSrc from "@assets/infinity_aura_1775540786448.webp";
import moneyAuraSrc from "@assets/money_aura_1775540797256.webp";
import astralBlackCatSrc from "@assets/astral_black_cat_1775540812119.webp";
import astralDragonSrc from "@assets/astral_-_dragon_1775540827419.webp";
import ultravioletAuraSrc from "@assets/ultraviolet_aura_1775540839583.webp";
import floatingLeafSrc from "@assets/floating_leaf_1775540948636.webp";
import harvesterSrc from "@assets/harvester_1775540959608.webp";
import heartbowSrc from "@assets/heartbow_1775540975265.webp";
import hellfireHornsRubySrc from "@assets/hellfire_horns_-_ruby_1775542103716.webp";
import publicLavaSrc from "@assets/public_lava_1775542133094.webp";
import toxicWasteSrc from "@assets/toxic_waste_1775542150980.webp";
import astroShadesRedSrc from "@assets/astro_shades_-_red_1775542229430.webp";
import astroShadesGreenSrc from "@assets/shades_green_1775542252118.webp";
import astroShadesPurpleSrc from "@assets/shades_purple_1775542270095.webp";
import goldenAngelWingsSrc from "@assets/gangelit_1775542308015.webp";
import angelWingsSrc from "@assets/angelit_1775542339469.webp";
import goldenHeartCrystalSrc from "@assets/ghc_1775542367335.webp";
import wingsOfDaidalosSrc from "@assets/wings_of_daidalos_1775542424005.webp";
import diamondWingsSrc from "@assets/diamond_wings_1775542462005.webp";
import devilWingsSrc from "@assets/devil_wings_1775542503117.webp";
import chimeraWingsSrc from "@assets/Chimera_1775542535003.webp";
import zodiacWingsSrc from "@assets/zodiac_wings_1775542572271.webp";
import wigglyWormSrc from "@assets/worm_1775542599976.webp";
import neptunesTridentSrc from "@assets/neptune's_tridemt_1775542674170.webp";
import neptunesPendantSrc from "@assets/neptunes_pendant_1775542688441.webp";
import phoenixFeetSrc from "@assets/phoenix_feet_1775542710878.webp";
import phoenixMantleSrc from "@assets/p_mantle_1775542738537.webp";
import phoenixWingsSrc from "@assets/p_wings_1775542766026.webp";
import dragonOfLegendSrc from "@assets/l_drag_1775619570342.webp";
import soulforgeWingsSrc from "@assets/soulforge_1775619682749.webp";
import oceansEternalWakeSrc from "@assets/occean's_eternal_wake_1775619718793.webp";
import summerArtifactChestSrc from "@assets/summer_artifact_chest_1775619818188.webp";
import sandBlockSrc from "@assets/sand_block_1775619832644.webp";
import sandcastleSrc from "@assets/sandcastle_1775619849193.webp";
import phoenixPacifierSrc from "@assets/phoenix_pacifier_1775619864774.webp";
import phoenixSwordSrc from "@assets/p_sword_1775619879406.webp";
import summerSurpriseSrc from "@assets/summer_surprise_1775620006977.webp";
import superFireworkSrc from "@assets/super_firework_1775620023666.webp";
import superSummerSurpriseSrc from "@assets/super_summer_surprise_1775620035680.webp";
import growmojiFireworksSrc from "@assets/growmoji_fireworks_1775620050288.webp";
import atomicFireballSrc from "@assets/atomic_firebal_1775620063492.webp";
import barbecueGrillSrc from "@assets/barbecue_grill_1775620074952.webp";

export interface CatalogItem {
  id: string;
  name: string;
  imageUrl: string;
  value: number;
  color: string;
}

export const ITEMS_CATALOG: CatalogItem[] = [
  {
    id: "dirt_block",
    name: "Dirt Block",
    imageUrl: dirtBlockSrc,
    value: 0.01,
    color: "#795548",
  },
  {
    id: "dragon_hand",
    name: "Dragon Hand",
    imageUrl: dragonHandSrc,
    value: 0.50,
    color: "#f44336",
  },
  {
    id: "world_lock",
    name: "World Lock",
    imageUrl: worldLockSrc,
    value: 0.01,
    color: "#f9a825",
  },
  {
    id: "raymans_fist",
    name: "Rayman's Fist",
    imageUrl: raymansFistSrc,
    value: 5000,
    color: "#e0e0e0",
  },
  {
    id: "nightmare_devil_wings",
    name: "Nightmare Devil Wings",
    imageUrl: nightmareDevilWingsSrc,
    value: 18000,
    color: "#9c27b0",
  },
  {
    id: "blue_gem_lock",
    name: "Blue Gem Lock",
    imageUrl: blueGemLockSrc,
    value: 100,
    color: "#00bcd4",
  },
  {
    id: "emerald_block",
    name: "Emerald Block",
    imageUrl: emeraldBlockSrc,
    value: 1,
    color: "#4caf50",
  },
  {
    id: "crystal_block",
    name: "Crystal Block",
    imageUrl: crystalBlockSrc,
    value: 1,
    color: "#80deea",
  },
  {
    id: "ruby_block",
    name: "Ruby Block",
    imageUrl: rubyBlockSrc,
    value: 1,
    color: "#e53935",
  },
  {
    id: "silver_idol",
    name: "Silver Idol",
    imageUrl: silverIdolSrc,
    value: 3,
    color: "#b0bec5",
  },
  {
    id: "white_crystal",
    name: "White Crystal",
    imageUrl: whiteCrystSrc,
    value: 1.5,
    color: "#eceff1",
  },
  {
    id: "northern_lights_aura",
    name: "Northern Lights Aura",
    imageUrl: northernLightsSrc,
    value: 8,
    color: "#00e5ff",
  },
  {
    id: "golden_aura",
    name: "Golden Aura",
    imageUrl: goldenAuraSrc,
    value: 10,
    color: "#ffd600",
  },
  {
    id: "blue_aura",
    name: "Blue Aura",
    imageUrl: blueAuraSrc,
    value: 10,
    color: "#1e88e5",
  },
  {
    id: "black_aura",
    name: "Black Aura",
    imageUrl: blackAuraSrc,
    value: 12,
    color: "#424242",
  },
  {
    id: "galaxy_aura",
    name: "Galaxy Aura",
    imageUrl: galaxyAuraSrc,
    value: 50,
    color: "#7c4dff",
  },
  {
    id: "infinity_aura",
    name: "Infinity Aura",
    imageUrl: infinityAuraSrc,
    value: 220,
    color: "#00bcd4",
  },
  {
    id: "money_aura",
    name: "Money Aura",
    imageUrl: moneyAuraSrc,
    value: 230,
    color: "#43a047",
  },
  {
    id: "astral_aura_black_cat",
    name: "Astral Aura - Black Cat",
    imageUrl: astralBlackCatSrc,
    value: 850,
    color: "#5c6bc0",
  },
  {
    id: "astral_aura_dragon",
    name: "Astral Aura - Dragon",
    imageUrl: astralDragonSrc,
    value: 700,
    color: "#e53935",
  },
  {
    id: "ultraviolet_aura",
    name: "Ultraviolet Aura",
    imageUrl: ultravioletAuraSrc,
    value: 1100,
    color: "#9c27b0",
  },
  {
    id: "floating_leaf",
    name: "Floating Leaf",
    imageUrl: floatingLeafSrc,
    value: 4,
    color: "#8bc34a",
  },
  {
    id: "harvester",
    name: "Harvester",
    imageUrl: harvesterSrc,
    value: 2.5,
    color: "#ef5350",
  },
  {
    id: "heartbow",
    name: "Heartbow",
    imageUrl: heartbowSrc,
    value: 1.2,
    color: "#ec407a",
  },
  {
    id: "hellfire_horns_ruby",
    name: "Hellfire Horns - Ruby",
    imageUrl: hellfireHornsRubySrc,
    value: 25000,
    color: "#b71c1c",
  },
  {
    id: "public_lava",
    name: "Public Lava",
    imageUrl: publicLavaSrc,
    value: 1800,
    color: "#ff6f00",
  },
  {
    id: "toxic_waste",
    name: "Toxic Waste",
    imageUrl: toxicWasteSrc,
    value: 800,
    color: "#76ff03",
  },
  {
    id: "astro_shades_red",
    name: "Astro Shades - Red",
    imageUrl: astroShadesRedSrc,
    value: 9000,
    color: "#e53935",
  },
  {
    id: "astro_shades_green",
    name: "Astro Shades - Green",
    imageUrl: astroShadesGreenSrc,
    value: 6000,
    color: "#43a047",
  },
  {
    id: "astro_shades_purple",
    name: "Astro Shades - Purple",
    imageUrl: astroShadesPurpleSrc,
    value: 7500,
    color: "#8e24aa",
  },
  {
    id: "golden_angel_wings",
    name: "Golden Angel Wings",
    imageUrl: goldenAngelWingsSrc,
    value: 11000,
    color: "#ffd600",
  },
  {
    id: "angel_wings",
    name: "Angel Wings",
    imageUrl: angelWingsSrc,
    value: 17,
    color: "#e0e0e0",
  },
  {
    id: "golden_heart_crystal",
    name: "Golden Heart Crystal",
    imageUrl: goldenHeartCrystalSrc,
    value: 9500,
    color: "#ff8f00",
  },
  {
    id: "wings_of_daidalos",
    name: "Wings Of Daidalos",
    imageUrl: wingsOfDaidalosSrc,
    value: 85,
    color: "#29b6f6",
  },
  {
    id: "diamond_wings",
    name: "Diamond Wings",
    imageUrl: diamondWingsSrc,
    value: 25,
    color: "#80deea",
  },
  {
    id: "devil_wings",
    name: "Devil Wings",
    imageUrl: devilWingsSrc,
    value: 70,
    color: "#c62828",
  },
  {
    id: "chimera_wings",
    name: "Chimera Wings",
    imageUrl: chimeraWingsSrc,
    value: 7,
    color: "#1e88e5",
  },
  {
    id: "zodiac_wings",
    name: "Zodiac Wings",
    imageUrl: zodiacWingsSrc,
    value: 14,
    color: "#546e7a",
  },
  {
    id: "wiggly_worm",
    name: "Wiggly Worm",
    imageUrl: wigglyWormSrc,
    value: 0.1,
    color: "#f9a825",
  },
  {
    id: "neptunes_trident",
    name: "Neptune's Trident",
    imageUrl: neptunesTridentSrc,
    value: 60000,
    color: "#00acc1",
  },
  {
    id: "neptunes_pendant",
    name: "Neptune's Pendant",
    imageUrl: neptunesPendantSrc,
    value: 12000,
    color: "#26c6da",
  },
  {
    id: "phoenix_feet",
    name: "Phoenix Feet",
    imageUrl: phoenixFeetSrc,
    value: 600,
    color: "#ff7043",
  },
  {
    id: "phoenix_mantle",
    name: "Phoenix Mantle",
    imageUrl: phoenixMantleSrc,
    value: 250,
    color: "#ef6c00",
  },
  {
    id: "dragon_of_legend",
    name: "Dragon Of Legend",
    imageUrl: dragonOfLegendSrc,
    value: 3000,
    color: "#9c27b0",
  },
  {
    id: "soulforge_wings",
    name: "Soulforge Wings",
    imageUrl: soulforgeWingsSrc,
    value: 45,
    color: "#29b6f6",
  },
  {
    id: "occeans_eternal_wake",
    name: "Occean's Eternal Wake",
    imageUrl: oceansEternalWakeSrc,
    value: 80,
    color: "#00bcd4",
  },
  {
    id: "summer_artifact_chest",
    name: "Summer Artifact Chest",
    imageUrl: summerArtifactChestSrc,
    value: 0.9,
    color: "#ff7043",
  },
  {
    id: "sand_block",
    name: "Sand",
    imageUrl: sandBlockSrc,
    value: 0.01,
    color: "#f9a825",
  },
  {
    id: "sandcastle",
    name: "Sandcastle",
    imageUrl: sandcastleSrc,
    value: 120,
    color: "#fbc02d",
  },
  {
    id: "phoenix_pacifier",
    name: "Phoenix Pacifier",
    imageUrl: phoenixPacifierSrc,
    value: 400,
    color: "#ff6f00",
  },
  {
    id: "phoenix_sword",
    name: "Phoenix Sword",
    imageUrl: phoenixSwordSrc,
    value: 550,
    color: "#ef5350",
  },
  {
    id: "summer_surprise",
    name: "Summer Surprise",
    imageUrl: summerSurpriseSrc,
    value: 0.5,
    color: "#1565c0",
  },
  {
    id: "super_firework",
    name: "Super Firework",
    imageUrl: superFireworkSrc,
    value: 4,
    color: "#e53935",
  },
  {
    id: "super_summer_surprise",
    name: "Super Summer Surprise",
    imageUrl: superSummerSurpriseSrc,
    value: 3.5,
    color: "#f9a825",
  },
  {
    id: "growmoji_fireworks",
    name: "Growmoji Fireworks",
    imageUrl: growmojiFireworksSrc,
    value: 0.3,
    color: "#e53935",
  },
  {
    id: "atomic_fireball",
    name: "Atomic Fireball",
    imageUrl: atomicFireballSrc,
    value: 0.7,
    color: "#ff3d00",
  },
  {
    id: "barbecue_grill",
    name: "Barbecue Grill",
    imageUrl: barbecueGrillSrc,
    value: 1.8,
    color: "#424242",
  },
];

export function rarityFromChance(chance: number): string {
  if (chance >= 50) return "common";
  if (chance >= 25) return "uncommon";
  if (chance >= 15) return "rare";
  if (chance >= 5) return "epic";
  if (chance > 1) return "mythic";
  return "legendary";
}
