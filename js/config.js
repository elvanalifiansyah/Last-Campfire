// =========================================================
// LAST CAMPFIRE - Core Balance Config & External Asset Map
// Edit numbers or swap SVG -> PNG paths freely here.
// =========================================================

export const CONFIG = {
  VERSION: "1.4.3-bilingual-ux",
  BOARD_SIZE: 7,
  CAMPFIRE: { r: 3, c: 3 },

  // Movement points: the die roll is a budget spent per tile entered.
  // A hidden tile may be opened while at least 1 point remains.
  MOVE: { stepCost: 1, revealCost: 2 },

  PLAYER_START: {
    health: 5,
    food: 3,
    wood: 0
  },
  LIMITS: {
    maxHealth: 5,
    maxFood: 5,
    maxWood: 4,
    maxWoodBackpack: 6,
    maxFire: 10
  },

  DIFFICULTIES: {
    easy:   { startFuel: 8, fuelPerPlayer: 3 },
    normal: { startFuel: 6, fuelPerPlayer: 4 },
    hard:   { startFuel: 4, fuelPerPlayer: 5 }
  },

  // 48 shuffled tiles around campfire (v0.2 balanced)
  TILE_COUNTS: {
    wood: 15,
    food: 15,
    shelter: 5,
    tool: 5,
    wolf: 5,
    empty: 3
  },
  TILE_STOCK: {
    wood: 4,
    food: 3
  },
  TOOL_POOL: ["axe", "axe", "knife", "knife", "backpack"],

  NIGHT: {
    fireBurnPerNight: 2,
    blizzardRounds: [4, 8],
    stormDebrisWood: 2,
    stormDebrisFood: 1,
    stormDebrisWoodStock: 3,
    stormDebrisFoodStock: 2,
    heliDelayRounds: 2,
    cookMinFireToHeal: 4,
    wildWolfDamage: 2,
    spiritWolfDamage: 1,
    stealFailDamage: 1,
    blizzardPushDamage: 1,
    spiritWolfHitPoints: 2,
    spiritSnowdriftBlockPoints: 1
  },

  CHARACTERS: [
    { id: "ranger",    color: "#34d399" },
    { id: "cook",      color: "#fb923c" },
    { id: "builder",   color: "#60a5fa" },
    { id: "trickster", color: "#c084fc" }
  ],

  PLAYER_COLORS: ["#34d399", "#fb923c", "#60a5fa", "#c084fc"]
};

// External Visual Assets Manifest (Swap any .svg to .png / .webp here)
export const ASSETS = {
  species: {
    paper_birch:          "assets/species/paper_birch.png",
    black_spruce:         "assets/species/black_spruce.png",
    tamarack_larch:       "assets/species/tamarack_larch.png",
    quaking_aspen:        "assets/species/quaking_aspen.png",
    jack_pine:            "assets/species/jack_pine.png",
    balsam_fir:           "assets/species/balsam_fir.png",
    subarctic_willow:     "assets/species/subarctic_willow.png",
    grey_alder:           "assets/species/grey_alder.png",
    resin_fatwood:        "assets/species/resin_fatwood.png",
    northern_white_cedar: "assets/species/northern_white_cedar.png",
    lingonberry:          "assets/species/lingonberry.png",
    cloudberry:           "assets/species/cloudberry.png",
    reindeer_lichen:      "assets/species/reindeer_lichen.png",
    siberian_pine_nuts:   "assets/species/siberian_pine_nuts.png",
    black_crowberry:      "assets/species/black_crowberry.png",
    bog_cranberry:        "assets/species/bog_cranberry.png",
    chaga_mushroom:       "assets/species/chaga_mushroom.png",
    scots_pine_cambium:   "assets/species/scots_pine_cambium.png",
    caribou_pemmican:     "assets/species/caribou_pemmican.png",
    arctic_char:          "assets/species/arctic_char.png"
  },
  tiles: {
    hidden:     "assets/tiles/hidden.png",
    campfire:   "assets/tiles/campfire.png",
    wood:       "assets/tiles/wood.png",
    food:       "assets/tiles/food.png",
    shelter:    "assets/tiles/shelter.png",
    tool:       "assets/tiles/tool.png",
    wolf:       "assets/tiles/wolf.png",
    empty:      "assets/tiles/empty.png",
    snowdrift:  "assets/tiles/snowdrift.png",
    spiritWolf: "assets/tiles/spirit-wolf.png",
    frozen:     "assets/tiles/frozen.png"
  },
  bg: {
    forestDesktop: "assets/bg/forest-desktop.png",
    forestMobile:  "assets/bg/forest-mobile.png",
    storyBanner:   "assets/bg/story-banner.png"
  },
  portraits: {
    ranger:    "assets/characters/portraits/ranger.png",
    cook:      "assets/characters/portraits/cook.png",
    builder:   "assets/characters/portraits/builder.png",
    trickster: "assets/characters/portraits/trickster.png",
    spirit:    "assets/characters/portraits/spirit.png",
    mystery:   "assets/characters/portraits/mystery.png"
  },
  sprites: {
    ranger:    "assets/characters/sprites/ranger.png",
    cook:      "assets/characters/sprites/cook.png",
    builder:   "assets/characters/sprites/builder.png",
    trickster: "assets/characters/sprites/trickster.png",
    mystery:   "assets/characters/sprites/mystery.png"
  },
  // Backward-compatible alias for UI portraits
  characters: {
    ranger:    "assets/characters/portraits/ranger.png",
    cook:      "assets/characters/portraits/cook.png",
    builder:   "assets/characters/portraits/builder.png",
    trickster: "assets/characters/portraits/trickster.png",
    spirit:    "assets/characters/portraits/spirit.png",
    mystery:   "assets/characters/portraits/mystery.png"
  },
  tools: {
    axe:      "assets/tools/axe.png",
    knife:    "assets/tools/knife.png",
    backpack: "assets/tools/backpack.png"
  },
  icons: {
    health:      "assets/icons/health.png",
    healthEmpty: "assets/icons/health-empty.png",
    food:        "assets/icons/food.png",
    wood:        "assets/icons/wood.png",
    fire:        "assets/icons/fire.png",
    helicopter:  "assets/icons/helicopter.png",
    round:       "assets/icons/round.png",
    dice:        "assets/icons/dice.png",
    diceFaces: {
      1: "assets/icons/dice-1.png",
      2: "assets/icons/dice-2.png",
      3: "assets/icons/dice-3.png",
      4: "assets/icons/dice-4.png",
      5: "assets/icons/dice-5.png",
      6: "assets/icons/dice-6.png"
    },
    spirit:      "assets/characters/portraits/spirit.png"
  }
};
