# CLAUDE.md — Engineering Rules for Cape Watch (PoC)

Read `CLAUDE.md`, `DESIGN.md`, and `MILESTONES.md` at the start of a session. Stay scoped to the **single phase** requested; do not build ahead or add post-PoC features.

## 1. Hosting & Stack
- **Zero-build static web app:** plain HTML5, CSS, vanilla ES Modules.
- **Relative paths only** (`./src/...`), never leading-slash, so GitHub Pages subpath hosting works.
- **Zero external dependencies:** no `npm install`, bundlers, TypeScript, image packs, or font/CDN URLs.
- **Visuals & audio:** procedural Canvas 2D (flat, high-contrast geometry; roles differ by shape **and** color) + procedural Web Audio. System font stack.
- **Git:** work on `main`, no per-session branches, no PRs unless asked. Push only states that load and run.
- **Cache busting:** run `node bump-version.mjs` before pushing code.
- **After pushing:** don't wait for the deploy, check the live site, or give me a URL unless I ask. I play from the home screen app, which refreshes on merges to `main`.

## 2. Architecture
Aim for `<350` lines per file.

```text
index.html, styles.css
bomb.html                # Bomb Test trial page: src/bombMain.js plus its own data/core/render/input files
tools/soak.mjs           # dev-only headless balance soak (scripted players)
src/
  main.js              # RAF loop (clamped dt), phase wiring, drains frame events
  core/                # PURE simulation: NO window, document, Canvas, or Audio
    gameState.js       # Canonical state factory + clean reset
    simulation.js      # Thin tick orchestrator + phase transitions
    spawner.js         # Multi-direction/edge schedules, enemy pacing
    movement.js        # Hero flight bounds, lane walking, spacing, attack places, projectile travel
    lanes.js           # Lane geometry and the walkable() test
    outposts.js        # Outposts: holding enemies, damage, round-end pay
    slows.js           # Every ground slow and the tar damage bonus
    combat.js          # Range-limited auto-aim/fire, enemy bolts and attacks, KO penalty
    powers.js          # Hero weapons; chill, burn and mark timers
    store.js           # Hero store: offers, reroll, buying
    items.js           # Stats that owned items add up to
    defenses.js        # Towers, lobbed shells, tar puddles, Base pulse
    pickups.js         # Gold drops, end-of-round blink, pickup radius, XP auto-award
    buildings.js       # Unlock gating and every Gold purchase (towers, outposts, Base)
    progression.js     # Unspent XP and Gold, KO loss
    events.js          # emit() into the capped frame-event list
    rng.js             # Seeded RNG (no Math.random inside core logic)
  data/                # All balance, rosters, rounds, unlock flags, map layout
  input/               # inputManager.js
  render/              # viewport (DPR fit), scene, shapes, vfx (particles/numbers/shake)
  audio/               # sfx.js
  ui/                  # hud, shop, screens, devDrawer, storage
```

Split a module before it passes the line target.

### Core ↔ presentation contract
- Core pushes plain objects, e.g. `{ type: 'gold_despawn', x, y }` or `{ type: 'hero_ko' }`, to `state.events`. Core never calls render or audio.
- Each frame `main.js` hands the list to render **and** audio, then clears it **once**. A consumer must not clear it itself, or the other misses events.
- Drain every frame, including while paused or in a shop.
- Events are for presentation only. The list is capped, so game logic and HUD values read **state**, never events.
- Render and UI read state; they change it only through core functions.

### Lanes, outposts and slows
- Ground enemies never leave their lane or the court round the Base. Anything that moves them (walking, spacing, knockback) respects the `walkable()` test in `lanes.js`.
- There are no walls and no line-of-sight blocking. Hero attacks, tower shots and enemy bolts all pass over outposts.
- A standing outpost stops every ground enemy in its lane until it falls; engagement is sticky, so crowding can't push one past.
- Movement slows (tar, Frost Ring) never stack: `slowFactor()` in `slows.js` takes the strongest.
- A slowed enemy must still get through: check any new slow or lane bend with slow walkers.

