# PoC Phase 1 Handoff

Notes from the planning session, for the session that builds Phase 1. `DESIGN.md`, `CLAUDE.md` and `MILESTONES.md` are the source of truth; if this file disagrees with them, they win. Delete this file when Phase 1 is complete.

## State of the repo
- Only docs have changed since the pivot. `src/`, `index.html` and `styles.css` are still v1.
- Last v1 code commit: `82546937d1f89cbeb1601467cd8f02f035edc90e`. No `legacy-v1` tag exists yet. In a shallow clone, fetch that commit before tagging it. If pushing a tag is refused, push a `legacy-v1` branch instead.
- Approach agreed: rewrite `src/core/`, `src/render/` and `src/data/` cleanly on `main`, pushing only states that load and run.

## Audit of v1 files
| Verdict | File | What to do |
| :--- | :--- | :--- |
| Keep | `src/input/inputManager.js` | Thumbstick works anywhere on the canvas. `onTap` served v1 pads; Phase 3 will want it. Dash input comes in Phase 2. |
| Keep | `src/core/rng.js`, `bump-version.mjs` | As is. |
| Adapt | `src/audio/sfx.js` | Keep unlock and synth. It imports mute from `ui/storage.js`, and `flush()` takes name strings; make it consume event objects and leave clearing to `main.js`. |
| Adapt | `src/ui/storage.js` | Keep the safe read/write wrappers; new keys and records. |
| Adapt | `src/ui/devDrawer.js` | Keep the shell; buttons become +XP, +Gold, Skip Round, Kill Hero. |
| Adapt | `src/ui/hud.js` | Keep the dirty-check `set()` pattern. |
| Adapt | `src/main.js`, `src/render/renderer.js` | Lift out the clamped RAF loop, DPR fit, coordinate conversion, portrait camera and stick drawing. |
| Adapt | `styles.css`, `index.html`, `manifest.webmanifest`, `README.md` | Keep touch-lock and safe-area rules; drop comic styling. |
| Adapt | `src/data/config.js` | Keep arena size, `MAX_DT`, effect caps. |
| Retire | `src/core/{simulation,combat,gameState,picks,devTools}.js` | Coupled to v1 waves, lanes, cards and pads. |
| Retire | `src/core/fx.js` | Effects move to `render/`. |
| Retire | `src/core/cover.js` | Its circle/rect push-out math is worth reusing for Phase 3 walls. |
| Retire | `src/data/{waves,enemies,weapons,turrets,upgrades}.js` | New rosters and schemas. |
| Retire | `src/ui/modals.js`, `src/render/{sprites,props,plaza}.js` | Card picker and comic art. |

## Build Phase 1 so later phases don't force a rewrite
- Enemies persist at the Base and attack on an interval, so they need spread-out attack positions and a cap. At the cap the spawner waits rather than dropping enemies.
- Bolts carry what they were aimed at (hero or Base). Leave room for a line-of-sight check, needed for walls in Phase 3.
- Unlock flags and the round schema go into `src/data/` now, even though no shop exists yet.
- A round ends only when all enemies are spawned and killed and no Gold is left on the ground.
- Events are presentation only; `main.js` clears them once after render and audio have read them.

## Open points (build the stated default)
- Walls block Zap Coil but not Boom Mortar. This was put to the user and not yet answered. It only matters in Phase 3.
- Enemy stats, round compositions, bolt speed and XP values are not specified beyond `DESIGN.md`; choose starting values in `src/data/` and report them.
- With enemies staying at the Base, a ~7s KO is much harsher than in v1; tune Base HP and enemy damage with that in mind.
