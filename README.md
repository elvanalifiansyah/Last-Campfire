# 🔥 Last Campfire

🌐 **Language:** **English** | [Bahasa Indonesia](README.id.md)

![Version](https://img.shields.io/badge/version-1.4.0-orange)
![Players](https://img.shields.io/badge/players-2--4%20Pass--and--Play-blue)
![Tech](https://img.shields.io/badge/stack-Vanilla%20JS%20%7C%20Vite-yellow)
![Offline](https://img.shields.io/badge/mode-100%25%20Offline--First-brightgreen)

**Last Campfire** is a 16-bit semi-cooperative boreal survival digital board game for **2–4 players** (*pass-and-play* on a single device).

> *Your small plane went down in a frozen northern forest. Work together to feed the signal fire and summon the rescue helicopter—but make sure you contribute the most heat (Fuel) and make it back to the center, because there is always one fewer seat than living survivors.*

---

## ✨ Key Features

* **Semi-Cooperative & Social Deduction (*Hidden Identity*):** In the default **Random Hidden** mode, players only enter their names—four unique roles (*Ranger, Cook, Builder, Trickster*) are dealt randomly with no duplicates and disguised as a *Mystery Survivor* until their signature ability triggers (*Dynamic Auto-Reveal*) or is voluntarily revealed.
* **20 Real Boreal Species & Interactive *Field Guide*:** Revealing or gathering Wood and Food tiles opens a *Discovery Info Card* featuring real common names, binomial Latin names, and authentic botanical/ecological facts (10 woods + 10 foods, including 4 rare special items). Every specimen carries immediate and delayed gameplay trade-offs and is logged in the **Field Guide (0/20)**.
* **Tactical Fuel & Ration Management:**
  * Helicopter signal progress and Rescue Points are driven strictly by **heat (`Fuel`) delivered**, not raw log count.
  * Wet timber like *Quaking Aspen* (`0 Fuel`) serves as shelter-building material or can be dried overnight at the Campfire/Shelter (`DRY`).
  * Players choose **Tonight's Ration** directly on their turn—including a **Fast (`-1 HP`)** option to save critical items like *Cold-Smoked Arctic Char* for blizzard nights.
* **2-Wave Blizzard & Anti-Softlock *Storm Debris*:** The blizzard shrinks the 7×7 board twice (End of Round 4 to 5×5, End of Round 8 to 3×3), then calms while blowing in fresh *Storm Debris* so active resources never run completely dry.
* **Asymmetric *Winter Spirit* Win Condition:** Eliminated players (0 HP) rise as **Winter Spirits**, placing *Spirit Wolves* or *Snowdrifts* each night. Winter Spirits **win** if they prevent all survivors from escaping (0 evacuated).
* **16-Bit Pixel Art & Dynamic Atmosphere:** Includes a custom 16-bit tileset, portraits & full-body sprites, reactive campfire glow + rising embers, animated canvas snow/blizzard effects, procedural Web Audio SFX, full **English & Indonesian** localization, and a responsive mobile bottom dock ready for Android.

---

## 🏆 3 Paths to Victory

1. **Helicopter Evacuation (Primary):** Deliver firewood to the center Campfire until the **Fuel** target is met. The helicopter lands **2 rounds later**. Only survivors standing on the Campfire tile board, ranked by highest **Points** (seats = `living players - 1`, minimum 1).
2. **Last Survivor Standing:** If every other player falls to 0 HP, the sole remaining survivor wins immediately.
3. ***Winter Spirit* Victory (*Lords of the Storm*):** If the game ends with **0 survivors evacuated** (Campfire hits `0` or the helicopter departs empty), the **Winter Spirits win**, ranked by *Spirit Points*.

---

## 🚀 Running Locally

### 1. Development Mode (Vite — Recommended)
```bash
npm install
npm run dev
```
Opens automatically at `http://localhost:5173`.

### 2. Zero-Install Quick Mode
```bash
npm start
```
Open `http://localhost:8080` in your browser (uses the built-in Node server with no `node_modules` required).

### 3. Production Build
```bash
npm run build
npm run preview
```
Outputs the static production bundle to `dist/`.

---

## 📱 Repacking for Android (Capacitor)

The project is built 100% *offline-first* (`base: "./"` in `vite.config.js`, no external CDNs or web fonts) and ready to wrap into an offline Android app (`.apk` / `.aab`):

```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Last Campfire" "com.lastcampfire.game" --web-dir dist
npx cap add android
npx cap sync android
npx cap open android
```

---

## 📁 Project Structure

```text
last-campfire/
├── index.html                  # Main markup, Setup screen & Game workspace
├── package.json                # npm scripts (dev, build, preview, start)
├── vite.config.js              # Vite config (Android WebView ready)
├── scripts/
│   └── dev-server.mjs          # Zero-dependency local Node.js server
├── css/
│   ├── theme.css               # 16-bit dark slate palette & beveled buttons
│   ├── layout.css              # 3-column PC layout, mobile dock & modals
│   └── board.css               # 7x7 grid, standing sprites & campfire aura
├── js/
│   ├── config.js               # Core balance parameters & asset manifest
│   ├── species.js              # Database of 20 real boreal/taiga species
│   ├── state.js                # Game engine, night phase, storm & auto-reveal
│   ├── renderer.js             # Board, HUD, Discovery Cards & Field Guide UI
│   ├── i18n.js                 # Full English & Indonesian localization
│   ├── audio.js                # Procedural SFX via Web Audio API
│   └── main.js                 # Game loop, snow/ember canvas & PC Dev Lab
└── public/assets/
    ├── bg/                     # Pine forest backdrops (PC & mobile) + banner
    ├── tiles/                  # 11 custom 16-bit tiles & hazards (.png)
    ├── characters/             # Portraits & sprites (4 roles, Spirit, Mystery)
    ├── species/                # 20 bespoke 16-bit specimen sprites (.png)
    ├── tools/                  # Tool icons (Axe, Knife, Backpack)
    └── icons/                  # HUD icons, hearts, pocket watch, d6 faces 1–6
```

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
* **Build Tool:** Vite 6
* **Visuals & Audio:** HTML5 Canvas 2D & Web Audio API (zero runtime dependencies)
* **Platforms:** Desktop Browser (PC) & Offline Android (via Capacitor)

---

## 📄 License

Created as a digital board game and boreal ecology learning project. Feel free to attach your preferred open-source license (such as the MIT License) before publishing.
