import { ASSETS, CONFIG } from "./config.js";
import { I18N } from "./i18n.js";
import { GameEngine } from "./state.js";
import { renderApp, renderJournalModal, renderGuideModal } from "./renderer.js";
import { SPECIES } from "./species.js";
import { sfx } from "./audio.js";

const engine = new GameEngine();
const devOpts = {
  skipPass: false,
  xray: false,
  mobileFrame: false,
  highContrast: false,
  atmosphere: true,
  snowCount: 55
};

let currentLang = "id";
let journalFilter = "all";
let globalDiscovered = new Set(["lingonberry", "bog_cranberry"]);

// ==========================================
// 1. AMBIENT SNOW, BLIZZARD & CAMPFIRE EMBERS
// ==========================================
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
let flakes = [];
let embers = [];

function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function rebuildFlakes() {
  flakes = Array.from({ length: devOpts.snowCount }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    vx: Math.random() * 0.7 - 0.25,
    vy: Math.random() * 1.1 + 0.45,
    alpha: Math.random() * 0.55 + 0.25
  }));
}

function getCampfireCenter() {
  const bw = document.getElementById("board-wrapper");
  if (!bw || bw.offsetParent === null) return null;
  const rect = bw.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: rect.width / 14 };
}

function tickSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const s = engine.state;
  const isBlizzard = Boolean(s && !s.gameOver && CONFIG.NIGHT.blizzardRounds.includes(s.round));
  const isNight = Boolean(s && (s.phase === "nightSummary" || s.phase === "spiritTurn"));
  const windX = isBlizzard ? 2.6 : (isNight ? 1.15 : 0.2);
  const speedY = isBlizzard ? 1.85 : (isNight ? 1.25 : 1.0);

  for (const f of flakes) {
    f.x += f.vx + windX;
    f.y += f.vy * speedY;
    if (f.y > canvas.height + 4) { f.y = -4; f.x = Math.random() * canvas.width; }
    if (f.x > canvas.width + 4) f.x = -4;
    if (f.x < -4) f.x = canvas.width + 4;
    const sz = Math.max(1.5, Math.round(f.r * 1.4));
    ctx.fillStyle = `rgba(220, 240, 255, ${isBlizzard ? Math.min(0.9, f.alpha + 0.22) : f.alpha})`;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), sz, sz);
  }

  if (devOpts.atmosphere && s && !s.gameOver && s.fire > 0) {
    const center = getCampfireCenter();
    const fireRatio = s.fire / CONFIG.LIMITS.maxFire;
    if (center && embers.length < Math.round(4 + fireRatio * 14) && Math.random() < 0.14 + fireRatio * 0.22) {
      embers.push({
        x: center.x + (Math.random() - 0.5) * center.r * 1.1,
        y: center.y + (Math.random() - 0.5) * center.r * 0.6,
        vx: (Math.random() - 0.5) * 0.55 + (isBlizzard ? 0.5 : 0),
        vy: -(0.55 + Math.random() * 0.95),
        life: 1.0,
        decay: 0.014 + Math.random() * 0.016,
        size: Math.random() < 0.5 ? 2 : 3
      });
    }
  }

  for (let i = embers.length - 1; i >= 0; i--) {
    const em = embers[i];
    em.x += em.vx + Math.sin(em.life * 10) * 0.2;
    em.y += em.vy;
    em.life -= em.decay;
    if (em.life <= 0) {
      embers.splice(i, 1);
      continue;
    }
    const g = Math.round(130 + em.life * 115);
    ctx.fillStyle = `rgba(255, ${g}, 42, ${(em.life * 0.9).toFixed(2)})`;
    ctx.fillRect(Math.round(em.x), Math.round(em.y), em.size, em.size);
  }

  requestAnimationFrame(tickSnow);
}

window.addEventListener("resize", resizeSnow);
resizeSnow();
rebuildFlakes();
tickSnow();

