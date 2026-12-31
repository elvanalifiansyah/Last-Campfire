import { ASSETS, CONFIG } from "./config.js";
import { I18N } from "./i18n.js";
import { getRing, isCampfire } from "./state.js";
import { SPECIES, SPECIES_LIST } from "./species.js";

function isRolePublic(s, p, devOpts) {
  if (!s.charactersEnabled || !s.hiddenRoles) return true;
  if (!p.alive || p.roleRevealed || s.gameOver) return true;
  if (devOpts && devOpts.xray) return true;
  return false;
}

export function renderApp({ engine, devOpts, callbacks }) {
  const s = engine.state;
  const t = I18N[s.lang];

  // Dynamic campfire visual glow, warmth spill radius & atmospheric states
  const fireRatio = Math.max(0, Math.min(1, s.fire / CONFIG.LIMITS.maxFire));
  document.documentElement.style.setProperty("--fire-scale", (0.72 + fireRatio * 0.42).toFixed(2));
  document.documentElement.style.setProperty("--fire-glow-opacity", (0.16 + fireRatio * 0.84).toFixed(2));
  document.documentElement.style.setProperty("--fire-aura-size", `${Math.round(22 + fireRatio * 34)}%`);

  const isNightPhase = s.phase === "nightSummary" || s.phase === "spiritTurn";
  const isBlizzardWarn = CONFIG.NIGHT.blizzardRounds.includes(s.round);
  const isFireCritical = s.fire <= 2 && !s.gameOver;
  document.body.classList.toggle("phase-night", isNightPhase);
  document.body.classList.toggle("blizzard-active", isBlizzardWarn);
  document.body.classList.toggle("fire-critical", isFireCritical);

  // Header status pills + 10-segment 16-bit fire gauge + Field Journal counter
  document.getElementById("hud-fire-val").textContent = `${s.fire} / ${CONFIG.LIMITS.maxFire}`;
  const segHost = document.getElementById("hud-fire-segments");
  if (segHost) {
    segHost.innerHTML = Array.from({ length: CONFIG.LIMITS.maxFire }, (_, i) =>
      `<span class="fire-seg${i < s.fire ? " lit" : ""}"></span>`
    ).join("");
  }
  document.getElementById("hud-wood-val").textContent = `${s.delivered} / ${s.target} Fuel`;
  document.getElementById("hud-round-val").textContent = `R${s.round}`;

  const storm = engine.getBlizzardStatus();
  const stormSubEl = document.getElementById("hud-storm-sub");
  if (stormSubEl) {
    stormSubEl.className = `stat-pill-sub${storm.stage === "tonight" ? " storm-alert" : (storm.stage === "ended" ? " storm-calm" : "")}`;
    stormSubEl.textContent = storm.stage === "tonight"
      ? t.stormTonight(storm.wave, storm.totalWaves)
      : (storm.stage === "ended" ? t.stormCalm : t.stormUpcoming(storm.wave, storm.totalWaves, storm.targetRound));
  }

  const livingCount = s.players.filter(p => p.alive).length;
  const seats = Math.max(1, livingCount - 1);
  document.getElementById("hud-heli-val").textContent =
    s.arrivalRound ? t.heliArrivingSeats(s.arrivalRound, seats) : t.heliSeats(seats, livingCount);

  renderMissionBanner(engine, t, livingCount, seats);

  const jBtn = document.getElementById("btn-journal");
  if (jBtn) jBtn.textContent = t.journalBtn(s.discoveredSpecies.length);

  renderBoard(engine, devOpts, t, callbacks);
  renderRoster(engine, devOpts, t);
  renderControls(engine, t, callbacks);

  const logEl = document.getElementById("log-feed");
  logEl.innerHTML = s.logs.map(entry =>
    `<div class="log-entry ${entry.tone}">[R${entry.round}] ${entry.msg}</div>`
  ).join("");

  renderModals(engine, devOpts, t, callbacks);
}

