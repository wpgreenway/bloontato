# Cape Watch — v1 Milestones

Execute **one phase per session**. Stop after verification so each milestone can be playtested on iPad Safari before moving on.

---

## Phase 1 — Playable Core Loop (Arena, Hero, Auto-Fire & Waves 1–3)
**Status:** Complete  
**Goal:** A fun, tap-to-play browser slice right away—move the Hero around a bright plaza, auto-blast Bugs and Goblins marching down the lane, scoop Coins/XP, defend the HQ Core, and cleanly Restart.

- [x] Set up `index.html`, `styles.css` (touch locks, rounded system font, `>=48px` buttons), and `src/main.js` with clamped `dt`, DPR scaling (`<=2`), and `visibilitychange` pause.
- [x] Build `src/data/config.js`, `enemies.js` (**Bugs** & **Goblins**), `weapons.js` (**Power Blaster** starter), and `waves.js` (Waves 1–3 stubbed cleanly for Phase 1; structure ready for Waves 1–10).
- [x] Build pure simulation in `src/core/` (`gameState.js`, `simulation.js`, `combat.js`) covering lane movement, Hero movement inside arena bounds, auto-aim/auto-fire nearest target, Coins & XP drops with magnet pull, HQ Core HP (`20`), Hero 4s recover state, Wave Clear bonus coins, and clean Restart.
- [x] Build `src/input/inputManager.js` (floating left virtual thumbstick for touch + `WASD`/Arrows fallback).
- [x] Build `src/render/` with readable comic plaza road, portal, HQ Core, Hero (cape + simple walk bob), Bugs, Goblins, projectiles, and pickups (all relative paths `./`).
- [x] Build minimal `src/ui/` Title overlay (**PLAY** button), top HUD pills (Wave, Core HP, Hero HP, Coins, XP bar), and Win (after Wave 3 placeholder) / Defeat overlay with **Play Again**.

**Playtest Gate (iPad):** Open link → tap PLAY → drag thumbstick smoothly without Safari scrolling/zooming → watch Power Blaster auto-fire & Coins magnetize → finish Wave 3 or let Core fall → Play Again resets cleanly.

---

## Phase 2 — Fixed Build Pads, Prep Phase & Turret Trio (Waves 1–5)
**Status:** Complete  
**Goal:** Add the *Thronefall* / *Bloons TD* defense layer with calm Prep Phases, 6 glowing build pads, 3 upgradeable turrets, and armored **Rogue Bots**.

- [x] Add `src/data/turrets.js` (**Zap Coil**, **Frost Emitter**, **Boom Mortar** — Lv 1 to Lv 3 costs, ranges, slow/splash params, 75% sell refund) and add **Rogue Bots** to `src/data/enemies.js`; extend `waves.js` through Wave 5.
- [x] Add `prep` ↔ `wave` phase machine in `src/core/simulation.js` (no countdown pressure; **START WAVE** button starts spawning; Wave Clear transitions back to `prep` with bonus Coins + 30% Hero heal).
- [x] Place **6 fixed build pads** along lane bends in `src/data/config.js`; draw subtle range circle when inspecting/placing.
- [x] Wire tap-on-pad hit testing (plus walk-near-pad convenience) opening a clean, compact Build / Upgrade / Sell popover (`>=48px` buttons, grayed out when short on Coins).
- [x] Implement turret targeting/firing in `src/core/combat.js`: Zap Coil fast bolts, Frost Emitter slow pulse (visible chill tint on enemies), Boom Mortar lobbed AoE blast ring.

**Playtest Gate (iPad):** Build all 3 turret types between waves, upgrade one to Lv 2–3, sell one for refund, verify Frost Emitter visibly slows Goblins & Rogue Bots while Boom Mortar splashes packs.

---

## Phase 3 — 3-Card Upgrades, Hero Powers, Dragons & Super Villains (Waves 1–10)
**Status:** Complete  
**Goal:** Complete the full 10-wave *Brotato* × *Bloons* loop with 3-card picks, 4 hero powers, flying **Dragons**, and **Super Villain** bosses.