// ==========================================
// 2. SETUP SCREEN & FIELD JOURNAL
// ==========================================
const setupCountEl = document.getElementById("setup-count");
const setupDiffEl = document.getElementById("setup-difficulty");
const setupCharsEl = document.getElementById("setup-chars");
const setupLangEl = document.getElementById("setup-lang");
const setupPlayersHost = document.getElementById("setup-players-grid");

function syncDiscovered() {
  if (engine.state) {
    for (const id of engine.state.discoveredSpecies) globalDiscovered.add(id);
    for (const id of globalDiscovered) engine.unlockSpecies(id);
  }
  const jBtn = document.getElementById("btn-journal");
  if (jBtn) jBtn.textContent = I18N[currentLang].journalBtn(globalDiscovered.size);
}

function openHowToPlay() {
  renderGuideModal({
    lang: currentLang,
    onClose: () => {
      try { sessionStorage.setItem("lc_guide_seen_v14", "1"); } catch {}
      document.getElementById("modal-host").classList.add("hidden");
      if (engine.state) refresh();
    }
  });
}

function openFieldJournal() {
  syncDiscovered();
  renderJournalModal({
    discoveredIds: Array.from(globalDiscovered),
    lang: currentLang,
    filter: journalFilter,
    onFilterChange: (nextF) => {
      journalFilter = nextF;
      openFieldJournal();
    },
    onClose: () => {
      document.getElementById("modal-host").classList.add("hidden");
      if (engine.state) refresh();
    }
  });
}

function renderSetupPlayers() {
  const count = parseInt(setupCountEl.value, 10);
  const roleMode = setupCharsEl.value;
  const t = I18N[currentLang];
  const defaultNames = ["Arya", "Bima", "Citra", "Dina"];

  // Preserve typed names when switching player count / role mode / language
  const existingNames = [];
  for (let i = 0; i < 4; i++) {
    const inp = document.getElementById(`setup-name-${i}`);
    existingNames.push(inp ? inp.value : defaultNames[i]);
  }

  setupPlayersHost.innerHTML = "";
  const isManual = roleMode === "manual";
  const modeHint = roleMode === "random_hidden"
    ? t.setupRandomHiddenHint
    : (roleMode === "random_open" ? t.setupRandomOpenHint : t.setupClassicHint);

  for (let i = 0; i < count; i++) {
    const charObj = CONFIG.CHARACTERS[i];
    const card = document.createElement("div");
    card.className = "player-setup-card";

    if (isManual) {
      card.innerHTML = `
        <div class="player-setup-head">
          <img id="setup-img-${i}" src="${ASSETS.portraits[charObj.id]}" alt="${charObj.id}" style="border-color:${CONFIG.PLAYER_COLORS[i]}">
          <div class="field-group" style="flex:1">
            <label>${t.playerLabel(i + 1)}</label>
            <input type="text" id="setup-name-${i}" value="${existingNames[i] || defaultNames[i]}" maxlength="14">
          </div>
        </div>
        <div class="field-group">
          <label>${t.characterLabel}</label>
          <select id="setup-char-${i}">
            ${CONFIG.CHARACTERS.map(c => `<option value="${c.id}" ${c.id === charObj.id ? "selected" : ""}>${t.charNames[c.id]}</option>`).join("")}
          </select>
        </div>
        <div class="char-desc" id="setup-desc-${i}">${t.charDescs[charObj.id]}</div>
      `;
      setupPlayersHost.appendChild(card);

      const sel = document.getElementById(`setup-char-${i}`);
      sel.addEventListener("change", () => {
        document.getElementById(`setup-img-${i}`).src = ASSETS.portraits[sel.value];
        document.getElementById(`setup-desc-${i}`).textContent = I18N[currentLang].charDescs[sel.value];
      });
    } else {
      card.innerHTML = `
        <div class="player-setup-head">
          <img id="setup-img-${i}" src="${ASSETS.portraits.mystery}" alt="mystery" style="border-color:${CONFIG.PLAYER_COLORS[i]}">
          <div class="field-group" style="flex:1">
            <label>${t.playerLabel(i + 1)}</label>
            <input type="text" id="setup-name-${i}" value="${existingNames[i] || defaultNames[i]}" maxlength="14">
          </div>
        </div>
        <div class="char-desc" style="min-height:auto;">${modeHint}</div>
      `;
      setupPlayersHost.appendChild(card);
    }
  }
}