function renderBoard(engine, devOpts, t, callbacks) {
  const s = engine.state;
  const grid = document.getElementById("board-grid");
  grid.innerHTML = "";

  const reachableSet = new Set(engine.getReachableTiles().map(tile => `${tile.r},${tile.c}`));
  const spiritSet = s.phase === "spiritTurn"
    ? new Set(engine.getValidSpiritTiles(s.spiritHazardChoice).map(tile => `${tile.r},${tile.c}`))
    : new Set();

  const warnOuter = s.round === CONFIG.NIGHT.blizzardRounds[0];
  const warnMiddle = s.round === CONFIG.NIGHT.blizzardRounds[1];

  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const tile = s.board[r][c];
      const ring = getRing(r, c);
      const key = `${r},${c}`;
      const el = document.createElement("div");
      el.className = `tile ring-${ring} kind-${tile.kind}`;
      if (tile.removed) el.classList.add("removed");
      if ((warnOuter && ring === "outer") || (warnMiddle && ring === "middle")) {
        el.classList.add("blizzard-warn");
      }

      const isReachable = reachableSet.has(key);
      const isSpiritTarget = spiritSet.has(key);
      if (isReachable) el.classList.add("reachable");
      if (isSpiritTarget) el.classList.add("spirit-target");

      const imgSrc = tile.removed
        ? ASSETS.tiles.frozen
        : (tile.revealed ? ASSETS.tiles[tile.kind] : ASSETS.tiles.hidden);
      const art = document.createElement("img");
      art.className = "tile-art";
      art.src = imgSrc;
      art.alt = tile.removed ? "frozen" : (tile.revealed ? tile.kind : "hidden");
      el.appendChild(art);

      if (tile.snowdrift && !tile.removed) {
        const ov = document.createElement("img");
        ov.className = "tile-overlay";
        ov.src = ASSETS.tiles.snowdrift;
        el.appendChild(ov);
      } else if (tile.spiritWolf && !tile.removed) {
        const ov = document.createElement("img");
        ov.className = "tile-overlay";
        ov.src = ASSETS.tiles.spiritWolf;
        el.appendChild(ov);
      }

      // Special star indicator on revealed resource tiles that hold a Special species
      if (!tile.removed && tile.revealed && (tile.kind === "wood" || tile.kind === "food") && tile.stock > 0) {
        const hasSpecial = tile.options.some(sid => SPECIES[sid]?.rarity === "special");
        if (hasSpecial) {
          const spBadge = document.createElement("div");
          spBadge.className = "tile-special-star";
          spBadge.textContent = "★";
          spBadge.title = t.specialBadge;
          el.appendChild(spBadge);
        }
        const maxStock = CONFIG.TILE_STOCK[tile.kind] || tile.stock;
        const badge = document.createElement("div");
        badge.className = "tile-stock-badge";
        badge.textContent = `${tile.stock}/${maxStock}`;
        el.appendChild(badge);
      }

      if (devOpts.xray && !tile.revealed && !tile.removed) {
        const xr = document.createElement("div");
        xr.className = "tile-xray-tag";
        xr.textContent = tile.kind === "tool" ? tile.tool.toUpperCase() : tile.kind.toUpperCase();
        el.appendChild(xr);
      }

      if (!tile.removed && (tile.snowdrift || (tile.revealed && tile.kind !== "empty"))) {
        const lbl = document.createElement("div");
        lbl.className = "tile-label";
        lbl.textContent = tile.snowdrift ? t.snowTag : t.tiles[tile.kind];
        el.appendChild(lbl);
      }

      const occupants = s.players.filter(p => p.alive && p.r === r && p.c === c);
      if (occupants.length > 0) {
        const cluster = document.createElement("div");
        cluster.className = `token-cluster count-${Math.min(4, occupants.length)}`;
        for (const p of occupants) {
          const tok = document.createElement("div");
          tok.className = "player-token";
          if (p.id === engine.currentPlayer.id && (s.phase === "roll" || s.phase === "turn")) {
            tok.classList.add("active-token");
          }
          const roleKnown = isRolePublic(s, p, devOpts);
          const spriteSrc = roleKnown ? ASSETS.sprites[p.character] : ASSETS.sprites.mystery;
          const roleLabel = !s.charactersEnabled ? t.alive : (roleKnown ? t.charNames[p.character] : t.hiddenRoleLabel);
          tok.style.setProperty("--p-color", p.color);
          tok.title = `${p.name} (${roleLabel})`;
          tok.innerHTML = `
            <span class="token-shadow"></span>
            <img src="${spriteSrc}" alt="${p.name}">
          `;
          cluster.appendChild(tok);
        }
        el.appendChild(cluster);
      }

      if (isReachable) {
        el.addEventListener("click", () => callbacks.onMove(r, c));
      } else if (isSpiritTarget) {
        el.addEventListener("click", () => callbacks.onSpiritPlace(r, c));
      }

      grid.appendChild(el);
    }
  }
}

function renderItemChips(engine, p, items, lang, t) {
  if (!items || items.length === 0) return "";
  return `<div class="bag-items-row">${items.map(it => {
    const sp = SPECIES[it.speciesId];
    const limit = engine.getShelfLife(p, it.speciesId);
    const rem = limit != null ? Math.max(0, limit - it.age) : null;
    const isDamp = sp.category === "wood" && engine.isWoodDamp(it);
    const isDried = sp.category === "wood" && Boolean(it.dried && sp.rules.canDryAtWarmth);
    const isSpecial = sp.rarity === "special";
    const isTonightMeal = sp.category === "food" && p.plannedMealUid === it.uid;
    const mealTag = isTonightMeal ? `<span class="item-tag meal">${t.eatTag}</span>` : "";
    const statusTag = isDried
      ? `<span class="item-tag dry">${t.dryTag}</span>`
      : (isDamp
        ? `<span class="item-tag damp">${t.dampTag}</span>`
        : (rem != null && rem <= 1 ? `<span class="item-tag warn">${rem}R</span>` : ""));
    const title = `${sp.name[lang]} (${sp.latin}) — +: ${sp.delayedPlus[lang]} | -: ${sp.delayedMinus[lang]}`;
    return `<span class="bag-chip${isSpecial ? " special" : ""}" title="${title}">
      <img src="${sp.image}" alt="${sp.name[lang]}">
      <span>${sp.name[lang].split(" ")[0]}</span>
      ${mealTag}${statusTag}
    </span>`;
  }).join("")}</div>`;
}