- [x] Add `src/data/upgrades.js` (rarity weights, kid-friendly icons & 1-line text) covering New Hero Power, Power Level-Up (Lv 1→5), Hero Stats (Speed, Max HP, Magnet, Damage, Fire Rate), and Turret Tech (Damage, Range, Wave Bonus Coins).
- [x] Implement upgrade queue in `src/core/gameState.js` + `simulation.js` (Level-Up pauses combat; Wave Clear queues 1 guaranteed bonus pick—zero overlapping modals).
- [x] Implement 3 unlockable auto-fire Hero powers in `src/core/combat.js` + `src/render/sprites.js`: **Bouncing Shield** (ricochet), **Freeze Beam** (ray + slow), **Sonic Boom** (radial pushback).
- [x] Add **Dragons** (Wave 5+, winged hover silhouette) and **Super Villains** (*Baron Volt* mini-boss on Wave 5, *Overlord Grime* boss on Wave 10 with telegraphed speed surge + huge Coin/XP shower) in `enemies.js` & `waves.js` (full Waves 1–10).
- [x] Build crisp **3-card picker modal** (big emoji/SVG icon, 2–3 word title, 1-line stat, rarity border) and top **Boss HP Bar** during Wave 5 & Wave 10.
- [x] Wire full **Wave 10 Victory** screen with run stats (Time, Enemies Defeated, Best Wave) and **Play Again**.

**Playtest Gate (iPad):** Play through Wave 5 mini-boss & verify Dragons appear, level-up and wave-clear cards never overlap, Bouncing Shield/Sonic Boom feel punchy, and Wave 10 Victory triggers cleanly.

---

## Phase 4 — Comic Art Polish, Web Audio Synth, Dev Drawer & iPad Hardening
**Status:** Complete  
**Goal:** Make the game feel lively, crunchy, and effortless to tune alongside kids on an iPad.

- [x] Upgrade `src/render/sprites.js` with expressive comic outlines/details: Hero cape sway + eyes, distinct Bug legs, Goblin ears + coin sack, Rogue Bot visor, Dragon flapping wings + offset hover shadow, Boss cape & crown, distinct turret silhouettes that visibly evolve Lv 1 → Lv 3.
- [x] Add juice (capped pools): hit-flash white tint, tiny squash-stretch bounce, floating damage numbers (`<=40`), Coin/XP sparkle & burst particles (`<=150`), subtle boss/mortar screen shake, Wave Clear & Victory confetti.
- [x] Add `src/audio/sfx.js` (Web Audio procedural synth: blaster pew, zap crackle, freeze shimmer, mortar thump, coin chime, level-up chord, boss horn, win fanfare) unlocked on first tap, with a prominent Mute button.
- [x] Add collapsible corner `src/ui/devDrawer.js` (`?` / wrench icon): **+100 Coins**, **Skip Wave**, **Heal Core/Hero**, **Spawn Mini-Boss**, **Reset High Score**.
- [x] Save best wave / fastest win / mute setting in `localStorage` (wrapped in `try/catch` for restricted Safari contexts).
- [x] Final iPad Safari QA pass: portrait-mode gentle rotate hint ("Rotate iPad sideways to play!"), safe-area insets (`env(safe-area-inset-*)`), responsive button sizing, zero scroll/selection leaks.

**Playtest Gate (iPad):** Verify sound unlocks on first tap, mute persists across reload, Dev Drawer speeds up wave testing, portrait prompt shows cleanly if rotated, and 60 fps holds smoothly during Wave 10 chaos.

---

## Post-v1 Backlog (Do Not Build Yet)
- Economy build pads (Solar Bank / Hero Mine)
- Difficulty presets (*Heroic* / *Nightmare*) & Endless Mode after Wave 10
- Unlockable heroes, capes & color palettes
- Second map / multi-lane plaza
- 2-player shared-screen / pass-the-iPad mode

---

## Progress Log
*(Append a short entry when each phase completes.)*

- **Template — Date / Phase X:**
  - *What changed:* ...
  - *Verified:* ...
  - *Known gaps / iPad checks:* ...

- **2026-12-21 / Phase 1:**
  - *What changed:* Added index.html, styles.css, and src/ (main, core, data, input, render, ui) for the arena, hero, auto-fire, Bugs/Goblins, drops, HUD, and Title/Win/Defeat overlays.
  - *Verified:* `node --check` on all JS; headless ticks showed spawns, hits, drops, wave clear, Win, hero KO/revive, restart reset, and no NaN.
  - *Known gaps / iPad checks:* Not yet tested on a real iPad; waves auto-advance after a 3s break (no Prep/Start button until Phase 2); level-ups only heal (cards in Phase 3).