function applyStaticLabels() {
  const t = I18N[currentLang];
  document.getElementById("brand-sub").textContent = t.subtitle;
  document.getElementById("lbl-fire").textContent = t.fireFuel;
  document.getElementById("lbl-wood").textContent = t.rescueProg;
  document.getElementById("lbl-round").textContent = t.roundLabel;
  document.getElementById("lbl-heli").textContent = t.heliStatus;
  document.getElementById("btn-new-game").textContent = t.newGame;
  document.getElementById("btn-journal").textContent = t.journalBtn(globalDiscovered.size);
  document.getElementById("setup-title").textContent = t.setupTitle;
  const lblCount = document.getElementById("lbl-setup-count");
  if (lblCount) lblCount.textContent = t.playersCount;
  const lblDiff = document.getElementById("lbl-setup-diff");
  if (lblDiff) lblDiff.textContent = t.difficulty;
  [2, 3, 4].forEach(n => {
    const o = document.getElementById(`opt-count-${n}`);
    if (o) o.textContent = t.playersOption(n);
  });
  const optEasy = document.getElementById("opt-diff-easy");
  const optNormal = document.getElementById("opt-diff-normal");
  const optHard = document.getElementById("opt-diff-hard");
  if (optEasy) optEasy.textContent = t.easy;
  if (optNormal) optNormal.textContent = t.normal;
  if (optHard) optHard.textContent = t.hard;
  const lblRm = document.getElementById("lbl-role-mode");
  if (lblRm) lblRm.textContent = t.roleModeLabel;
  const optRH = document.getElementById("opt-role-hidden");
  const optRO = document.getElementById("opt-role-open");
  const optRM = document.getElementById("opt-role-manual");
  const optRF = document.getElementById("opt-role-off");
  if (optRH) optRH.textContent = t.roleModeHidden;
  if (optRO) optRO.textContent = t.roleModeOpen;
  if (optRM) optRM.textContent = t.roleModeManual;
  if (optRF) optRF.textContent = t.roleModeOff;
  document.getElementById("btn-start-game").textContent = t.startGame;
  document.getElementById("roster-title").textContent = t.rosterTitle;
  document.getElementById("turn-title").textContent = t.turnTitle;
  document.getElementById("dev-title").textContent = t.devTitle;
  document.getElementById("log-title").textContent = t.logTitle;
  document.getElementById("leg-outer").textContent = t.ringOuter;
  document.getElementById("leg-middle").textContent = t.ringMiddle;
  document.getElementById("leg-inner").textContent = t.ringInner;
  document.getElementById("lbl-skip-pass").textContent = t.skipPass;
  document.getElementById("lbl-xray").textContent = t.xrayMap;
  document.getElementById("lbl-mobile").textContent = t.mobileFrame;
  document.getElementById("lbl-contrast").textContent = t.highContrast;
  document.getElementById("lbl-snow").textContent = t.snowIntensity;
  document.getElementById("story-tagline").textContent = t.storyTagline;
  document.getElementById("lbl-atmosphere").textContent = t.atmosphereToggle;
  document.getElementById("lbl-sound").textContent = t.soundToggle;
  document.getElementById("btn-unlock-journal").textContent = t.unlockAllJournal;
  document.getElementById("btn-how-to").textContent = t.howToBtn;
  document.getElementById("gs-1-title").textContent = t.goalStrip1Title;
  document.getElementById("gs-1-desc").textContent = t.goalStrip1Desc;
  document.getElementById("gs-2-title").textContent = t.goalStrip2Title;
  document.getElementById("gs-2-desc").textContent = t.goalStrip2Desc;
  document.getElementById("gs-3-title").textContent = t.goalStrip3Title;
  document.getElementById("gs-3-desc").textContent = t.goalStrip3Desc;
  document.getElementById("btn-copy-metrics").textContent = t.copyMetrics;
}