### Data-driven gating
- Unlocks (hero store, Gold spending, pads, outposts, tower types, enemy types) come from flags in `src/data/`, read through one helper in `buildings.js`.
- No `if (round === N)` checks in core, render, or UI.
- Derive unlocks from data + current round; do not store copies that Restart or Skip Round can leave stale.

## 3. iPhone / iPad Safari Rules
- `viewport-fit=cover`; honor `env(safe-area-inset-*)`.
- `touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;` on the game container, canvas and controls.
- DPR = `Math.min(window.devicePixelRatio || 1, 2)`; scale uniformly from a `1200 × 700` view; maps may be larger, with a camera that follows the hero.
- `dt = Math.min(rawDt, 0.05)`.
- Pause on `visibilitychange` when hidden.
- Every button and shop item **at least `48×48 px`**, including the compact landscape layout.
- A second finger on a button (dash) must work while the thumbstick is held.

## 4. Quality Guardrails
- **Dirty-checked DOM:** write text/nodes only when a displayed value changes; never rebuild shop DOM per frame.
- **Capped pools:** particles `<= 150`, floating numbers `<= 40`; also cap enemies, projectiles and events. Cosmetic pools drop the oldest item. **Gold is value, not decoration:** at its cap, merge into an existing drop.
- **Web Audio:** created and resumed only from a user gesture; per-sound minimum repeat gap; mute persisted; never crash if blocked.
- **Storage:** every `localStorage` access in `try/catch`, with an in-memory copy.
- **Clean Restart:** one state factory; no leaked timers or listeners.
- **One overlay at a time.** No pop-ups during a round.

## 5. Do Not Do
- No `package.json`, `node_modules`, bundlers or CDNs unless asked.
- No refactors outside the current phase.
- No backlog features (see `DESIGN.md` §11). Build `DESIGN.md` §10 only once it is planned as a phase in `MILESTONES.md`.

## 6. Verification & Closeout
**Ship first:** push a working build before balancing, so I can playtest it. A new feature gets rough starting numbers, the checks below, then a push; no soak-driven tuning until I've played it. When tuning after that, do at most two passes at 60 seeds, then report what's still off.

At the end of every phase:
1. `node --check` on all added/modified `.js` / `.mjs` files.
2. If `src/core/` or `src/data/` changed, run a headless Node script ticking the simulation: spawns, auto-fire damage, pickups/despawn, KO penalty, purchases, gating, round clear, restart, zero `NaN`. Also: in every lane, with outposts standing and fallen and with slows applied (lone walkers and crowds), no enemy gets stuck or leaves its lane. Delete scratch scripts unless asked to keep them.
3. Confirm `src/core/` has no DOM/Canvas/Audio references and no imports from `render/`, `audio/`, `ui/`, `input/`.
4. Update `MILESTONES.md`: check off items; add a Planned vs. Actual entry.
5. State what to tap-test on a real iPhone/iPad.

## 7. Gotchas & Lessons Learned
- **iPhone Silent switch:** set `navigator.audioSession.type = 'playback'` (feature-checked, try/catch) *before* creating the `AudioContext`, and create/`resume()` it inside a real `pointerdown`/`touchend`/`keydown` handler (capture phase) or Safari keeps it suspended.
- **Safari storage:** `localStorage` can throw on read *and* write (private/blocked).
- **Portrait detection:** use `matchMedia` / canvas aspect; never rely on `screen.orientation` (missing on iOS).
- **Full-bleed letterbox:** fill the whole canvas with the arena-matching colour *before* the clipped arena, and use the same colour on `html, body` + `theme-color`.
- **`?v=` imports and Node:** `bump-version.mjs` adds query strings to imports. Node treats different URLs as different module instances, so scratch tests should read state returned by functions, not module-level variables.
- **Capped pools:** shift the oldest cosmetic item when full instead of skipping new ones, so effects never silently stop.
