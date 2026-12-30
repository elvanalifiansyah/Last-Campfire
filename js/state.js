import { CONFIG } from "./config.js";
import { sfx } from "./audio.js";
import { SPECIES, WOOD_SPECIES, FOOD_SPECIES } from "./species.js";
import { I18N } from "./i18n.js";

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function rollD6() {
  return Math.floor(Math.random() * 6) + 1;
}

export function isCampfire(r, c) {
  return r === CONFIG.CAMPFIRE.r && c === CONFIG.CAMPFIRE.c;
}

export function getRing(r, c) {
  const d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
  if (d === 0) return "campfire";
  if (d === 1) return "inner";
  if (d === 2) return "middle";
  return "outer";
}

let uidCounter = 1;
function makeItem(speciesId, age = 0) {
  return { uid: uidCounter++, speciesId, age, dried: false };
}

export class GameEngine {
  constructor() {
    this.state = null;
  }

  _buildTileOptions(kind, specialId = null) {
    if (kind === "wood") {
      const resilient = shuffle(WOOD_SPECIES.filter(s => s.group === "resilient"));
      const specialized = shuffle(WOOD_SPECIES.filter(s => s.group === "specialized"));
      return [resilient[0].id, specialId || specialized[0].id];
    }
    if (kind === "food") {
      const resilient = shuffle(FOOD_SPECIES.filter(s => s.group === "resilient"));
      const specialized = shuffle(FOOD_SPECIES.filter(s => s.group === "specialized"));
      return [resilient[0].id, specialId || specialized[0].id];
    }
    return [];
  }