setupCountEl.addEventListener("change", renderSetupPlayers);
setupCharsEl.addEventListener("change", renderSetupPlayers);
setupLangEl.addEventListener("change", () => {
  currentLang = setupLangEl.value;
  if (engine.state) {
    engine.state.lang = currentLang;
    refresh();
  }
  applyStaticLabels();
  renderSetupPlayers();
});

// ==========================================
// 3. ITEMIZED TRADE & STEAL MODALS
// ==========================================
function formatItemList(items, lang) {
  if (items.length === 0) return "-";
  return items.map(it => SPECIES[it.speciesId].name[lang]).join(", ");
}

function openTradeModal() {
  const s = engine.state;
  const p = engine.currentPlayer;
  const peers = engine.getSameTilePeers(p);
  const t = I18N[s.lang];
  const host = document.getElementById("modal-host");
  host.classList.remove("hidden");

  let selectedPartnerId = peers[0].id;

  function renderTradeBody() {
    const partner = peers.find(o => o.id === selectedPartnerId) || peers[0];
    const pItems = [...p.foodItems, ...p.woodItems];
    const tItems = [...partner.foodItems, ...partner.woodItems];

    const renderChecklist = (list, cls) => {
      if (list.length === 0) return `<div style="font-size:0.78rem;color:var(--text-dim);">-</div>`;
      return `<div class="trade-chip-grid">${list.map(it => {
        const sp = SPECIES[it.speciesId];
        return `<label class="trade-item-check">
          <input type="checkbox" class="${cls}" value="${it.uid}">
          <img src="${sp.image}" alt="">
          <span>${sp.name[s.lang]}</span>
        </label>`;
      }).join("")}</div>`;
    };

    host.innerHTML = `
      <div class="modal-card">
        <div class="modal-title">${t.tradeTitle}</div>
        <div class="field-group">
          <label>${t.partnerLabel}</label>
          <select id="tr-partner">
            ${peers.map(o => `<option value="${o.id}" ${o.id === partner.id ? "selected" : ""}>${o.name} (${t.foodShort}:${o.foodItems.length}, ${t.woodShort}:${o.woodItems.length})</option>`).join("")}
          </select>
        </div>
        <div class="field-group">
          <label>${p.name} (${t.youGive})</label>
          ${renderChecklist(pItems, "tr-give-chk")}
        </div>
        <div class="field-group">
          <label>${partner.name} (${t.youReceive})</label>
          ${renderChecklist(tItems, "tr-take-chk")}
        </div>
        <div id="tr-err" style="color:#fca5a5;font-size:0.82rem;"></div>
        <div class="modal-actions">
          <button id="tr-cancel" class="btn-ghost">${t.cancel}</button>
          <button id="tr-ok" class="btn-primary">${t.confirm}</button>
        </div>
      </div>
    `;

    document.getElementById("tr-partner").onchange = e => {
      selectedPartnerId = parseInt(e.target.value, 10);
      renderTradeBody();
    };
    document.getElementById("tr-cancel").onclick = () => { host.classList.add("hidden"); };
    document.getElementById("tr-ok").onclick = () => {
      const giveUids = Array.from(host.querySelectorAll(".tr-give-chk:checked")).map(el => Number(el.value));
      const takeUids = Array.from(host.querySelectorAll(".tr-take-chk:checked")).map(el => Number(el.value));
      if (!engine.isItemTradeValid(partner.id, giveUids, takeUids)) {
        document.getElementById("tr-err").textContent = t.tradeInvalid;
        return;
      }
      openConsentModal(partner.id, giveUids, takeUids);
    };
  }

  renderTradeBody();
}