function renderRoster(engine, devOpts, t) {
  const s = engine.state;
  const list = document.getElementById("roster-list");
  list.innerHTML = "";

  for (const p of s.players) {
    const isCurrent = p.id === engine.currentPlayer.id && (s.phase === "roll" || s.phase === "turn");
    const card = document.createElement("div");
    card.className = `player-card${isCurrent ? " active-turn" : ""}${!p.alive ? " eliminated" : ""}`;
    card.style.setProperty("--p-color", p.color);

    const woodCap = engine.getWoodCap(p);
    const heartsHtml = Array.from({ length: CONFIG.LIMITS.maxHealth }, (_, i) => {
      const filled = i < p.health;
      return `<img class="heart-icon${filled ? "" : " empty"}" src="${filled ? ASSETS.icons.health : ASSETS.icons.healthEmpty}" alt="${filled ? "HP" : ""}">`;
    }).join("");

    const slotsHtml = Array.from({ length: 3 }, (_, i) => {
      const tool = p.tools[i];
      if (tool) {
        return `<span class="tool-slot filled" title="${t.tools[tool]}"><img src="${ASSETS.tools[tool]}" alt="${tool}"></span>`;
      }
      return `<span class="tool-slot empty" title="-"></span>`;
    }).join("");

    const allBagItems = [...p.foodItems, ...p.woodItems];

    card.innerHTML = `
      <div class="player-card-top">
        <div class="portrait-wrap">
          <img class="player-avatar" src="${!p.alive ? ASSETS.portraits.spirit : (isRolePublic(s, p, devOpts) ? ASSETS.portraits[p.character] : ASSETS.portraits.mystery)}" alt="${p.name}" style="border-color:${p.alive ? p.color : '#38bdf8'}">
          <span class="role-tag">${!p.alive ? t.spiritTag : (!s.charactersEnabled ? t.alive : (isRolePublic(s, p, devOpts) ? t.charNames[p.character] : "???"))}</span>
        </div>
        <div style="min-width:0;">
          <div class="player-name">${p.name}</div>
          <div class="player-role">${!p.alive ? t.spirit : (!s.charactersEnabled ? t.alive : (isRolePublic(s, p, devOpts) ? `${t.charNames[p.character]}${s.hiddenRoles && !p.roleRevealed ? " (X-Ray)" : ""}` : t.hiddenRoleLabel))}</div>
        </div>
        <div class="player-points">
          <div class="badge${(p.alive ? p.points : p.spiritPoints) > 0 ? " points-badge" : ""}">${p.alive ? p.points : p.spiritPoints} ${t.pts}</div>
        </div>
      </div>
      ${p.alive ? `
      <div class="player-hud-row">
        <div class="health-hearts" title="HP ${p.health}/${CONFIG.LIMITS.maxHealth}">${heartsHtml}</div>
        <div class="tool-slots">${slotsHtml}</div>
      </div>
      <div class="player-stats-row two-col">
        <div class="mini-stat"><img src="${ASSETS.icons.food}" alt="Food"> ${p.foodItems.length}/${CONFIG.LIMITS.maxFood}</div>
        <div class="mini-stat"><img src="${ASSETS.icons.wood}" alt="Wood"> ${p.woodItems.length}/${woodCap}</div>
      </div>
      ${renderItemChips(engine, p, allBagItems, s.lang, t)}
      ` : ""}
    `;
    list.appendChild(card);
  }
}