  newGame({ playersConfig, difficulty = "normal", roleMode = null, charactersEnabled = true, lang = "id" }) {
    const resolvedMode = roleMode || (charactersEnabled ? "manual" : "off");
    const charsActive = resolvedMode !== "off";
    const hiddenRoles = resolvedMode === "random_hidden";
    const diff = CONFIG.DIFFICULTIES[difficulty] || CONFIG.DIFFICULTIES.normal;
    uidCounter = 1;

    const deck = [];
    for (const [kind, count] of Object.entries(CONFIG.TILE_COUNTS)) {
      for (let i = 0; i < count; i++) deck.push(kind);
    }
    // Guarantee balanced Inner Ring (8 tiles around campfire: >=2 wood, >=2 food, <=1 wolf)
    const innerDeckSlots = [];
    let slotIdx = 0;
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
      for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
        if (isCampfire(r, c)) continue;
        if (getRing(r, c) === "inner") innerDeckSlots.push(slotIdx);
        slotIdx++;
      }
    }
    let shuffledDeck = shuffle(deck);
    for (let attempt = 0; attempt < 60; attempt++) {
      let wCnt = 0, fCnt = 0, wolfCnt = 0;
      for (const idx of innerDeckSlots) {
        if (shuffledDeck[idx] === "wood") wCnt++;
        else if (shuffledDeck[idx] === "food") fCnt++;
        else if (shuffledDeck[idx] === "wolf") wolfCnt++;
      }
      if (wCnt >= 2 && fCnt >= 2 && wolfCnt <= 1) break;
      shuffledDeck = shuffle(deck);
    }
    const shuffledTools = shuffle(CONFIG.TOOL_POOL);

    const woodIndices = [];
    const foodIndices = [];
    shuffledDeck.forEach((k, idx) => {
      if (k === "wood") woodIndices.push(idx);
      if (k === "food") foodIndices.push(idx);
    });
    const specialWoodAssignments = {};
    const shuffledWoodIdx = shuffle(woodIndices);
    if (shuffledWoodIdx[0] !== undefined) specialWoodAssignments[shuffledWoodIdx[0]] = "resin_fatwood";
    if (shuffledWoodIdx[1] !== undefined) specialWoodAssignments[shuffledWoodIdx[1]] = "northern_white_cedar";

    const specialFoodAssignments = {};
    const shuffledFoodIdx = shuffle(foodIndices);
    if (shuffledFoodIdx[0] !== undefined) specialFoodAssignments[shuffledFoodIdx[0]] = "caribou_pemmican";
    if (shuffledFoodIdx[1] !== undefined) specialFoodAssignments[shuffledFoodIdx[1]] = "arctic_char";

    let toolCursor = 0;
    let deckCursor = 0;

    const board = [];
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
      const row = [];
      for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
        if (isCampfire(r, c)) {
          row.push({
            r, c, kind: "campfire", stock: 0, tool: null,
            options: [], balsamHealed: false,
            revealed: true, snowdrift: false, spiritWolf: false, spiritOwnerId: null, removed: false
          });
        } else {
          const deckPos = deckCursor++;
          const kind = shuffledDeck[deckPos];
          const specialId = specialWoodAssignments[deckPos] || specialFoodAssignments[deckPos] || null;
          row.push({
            r, c,
            kind,
            stock: CONFIG.TILE_STOCK[kind] || 0,
            tool: kind === "tool" ? shuffledTools[toolCursor++] : null,
            options: this._buildTileOptions(kind, specialId),
            balsamHealed: false,
            revealed: false,
            snowdrift: false,
            spiritWolf: false,
            spiritOwnerId: null,
            removed: false
          });
        }
      }
      board.push(row);
    }

    const shuffledRoles = shuffle(CONFIG.CHARACTERS.map(c => c.id));
    const preparedConfigs = playersConfig.map((p, i) => ({
      ...p,
      character: (resolvedMode === "random_hidden" || resolvedMode === "random_open")
        ? shuffledRoles[i % shuffledRoles.length]
        : (p.character || shuffledRoles[i % shuffledRoles.length])
    }));

    const startIdx = Math.floor(Math.random() * preparedConfigs.length);
    const orderedPlayers = [
      ...preparedConfigs.slice(startIdx),
      ...preparedConfigs.slice(0, startIdx)
    ].map((p, idx) => {
      const startFood = [
        makeItem("lingonberry", 0),
        makeItem("lingonberry", 0),
        makeItem("bog_cranberry", 0)
      ];
      return {
        id: idx,
        name: p.name.trim() || `Player ${idx + 1}`,
        character: p.character,
        color: p.color,
        roleRevealed: !hiddenRoles,
        turnNonRangerBudget: 0,
        turnSpentMove: 0,
        r: CONFIG.CAMPFIRE.r,
        c: CONFIG.CAMPFIRE.c,
        health: CONFIG.PLAYER_START.health,
        food: startFood.length,
        wood: 0,
        foodItems: startFood,
        woodItems: [],
        plannedMealUid: startFood[0].uid,
        nextRoundMoveMod: 0,
        tools: [],
        points: 0,
        spiritPoints: 0,
        alive: true
      };
    });

    this.state = {
      lang,
      difficulty,
      roleMode: resolvedMode,
      hiddenRoles,
      charactersEnabled: charsActive,
      showRoleDealModal: resolvedMode === "random_open",
      board,
      players: orderedPlayers,
      fire: diff.startFuel,
      delivered: 0, // Total Fuel (heat) delivered to call helicopter
      target: orderedPlayers.length * diff.fuelPerPlayer,
      round: 1,
      arrivalRound: null,
      fireStabilizedThisNight: false,
      minBound: 0,
      maxBound: 6,
      phase: "pass",
      currentPlayerIdx: 0,
      diceValue: null,
      stepsLeft: 0,
      actionTaken: false,
      activeDiscoveryTile: null,
      discoveredSpecies: ["lingonberry", "bog_cranberry"],
      spiritQueue: [],
      spiritHazardChoice: "wolf",
      nightMessages: [],
      logs: [],
      gameOver: false,
      winners: [],
      winTeam: "none", // "survivors" | "spirits" | "none"
      endReason: "",
      metrics: {
        startedAt: new Date().toISOString(),
        endedAt: null,
        heliCalledRound: null,
        actionsCount: { gather: 0, rest: 0, build: 0, trade: 0, steal: 0, stealSuccess: 0, deliver: 0 },
        eliminations: 0
      }
    };

    this.log(`Game dimulai (${orderedPlayers.length} pemain, ${difficulty}). Target sinyal: ${this.state.target} Fuel.`, "fire");
    return this.state;
  }

  get currentPlayer() {
    return this.state.players[this.state.currentPlayerIdx];
  }

  syncCounts(p) {
    p.wood = p.woodItems.length;
    p.food = p.foodItems.length;
    // Ensure plannedMealUid remains valid unless explicitly set to 'fast'
    if (p.plannedMealUid !== "fast") {
      const stillExists = p.foodItems.some(it => it.uid === p.plannedMealUid);
      if (!stillExists) {
        p.plannedMealUid = p.foodItems.length > 0 ? this._suggestDefaultMealUid(p) : null;
      }
    }
  }

  setPlannedMeal(playerId, uidOrFast) {
    const p = this.state.players.find(x => x.id === playerId);
    if (!p || !p.alive) return false;
    if (uidOrFast === "fast") {
      p.plannedMealUid = "fast";
      return true;
    }
    const uid = Number(uidOrFast);
    if (!p.foodItems.some(it => it.uid === uid)) return false;
    p.plannedMealUid = uid;
    return true;
  }

  _suggestDefaultMealUid(p) {
    if (p.foodItems.length === 0) return null;
    const atFire = isCampfire(p.r, p.c);
    const atShelter = this.state.board[p.r][p.c].kind === "shelter";
    const isCook = this.hasAbility(p, "cook");

    const scored = p.foodItems.map(it => {
      const sp = SPECIES[it.speciesId];
      const r = sp.rules;
      const limit = this.getShelfLife(p, it.speciesId);
      const expiringNow = limit != null && (it.age + 1 >= limit);
      const toxicNow = !atFire && !isCook && (r.rawPenaltyOutsideFire || (r.acidicLowHpOutside && !atShelter && p.health <= 2));
      const isSpecial = sp.rarity === "special";
      let score = 0;
      if (expiringNow && !toxicNow) score += 100;
      if (isSpecial) score -= 35; // Preserve special rations by default unless chosen by player
      if (toxicNow) score -= 80;
      return { it, score };
    }).sort((a, b) => b.score - a.score);

    return scored[0].it.uid;
  }

  unlockSpecies(speciesId) {
    if (speciesId && !this.state.discoveredSpecies.includes(speciesId)) {
      this.state.discoveredSpecies.push(speciesId);
    }
  }

  unlockAllSpecies() {
    for (const id of Object.keys(SPECIES)) {
      this.unlockSpecies(id);
    }
  }

  hasAbility(player, charId) {
    return this.state.charactersEnabled && player.character === charId;
  }

  getWoodCap(player) {
    return player.tools.includes("backpack") ? CONFIG.LIMITS.maxWoodBackpack : CONFIG.LIMITS.maxWood;
  }

  getShelfLife(player, speciesId) {
    const sp = SPECIES[speciesId];
    if (!sp || sp.rules.shelfLife == null) return null;
    const cookBonus = (sp.category === "food" && this.hasAbility(player, "cook")) ? 1 : 0;
    return sp.rules.shelfLife + cookBonus;
  }

  isWoodDamp(item) {
    const sp = SPECIES[item.speciesId];
    if (!sp || sp.category !== "wood" || sp.rules.shelfLife == null) return false;
    return item.age >= sp.rules.shelfLife;
  }

  // Fuel value determines Campfire heat, Helicopter signal progress, AND Rescue Points!
  getWoodStats(item) {
    const sp = SPECIES[item.speciesId];
    const r = sp.rules;
    const damp = this.isWoodDamp(item);
    const dried = Boolean(item.dried && r.canDryAtWarmth);
    let fuel = r.fuel;
    if (dried && r.driedFuel !== undefined) {
      fuel = r.driedFuel;
    } else if (damp && r.dampFuel !== undefined) {
      fuel = r.dampFuel;
    } else if (r.lowFireFuel !== undefined && this.state.fire <= 4) {
      fuel = r.lowFireFuel;
    } else if (r.dyingFireFuel !== undefined && this.state.fire <= 2) {
      fuel = r.dyingFireFuel;
    }

    // Rescue points scale strictly with actual heat/fuel contributed (0 fuel = 0 rescue points!)
    let points = fuel;
    if (fuel > 0 && r.points > r.fuel) {
      points = fuel + (r.points - r.fuel);
    }
    // Black Spruce penalty: thick smoke at full fire (10/10) reduces bonus to +1 Pt
    if (r.noBonusAtMaxFire && this.state.fire >= CONFIG.LIMITS.maxFire && points > 1) {
      points = 1;
    }
    return { fuel, points, damp, dried };
  }

  _getRawCarryMovePenalty(p) {
    let penalty = 0;
    const counts = {};
    for (const it of p.woodItems) {
      counts[it.speciesId] = (counts[it.speciesId] || 0) + 1;
    }
    for (const [sid, cnt] of Object.entries(counts)) {
      const sp = SPECIES[sid];
      if (sp && sp.rules.heavyThreshold && cnt >= sp.rules.heavyThreshold) {
        penalty += 1;
      }
    }
    return penalty;
  }

  getCarryMovePenalty(p) {
    if (this.hasAbility(p, "ranger")) return 0;
    return this._getRawCarryMovePenalty(p);
  }

  revealPlayerRole(player, reasonKey = "voluntary", nightMsgs = null) {
    if (!player || !this.state.hiddenRoles || !this.state.charactersEnabled || player.roleRevealed) {
      return false;
    }
    player.roleRevealed = true;
    const t = I18N[this.state.lang] || I18N.id;
    const roleName = t.charNames[player.character] || player.character;
    const reasonText = (t.revealReason && t.revealReason[reasonKey]) || reasonKey;
    const msg = this.state.lang === "en"
      ? `IDENTITY REVEALED! ${player.name} is the ${roleName} (${reasonText})!`
      : `IDENTITAS TERBONGKAR! ${player.name} ternyata adalah ${roleName} (${reasonText})!`;
    sfx.playReveal();
    this.log(msg, "fire");
    if (Array.isArray(nightMsgs)) nightMsgs.push(msg);
    return true;
  }

  voluntaryRevealCurrentPlayer() {
    if (!this.state || this.state.gameOver) return false;
    if (this.state.phase !== "roll" && this.state.phase !== "turn") return false;
    return this.revealPlayerRole(this.currentPlayer, "voluntary");
  }

  dismissRoleDealModal() {
    if (this.state) this.state.showRoleDealModal = false;
  }

  log(msg, tone = "") {
    this.state.logs.unshift({ round: this.state.round, msg, tone });
    if (this.state.logs.length > 80) this.state.logs.pop();
  }

  startPlayerTurn() {
    if (this.state.phase !== "pass") return;
    this.state.phase = "roll";
    this.state.diceValue = null;
    this.state.stepsLeft = 0;
    this.state.actionTaken = false;
    this.state.activeDiscoveryTile = null;
  }

  rollMovement() {
    if (this.state.phase !== "roll") return;
    const p = this.currentPlayer;
    const raw = rollD6();
    const rangerBonus = this.hasAbility(p, "ranger") ? 1 : 0;
    const foodMod = p.nextRoundMoveMod || 0;
    p.nextRoundMoveMod = 0;
    const rawCarryPenalty = this._getRawCarryMovePenalty(p);
    const carryPenalty = this.getCarryMovePenalty(p);

    const nonRangerBudget = Math.max(1, raw + foodMod - rawCarryPenalty);
    const total = Math.max(1, raw + rangerBonus + foodMod - carryPenalty);
    p.turnNonRangerBudget = nonRangerBudget;
    p.turnSpentMove = 0;
    this.state.diceValue = raw;
    this.state.stepsLeft = total;
    this.state.phase = "turn";
    sfx.playRoll();

    if (this.state.hiddenRoles && !p.roleRevealed) {
      // Keep Ranger bonus & weight immunity private until player actually spends past normal budget
      this.log(`${p.name} melempar dadu: ${raw}.`);
    } else {
      const parts = [`${raw}`];
      if (rangerBonus) parts.push("+1 Ranger");
      if (foodMod > 0) parts.push(`+${foodMod} Pangan`);
      if (foodMod < 0) parts.push(`${foodMod} Kalori Rendah`);
      if (carryPenalty > 0) parts.push(`-${carryPenalty} Beban Kayu`);
      this.log(`${p.name} melempar dadu: ${parts.join(" ")} = ${total} poin gerak.`);
    }
  }

  getReachableTiles() {
    if (this.state.phase !== "turn" || this.state.stepsLeft <= 0) return [];
    const p = this.currentPlayer;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const valid = [];
    for (const [dr, dc] of dirs) {
      const nr = p.r + dr;
      const nc = p.c + dc;
      if (nr < 0 || nr >= 7 || nc < 0 || nc >= 7) continue;
      const tile = this.state.board[nr][nc];
      if (!tile.removed && !tile.snowdrift) valid.push(tile);
    }
    return valid;
  }

  moveTo(r, c) {
    if (this.state.phase !== "turn" || this.state.stepsLeft <= 0) return false;
    const p = this.currentPlayer;
    if (Math.abs(p.r - r) + Math.abs(p.c - c) !== 1) return false;
    const tile = this.state.board[r][c];
    if (tile.removed || tile.snowdrift) return false;

    p.r = r;
    p.c = c;
    const cost = tile.revealed ? CONFIG.MOVE.stepCost : CONFIG.MOVE.revealCost;
    const prevSteps = this.state.stepsLeft;
    this.state.stepsLeft = Math.max(0, this.state.stepsLeft - cost);
    // Count effective movement points consumed (reveal with 1 pt left consumes 1 pt)
    p.turnSpentMove += Math.min(prevSteps, cost);
    sfx.playStep();

    if (this.hasAbility(p, "ranger") && !p.roleRevealed && p.turnSpentMove > p.turnNonRangerBudget) {
      this.revealPlayerRole(p, "rangerMove");
    }

    // Check Spirit Wolf first & award Spirit Torment Points to its owner
    if (tile.spiritWolf) {
      const ownerId = tile.spiritOwnerId;
      tile.spiritWolf = false;
      tile.spiritOwnerId = null;
      if (p.tools.includes("knife")) {
        this.log(`${p.name} memukul mundur Spirit Wolf dengan Pisau (0 damage)!`, "good");
      } else {
        sfx.playWolf();
        if (ownerId !== null) {
          const spOwner = this.state.players.find(x => x.id === ownerId);
          if (spOwner && !spOwner.alive) {
            spOwner.spiritPoints += CONFIG.NIGHT.spiritWolfHitPoints;
          }
        }
        this.log(`${p.name} diterkam Spirit Wolf! (-${CONFIG.NIGHT.spiritWolfDamage} HP)`, "danger");
        this.applyDamage(p, CONFIG.NIGHT.spiritWolfDamage);
        if (!p.alive || this.state.gameOver) return true;
      }
    }

    if (!tile.revealed) {
      const isWolf = tile.kind === "wolf";
      this.revealTile(p, tile, { openDiscoveryCard: true });
      if (isWolf) this.state.stepsLeft = 0;
    }

    return true;
  }

  revealTile(player, tile, { openDiscoveryCard = false } = {}) {
    tile.revealed = true;
    sfx.playReveal();

    if (tile.kind === "tool") {
      const toolId = tile.tool;
      if (toolId && !player.tools.includes(toolId)) {
        player.tools.push(toolId);
        this.log(`${player.name} menemukan alat: ${toolId.toUpperCase()}!`, "good");
      } else {
        this.log(`${player.name} menemukan ${toolId?.toUpperCase()} duplikat (dibuang).`);
      }
      tile.tool = null;
      tile.kind = "empty";
    } else if (tile.kind === "wolf") {
      if (player.tools.includes("knife")) {
        this.log(`${player.name} membuka Serigala liar, tetapi aman berkat Pisau!`, "good");
      } else {
        sfx.playWolf();
        this.log(`${player.name} disergap Serigala liar! (-${CONFIG.NIGHT.wildWolfDamage} HP)`, "danger");
        this.applyDamage(player, CONFIG.NIGHT.wildWolfDamage);
      }
      tile.kind = "empty";
    } else if (tile.kind === "wood" || tile.kind === "food") {
      for (const sid of tile.options) this.unlockSpecies(sid);
      const spNames = tile.options.map(sid => SPECIES[sid].name[this.state.lang]).join(" / ");
      this.log(`${player.name} menemukan ${tile.kind.toUpperCase()}: ${spNames}.`, "good");
      if (openDiscoveryCard && player.alive && !this.state.gameOver) {
        this.state.activeDiscoveryTile = { r: tile.r, c: tile.c };
      }
    } else {
      this.log(`${player.name} membuka petak ${tile.kind.toUpperCase()}.`);
    }
  }

  closeDiscoveryCard() {
    this.state.activeDiscoveryTile = null;
  }

  openDiscoveryForCurrentTile() {
    if (!this.canGather()) return false;
    const p = this.currentPlayer;
    const tile = this.state.board[p.r][p.c];
    for (const sid of tile.options) this.unlockSpecies(sid);
    this.state.activeDiscoveryTile = { r: tile.r, c: tile.c };
    return true;
  }

  getGatherPreview(p, tile, speciesId) {
    const sp = SPECIES[speciesId];
    if (!sp) return 0;
    const r = sp.rules;
    let base = r.gatherBase || 1;
    if (sp.category === "wood" && r.axeBonus && p.tools.includes("axe")) {
      base += r.axeBonus;
    }
    if (sp.category === "food" && r.knifeOrAxeBonus && (p.tools.includes("knife") || p.tools.includes("axe"))) {
      base += r.knifeOrAxeBonus;
    }
    const space = sp.category === "wood"
      ? (this.getWoodCap(p) - p.woodItems.length)
      : (CONFIG.LIMITS.maxFood - p.foodItems.length);
    return Math.max(0, Math.min(base, tile.stock, space));
  }

  canGather(p = this.currentPlayer) {
    if (this.state.phase !== "turn" || this.state.actionTaken) return false;
    const tile = this.state.board[p.r][p.c];
    if (tile.kind === "wood") return tile.stock > 0 && p.woodItems.length < this.getWoodCap(p);
    if (tile.kind === "food") return tile.stock > 0 && p.foodItems.length < CONFIG.LIMITS.maxFood;
    return false;
  }

  doGather(speciesId = null) {
    if (!this.canGather()) return false;
    const p = this.currentPlayer;
    const tile = this.state.board[p.r][p.c];
    const chosenId = (speciesId && tile.options.includes(speciesId)) ? speciesId : tile.options[0];
    const sp = SPECIES[chosenId];
    if (!sp) return false;

    const take = this.getGatherPreview(p, tile, chosenId);
    if (take <= 0) return false;

    this.unlockSpecies(chosenId);
    const r = sp.rules;
    const spName = sp.name[this.state.lang];

    if (sp.category === "wood") {
      for (let i = 0; i < take; i++) p.woodItems.push(makeItem(chosenId, 0));
      tile.stock -= take;
      this.syncCounts(p);

      if (r.stickyNoAxe && !p.tools.includes("axe")) {
        this.state.stepsLeft = 0;
        this.log(`${p.name} mengambil ${take}× ${spName} (getah lengket menghabiskan sisa langkah!).`, "fire");
      } else if (r.firstHarvestHeal && !tile.balsamHealed) {
        tile.balsamHealed = true;
        const before = p.health;
        p.health = Math.min(CONFIG.LIMITS.maxHealth, p.health + r.firstHarvestHeal);
        sfx.playHeal();
        this.log(`${p.name} mengambil ${take}× ${spName} (getah antiseptik: +${p.health - before} HP!).`, "good");
      } else if (r.immediateMoveBonus) {
        this.state.stepsLeft += r.immediateMoveBonus;
        p.turnNonRangerBudget += r.immediateMoveBonus;
        this.log(`${p.name} mengambil ${take}× ${spName} (+${r.immediateMoveBonus} poin gerak instan!).`, "good");
      } else {
        this.log(`${p.name} mengambil ${take}× ${spName}.`, "good");
      }
    } else {
      const hadNoFood = p.foodItems.length === 0;
      for (let i = 0; i < take; i++) p.foodItems.push(makeItem(chosenId, 0));
      if (hadNoFood && p.plannedMealUid !== "fast") {
        p.plannedMealUid = p.foodItems[0].uid;
      }
      tile.stock -= take;
      this.syncCounts(p);

      if (r.harvestMoveCost) {
        const loss = p.tools.includes("knife") ? Math.max(1, r.harvestMoveCost - 1) : r.harvestMoveCost;
        this.state.stepsLeft = Math.max(0, this.state.stepsLeft - loss);
        this.log(`${p.name} mengupas ${take}× ${spName} (-${loss} poin gerak).`, "fire");
      } else if (r.immediateMoveBonus) {
        this.state.stepsLeft += r.immediateMoveBonus;
        p.turnNonRangerBudget += r.immediateMoveBonus;
        this.log(`${p.name} mengambil ${take}× ${spName} (+${r.immediateMoveBonus} poin gerak instan!).`, "good");
      } else {
        this.log(`${p.name} mengambil ${take}× ${spName}.`, "good");
      }
    }

    if (tile.stock <= 0) {
      tile.kind = "empty";
      tile.options = [];
    }
    this.state.activeDiscoveryTile = null;
    this.state.actionTaken = true;
    this.state.metrics.actionsCount.gather += 1;
    return true;
  }

  deliverWoodBySpecies(speciesId, count = 1) {
    if (this.state.phase !== "turn") return false;
    const p = this.currentPlayer;
    if (!p.alive || !isCampfire(p.r, p.c) || count <= 0) return false;

    const matching = p.woodItems.filter(it => it.speciesId === speciesId);
    if (matching.length === 0) return false;
    const toDeliver = matching.slice(0, count);
    const uids = new Set(toDeliver.map(x => x.uid));

    let totalFuel = 0;
    let totalPoints = 0;
    let sparked = false;
    let smoked = false;
    let stabilized = false;

    for (const it of toDeliver) {
      const sp = SPECIES[it.speciesId];
      const stats = this.getWoodStats(it);
      totalFuel += stats.fuel;
      totalPoints += stats.points;
      if (sp.rules.sparkHighFire && this.state.fire >= 8) {
        if (this.hasAbility(p, "builder")) {
          this.revealPlayerRole(p, "builderSpark");
        } else {
          sparked = true;
        }
      }
      if (sp.rules.smokePreservesFood) smoked = true;
      if (sp.rules.stabilizeFireNight) stabilized = true;
    }

    p.woodItems = p.woodItems.filter(it => !uids.has(it.uid));
    this.syncCounts(p);
    p.points += totalPoints;
    // Helicopter signal progress is strictly driven by Fuel (heat) contributed!
    this.state.delivered += totalFuel;
    this.state.fire = Math.min(CONFIG.LIMITS.maxFire, this.state.fire + totalFuel);
    this.state.metrics.actionsCount.deliver += toDeliver.length;
    sfx.playDeliver();

    const spName = SPECIES[speciesId].name[this.state.lang];
    if (totalFuel === 0) {
      this.log(`${p.name} membuang ${toDeliver.length}× ${spName} basah ke api (+0 Fuel, +0 Poin).`, "danger");
    } else {
      this.log(`${p.name} menyetor ${toDeliver.length}× ${spName} (+${totalFuel} Fuel, +${totalPoints} Poin).`, "fire");
    }

    if (smoked) {
      let preservedCount = 0;
      for (const survivor of this.state.players) {
        if (!survivor.alive || !isCampfire(survivor.r, survivor.c)) continue;
        for (const fItem of survivor.foodItems) {
          const fSp = SPECIES[fItem.speciesId];
          if (fSp && fSp.rules.shelfLife != null && fItem.age > 0) {
            fItem.age = Math.max(0, fItem.age - 1);
            preservedCount++;
          }
        }
      }
      if (preservedCount > 0) {
        this.log(`Asap ${spName} mengawetkan ${preservedCount} makanan di Api Unggun (+1 ronde)!`, "good");
      }
    }

    if (stabilized && !this.state.fireStabilizedThisNight) {
      this.state.fireStabilizedThisNight = true;
      this.log(`Bara ${spName} menstabilkan api: penyusutan malam ini hanya -1 Fuel!`, "good");
    }

    if (sparked) {
      this.log(`Percikan bara ${spName} di api besar melukai ${p.name} (-1 HP)!`, "danger");
      this.applyDamage(p, 1);
    }

    if (!this.state.gameOver && this.state.delivered >= this.state.target && this.state.arrivalRound === null) {
      this.state.arrivalRound = this.state.round + CONFIG.NIGHT.heliDelayRounds;
      this.state.metrics.heliCalledRound = this.state.round;
      sfx.playHeli();
      this.log(`HELIKOPTER DIPANGGIL! Mendarat di akhir Ronde ${this.state.arrivalRound}!`, "fire");
    }
    return true;
  }

  deliverAllWood() {
    if (this.state.phase !== "turn") return false;
    const p = this.currentPlayer;
    if (!p.alive || !isCampfire(p.r, p.c) || p.woodItems.length === 0) return false;
    // Only bulk-deliver wood that actually yields fuel (> 0) so wet wood isn't accidentally wasted
    const burnableIds = [...new Set(
      p.woodItems.filter(it => this.getWoodStats(it).fuel > 0).map(it => it.speciesId)
    )];
    const targetIds = burnableIds.length > 0
      ? burnableIds
      : [...new Set(p.woodItems.map(it => it.speciesId))];
    for (const sid of targetIds) {
      if (this.state.gameOver || !p.alive) break;
      const cnt = p.woodItems.filter(it => it.speciesId === sid).length;
      if (cnt > 0) this.deliverWoodBySpecies(sid, cnt);
    }
    return true;
  }

  deliverWood(amount) {
    if (amount >= this.currentPlayer.woodItems.length) return this.deliverAllWood();
    const first = this.currentPlayer.woodItems[0];
    if (!first) return false;
    return this.deliverWoodBySpecies(first.speciesId, amount);
  }

  canRest(p = this.currentPlayer) {
    if (this.state.phase !== "turn" || this.state.actionTaken) return false;
    const tile = this.state.board[p.r][p.c];
    return tile.kind === "shelter" && p.health < CONFIG.LIMITS.maxHealth;
  }

  doRest() {
    if (!this.canRest()) return false;
    const p = this.currentPlayer;
    const before = p.health;
    const heal = this.hasAbility(p, "builder") ? 2 : 1;
    p.health = Math.min(CONFIG.LIMITS.maxHealth, p.health + heal);
    const actualHeal = p.health - before;
    this.state.actionTaken = true;
    this.state.metrics.actionsCount.rest += 1;
    sfx.playHeal();
    this.log(`${p.name} beristirahat di Shelter (+${actualHeal} HP).`, "good");
    if (this.hasAbility(p, "builder") && actualHeal >= 2) {
      this.revealPlayerRole(p, "builderRest");
    }
    return true;
  }

  getBuildCost(p = this.currentPlayer) {
    const hasUniversalOneWood = p.woodItems.some(it => SPECIES[it.speciesId]?.rules.anyOneWoodShelter);
    if (hasUniversalOneWood) return 1;
    if (this.hasAbility(p, "builder")) return 1;
    return 2;
  }

  canBuild(p = this.currentPlayer) {
    if (this.state.phase !== "turn" || this.state.actionTaken) return false;
    const tile = this.state.board[p.r][p.c];
    if (tile.kind !== "empty") return false;
    return p.woodItems.length >= this.getBuildCost(p);
  }

  doBuild() {
    if (!this.canBuild()) return false;
    const p = this.currentPlayer;
    const tile = this.state.board[p.r][p.c];
    const cost = this.getBuildCost(p);

    const sorted = [...p.woodItems].sort((a, b) => {
      const spA = SPECIES[a.speciesId];
      const spB = SPECIES[b.speciesId];
      if (cost === 1) {
        const aStruct = spA.rules.anyOneWoodShelter ? 0 : (spA.rules.builderOneWoodShelter ? 1 : 2);
        const bStruct = spB.rules.anyOneWoodShelter ? 0 : (spB.rules.builderOneWoodShelter ? 1 : 2);
        if (aStruct !== bStruct) return aStruct - bStruct;
      }
      return this.getWoodStats(a).fuel - this.getWoodStats(b).fuel;
    });

    const spentItems = sorted.slice(0, cost);
    const spentUids = new Set(spentItems.map(x => x.uid));
    const usedUniversalOneWood = spentItems.some(it => SPECIES[it.speciesId]?.rules.anyOneWoodShelter);
    p.woodItems = p.woodItems.filter(it => !spentUids.has(it.uid));
    this.syncCounts(p);

    tile.kind = "shelter";
    this.state.actionTaken = true;
    this.state.metrics.actionsCount.build += 1;
    this.log(`${p.name} membangun Shelter baru (-${cost} Kayu).`, "good");
    if (cost === 1 && !usedUniversalOneWood && this.hasAbility(p, "builder")) {
      this.revealPlayerRole(p, "builderBuild");
    }
    return true;
  }

  getSameTilePeers(p = this.currentPlayer) {
    return this.state.players.filter(o => o.alive && o.id !== p.id && o.r === p.r && o.c === p.c);
  }

  canTrade(p = this.currentPlayer) {
    return this.state.phase === "turn" && !this.state.actionTaken && this.getSameTilePeers(p).length > 0;
  }

  isItemTradeValid(targetId, giveUids, takeUids) {
    if (!this.canTrade()) return false;
    const p = this.currentPlayer;
    const t = this.getSameTilePeers(p).find(x => x.id === targetId);
    if (!t) return false;
    if (giveUids.length === 0 && takeUids.length === 0) return false;

    const pAll = [...p.foodItems, ...p.woodItems];
    const tAll = [...t.foodItems, ...t.woodItems];
    const giveSet = new Set(giveUids);
    const takeSet = new Set(takeUids);
    if (giveSet.size !== giveUids.length || takeSet.size !== takeUids.length) return false;
    if (!giveUids.every(u => pAll.some(it => it.uid === u))) return false;
    if (!takeUids.every(u => tAll.some(it => it.uid === u))) return false;

    const pGiveFood = p.foodItems.filter(it => giveSet.has(it.uid)).length;
    const pGiveWood = p.woodItems.filter(it => giveSet.has(it.uid)).length;
    const tGiveFood = t.foodItems.filter(it => takeSet.has(it.uid)).length;
    const tGiveWood = t.woodItems.filter(it => takeSet.has(it.uid)).length;

    const pNewFood = p.foodItems.length - pGiveFood + tGiveFood;
    const pNewWood = p.woodItems.length - pGiveWood + tGiveWood;
    const tNewFood = t.foodItems.length - tGiveFood + pGiveFood;
    const tNewWood = t.woodItems.length - tGiveWood + pGiveWood;

    if (pNewFood > CONFIG.LIMITS.maxFood || tNewFood > CONFIG.LIMITS.maxFood) return false;
    if (pNewWood > this.getWoodCap(p) || tNewWood > this.getWoodCap(t)) return false;
    return true;
  }

  doItemTrade(targetId, giveUids, takeUids) {
    if (!this.isItemTradeValid(targetId, giveUids, takeUids)) return false;
    const p = this.currentPlayer;
    const t = this.state.players.find(x => x.id === targetId);
    const giveSet = new Set(giveUids);
    const takeSet = new Set(takeUids);

    const pGivenFood = p.foodItems.filter(it => giveSet.has(it.uid));
    const pGivenWood = p.woodItems.filter(it => giveSet.has(it.uid));
    const tGivenFood = t.foodItems.filter(it => takeSet.has(it.uid));
    const tGivenWood = t.woodItems.filter(it => takeSet.has(it.uid));

    p.foodItems = [...p.foodItems.filter(it => !giveSet.has(it.uid)), ...tGivenFood];
    p.woodItems = [...p.woodItems.filter(it => !giveSet.has(it.uid)), ...tGivenWood];
    t.foodItems = [...t.foodItems.filter(it => !takeSet.has(it.uid)), ...pGivenFood];
    t.woodItems = [...t.woodItems.filter(it => !takeSet.has(it.uid)), ...pGivenWood];

    this.syncCounts(p);
    this.syncCounts(t);
    this.state.actionTaken = true;
    this.state.metrics.actionsCount.trade += 1;
    this.log(`${p.name} & ${t.name} menyelesaikan pertukaran barang.`, "good");
    return true;
  }

  canSteal(p = this.currentPlayer) {
    if (this.state.phase !== "turn" || this.state.actionTaken) return false;
    if (isCampfire(p.r, p.c)) return false;
    return this.getSameTilePeers(p).some(t => t.foodItems.length > 0 || t.woodItems.length > 0);
  }

  doSteal(targetId, itemTypeOrUid) {
    if (!this.canSteal()) return null;
    const p = this.currentPlayer;
    const t = this.state.players.find(x => x.id === targetId && x.alive);
    if (!t || t.r !== p.r || t.c !== p.c) return null;

    let chosenItem = null;
    let category = null;

    if (typeof itemTypeOrUid === "number") {
      chosenItem = t.foodItems.find(it => it.uid === itemTypeOrUid);
      if (chosenItem) category = "food";
      if (!chosenItem) {
        chosenItem = t.woodItems.find(it => it.uid === itemTypeOrUid);
        if (chosenItem) category = "wood";
      }
      if (!chosenItem) return null;
    } else {
      category = itemTypeOrUid;
      const pool = category === "food" ? t.foodItems : t.woodItems;
      if (pool.length === 0) return null;
      chosenItem = pool[Math.floor(Math.random() * pool.length)];
    }

    if (category === "food" && p.foodItems.length >= CONFIG.LIMITS.maxFood) return null;
    if (category === "wood" && p.woodItems.length >= this.getWoodCap(p)) return null;

    const roll = rollD6();
    const minNeeded = this.hasAbility(p, "trickster") ? 3 : 4;
    this.state.actionTaken = true;
    this.state.metrics.actionsCount.steal += 1;
    sfx.playRoll();

    if (roll >= minNeeded) {
      if (category === "food") {
        t.foodItems = t.foodItems.filter(it => it.uid !== chosenItem.uid);
        p.foodItems.push(chosenItem);
      } else {
        t.woodItems = t.woodItems.filter(it => it.uid !== chosenItem.uid);
        p.woodItems.push(chosenItem);
      }
      this.syncCounts(t);
      this.syncCounts(p);
      this.state.metrics.actionsCount.stealSuccess += 1;
      const spName = SPECIES[chosenItem.speciesId].name[this.state.lang];
      if (this.hasAbility(p, "trickster") && roll === 3) {
        this.log(`${p.name} mencuri 1× ${spName} dari ${t.name} (Dadu 3)!`, "fire");
        this.revealPlayerRole(p, "tricksterSteal");
      } else if (this.state.hiddenRoles && !p.roleRevealed) {
        this.log(`${p.name} mencuri 1× ${spName} dari ${t.name} (Dadu ${roll})!`, "fire");
      } else {
        this.log(`${p.name} mencuri 1× ${spName} dari ${t.name} (Dadu ${roll} >= ${minNeeded})!`, "fire");
      }
      return { success: true, roll, item: chosenItem };
    } else {
      this.log(`${p.name} gagal mencuri dari ${t.name} (Dadu ${roll}) dan terkena -1 HP!`, "danger");
      this.applyDamage(p, CONFIG.NIGHT.stealFailDamage);
      return { success: false, roll };
    }
  }

  applyDamage(player, dmg) {
    player.health = Math.max(0, player.health - dmg);
    if (player.health === 0 && player.alive) {
      player.alive = false;
      player.foodItems = [];
      player.woodItems = [];
      player.plannedMealUid = null;
      this.syncCounts(player);
      player.points = 0;
      player.tools = [];
      this.state.metrics.eliminations += 1;
      if (this.currentPlayer && player.id === this.currentPlayer.id) {
        this.state.stepsLeft = 0;
        this.state.actionTaken = true;
        this.state.activeDiscoveryTile = null;
      }
      const roleLabel = this.state.charactersEnabled ? ` (${(I18N[this.state.lang]?.charNames?.[player.character]) || player.character})` : "";
      player.roleRevealed = true;
      this.log(`${player.name}${roleLabel} tumbang dan bangkit sebagai Winter Spirit (Penguasa Badai)!`, "danger");
      this.checkEnd();
    }
  }

  endTurn(skipPassScreen = false) {
    if (this.state.gameOver) return;
    this.state.activeDiscoveryTile = null;

    let nextIdx = this.state.currentPlayerIdx + 1;
    while (nextIdx < this.state.players.length && !this.state.players[nextIdx].alive) {
      nextIdx++;
    }

    if (nextIdx < this.state.players.length) {
      this.state.currentPlayerIdx = nextIdx;
      this.state.phase = skipPassScreen ? "roll" : "pass";
      this.state.diceValue = null;
      this.state.stepsLeft = 0;
      this.state.actionTaken = false;
    } else {
      this.resolveNight();
    }
  }

  _resolveChosenMeal(p) {
    if (p.foodItems.length === 0) return null;
    if (p.plannedMealUid === "fast") return "fast";
    const chosen = p.foodItems.find(it => it.uid === p.plannedMealUid);
    if (chosen) return chosen;
    const fallbackUid = this._suggestDefaultMealUid(p);
    return p.foodItems.find(it => it.uid === fallbackUid) || p.foodItems[0];
  }

  getBlizzardStatus() {
    const rounds = CONFIG.NIGHT.blizzardRounds;
    const r = this.state.round;
    if (r < rounds[0]) return { stage: "upcoming", wave: 1, totalWaves: rounds.length, targetRound: rounds[0] };
    if (r === rounds[0]) return { stage: "tonight", wave: 1, totalWaves: rounds.length, targetRound: rounds[0] };
    if (r < rounds[1]) return { stage: "upcoming", wave: 2, totalWaves: rounds.length, targetRound: rounds[1] };
    if (r === rounds[1]) return { stage: "tonight", wave: 2, totalWaves: rounds.length, targetRound: rounds[1] };
    return { stage: "ended", wave: rounds.length, totalWaves: rounds.length, targetRound: null };
  }

  _spawnStormDebris(wantWood, wantFood, msgs, reasonLabel = "Badai") {
    const candidates = [];
    for (const row of this.state.board) {
      for (const tile of row) {
        if (tile.removed || isCampfire(tile.r, tile.c)) continue;
        if (tile.kind !== "empty" || tile.snowdrift || tile.spiritWolf) continue;
        candidates.push(tile);
      }
    }
    const pool = shuffle(candidates);
    let spawnedWood = 0;
    let spawnedFood = 0;

    while (spawnedWood < wantWood && pool.length > 0) {
      const tile = pool.pop();
      tile.kind = "wood";
      tile.stock = CONFIG.NIGHT.stormDebrisWoodStock;
      tile.options = this._buildTileOptions("wood", null);
      tile.balsamHealed = false;
      tile.revealed = true;
      for (const sid of tile.options) this.unlockSpecies(sid);
      spawnedWood++;
    }

    while (spawnedFood < wantFood && pool.length > 0) {
      const tile = pool.pop();
      tile.kind = "food";
      tile.stock = CONFIG.NIGHT.stormDebrisFoodStock;
      tile.options = this._buildTileOptions("food", null);
      tile.revealed = true;
      for (const sid of tile.options) this.unlockSpecies(sid);
      spawnedFood++;
    }

    if (spawnedWood > 0 || spawnedFood > 0) {
      const parts = [];
      if (spawnedWood > 0) parts.push(`${spawnedWood} petak Kayu tumbang`);
      if (spawnedFood > 0) parts.push(`${spawnedFood} petak Pangan tersingkap`);
      msgs.push(`${reasonLabel} menyisakan sumber daya baru: ${parts.join(" & ")} di area aktif!`);
    }
  }

  _ensureActiveResources(msgs) {
    let activeWood = 0;
    let activeFood = 0;
    for (const row of this.state.board) {
      for (const tile of row) {
        if (tile.removed) continue;
        if (tile.kind === "wood" && tile.stock > 0) activeWood++;
        if (tile.kind === "food" && tile.stock > 0) activeFood++;
      }
    }
    const needWood = (activeWood === 0 && this.state.arrivalRound === null) ? 1 : 0;
    const needFood = (activeFood === 0) ? 1 : 0;
    if (needWood > 0 || needFood > 0) {
      this._spawnStormDebris(needWood, needFood, msgs, "Angin hutan");
    }
  }

  resolveNight() {
    const msgs = [];
    const blizzardImmunePlayers = new Set();

    // 1. Clear previous snowdrifts & Spirit Wolf ownership
    for (const row of this.state.board) {
      for (const tile of row) tile.snowdrift = false;
    }

    // 2. Player-chosen Hunger & Species Consumption Phase
    for (const p of this.state.players) {
      if (!p.alive) continue;
      const atFire = isCampfire(p.r, p.c);
      const atShelter = this.state.board[p.r][p.c].kind === "shelter";
      const isCook = this.hasAbility(p, "cook");

      const mealChoice = this._resolveChosenMeal(p);

      if (mealChoice && mealChoice !== "fast") {
        const eaten = mealChoice;
        p.foodItems = p.foodItems.filter(it => it.uid !== eaten.uid);
        this.syncCounts(p);

        const sp = SPECIES[eaten.speciesId];
        const r = sp.rules;
        const spName = sp.name[this.state.lang];
        let healDelta = 0;
        let dmgDelta = 0;
        const notes = [];

        let cookRevealReason = null;
        if (isCook && atFire && this.state.fire >= CONFIG.NIGHT.cookMinFireToHeal && p.health < CONFIG.LIMITS.maxHealth) {
          healDelta += 1;
          notes.push("+1 HP Cook");
          cookRevealReason = "cookHeal";
        }
        if (r.nightHeal) {
          healDelta += r.nightHeal;
          notes.push(`+${r.nightHeal} HP`);
        }
        if (r.nightHealAtFire) {
          if (atFire) {
            healDelta += r.nightHealAtFire;
            notes.push(`+${r.nightHealAtFire} HP direbus`);
          } else if (isCook) {
            notes.push("aman diolah Cook");
            cookRevealReason = cookRevealReason || "cookRaw";
          } else {
            dmgDelta += r.rawPenaltyOutsideFire || 0;
            notes.push(`-${r.rawPenaltyOutsideFire} HP mentah`);
          }
        }
        if (r.outsideColdRoll && !atFire && !isCook) {
          const coldRoll = rollD6();
          if (coldRoll <= 2) {
            dmgDelta += 1;
            notes.push(`Dadu ${coldRoll}: -1 HP kedinginan`);
          }
        }
        if (r.acidicLowHpOutside && !atFire && !atShelter && p.health <= 2) {
          if (isCook) {
            notes.push("aman diolah Cook");
            cookRevealReason = cookRevealReason || "cookRaw";
          } else {
            dmgDelta += 1;
            notes.push("-1 HP asam lambung");
          }
        }
        if (r.nextRoundMoveBonus) {
          p.nextRoundMoveMod = (p.nextRoundMoveMod || 0) + r.nextRoundMoveBonus;
          notes.push(`+${r.nextRoundMoveBonus} gerak R${this.state.round + 1}`);
        }
        if (r.nextRoundMoveBonusAtSafe && (atFire || atShelter)) {
          p.nextRoundMoveMod = (p.nextRoundMoveMod || 0) + r.nextRoundMoveBonusAtSafe;
          notes.push(`+${r.nextRoundMoveBonusAtSafe} gerak R${this.state.round + 1}`);
        }
        if (r.nextRoundMovePenalty) {
          p.nextRoundMoveMod = (p.nextRoundMoveMod || 0) - r.nextRoundMovePenalty;
          notes.push(`-${r.nextRoundMovePenalty} gerak R${this.state.round + 1}`);
        }
        if (r.blizzardImmuneNight) {
          blizzardImmunePlayers.add(p.id);
          notes.push("Tahan Beku malam ini");
        }
        if (r.blockHealOutdoors && !atFire && !atShelter && healDelta > 0) {
          healDelta = 0;
          notes.push("serat kering memblokir pulih HP");
        }

        if (healDelta > 0) {
          p.health = Math.min(CONFIG.LIMITS.maxHealth, p.health + healDelta);
        }
        const detail = notes.length > 0 ? ` (${notes.join(", ")})` : "";
        msgs.push(`${p.name} makan ${spName}${detail}.`);
        if (cookRevealReason) {
          this.revealPlayerRole(p, cookRevealReason, msgs);
        }

        if (dmgDelta > 0) {
          this.applyDamage(p, dmgDelta);
          if (this.state.gameOver) {
            this.state.nightMessages = msgs;
            return;
          }
        }
      } else {
        const why = mealChoice === "fast" ? "memilih berpuasa demi menyimpan ransum" : "kehabisan makanan";
        if (mealChoice === "fast") {
          p.plannedMealUid = null; // Auto-reset fast after 1 night so player isn't trapped fasting
        }
        msgs.push(`${p.name} ${why}! Kehilangan 1 HP.`);
        this.applyDamage(p, 1);
        if (this.state.gameOver) {
          this.state.nightMessages = msgs;
          return;
        }
      }

      // Overnight predator check for aromatic carried items outside Campfire without Knife
      if (p.alive && !atFire && !p.tools.includes("knife")) {
        const lureItem = [...p.foodItems, ...p.woodItems].find(it => SPECIES[it.speciesId]?.rules.predatorRollOutside);
        if (lureItem) {
          const lureRoll = rollD6();
          if (lureRoll <= 2) {
            const lureName = SPECIES[lureItem.speciesId].name[this.state.lang];
            msgs.push(`Aroma ${lureName} mengundang satwa malam! ${p.name} terkena -1 HP (Dadu ${lureRoll}).`);
            this.applyDamage(p, 1);
            if (this.state.gameOver) {
              this.state.nightMessages = msgs;
              return;
            }
          }
        }
      }

      // Age carried perishable food & wood
      if (p.alive) {
        const keptFood = [];
        let cookPreservedExtra = false;
        for (const fIt of p.foodItems) {
          fIt.age += 1;
          const baseLimit = SPECIES[fIt.speciesId]?.rules.shelfLife ?? null;
          const limit = this.getShelfLife(p, fIt.speciesId);
          if (limit != null && fIt.age >= limit) {
            const fName = SPECIES[fIt.speciesId].name[this.state.lang];
            msgs.push(`${fName} di tas ${p.name} membusuk dan terbuang.`);
          } else {
            if (isCook && baseLimit != null && fIt.age >= baseLimit) {
              cookPreservedExtra = true;
            }
            keptFood.push(fIt);
          }
        }
        if (cookPreservedExtra) {
          this.revealPlayerRole(p, "cookPreserve", msgs);
        }
        p.foodItems = keptFood;

        let driedPoplarCount = 0;
        for (const wIt of p.woodItems) {
          const spW = SPECIES[wIt.speciesId];
          if (spW?.rules.canDryAtWarmth && !wIt.dried && (atFire || atShelter)) {
            wIt.dried = true;
            driedPoplarCount += 1;
          }
          const wasDamp = this.isWoodDamp(wIt);
          wIt.age += 1;
          if (!wasDamp && this.isWoodDamp(wIt)) {
            const wName = spW.name[this.state.lang];
            msgs.push(`${wName} di tas ${p.name} menyerap embun salju (lembap).`);
          }
        }
        if (driedPoplarCount > 0) {
          const dryName = SPECIES.quaking_aspen.name[this.state.lang];
          msgs.push(`${driedPoplarCount}× ${dryName} milik ${p.name} mengering di ${atFire ? "Api Unggun" : "Shelter"} (+1 Fuel/+1 Poin).`);
        }
        this.syncCounts(p);
      }
    }

    // 3. Fire burn (if fire dies, Winter Spirits win as Lords of the Blizzard!)
    const burnAmount = this.state.fireStabilizedThisNight ? 1 : CONFIG.NIGHT.fireBurnPerNight;
    this.state.fireStabilizedThisNight = false;
    this.state.fire -= burnAmount;
    msgs.push(`Api unggun berkurang ${burnAmount} (sisa ${Math.max(0, this.state.fire)}/${CONFIG.LIMITS.maxFire}).`);
    if (this.state.fire <= 0) {
      this.state.fire = 0;
      this.state.nightMessages = msgs;
      const spiritWinners = this._getSpiritWinners();
      const reason = spiritWinners.length > 0
        ? "Api unggun padam! Hutan membeku sepenuhnya — Winter Spirit menguasai badai dan menang!"
        : "Api unggun padam. Semua penyintas membeku.";
      this.endGame(spiritWinners, reason, spiritWinners.length > 0 ? "spirits" : "none");
      return;
    }

    // 4. Blizzard shrink on nights 4 & 8 (stops shrinking after Wave 2)
    let blizzardHappened = false;
    if (CONFIG.NIGHT.blizzardRounds.includes(this.state.round)) {
      blizzardHappened = true;
      sfx.playBlizzard();
      this.state.minBound += 1;
      this.state.maxBound -= 1;
      const waveIdx = CONFIG.NIGHT.blizzardRounds.indexOf(this.state.round) + 1;
      const newSize = this.state.maxBound - this.state.minBound + 1;
      const endNote = waveIdx === CONFIG.NIGHT.blizzardRounds.length
        ? " Ini gelombang badai terakhir — peta 3×3 tidak akan menyusut lagi."
        : "";
      msgs.push(`BADAI SALJU (${waveIdx}/${CONFIG.NIGHT.blizzardRounds.length})! Peta menyusut ke ${newSize}×${newSize}.${endNote}`);
      for (const row of this.state.board) {
        for (const tile of row) {
          if (tile.r < this.state.minBound || tile.r > this.state.maxBound || tile.c < this.state.minBound || tile.c > this.state.maxBound) {
            tile.removed = true;
            tile.spiritWolf = false;
            tile.spiritOwnerId = null;
          }
        }
      }
      for (const p of this.state.players) {
        if (!p.alive) continue;
        if (this.state.board[p.r][p.c].removed) {
          p.r = Math.max(this.state.minBound, Math.min(this.state.maxBound, p.r));
          p.c = Math.max(this.state.minBound, Math.min(this.state.maxBound, p.c));
          if (blizzardImmunePlayers.has(p.id)) {
            msgs.push(`${p.name} tergeser badai ke dalam, namun kebal beku berkat Arctic Char (0 HP)!`);
          } else {
            msgs.push(`${p.name} terhempas badai ke dalam (-1 HP)!`);
            this.applyDamage(p, CONFIG.NIGHT.blizzardPushDamage);
            if (this.state.gameOver) {
              this.state.nightMessages = msgs;
              return;
            }
          }
          const landedTile = this.state.board[p.r][p.c];
          if (p.alive && !landedTile.revealed) {
            this.revealTile(p, landedTile, { openDiscoveryCard: false });
            if (this.state.gameOver) {
              this.state.nightMessages = msgs;
              return;
            }
          }
        }
      }
    }

    // Replenish Storm Debris after Blizzard waves & prevent resource soft-lock
    if (blizzardHappened) {
      this._spawnStormDebris(CONFIG.NIGHT.stormDebrisWood, CONFIG.NIGHT.stormDebrisFood, msgs, "Angin badai");
    }
    this._ensureActiveResources(msgs);

    this.state.nightMessages = msgs;

    // 5. Helicopter rescue BEFORE Winter Spirit turns
    if (this.state.round === this.state.arrivalRound) {
      this.resolveRescue();
      return;
    }

    this.state.phase = "nightSummary";
  }

  finishNightSummary(skipPassScreen = false) {
    if (this.state.phase !== "nightSummary") return;
    const spirits = this.state.players.filter(p => !p.alive).map(p => p.id);
    if (spirits.length > 0) {
      this.state.spiritQueue = spirits;
      this.state.spiritHazardChoice = "wolf";
      this.state.phase = "spiritTurn";
    } else {
      this.beginNextRound(skipPassScreen);
    }
  }

  getValidSpiritTiles(hazardType = this.state.spiritHazardChoice) {
    const valid = [];
    for (const row of this.state.board) {
      for (const tile of row) {
        if (tile.removed || isCampfire(tile.r, tile.c)) continue;
        if (tile.spiritWolf || tile.snowdrift) continue;
        const hasPlayer = this.state.players.some(p => p.alive && p.r === tile.r && p.c === tile.c);
        if (hasPlayer) continue;
        if (hazardType === "snowdrift") {
          const dist = Math.abs(tile.r - CONFIG.CAMPFIRE.r) + Math.abs(tile.c - CONFIG.CAMPFIRE.c);
          if (dist <= 1) continue;
        }
        valid.push(tile);
      }
    }
    return valid;
  }

  placeSpiritHazard(r, c, skipPassScreen = false) {
    if (this.state.phase !== "spiritTurn" || this.state.spiritQueue.length === 0) return false;
    const valid = this.getValidSpiritTiles(this.state.spiritHazardChoice);
    const tile = valid.find(t => t.r === r && t.c === c);
    if (!tile) return false;

    const spiritId = this.state.spiritQueue.shift();
    const spirit = this.state.players.find(p => p.id === spiritId);

    if (this.state.spiritHazardChoice === "wolf") {
      tile.spiritWolf = true;
      tile.spiritOwnerId = spirit.id;
      this.log(`Winter Spirit ${spirit.name} menaruh Spirit Wolf di (${r + 1},${c + 1}).`, "danger");
    } else {
      tile.snowdrift = true;
      spirit.spiritPoints += CONFIG.NIGHT.spiritSnowdriftBlockPoints;
      this.log(`Winter Spirit ${spirit.name} memblokir (${r + 1},${c + 1}) dengan Snowdrift (+${CONFIG.NIGHT.spiritSnowdriftBlockPoints} Poin Spirit).`);
    }

    if (this.state.spiritQueue.length === 0) {
      this.beginNextRound(skipPassScreen);
    }
    return true;
  }

  beginNextRound(skipPassScreen = false) {
    this.state.round += 1;
    const firstLiving = this.state.players.findIndex(p => p.alive);
    if (firstLiving === -1) {
      const spiritWinners = this._getSpiritWinners();
      this.endGame(
        spiritWinners,
        "Tidak ada penyintas yang tersisa — Winter Spirit menguasai hutan beku!",
        spiritWinners.length > 0 ? "spirits" : "none"
      );
      return;
    }
    this.state.currentPlayerIdx = firstLiving;
    this.state.phase = skipPassScreen ? "roll" : "pass";
    this.state.diceValue = null;
    this.state.stepsLeft = 0;
    this.state.actionTaken = false;
    this.log(`--- Ronde ${this.state.round} dimulai ---`);
  }

  _getSpiritWinners() {
    const spirits = this.state.players.filter(p => !p.alive);
    if (spirits.length === 0) return [];
    return [...spirits].sort((a, b) => b.spiritPoints - a.spiritPoints);
  }

  checkEnd() {
    const living = this.state.players.filter(p => p.alive);
    if (living.length === 1) {
      this.endGame(living, `${living[0].name} adalah penyintas terakhir yang hidup!`, "survivors");
    } else if (living.length === 0) {
      const spiritWinners = this._getSpiritWinners();
      this.endGame(
        spiritWinners,
        "Semua penyintas gugur di hutan beku — Winter Spirit menang!",
        spiritWinners.length > 0 ? "spirits" : "none"
      );
    }
  }

  resolveRescue() {
    sfx.playHeli();
    const living = this.state.players.filter(p => p.alive);
    const seats = Math.max(1, living.length - 1);
    const candidates = living.filter(p => isCampfire(p.r, p.c));

    if (candidates.length === 0) {
      const spiritWinners = this._getSpiritWinners();
      const reason = spiritWinners.length > 0
        ? "Helikopter berangkat kosong — Winter Spirit menggagalkan evakuasi dan menang!"
        : "Helikopter mendarat dan pergi kosong — tidak ada penyintas di Api Unggun!";
      this.endGame(spiritWinners, reason, spiritWinners.length > 0 ? "spirits" : "none");
      return;
    }

    const ranked = candidates.map(p => ({ p, tieRoll: rollD6() })).sort((a, b) => {
      if (b.p.points !== a.p.points) return b.p.points - a.p.points;
      if (b.p.health !== a.p.health) return b.p.health - a.p.health;
      if (b.p.foodItems.length !== a.p.foodItems.length) return b.p.foodItems.length - a.p.foodItems.length;
      return b.tieRoll - a.tieRoll;
    });

    const winners = ranked.slice(0, seats).map(x => x.p);
    this.endGame(winners, `Helikopter mengevakuasi ${winners.length} dari ${seats} kursi tersedia!`, "survivors");
  }

  endGame(winners, reason, winTeam = "none") {
    for (const p of this.state.players) p.roleRevealed = true;
    this.state.gameOver = true;
    this.state.phase = "gameOver";
    this.state.winners = winners;
    this.state.winTeam = winTeam;
    this.state.endReason = reason;
    this.state.metrics.endedAt = new Date().toISOString();
    this.log(`GAME OVER: ${reason}`, winners.length > 0 ? "good" : "danger");
  }
}