function openConsentModal(targetId, giveUids, takeUids) {
  const s = engine.state;
  const p = engine.currentPlayer;
  const partner = s.players.find(x => x.id === targetId);
  const t = I18N[s.lang];
  const host = document.getElementById("modal-host");

  const pGiven = [...p.foodItems, ...p.woodItems].filter(it => giveUids.includes(it.uid));
  const tGiven = [...partner.foodItems, ...partner.woodItems].filter(it => takeUids.includes(it.uid));

  host.innerHTML = `
    <div class="modal-card">
      <div class="modal-title">${t.passTitle(partner.name)}</div>
      <div class="hint-box">${t.tradeAsk(p.name)}</div>
      <ul class="summary-list">
        <li>${t.youReceive}: <strong>${formatItemList(pGiven, s.lang)}</strong></li>
        <li>${t.youGive}: <strong>${formatItemList(tGiven, s.lang)}</strong></li>
      </ul>
      <div class="modal-actions">
        <button id="tr-reject" class="btn-ghost">${t.reject}</button>
        <button id="tr-accept" class="btn-primary">${t.accept}</button>
      </div>
    </div>
  `;

  document.getElementById("tr-reject").onclick = () => {
    engine.log(t.tradeRejected(partner.name, p.name));
    host.classList.add("hidden");
    refresh();
  };
  document.getElementById("tr-accept").onclick = () => {
    engine.doItemTrade(targetId, giveUids, takeUids);
    host.classList.add("hidden");
    refresh();
  };
}

function openStealModal() {
  const s = engine.state;
  const p = engine.currentPlayer;
  const peers = engine.getSameTilePeers(p).filter(o => o.foodItems.length > 0 || o.woodItems.length > 0);
  const t = I18N[s.lang];
  const host = document.getElementById("modal-host");
  host.classList.remove("hidden");

  const isTrickster = engine.hasAbility(p, "trickster");
  let selectedTargetId = peers[0].id;

  function renderStealBody() {
    const target = peers.find(o => o.id === selectedTargetId) || peers[0];
    const targetAll = [...target.foodItems, ...target.woodItems];

    const choiceHtml = isTrickster
      ? `<div class="field-group">
          <label>${t.stealTricksterLabel}</label>
          <select id="st-choice">
            ${targetAll.map(it => {
              const sp = SPECIES[it.speciesId];
              const catLbl = sp.category === "food" ? t.foodLabel : t.woodLabel;
              return `<option value="${it.uid}">[${catLbl}] ${sp.name[s.lang]} (${sp.latin})</option>`;
            }).join("")}
          </select>
        </div>`
      : `<div class="field-group">
          <label>${t.stealCategoryLabel}</label>
          <select id="st-choice">
            <option value="food">${t.stealOneFood(target.foodItems.length)}</option>
            <option value="wood">${t.stealOneWood(target.woodItems.length)}</option>
          </select>
        </div>`;

    host.innerHTML = `
      <div class="modal-card">
        <div class="modal-title">${t.stealTitle}</div>
        <div class="field-group">
          <label>${t.targetLabel}</label>
          <select id="st-target">
            ${peers.map(o => `<option value="${o.id}" ${o.id === target.id ? "selected" : ""}>${o.name} (${t.foodLabel}: ${o.foodItems.length}, ${t.woodLabel}: ${o.woodItems.length})</option>`).join("")}
          </select>
        </div>
        ${choiceHtml}
        <div id="st-err" style="color:#fca5a5;font-size:0.82rem;"></div>
        <div class="modal-actions">
          <button id="st-cancel" class="btn-ghost">${t.cancel}</button>
          <button id="st-ok" class="btn-danger">${t.confirm}</button>
        </div>
      </div>
    `;

    document.getElementById("st-target").onchange = e => {
      selectedTargetId = parseInt(e.target.value, 10);
      renderStealBody();
    };
    document.getElementById("st-cancel").onclick = () => { host.classList.add("hidden"); };
    document.getElementById("st-ok").onclick = () => {
      const rawChoice = document.getElementById("st-choice").value;
      const choice = isTrickster ? Number(rawChoice) : rawChoice;
      const res = engine.doSteal(target.id, choice);
      if (!res) {
        document.getElementById("st-err").textContent = t.stealInvalid;
        return;
      }
      host.classList.add("hidden");
      refresh();
    };
  }

  renderStealBody();
}