function renderControls(engine, t, callbacks) {
  const s = engine.state;
  const p = engine.currentPlayer;
  const box = document.getElementById("turn-controls");

  if (s.phase === "spiritTurn") {
    const spiritId = s.spiritQueue[0];
    const spirit = s.players.find(x => x.id === spiritId);
    box.innerHTML = `
      <div class="hint-box">${t.hintSpirit}</div>
      <div class="turn-who">
        <img src="${ASSETS.portraits.spirit}" style="border-color:#38bdf8" alt="${spirit.name}">
        <div>
          <div style="font-weight:800;">${t.spiritTurnTitle(spirit.name)}</div>
          <div class="turn-desc">Spirit ${t.pts}: ${spirit.spiritPoints}</div>
        </div>
      </div>
      <div class="action-grid">
        <button id="btn-sp-wolf" class="${s.spiritHazardChoice === "wolf" ? "btn-ice" : ""}">${t.placeSpiritWolf}</button>
        <button id="btn-sp-snow" class="${s.spiritHazardChoice === "snowdrift" ? "btn-ice" : ""}">${t.placeSnowdrift}</button>
      </div>
    `;
    document.getElementById("btn-sp-wolf").onclick = () => callbacks.onSpiritMode("wolf");
    document.getElementById("btn-sp-snow").onclick = () => callbacks.onSpiritMode("snowdrift");
    return;
  }

  // Seal Active Turn panel while Pass Screen or Night Summary is covering the screen
  // so hidden identities never leak behind translucent modals or on mobile docks!
  if (s.phase === "pass" || s.phase === "nightSummary") {
    const maskRole = s.hiddenRoles && s.charactersEnabled && !p.roleRevealed;
    const avatarSrc = maskRole ? ASSETS.portraits.mystery : (s.charactersEnabled ? ASSETS.portraits[p.character] : ASSETS.portraits.mystery);
    const waitingText = s.phase === "pass" ? t.passTitle(p.name) : t.nightTitle(s.round);
    box.innerHTML = `
      <div class="turn-who">
        <img src="${avatarSrc}" style="border-color:${p.color}" alt="${p.name}">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-weight:800;font-size:1rem;">${p.name}</span>
            ${maskRole ? `<span class="identity-pill secret">${t.hiddenRoleTag}</span>` : ""}
          </div>
          <div class="turn-desc">${waitingText}</div>
        </div>
      </div>
    `;
    return;
  }

  const onFire = isCampfire(p.r, p.c);
  const canDeliver = s.phase === "turn" && onFire && p.woodItems.length > 0;
  const buildCost = engine.getBuildCost(p);
  const hasBurnableWood = p.woodItems.some(it => engine.getWoodStats(it).fuel > 0);
  const hint = s.phase === "roll"
    ? t.hintRoll
    : (canDeliver && hasBurnableWood
      ? t.hintDeliverNow
      : (engine.canGather()
        ? t.hintGatherNow
        : (s.stepsLeft > 0 ? t.hintMove : t.hintAction)));

  // Build per-species deliver buttons at Campfire
  let deliverHtml = "";
  if (canDeliver) {
    const grouped = new Map();
    for (const it of p.woodItems) {
      const prev = grouped.get(it.speciesId) || { count: 0, sample: it };
      prev.count += 1;
      grouped.set(it.speciesId, prev);
    }
    const perSpeciesBtns = Array.from(grouped.entries()).map(([sid, info]) => {
      const sp = SPECIES[sid];
      const stats = engine.getWoodStats(info.sample);
      return `<button class="btn-primary deliver-sp-btn" data-sid="${sid}" style="display:flex;align-items:center;justify-content:center;gap:5px;font-size:0.74rem;padding:6px 8px;">
        <img src="${sp.image}" style="width:18px;height:18px;image-rendering:pixelated;">
        <span>${sp.name[s.lang].split(" ")[0]} (+${stats.fuel}F/+${stats.points}P)</span>
      </button>`;
    }).join("");

    deliverHtml = `
      <div class="action-grid">
        ${perSpeciesBtns}
        ${p.woodItems.length > 1 ? `<button id="btn-deliver-all" class="btn-primary full-span">${t.deliverAll(p.woodItems.length)}</button>` : ""}
      </div>
    `;
  }

  box.innerHTML = `
    <div class="turn-who">
      <img src="${s.charactersEnabled ? ASSETS.portraits[p.character] : ASSETS.portraits.mystery}" style="border-color:${p.color}" alt="${p.name}">
      <div style="min-width:0;flex:1;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-weight:800;font-size:1rem;">${p.name}</span>
          ${s.charactersEnabled ? `<span class="badge" style="font-size:0.64rem;padding:1px 6px;">${t.charNames[p.character]}</span>` : ""}
          ${s.hiddenRoles && s.charactersEnabled ? `<span class="identity-pill ${p.roleRevealed ? "revealed" : "secret"}">${p.roleRevealed ? t.revealedRoleTag : t.hiddenRoleTag}</span>` : ""}
        </div>
        <div class="turn-desc">${s.charactersEnabled ? t.charDescs[p.character] : ""}</div>
      </div>
    </div>

    ${s.hiddenRoles && s.charactersEnabled && !p.roleRevealed && (s.phase === "roll" || s.phase === "turn") ? `
      <button id="btn-reveal-role" class="btn-ghost" style="width:100%;font-size:0.74rem;padding:6px 8px;">${t.revealMyRoleBtn}</button>
    ` : ""}

    <div class="turn-stats">
      <span><img src="${ASSETS.icons.health}" alt="HP"> ${p.health}/${CONFIG.LIMITS.maxHealth}</span>
      <span><img src="${ASSETS.icons.food}" alt="Food"> ${p.foodItems.length}/${CONFIG.LIMITS.maxFood}</span>
      <span><img src="${ASSETS.icons.wood}" alt="Wood"> ${p.woodItems.length}/${engine.getWoodCap(p)}</span>
    </div>

    ${p.foodItems.length > 0 ? `
      <div class="meal-selector-row">
        <label for="sel-tonight-meal">${t.tonightMealLabel}</label>
        <select id="sel-tonight-meal">
          ${p.foodItems.map(it => {
            const sp = SPECIES[it.speciesId];
            const limit = engine.getShelfLife(p, it.speciesId);
            const rem = limit != null ? ` (${Math.max(0, limit - it.age)}R)` : "";
            return `<option value="${it.uid}" ${p.plannedMealUid === it.uid ? "selected" : ""}>${sp.name[s.lang]}${rem}</option>`;
          }).join("")}
          <option value="fast" ${p.plannedMealUid === "fast" ? "selected" : ""}>${t.fastOption}</option>
        </select>
      </div>
    ` : ""}

    <div class="hint-box turn-hint">${hint}</div>

    <div class="dice-row">
      <div class="dice-badge">
        <div class="dice-cube${s.diceValue ? " rolled" : ""}" title="${s.diceValue ? t.rollTooltip(s.diceValue) : t.rollDice}">
          <img src="${s.diceValue ? ASSETS.icons.diceFaces[s.diceValue] : ASSETS.icons.dice}" alt="${s.diceValue ?? "d6"}">
        </div>
        <span>${s.phase === "turn" ? t.stepsLeft(s.stepsLeft) : t.rollDice}</span>
      </div>
      <button id="btn-roll" class="btn-primary" ${s.phase !== "roll" ? "disabled" : ""}>${t.rollDice}</button>
    </div>

    ${(() => {
      const baseMax = s.turnRollBreakdown ? s.turnRollBreakdown.total : 6;
      const maxPts = s.phase === "turn" ? Math.max(1, s.stepsLeft, baseMax) : 6;
      const segs = Array.from({ length: maxPts }, (_, i) =>
        `<span class="step-seg${s.phase === "turn" && i < s.stepsLeft ? " filled" : ""}"></span>`
      ).join("");
      return `<div class="steps-bar" title="${s.stepsLeft}/${maxPts}">${segs}</div>`;
    })()}

    ${(() => {
      const formatWoodNames = ids => ids.map(id => SPECIES[id]?.name?.[s.lang]?.split(" ")[0] || id).join(", ");

      if (s.phase === "roll") {
        const pv = engine.getUpcomingRollPreview(p);
        const tags = [];
        if (pv.rangerBonus) tags.push(`<span class="mb-tag pos">${t.moveModRanger}</span>`);
        if (pv.rangerBonus && pv.rawCarryPenalty > 0) {
          tags.push(`<span class="mb-tag pos">${t.moveModRangerImmune(formatWoodNames(pv.heavyWoodIds))}</span>`);
        }
        if (pv.foodMod > 0) tags.push(`<span class="mb-tag pos">${t.moveModFoodPlus(pv.foodMod)}</span>`);
        if (pv.foodMod < 0) tags.push(`<span class="mb-tag neg">${t.moveModFoodMinus(pv.foodMod)}</span>`);
        if (pv.carryPenalty > 0) {
          tags.push(`<span class="mb-tag neg">${t.moveModCarry(pv.carryPenalty, formatWoodNames(pv.heavyWoodIds))}</span>`);
        }
        if (tags.length === 0) {
          return `<div class="move-breakdown-bar"><span class="mb-meta">${t.moveCostShort}</span></div>`;
        }
        return `<div class="move-breakdown-bar">
          <span class="mb-meta">${t.movePreviewPrefix}</span>
          ${tags.join("")}
        </div>`;
      }

      if (s.phase === "turn" && s.turnRollBreakdown) {
        const b = s.turnRollBreakdown;
        const parts = [`${b.raw}`];
        if (b.rangerBonus) parts.push(t.moveModRanger);
        if (b.foodMod > 0) parts.push(t.moveModFoodPlus(b.foodMod));
        if (b.foodMod < 0) parts.push(t.moveModFoodMinus(b.foodMod));
        if (b.carryPenalty > 0) parts.push(t.moveModCarry(b.carryPenalty, formatWoodNames(b.heavyWoodIds)));
        const immuneTag = (b.rangerBonus && b.rawCarryPenalty > 0)
          ? `<span class="mb-tag pos">${t.moveModRangerImmune(formatWoodNames(b.heavyWoodIds))}</span>`
          : "";
        const hasMod = b.rangerBonus || b.foodMod !== 0 || b.carryPenalty > 0;
        const formulaHtml = hasMod
          ? `<span class="mb-formula">${t.moveRollFormula(parts.join(" "), b.total)}</span>`
          : `<span class="mb-meta">${t.moveCostShort}</span>`;
        return `<div class="move-breakdown-bar">
          ${formulaHtml}
          ${immuneTag}
          ${hasMod ? `<span class="mb-meta">• ${t.moveCostShort}</span>` : ""}
        </div>`;
      }
      return "";
    })()}

    ${s.phase === "turn" && s.turnMoveNotice ? `
      <div class="move-notice tone-${s.turnMoveNotice.tone}">${s.turnMoveNotice.msg}</div>
    ` : ""}

    ${deliverHtml}

    <div class="action-grid">
      <button id="btn-gather" ${engine.canGather() ? "" : "disabled"}>${t.gather}</button>
      <button id="btn-rest" ${engine.canRest() ? "" : "disabled"}>${t.rest}</button>
      <button id="btn-build" ${engine.canBuild() ? "" : "disabled"}>${t.buildBtnCost(buildCost)}</button>
      <button id="btn-trade" ${engine.canTrade() ? "" : "disabled"}>${t.trade}</button>
      <button id="btn-steal" class="full-span" ${engine.canSteal() ? "" : "disabled"}>${t.steal}</button>
      <button id="btn-end-turn" class="btn-ice full-span" ${s.phase !== "turn" ? "disabled" : ""}>${t.endTurn}</button>
    </div>
  `;

  const mealSel = document.getElementById("sel-tonight-meal");
  if (mealSel) {
    mealSel.onchange = e => callbacks.onSelectMeal(p.id, e.target.value);
  }
  const revBtn = document.getElementById("btn-reveal-role");
  if (revBtn) revBtn.onclick = callbacks.onRevealRole;
  document.getElementById("btn-roll").onclick = callbacks.onRoll;
  if (canDeliver) {
    box.querySelectorAll(".deliver-sp-btn").forEach(btn => {
      btn.onclick = () => callbacks.onDeliverSpecies(btn.dataset.sid, 1);
    });
    const allBtn = document.getElementById("btn-deliver-all");
    if (allBtn) allBtn.onclick = () => callbacks.onDeliverAll();
  }
  document.getElementById("btn-gather").onclick = callbacks.onOpenGather;
  document.getElementById("btn-rest").onclick = callbacks.onRest;
  document.getElementById("btn-build").onclick = callbacks.onBuild;
  document.getElementById("btn-trade").onclick = callbacks.onOpenTrade;
  document.getElementById("btn-steal").onclick = callbacks.onOpenSteal;
  document.getElementById("btn-end-turn").onclick = callbacks.onEndTurn;
}