- **2026-12-21 / Phase 2:**
  - *What changed:* Added turrets.js (Zap/Frost/Boom Lv1-3, 75% sell), Tin Bots + Waves 4-5, prep↔wave machine with START WAVE, 6 pads with tap/walk-near Build/Upgrade/Sell popover and range ring, turret firing, chill tint, new sprites/FX.
  - *Verified:* `node --check` on all JS; temp headless script (deleted) covered phases, coin math, bot spawns, all 3 turret attacks, Wave 5 win, reset, no NaN; Playwright phone-size smoke test had no console errors.
  - *Known gaps / iPad checks:* Not tested on a real iPhone/iPad; turret balance is untuned; hero blaster is weak vs armor (by design); building is prep-only.

- **2026-12-21 / Tooling:** Added `bump-version.mjs` (run `node bump-version.mjs` before each push) to rewrite `?v=` cache-busters on all relative imports, script and stylesheet tags.

- **2026-12-21 / Phase 3:**
  - *What changed:* Added upgrades.js + core/picks.js (rarity-weighted 3-card picks, FIFO queue that pauses combat), Shield/Freeze/Sonic powers (Lv1-5), Mini Drakes, Baron Volt & Overlord Grime (telegraphed surge, big drops), Waves 6-10, card picker, Boss HP bar, Wave 10 Victory with run stats.
  - *Verified:* `node --check` on all JS; temp headless script (deleted) covered pick ordering, all 3 powers, Wave 5/10 dragons+bosses, Victory, reset, no NaN; Playwright check of 3 cards at 568x320.
  - *Known gaps / iPad checks:* Not tested on real iPhone/iPad; Waves 6-10 and boss HP are untuned; picks have a 0.35s tap guard.

- **2026-12-21 / Phase 4 — Planned vs. Actual:**
  - *Planned:* Comic sprite polish, capped juice, Web Audio synth + Mute, dev drawer, localStorage records, iPhone/iPad QA pass.
  - *Actual:* All six items. New `core/fx.js` (capped particle/number/shake/confetti pools + SFX cue queue), `core/devTools.js`, `audio/sfx.js`, `ui/devDrawer.js`, `ui/storage.js`, `render/props.js`. Title/end screens show Best Wave + Fastest Win (with NEW! badges). Rotate overlay pauses play; mute button top-right; dev wrench bottom-left.
  - *Deviations & Why:* Phase 3 was not on this branch, so `origin/claude/blissful-bell-ccob97` was fast-forward merged first (Phase 4 needs Dragons/bosses). Pad/turret/core/FX drawing moved from `sprites.js` into `props.js` to stay <350 lines. Fixed hero facing (art was mirrored vs. move direction). Mini-Boss in dev drawer is Baron Volt and works in Prep too (practice target). Particles/numbers/confetti share the 150/40 caps from `VFX` in `config.js`.
  - *Verification:* `node --check` on all JS; temp headless Node script (deleted) covered caps (150 particles / 40 numbers), +100 Coins, Skip Wave to Victory, Heal, Spawn Mini-Boss, throwing/absent `localStorage` fallback, zero NaN; Playwright smoke at 844x390 + 1200x700 (turrets Lv1-3, dev drawer, mute persisted, rotate overlay at 390x700) had no console errors.
  - *Files Touched:* index.html, styles.css, src/main.js, src/core/{combat,simulation,gameState,fx,devTools}.js, src/data/config.js, src/render/{sprites,props,renderer}.js, src/ui/{modals,devDrawer,storage}.js, src/audio/sfx.js, CLAUDE.md, MILESTONES.md.
  - *Device Checks:* Not yet tested on real iPhone/iPad (sound unlock, Silent switch, 60 fps in Wave 10, safe-area insets).

## Playtest & Tuning Log
*(Fill in after each playtest: date, device, what felt off, what changed.)*

- _Date / Device:_ ...
  - *Felt:* ...
  - *Tuned:* ...