// ==========================================
// 4. GAME LOOP & CALLBACKS
// ==========================================
function copyMetrics() {
  if (!engine.state) return;
  const payload = {
    version: CONFIG.VERSION,
    difficulty: engine.state.difficulty,
    playersCount: engine.state.players.length,
    roundsPlayed: engine.state.round,
    discoveredSpeciesCount: engine.state.discoveredSpecies.length,
    endReason: engine.state.endReason || "in-progress",
    winners: engine.state.winners.map(w => w.name),
    metrics: engine.state.metrics
  };
  navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
  const btn = document.getElementById("btn-copy-metrics");
  const prev = btn.textContent;
  btn.textContent = I18N[currentLang].copied;
  setTimeout(() => { btn.textContent = prev; }, 1600);
}

const callbacks = {
  onPassConfirm: () => { engine.startPlayerTurn(); refresh(); },
  onRevealRole: () => { engine.voluntaryRevealCurrentPlayer(); refresh(); },
  onDismissRoleDeal: () => { engine.dismissRoleDealModal(); refresh(); },
  onRoll: () => { engine.rollMovement(); refresh(); },
  onMove: (r, c) => { engine.moveTo(r, c); refresh(); },
  onDeliverSpecies: (sid, n) => { engine.deliverWoodBySpecies(sid, n); refresh(); },
  onDeliverAll: () => { engine.deliverAllWood(); refresh(); },
  onOpenGather: () => { engine.openDiscoveryForCurrentTile(); refresh(); },
  onGatherSpecies: (sid) => { engine.doGather(sid); refresh(); },
  onSelectMeal: (pid, uidOrFast) => { engine.setPlannedMeal(pid, uidOrFast); refresh(); },
  onCloseDiscovery: () => { engine.closeDiscoveryCard(); refresh(); },
  onRest: () => { engine.doRest(); refresh(); },
  onBuild: () => { engine.doBuild(); refresh(); },
  onOpenTrade: () => openTradeModal(),
  onOpenSteal: () => openStealModal(),
  onEndTurn: () => { engine.endTurn(devOpts.skipPass); refresh(); },
  onNightContinue: () => { engine.finishNightSummary(devOpts.skipPass); refresh(); },
  onSpiritMode: (mode) => { engine.state.spiritHazardChoice = mode; refresh(); },
  onSpiritPlace: (r, c) => { engine.placeSpiritHazard(r, c, devOpts.skipPass); refresh(); },
  onCopyMetrics: copyMetrics,
  onReturnSetup: () => {
    document.body.classList.remove("phase-night", "blizzard-active", "fire-critical");
    embers = [];
    document.getElementById("game-workspace").classList.add("hidden");
    document.getElementById("status-pills").classList.add("hidden");
    document.getElementById("modal-host").classList.add("hidden");
    document.getElementById("setup-screen").classList.remove("hidden");
  }
};

function refresh() {
  if (!engine.state) return;
  syncDiscovered();
  renderApp({ engine, devOpts, callbacks });
}