function renderModals(engine, devOpts, t, callbacks) {
  const s = engine.state;
  const host = document.getElementById("modal-host");

  // 0. Random Open Role Deal Modal
  if (s.showRoleDealModal && !s.gameOver) {
    host.classList.remove("hidden");
    host.innerHTML = `
      <div class="modal-card guide-modal">
        <div>
          <div class="modal-title">${t.roleDealTitle}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">${t.roleDealSub}</div>
        </div>
        <div class="role-deal-grid">
          ${s.players.map(p => `
            <div class="role-deal-card" style="border-left-color:${p.color}">
              <img src="${ASSETS.portraits[p.character]}" style="border-color:${p.color}" alt="${p.name}">
              <div style="min-width:0;">
                <div style="font-weight:900;font-size:0.95rem;">${p.name}</div>
                <div style="font-size:0.76rem;font-weight:800;color:${p.color};text-transform:uppercase;">${t.charNames[p.character]}</div>
                <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">${t.charDescs[p.character]}</div>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="modal-actions">
          <button id="modal-role-deal-go" class="btn-primary" style="width:100%;padding:11px;">${t.roleDealStartBtn}</button>
        </div>
      </div>
    `;
    document.getElementById("modal-role-deal-go").onclick = callbacks.onDismissRoleDeal;
    return;
  }

  // 1. Discovery Info Card Modal (when revealing or gathering Wood / Food)
  if (s.activeDiscoveryTile && !s.gameOver) {
    const { r, c } = s.activeDiscoveryTile;
    const tile = s.board[r][c];
    const p = engine.currentPlayer;
    if (tile && (tile.kind === "wood" || tile.kind === "food") && tile.stock > 0) {
      host.classList.remove("hidden");
      const title = tile.kind === "wood" ? t.discoveryWoodTitle : t.discoveryFoodTitle;
      const canActHere = s.phase === "turn" && !s.actionTaken && p.r === r && p.c === c;

      const cardsHtml = tile.options.map(sid => {
        const sp = SPECIES[sid];
        const isSpecial = sp.rarity === "special";
        const previewTake = engine.getGatherPreview(p, tile, sid);
        let btnLabel = t.takeSpeciesBtn(previewTake);
        let disabled = false;
        if (!canActHere) {
          btnLabel = t.alreadyActedBtn;
          disabled = true;
        } else if (previewTake <= 0) {
          btnLabel = t.bagFullBtn;
          disabled = true;
        }

        return `
          <div class="specimen-card${isSpecial ? " special" : ""}">
            <div class="specimen-head">
              <div class="specimen-art-box">
                <img src="${sp.image}" alt="${sp.name[s.lang]}">
              </div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="specimen-name">${sp.name[s.lang]}</span>
                  <span class="rarity-pill ${isSpecial ? "special" : "regular"}">${isSpecial ? t.specialBadge : t.regularBadge}</span>
                </div>
                <div class="specimen-latin">${sp.latin}</div>
                <div class="specimen-tax">${sp.taxonomy[s.lang]}</div>
              </div>
            </div>

            <p class="specimen-fact">${sp.fact[s.lang]}</p>

            <div class="specimen-effects">
              <div class="eff-group">
                <div class="eff-group-title">${t.immediateLabel}</div>
                <div class="eff-row plus"><span>+</span> ${sp.immediatePlus[s.lang]}</div>
                <div class="eff-row ${isSpecial ? "neutral" : "minus"}"><span>${isSpecial ? "•" : "-"}</span> ${sp.immediateMinus[s.lang]}</div>
              </div>
              <div class="eff-group">
                <div class="eff-group-title">${t.delayedLabel}</div>
                <div class="eff-row plus"><span>+</span> ${sp.delayedPlus[s.lang]}</div>
                <div class="eff-row ${isSpecial ? "neutral" : "minus"}"><span>${isSpecial ? "•" : "-"}</span> ${sp.delayedMinus[s.lang]}</div>
              </div>
            </div>

            <button class="btn-primary pick-species-btn" data-sid="${sid}" ${disabled ? "disabled" : ""} style="width:100%;margin-top:auto;">
              ${btnLabel}
            </button>
          </div>
        `;
      }).join("");

      host.innerHTML = `
        <div class="modal-card discovery-modal">
          <div class="modal-header-row">
            <div class="modal-title">${title}</div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge">${tile.stock}/${CONFIG.TILE_STOCK[tile.kind]}</span>
              <button id="disc-close-top" class="modal-close-x" title="${t.decideLaterBtn}" aria-label="${t.decideLaterBtn}">✕</button>
            </div>
          </div>
          <div style="font-size:0.82rem;color:var(--text-muted);">${t.discoverySub}</div>
          <div class="specimen-grid">${cardsHtml}</div>
          <div class="modal-actions">
            <button id="disc-close" class="btn-ghost">${t.decideLaterBtn}</button>
          </div>
        </div>
      `;

      host.querySelectorAll(".pick-species-btn").forEach(btn => {
        btn.onclick = () => callbacks.onGatherSpecies(btn.dataset.sid);
      });
      document.getElementById("disc-close").onclick = callbacks.onCloseDiscovery;
      document.getElementById("disc-close-top").onclick = callbacks.onCloseDiscovery;
      return;
    }
  }

  // 2. Pass Screen Modal (uses Mystery portrait when role is hidden so peers can't peek!)
  if (s.phase === "pass") {
    const p = engine.currentPlayer;
    const hideOnPass = s.hiddenRoles && s.charactersEnabled && !p.roleRevealed;
    const passImg = hideOnPass ? ASSETS.portraits.mystery : (s.charactersEnabled ? ASSETS.portraits[p.character] : ASSETS.portraits.mystery);
    host.classList.remove("hidden");
    host.innerHTML = `
      <div class="modal-card" style="text-align:center;align-items:center;">
        <img class="pass-portrait" src="${passImg}" style="border-color:${p.color}" alt="${p.name}">
        <div class="modal-title">${t.passTitle(p.name)}</div>
        <div style="color:var(--text-muted);font-size:0.88rem;">${hideOnPass ? t.passSecretSub : t.passSub}</div>
        <button id="modal-start-turn" class="btn-primary" style="width:100%;padding:12px;">${t.startTurn}</button>
      </div>
    `;
    document.getElementById("modal-start-turn").onclick = callbacks.onPassConfirm;
    return;
  }

  // 3. Night Summary Modal
  if (s.phase === "nightSummary") {
    host.classList.remove("hidden");
    host.innerHTML = `
      <div class="modal-card">
        <div class="modal-title">${t.nightTitle(s.round)}</div>
        <ul class="summary-list">
          ${s.nightMessages.map(m => `<li>${m}</li>`).join("")}
        </ul>
        <div class="modal-actions">
          <button id="modal-night-next" class="btn-primary">${t.continueBtn}</button>
        </div>
      </div>
    `;
    document.getElementById("modal-night-next").onclick = callbacks.onNightContinue;
    return;
  }

  // 4. Game Over Modal
  if (s.phase === "gameOver") {
    host.classList.remove("hidden");
    const winIds = new Set(s.winners.map(w => w.id));
    host.innerHTML = `
      <div class="modal-card">
        <div class="modal-title">${t.resultsTitle}</div>
        <div class="hint-box">${s.endReason}</div>
        <ul class="summary-list">
          ${s.players.map(p => `
            <li style="display:flex;justify-content:space-between;align-items:center;">
              <span><strong>${p.name}</strong>${s.charactersEnabled ? ` — <span style="color:${p.color}">${t.charNames[p.character]}</span>` : ""} (${p.alive ? `${p.points} ${t.pts}` : `Spirit: ${p.spiritPoints} ${t.pts}`})</span>
              <span class="badge" style="background:${winIds.has(p.id) ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.2)"}">
                ${winIds.has(p.id) ? t.winTag : t.loseTag}
              </span>
            </li>
          `).join("")}
        </ul>
        <div class="modal-actions">
          <button id="modal-copy-json" class="btn-ghost">${t.copyMetrics}</button>
          <button id="modal-play-again" class="btn-primary">${t.playAgain}</button>
        </div>
      </div>
    `;
    document.getElementById("modal-copy-json").onclick = callbacks.onCopyMetrics;
    document.getElementById("modal-play-again").onclick = callbacks.onReturnSetup;
    return;
  }

  host.classList.add("hidden");
  host.innerHTML = "";
}

export function renderJournalModal({ discoveredIds, lang, filter = "all", onFilterChange, onClose }) {
  const t = I18N[lang];
  const host = document.getElementById("modal-host");
  host.classList.remove("hidden");

  const unlocked = new Set(discoveredIds);
  const filtered = SPECIES_LIST.filter(sp => filter === "all" || sp.category === filter);

  const itemsHtml = filtered.map(sp => {
    const known = unlocked.has(sp.id);
    const isSpecial = sp.rarity === "special";
    if (!known) {
      return `
        <div class="journal-entry locked">
          <div class="specimen-art-box locked"><img src="${sp.image}" alt="?"></div>
          <div>
            <div class="specimen-name">${t.unknownSpecies}</div>
            <div class="specimen-latin">??? • ${(sp.category === "food" ? t.foodLabel : t.woodLabel).toUpperCase()}</div>
            <div style="font-size:0.75rem;color:var(--text-dim);margin-top:4px;">${t.unknownHint}</div>
          </div>
        </div>
      `;
    }
    return `
      <div class="journal-entry${isSpecial ? " special" : ""}">
        <div class="specimen-art-box"><img src="${sp.image}" alt="${sp.name[lang]}"></div>
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="specimen-name">${sp.name[lang]}</span>
            <span class="rarity-pill ${isSpecial ? "special" : "regular"}">${isSpecial ? t.specialBadge : t.regularBadge}</span>
          </div>
          <div class="specimen-latin">${sp.latin} — <span style="font-style:normal;color:var(--text-muted);">${sp.taxonomy[lang]}</span></div>
          <p class="specimen-fact" style="margin:5px 0;">${sp.fact[lang]}</p>
          <div class="journal-mini-effects">
            <span class="eff-pill plus">+ ${sp.immediatePlus[lang]} / ${sp.delayedPlus[lang]}</span>
            <span class="eff-pill ${isSpecial ? "neutral" : "minus"}">${isSpecial ? "•" : "-"} ${sp.immediateMinus[lang]} / ${sp.delayedMinus[lang]}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");

  host.innerHTML = `
    <div class="modal-card journal-modal">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="modal-title">${t.journalTitle} (${unlocked.size}/20)</div>
          <div style="font-size:0.8rem;color:var(--text-muted);">${t.journalSub}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="j-filter-btn ${filter === "all" ? "btn-ice" : "btn-ghost"}" data-f="all" style="padding:5px 9px;font-size:0.74rem;">${t.filterAll}</button>
          <button class="j-filter-btn ${filter === "wood" ? "btn-ice" : "btn-ghost"}" data-f="wood" style="padding:5px 9px;font-size:0.74rem;">${t.filterWood}</button>
          <button class="j-filter-btn ${filter === "food" ? "btn-ice" : "btn-ghost"}" data-f="food" style="padding:5px 9px;font-size:0.74rem;">${t.filterFood}</button>
          <button id="j-close-top" class="modal-close-x" aria-label="${t.continueBtn}">✕</button>
        </div>
      </div>
      <div class="journal-list">${itemsHtml}</div>
      <div class="modal-actions">
        <button id="j-close" class="btn-primary">${t.continueBtn}</button>
      </div>
    </div>
  `;

  host.querySelectorAll(".j-filter-btn").forEach(btn => {
    btn.onclick = () => onFilterChange(btn.dataset.f);
  });
  document.getElementById("j-close").onclick = onClose;
  document.getElementById("j-close-top").onclick = onClose;
}

function renderMissionBanner(engine, t, livingCount, seats) {
  const banner = document.getElementById("mission-banner");
  if (!banner) return;
  const s = engine.state;
  const p = engine.currentPlayer;

  let tone = "normal";
  let text = "";

  if (s.phase === "spiritTurn") {
    tone = "spirit";
    text = t.missionSpirit;
  } else if (s.fire <= 2 && !s.gameOver) {
    tone = "danger";
    text = t.missionCriticalFire(s.fire);
  } else if (s.arrivalRound !== null) {
    tone = "evac";
    text = t.missionEvac(s.arrivalRound, seats);
  } else {
    const hasBurnable = p && p.alive && p.woodItems.some(it => engine.getWoodStats(it).fuel > 0);
    if (hasBurnable && isCampfire(p.r, p.c)) {
      tone = "fire";
      text = t.missionDeliverNow(s.delivered, s.target);
    } else if (hasBurnable) {
      tone = "fire";
      text = t.missionBringHome(s.delivered, s.target);
    } else {
      text = t.missionMain(s.delivered, s.target, seats, livingCount);
    }
  }

  banner.className = `mission-banner tone-${tone}`;
  banner.textContent = text;
}

export function renderGuideModal({ lang, onClose }) {
  const t = I18N[lang];
  const host = document.getElementById("modal-host");
  host.classList.remove("hidden");

  host.innerHTML = `
    <div class="modal-card guide-modal">
      <div class="modal-header-row">
        <div>
          <div class="modal-title">${t.guideTitle}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">${t.guideSub}</div>
        </div>
        <button id="guide-close-top" class="modal-close-x" aria-label="${t.guideDoneBtn}">✕</button>
      </div>
      <div class="guide-grid">
        ${t.guideCards.map(c => `
          <div class="guide-card">
            <div class="guide-card-title">${c.title}</div>
            <p class="guide-card-body">${c.body}</p>
          </div>
        `).join("")}
      </div>
      <div class="modal-actions">
        <button id="guide-close-btn" class="btn-primary" style="width:100%;padding:11px;">${t.guideDoneBtn}</button>
      </div>
    </div>
  `;
  document.getElementById("guide-close-btn").onclick = onClose;
  document.getElementById("guide-close-top").onclick = onClose;
}