- **2026-12-21 / Phase 4 follow-up:** Portrait is now playable (rotate overlay removed; portrait zooms to ~640 logical px wide and the camera follows the Hero; cards stack vertically). Added `manifest.webmanifest` + black-translucent status bar for Add to Home Screen (fullscreen, no Safari bars). Level-up XP curve now scaled by `XP.mult = 3.5` in `config.js` (`xpToNext()`); full leveling revamp still pending.
## Phase 5 — Central Plaza, 4-Side Edge Spawns, 8 Pads & Cover Props
**Status:** Complete  
**Goal:** Replace the single left-to-right road with a chaotic central-defense plaza where enemies converge from all 4 directions and the map perimeter, supported by 8 fixed build pads and walk-around cover props ready for Phase 6 enemy lasers.

- [x] Move HQ Power Core to the center `(600, 350)` in `src/data/config.js`.
- [x] Replace the single lane with **4-direction plaza paths** (N, S, E, W converging to center) **plus** an outer-edge spawn ring for perimeter spawns on active waves.
- [x] Add pulsing edge warning arrows during Prep Phase indicating which sides/portals will spawn on the upcoming wave.
- [x] Expand fixed build pads from 6 → **8** (4 inner plaza ring pads + 4 outer flank pads) with generous tap hit radii.
- [x] Add **6 static cover props** (planters/bollards/barriers in `src/data/config.js`) with simple circle/rect push-out collision for Hero movement and enemy steering (no projectile blocking yet—seam ready for Phase 6).
- [x] Rebalance `src/data/waves.js` (Waves 1–10) to start readable on Wave 1 (1–2 sides) and escalate into 4-side + perimeter edge chaos by Waves 5–10.
- [x] Keep all existing turrets, Hero powers, 3-card upgrades, bosses, audio, Dev Drawer, and iPhone/iPad touch locks intact.

**Playtest Gate (iPhone/iPad):** Confirm central core readability, 8 pads are easy to tap without blocking thumbstick space, walking around cover props feels smooth (no snagging), and side-to-side/top-to-bottom sprinting feels fun and chaotic without unfair instant losses.

## Phase 6 — Enemy Lasers, Projectiles & Cover Blocking (Next — Do Not Build Yet)
- [ ] Give Rogue Bots, Dragons, and Super Villains telegraphed ranged attacks / laser shots.
- [ ] Upgrade Phase 5 cover props to block enemy projectiles/lasers so the Hero can duck behind cover.

- **2026-12-21 / Phase 5 — Planned vs. Actual:**
  - *Planned:* Core to (600,350), 4 lanes + perimeter spawns, Prep warning arrows, 8 pads, 6 cover props with push-out/steering, Waves 1-10 rebalance.
  - *Actual:* All items. `config.js` now has `LANES`/`SPAWN`/`PLAZA`/`COVER` + 8 `PADS`; waves carry `from: ['N','E','S','W','edge']` per group (W1 West only, W2 W+E, W3 N/W/E, W4 all 4 lanes, W5-10 lanes + perimeter; bosses/dragons come down lanes). New `core/cover.js` (circle/AABB push-out + steering; Hero gets a sideways nudge when walking dead-on into a prop; flyers ignore cover) and `render/plaza.js` (courtyard, lanes, portals, cover art with shadows, pulsing warning arrows). `state.warn` holds N/E/S/W/edge flags during Prep.
  - *Deviations & Why:* Enemies no longer follow a path distance (`e.dist` removed): they walk straight at the Core with steering, and turrets/"lead" targeting use `e.toCore`. Sonic Boom knocks enemies back along their heading. Enemy sprites now flip when marching west. Prop gaps kept >= 100px so bosses (Ø~70) can't wedge. Hero start moved to (600,440); N pad sits at y=140 to clear the top HUD on phones.
  - *Verified:* `node --check` on all JS; temp headless script (deleted): Core position, 8 non-overlapping pads, 6 props, Hero push-out over a 17k-point grid (no NaN/inside-prop), Waves 1-10 spawn sides + clears, 470 perimeter walkers incl. Volt/Grime reach the Core, knockback, restart reset; Playwright 844x390 smoke had no console errors.
  - *Known gaps / iPad checks:* Not tested on a real iPhone/iPad; wave balance with 4-way pressure is untuned; cover does not block shots yet (Phase 6).
