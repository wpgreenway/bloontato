# CLAUDE.md — Engineering Rules for Cape Watch

Read `CLAUDE.md`, `DESIGN.md`, and `MILESTONES.md` at the start of a session. Stay tightly scoped to the **single phase** requested—do not build ahead into later phases or post-v1 features.

## 1. Hosting & Stack Constraints
- **Zero-build static web app:** Plain HTML5, CSS, and vanilla ES Modules (`<script type="module" src="./src/main.js"></script>`).
- **Relative paths only:** Always use `./` paths (e.g., `./src/...`, `./styles.css`)—never leading-slash `/src/...`—so GitHub Pages project subpath hosting works cleanly.
- **Zero external dependencies:** No `npm install`, no bundlers, no TypeScript compile step, no external image packs, and no external font/CDN URLs.
- **Typography:** System rounded font stack (`"Trebuchet MS", "Avenir Next Rounded", ui-rounded, system-ui, sans-serif`).
- **Visuals & Audio:** Procedural HTML5 Canvas 2D vector graphics (comic outlines & bright flat fills) + procedural Web Audio API sound effects.

## 2. Folder Architecture (Strict Separation)
Keep files focused and modular (aim for `<350` lines per file so sessions stay fast and easy to reason about):

```text
index.html              # Viewport, canvas, HUD/modal containers
styles.css              # Layout, touch locks, comic UI styles (>=48px targets)
src/
  main.js               # Entry point, fixed/clamped RAF loop, phase wiring
  core/                 # PURE simulation — NO window, document, Canvas, or Audio imports
    gameState.js        # Canonical state factory & clean reset
    simulation.js       # Tick update: prep/wave phases, spawns, movement, drops, upgrades
    cover.js            # Cover-prop push-out & enemy steering (pure)
    combat.js           # Targeting, auto-fire powers, turrets, collisions, damage
    rng.js              # Simple seeded/deterministic helper if needed
  data/                 # Balance & roster tables (tune here, never hardcode in render/UI)
    config.js           # Logical arena size (1200x700), path waypoints, build pads, hero defaults
    enemies.js          # Bugs, Goblins, Rogue Bots, Dragons, Super Villains
    turrets.js          # Zap Coil, Frost Emitter, Boom Mortar (Lv 1-3 stats/costs)
    weapons.js          # Hero auto-fire powers (Lv 1-5 stats)
    upgrades.js         # 3-card upgrade pool & rarity weights
    waves.js            # Waves 1-10 compositions & rewards
  input/
    inputManager.js     # Left floating virtual thumbstick, WASD/Arrows, canvas tap coords
  render/
    renderer.js         # DPR-scaled viewport fit, arena, pads, particles, floating numbers
    plaza.js            # Courtyard, lanes, cover props, Prep warning arrows
    sprites.js          # Vector comic drawing for hero, turrets, enemies, bosses, pickups
  audio/
    sfx.js              # Lazy-unlocked Web Audio synth SFX + mute state
  ui/
    hud.js              # Dirty-checked HUD pills, Start Wave button, boss bar
    modals.js           # Title, Build/Upgrade pad popover, 3-card picker queue, Win/Lose
    devDrawer.js        # Collapsible corner debug tools (+100 Coins, Skip Wave, Heal, Mute)
```

## 3. iPad Safari & Touch Rules
- Include `viewport-fit=cover` in the viewport meta tag.
- Apply `touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;` to the game container, canvas, and touch controls so dragging the thumbstick never scrolls, zooms, or selects text.
- Clamp `devicePixelRatio` via `Math.min(window.devicePixelRatio || 1, 2)` and scale logical `1200 × 700` uniformly inside the viewport.
- Clamp frame delta: `const dt = Math.min(rawDt, 0.05);` so switching tabs or Safari pauses never teleport enemies through the HQ Core.
- Automatically pause combat on `document` `visibilitychange` when hidden.
- Unlock `AudioContext` on the first user pointer/touch gesture (never crash if audio is blocked).
- Keep all buttons, pad popovers, and cards **at least `48×48 px`**.

## 4. Gameplay & Quality Guardrails
- **Data-driven tuning:** Read enemy HP, costs, wave lists, and upgrade effects from `src/data/`. Do not bury balance constants inside rendering or UI code.
- **Dirty-checked DOM updates:** Only write HUD text/DOM nodes when displayed values actually change (avoid rebuilding card/HUD DOM inside every animation frame).
- **Performance caps:** Keep particles capped (e.g., max `150`) and floating damage numbers capped (e.g., max `40`) for steady 60 fps on iPad.
- **Clean modal queueing:** Never display two modals at once. Push pending 3-card picks (level-up + wave clear) onto a queue and display one at a time.
- **Forgiving kid UX:** Hero reaching `0 HP` triggers a 4s recover state (not instant defeat); only HQ Core reaching `0 HP` triggers Defeat. Provide a 1-tap **Play Again / Restart** that resets state cleanly with zero leaked timers or listeners.

## 5. Do Not Do
- Do not add `package.json`, `node_modules`, bundlers, or external CDNs unless explicitly asked.
- Do not refactor unrelated modules outside the current phase's checklist.
- Do not add post-v1 features (economy pads, costumes, co-op, extra maps) during v1 phases.

## 6. Verification & Milestone Closeout
At the end of every phase:
1. Check syntax across all modified/added `.js` files (e.g., `node --check` where available).
2. If `src/core/` or `src/data/` changed, run a lightweight headless Node script checking several simulated ticks (spawns, auto-fire damage, pad build, wave clear, restart reset, and zero `NaN` values). Delete any scratch test script afterward unless asked to keep it.
3. Update `MILESTONES.md`: check off completed items and append a concise 3–5 line entry to the **Progress Log** (`What changed`, `Verified`, `Known gaps / iPad checks`).
4. Report clearly what the user should tap-test on iPad Safari.

## 7. Gotchas & Lessons Learned
- **iPhone Silent switch:** set `navigator.audioSession.type = 'playback'` (feature-checked, try/catch) *before* creating the `AudioContext`, and create/`resume()` it inside a real `pointerdown`/`touchend`/`keydown` handler (capture phase) or Safari keeps it suspended.
- **Sim stays pure:** core code emits sound cues into `state.vfx.ev` (capped); `main.js` drains them into `sfx.flush()` each frame. Same pattern for juice pools in `core/fx.js` (caps live in `VFX` in `data/config.js`).
- **Safari storage:** `localStorage` can throw on read *and* write (private/blocked); wrap every access and keep an in-memory copy (`ui/storage.js`).
- **Portrait overlay:** gate it with CSS `@media (orientation: portrait) and (max-aspect-ratio: 4/5)` and read the same query via `matchMedia` in JS to pause the sim; never rely on `screen.orientation` (missing on iOS).
- **Full-bleed letterbox:** fill the whole canvas with the arena-matching colour *before* the scaled/clipped arena, and set the same colour on `html, body` + `theme-color`, so no seam shows in the safe-area bars.
- **Flipping sprites:** `ctx.scale(face, 1)` with art drawn facing +x; `scale(-face)` made the hero face backwards.
- **Capped pools:** shift the oldest item when full instead of skipping new ones, so effects never silently stop.