document.getElementById("btn-start-game").addEventListener("click", () => {
  const count = parseInt(setupCountEl.value, 10);
  const roleMode = setupCharsEl.value;
  const playersConfig = [];
  for (let i = 0; i < count; i++) {
    const charSel = document.getElementById(`setup-char-${i}`);
    playersConfig.push({
      name: document.getElementById(`setup-name-${i}`).value,
      character: charSel ? charSel.value : CONFIG.CHARACTERS[i].id,
      color: CONFIG.PLAYER_COLORS[i]
    });
  }
  engine.newGame({
    playersConfig,
    difficulty: setupDiffEl.value,
    roleMode,
    lang: currentLang
  });
  for (const id of globalDiscovered) engine.unlockSpecies(id);
  if (devOpts.skipPass) engine.startPlayerTurn();

  document.getElementById("setup-screen").classList.add("hidden");
  document.getElementById("game-workspace").classList.remove("hidden");
  document.getElementById("status-pills").classList.remove("hidden");
  refresh();
  window.scrollTo(0, 0);

  // Show the concise Quick Guide once per fresh browser session so new players immediately know the goal
  let seenGuide = false;
  try { seenGuide = sessionStorage.getItem("lc_guide_seen_v14") === "1"; } catch {}
  if (!seenGuide) {
    openHowToPlay();
  }
});

document.getElementById("btn-how-to").addEventListener("click", openHowToPlay);
document.getElementById("btn-journal").addEventListener("click", openFieldJournal);
document.getElementById("btn-new-game").addEventListener("click", callbacks.onReturnSetup);
document.getElementById("btn-copy-metrics").addEventListener("click", copyMetrics);
document.getElementById("btn-unlock-journal").addEventListener("click", () => {
  for (const id of Object.keys(SPECIES)) globalDiscovered.add(id);
  if (engine.state) engine.unlockAllSpecies();
  syncDiscovered();
  openFieldJournal();
});

// Dev & Visual Lab Controls
document.getElementById("chk-skip-pass").addEventListener("change", e => { devOpts.skipPass = e.target.checked; });
document.getElementById("chk-xray").addEventListener("change", e => { devOpts.xray = e.target.checked; refresh(); });
document.getElementById("chk-mobile").addEventListener("change", e => {
  devOpts.mobileFrame = e.target.checked;
  document.body.classList.toggle("mobile-preview", devOpts.mobileFrame);
});
document.getElementById("chk-contrast").addEventListener("change", e => {
  devOpts.highContrast = e.target.checked;
  document.body.classList.toggle("theme-high-contrast", devOpts.highContrast);
});
document.getElementById("rng-snow").addEventListener("input", e => {
  devOpts.snowCount = parseInt(e.target.value, 10);
  rebuildFlakes();
});
document.getElementById("chk-atmosphere").addEventListener("change", e => {
  devOpts.atmosphere = e.target.checked;
  document.body.classList.toggle("atmosphere-off", !devOpts.atmosphere);
});
document.getElementById("chk-sound").addEventListener("change", e => {
  sfx.enabled = e.target.checked;
});

// Keyboard shortcuts for PC testing (WASD / Arrows / Space)
window.addEventListener("keydown", e => {
  if (!engine.state || engine.state.gameOver) return;
  if (!document.getElementById("modal-host").classList.contains("hidden")) return;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

  if (e.code === "Space" && engine.state.phase === "roll") {
    e.preventDefault();
    callbacks.onRoll();
    return;
  }
  if (engine.state.phase === "turn" && engine.state.stepsLeft > 0) {
    const p = engine.currentPlayer;
    const map = {
      ArrowUp: [-1, 0], KeyW: [-1, 0],
      ArrowDown: [1, 0], KeyS: [1, 0],
      ArrowLeft: [0, -1], KeyA: [0, -1],
      ArrowRight: [0, 1], KeyD: [0, 1]
    };
    const delta = map[e.code];
    if (delta) {
      e.preventDefault();
      callbacks.onMove(p.r + delta[0], p.c + delta[1]);
    }
  }
});

// Initial Boot
applyStaticLabels();
renderSetupPlayers();
