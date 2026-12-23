# Cape Watch — PoC Milestones

Execute **one phase per session**. Stop after verification so it can be playtested on iPhone/iPad before moving on.
v1 (Phases 1–5) is retired; its plan and logs are in git at commit `8254693`.

---

## PoC Phase 1 — Clean Modular Core & Round 1 Solo Loop
**Status:** Built 2026-12-22; playtested on iPhone (landscape)

- [x] Preserve the v1 commit `8254693` as `legacy-v1` (a branch: the tag push was refused).
- [x] Reuse verified utilities (thumbstick, synth, dev drawer shell, storage wrappers, RNG, DPR/dt loop, touch-lock and safe-area CSS).
- [x] Wire the `src/core/` skeleton and the frame-event contract; remove retired v1 files.
- [x] Minimal high-contrast Canvas renderer (geometric placeholders).
- [x] Central Base, flying hero, range-limited auto-fire (Blaster).
- [x] Runner and Crusher enemies (melee), plus a few Shooters with dodge-able bolts in Round 1, spawning from the edges.
- [x] Enemies at the Base keep attacking until killed, spread around it; only bolts can hurt the hero.
- [x] Portrait: scrolling camera that follows the hero, with off-screen threat indicators.
- [x] Gold drops: tight pickup radius, ~5.5s despawn, blink. XP auto-award.
- [x] Hero KO: ~7s dead air, revive at 50%, lose 30% unspent XP.
- [x] Rounds 1→5 stubbed in data with a plain NEXT ROUND screen, Win/Defeat, clean Restart.
- [x] Dev Drawer: +XP, +Gold, Skip Round, Kill Hero (same penalty path as a real KO).

**Playtest gate:** Is dodging while grabbing Gold fun in Round 1? Are bolts readable on a phone? Does a KO sting without feeling unfair?

## PoC Phase 2 — À La Carte XP Shop (unlocks after Round 1)
**Status:** Built 2026-12-22; playtested, all 5 rounds beaten

- [x] 2-row, 8-item between-round shop from data tables; Ranks 1–3, no respecs.
- [x] Powers: Blaster R2–R3, Ember Burst, Frost Ring, Chain Arc.
- [x] Traits: Max HP, Gold Magnet, Move Speed, Air Dash/Boost (locked at Rank 0; button appears once owned).
- [x] Cheap Rank 1 (20–30) vs pricier Rank 2 (55–70) and Rank 3 (110–130).
- [x] Compact landscape layout, `>=48px` targets, fits a small iPhone without scrolling.
- [x] Unlock gating comes from data.

**Playtest gate:** Do purchases feel different? Can you read and buy quickly on a phone? Does anything make enemies melt?

## PoC Phase 3 — Gold Economy, Walls, 2 Towers & Base Upgrades (unlocks after Round 2)
**Status:** Built 2026-12-22; playtested (Round 4 loss led to Phase 4 tuning)

- [x] Base Repair, Max HP, cooldown Defensive Pulse.
- [x] Fixed tower pads: Zap Coil and Boom Mortar only.
- [x] Fixed choke-point wall slots with two authored detour points each; streams split into two paths.
- [x] Hero flies over walls; only Wall-Breakers damage them.
- [x] Wall damage carries over; cheap Gold repair between rounds; destroyed walls are rebought.
- [x] Walls block ground-to-ground shots (Shooter to Base, Zap Coil); air shots and Mortar pass over.
- [x] Portrait: drag to scroll between rounds to reach pads and wall slots.
- [x] Headless routing check: every slot combination, every edge, every enemy size reaches the Base.
- [x] Pads and slots stay hidden until Gold spending unlocks.

**Playtest gate:** Is the split visible and useful? Any stuck or jittering enemies? Is Gold vs risk a real choice?

## PoC Phase 4 — 5-Round Pacing, Tuning & Polish
**Status:** Closed 2026-12-22; playtested, all 5 rounds won. This completes the planned PoC phases.

- [x] Lower repair and tower costs.
- [x] Tune Rounds 1–5: teach in 1–2, pressure in 3–5, no unfair wipes. (Confirmed by a winning human run.)
- [x] Headless soak (`tools/soak.mjs`) with a defined "lazy player" policy and Rounds 6–7 enabled from data. The lazy player mostly loses around Round 5, short of the ~Round 7 target (see log).
- [x] Crisp silhouettes, VFX and SFX driven by core event records.
- [ ] iPhone/iPad Safari QA: sound unlock, Silent switch, safe areas, 60 fps, touch targets. (Checked in Chromium emulation. A real-device run was won, but these items were not individually reported.)

**Playtest gate:** Full 5-round run on a real device; a careful player can win, a careless one struggles from Round 3.

---

## Next Version
Direction and first map: `DESIGN.md` §10. Same rule as before: **one phase per session**, then playtest on iPhone/iPad. The Bastion replaces the current arena.

### V2 Phase 1: Bastion map and lane movement
**Status:** Built 2026-12-22; playtested and accepted
- [x] Map data: Base on the right, three lanes, tower spots. Keep the layout in `src/data/` so more maps can follow.
- [x] Enemies enter at the lane mouths and move as a spread swarm inside their lane, never off it.
- [x] Remove walls and wall slots. Wall-Breakers leave the rounds until Phase 2.
- [x] Draw the new terrain; move the hero start; check portrait camera and off-screen markers.
- [x] Keep 5 rounds, Zap Coil and Boom Mortar. Rough tuning only; update `tools/soak.mjs`.

**Playtest gate:** Does it feel like a swarm, not a line? Is where to put a tower a real choice? Is flying between lanes fun?

### V2 Phase 2: Barricades and the slowing tower
**Status:** Built 2026-12-23; playtested and accepted
- [x] One barricade spot per lane: slows, takes damage, repair or rebuy with Gold.
- [x] Third tower that slows enemies (Tar Pot).
- [x] Wall-Breakers return as barricade breakers.
- [x] Update the wall and line-of-sight rules in `CLAUDE.md` §2 and §6.

**Playtest gate:** Do you mix tower types? Do barricades change where you fight?

### V2 Phase 3: Towers lead
**Status:** Built 2026-12-23; awaiting playtest
- [x] One upgrade level per tower (deeper trees stay in the backlog).
- [x] Shift Gold income and prices so towers carry the later rounds.
- [x] Reshape the hero shop toward supporting towers (agree the items first).
- [x] Balance XP income and costs with the reworked shop (deliberately left alone until then).
- [x] Revisit the two pads by the Base: basic Zap Coil only, no upgrades.

**Playtest gate:** After the early rounds, do towers do the main work while the hero still matters?

### V2 Phase 4: Hero store
**Status:** Built 2026-12-23; awaiting playtest
- [x] Replace the fixed hero shop with a store that offers a changing set of powers, weapons and passives, so each run builds differently.
- [x] Balance towers against the new hero (no further tower tuning before this). No tower numbers needed changing.

**Playtest gate:** Do runs build differently? Is each store a real choice?

### V2 Phase 5: Outposts, coins and lane preview
**Status:** Built 2026-12-23; awaiting playtest
- [x] One outpost per lane that holds enemies, pays Gold if it survives and can be rebuilt (position, HP, income and price agreed first).
- [x] Remove barricades; Wall-Breakers target outposts. Update `CLAUDE.md` §2 and §6.
- [x] Coins stay until a short countdown after the last enemy dies.
- [x] Lane preview between rounds.
- [x] Soak player: towers alone against towers plus hero.

**Playtest gate:** Is leaving the Base worth it and fun? Is choosing what to defend or rebuild a real decision?

### V2 Phase 6: Hero support and mid-round events
**Status:** Not started
- [ ] Retune the Blaster and store toward support; rework Courier.
- [ ] Mid-round events with a warning (list agreed first).

**Playtest gate:** Do towers do the main work while the hero decides close rounds? Do events feel fair and unpredictable?

### Bomb Test (trial)
**Status:** Built 2026-12-23; awaiting playtest
- [x] Separate page: drag-to-throw bomb, one small map, Mortar and Tar Pot, three waves.

**Playtest gate:** Did you want to replay it to do it better? Phases 6-8 wait on the answer.

### V2 Phase 7: 10-round run
**Status:** Not started
- [ ] Rounds 6–10, with pacing and escalation across all 10.
- [ ] Balance with the soak players and a real run.

**Playtest gate:** Can a careful player win? Does a careless one struggle? Is the run length right?

### V2 Phase 8: UI refinement and device QA
**Status:** Not started
- [ ] HUD and menus to match the diorama style (scope to be agreed).
- [ ] iPhone/iPad Safari QA: sound unlock, Silent switch, safe areas, 60 fps, touch targets.

---

## Planned vs. Actual Progress Log
*(Append one entry per phase or notable change.)*

- **Date / Phase:**
  - *Planned:* ...
  - *Actual:* ...
  - *Deviations & why:* ...
  - *Verified:* ...
  - *Files touched:* ...
  - *Device checks / known gaps:* ...

- **2026-12-22 / Pivot docs:**
  - *Planned:* Read-only repo audit; rewrite DESIGN.md, CLAUDE.md, MILESTONES.md for the PoC.
  - *Actual:* Done. No code changes; v1 still runs as before.
  - *Files touched:* DESIGN.md, CLAUDE.md, MILESTONES.md.

- **2026-12-22 / Design decisions:**
  - *Actual:* Enemies keep attacking the Base; melee can't hit the flying hero; walls block ground-to-ground shots only; walls are repaired with Gold; portrait uses a scrollable map; auto pulse and dash invulnerability confirmed.
  - *Files touched:* DESIGN.md, CLAUDE.md, MILESTONES.md.

- **2026-12-22 / PoC Phase 1:**
  - *Planned:* Clean modular core and the Round 1 solo loop.
  - *Actual:* Done. v1 replaced by pure `core/` with the frame-event contract, data tables, geometric renderer, Blaster, three enemy types, gold, KO, 5 stubbed rounds, between/end screens, dev drawer.
  - *Deviations & why:* `legacy-v1` is a branch, not a tag (tag push got 403). Base HP carries between rounds (Gold repair comes in Phase 3); hero HP refills each round. Dev "Skip Round" on the between screen skips the next round. No Wall-Breaker yet; its unlock flag is in data.
  - *Verified:* `node --check`; headless script (spawns, range and damage, XP/Gold, despawn/blink/merge, enemy cap, attack slots, bolts, KO, gating, round clear, win/lose/restart, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, 667x375, 1180x820 with no console errors.
  - *Files touched:* `src/**`, index.html, styles.css, manifest.webmanifest, README.md, CLAUDE.md (dropped the v1 warning); removed PHASE1_HANDOFF.md.
  - *Device checks / known gaps:* Not run on real iOS Safari (sound, Silent switch, safe areas, rotation, frame rate). A scripted dodging player with only the Rank 1 Blaster clears Rounds 1-3 and loses in Round 4; expected until the XP shop and Phase 4 tuning.

- **2026-12-22 / PoC Phase 2:**
  - *Planned:* À la carte XP shop: 8 items, Ranks 1-3, four powers, four traits, Air Dash button, data-driven unlock.
  - *Actual:* Done. Catalogue in `data/shop.js`, rank stats in `data/powers.js` and `data/traits.js`, validation in `core/progression.js`, powers in `core/powers.js`. Full-screen shop (2 rows in landscape, 2 columns in portrait) replaces the between-round screen.
  - *Chosen values:* Costs R1/R2/R3: Blaster owned/60/120, Ember 25/65/125, Frost 25/60/115, Arc 25/65/125, Max HP, Magnet and Speed 20/55/110, Dash 30/65/120 (1580 to max). Max HP 10/13/17/22. Pickup radius 22/42/62/90. Speed 260/290/320/360. Dash 0.18s at 850px/s, cooldown 3.5/2.2/2.0s, Rank 3 invulnerable.
  - *Deviations & why:* One tap buys (no confirm); taps are ignored for 0.6s after the shop appears. Ember and Chain Arc were toned down after the first headless run cleared all 5 rounds with them most of the time. Round data unchanged.
  - *Verified:* `node --check`; headless script (gating, costs, every power at every rank, burn/chill, traits, dash, KO, restart, full runs, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at nine landscape and portrait sizes down to 568x320 and 320x568: no console errors, scroll, clipping or overlap; Dash fired from a second finger with the thumbstick held.
  - *Balance (scripted player, 40 seeds, clears Round 3: casual / average skill):* no purchases 0% / 3%; Blaster first 78% / 98%; Ember + Arc 90% / 93%; Frost + Ember 63% / 80%; several Rank 1s 98% / 100%; mobility first 0% / 8%; traits only 3% / 15%. Winning runs end Round 3 with about 25-50% Base HP. Most damage builds then fall in Round 4 or 5 (no Base repair until Phase 3).
  - *Files touched:* `src/**`, index.html, styles.css, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. Scripted players are only a guide to human difficulty.

- **2026-12-22 / Phase 2 playtest fixes:**
  - *Planned:* Summarized off-screen arrows; left/right setting for action buttons.
  - *Actual:* At most one marker per screen side (count badge in the biggest threat's colour, plus a shape per type present). DASH L/R button beside the sound button outside rounds, saved in storage; on the left, the dev drawer moves to the right corner.
  - *Verified:* `node --check`; Chromium at landscape and portrait phone sizes with no console errors, shop without overlap or clipping, setting kept after reload, two-finger Dash on both sides.
  - *Files touched:* src/render/indicators.js, src/ui/{sideToggle,storage}.js, src/main.js, index.html, styles.css, DESIGN.md.
  - *Device checks / known gaps:* Not run on real iOS Safari.

- **2026-12-22 / PoC Phase 3:**
  - *Planned:* Gold shop (Base repair, max HP, Defensive Pulse), Zap Coil and Boom Mortar pads, four wall slots with detour routing, Wall-Breakers, portrait drag-scroll.
  - *Actual:* Done. Data in `data/defenses.js`; purchases in `core/buildings.js`; shared wall test, routing and line of sight in `core/routing.js`; towers and pulse in `core/defenses.js`. The break screen has HERO (XP) and BASE (Gold) tabs; BASE shows the map with a dock of purchases.
  - *Chosen values:* Wall 30g, 200 HP, full repair 14g (pro rata). Zap Coil 90g, range 190, 5 damage / 0.95s. Boom Mortar 100g, range 290, 16 damage / 3s, radius 75. Repair 35g for +45. Base Max HP +60, 55g then 80g. Pulse 75g (radius 140, 14 damage, 9s) then 100g (165, 26, 7s). Wall-Breaker: 70 HP, speed 55, 6 Base / 20 wall damage per 1.2s, 6 XP, 5 Gold.
  - *Round tuning:* Enemy HP x1.15 in Round 4 and x1.3 in Round 5. Rounds 4/5 swap 6/9 late Runners for 2/3 Wall-Breakers (XP and Gold budgets unchanged). Rounds 1-3 unchanged.
  - *Defaults:* Towers are indestructible, do not block movement and cannot be sold. Walls can be built in any combination. BASE tab opens first the first time it appears in a run.
  - *Verified:* `node --check`; headless checks (gating, every purchase, repair pricing, carry-over, towers during KO, pulse, despawn, breakers, restart, no NaN); routing over 16 wall combinations x 4 types x 4 edges every 15px (no stuck enemy, no body through a wall, no ground-to-ground bolt or Zap across a wall); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 667x375, 568x320, 844x390, 375x667, 320x568, 390x844, 1180x820: no console errors, scroll, clipping or overlap; pads, slots, drag-scroll and second-finger Dash on both sides work.
  - *Balance (scripted player, 3 XP builds x 40 seeds, % winning; casual / average / sharp):* nothing 0/0/3; walls only 1/18/37; repair only 0/16/34; Pulse + HP first 10/52/74; walls + mortars 9/51/76; mixed 3/43/73; Zap Coils 25/57/88; mortars 43/83/91. Before this phase (no Gold) the same players won 0/21/58.
  - *Files touched:* `src/**`, index.html, styles.css, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. Scripted players are only a guide: they use fixed buying orders and do not kite around walls, so walls alone may be worth more or less to a person.

- **2026-12-22 / PoC Phase 4:**
  - *Planned:* Arena decision, cheaper Gold costs, Rounds 1–5 tuning, soak with Rounds 6–7, silhouettes, VFX, SFX, Safari QA.
  - *Actual:* Arena stays open for now (undecided; the four-gate and terrain-lane options can be revisited). Everything else done except real-device QA.
  - *Costs (old → new, Gold):* Repair 35 for +45 → 20 for +60. Zap Coil 90 → 55. Boom Mortar 100 → 70. Wall 30 → 20 (full repair 14 → 10). Base Max HP 55/80 → 40/60. Pulse 75/100 → 55/80.
  - *Rounds:* 1–3 unchanged. Round 4 enemy HP x1.15 → x1.0, Round 5 x1.3 → x1.1, both with slightly wider spawn spacing. Enemy counts, XP and Gold budgets unchanged. Disabled Rounds 6–7 (HP x1.25, x1.4) are in `EXTRA_ROUNDS`.
  - *Soak players* (`node tools/soak.mjs [--extra]`): **lazy** reacts every 0.55s, notices 25% of bolts, only takes nearby Gold, buys at random. **casual** 0.40s, 55%, simple buying; calibrated to the Phase 3 playtest (on that build it survived Round 3 in 86% of runs and Round 4 in 30%). **careful** 0.18s, 90%, towers first.
  - *Results (300 seeds, % winning 5 rounds / surviving all 7):* lazy 38 / 27, casual 73 / 36, careful 100 / 100. Surviving Round 3: 86 / 94 / 100.
  - *Deviations & why:* Lazy loses mostly in Rounds 4–5, not ~7. Reaching 7 would need Rounds 4–5 easy enough to remove the pressure. The careful player never loses, even at 7; earlier scripted players over-predicted, so it was not tuned against.
  - *Polish:* Distinct outlines (dart Runner, horned Crusher, barrelled round Shooter, pentagon Wall-Breaker), shared with the off-screen markers. New `enemy_spawn` and `base_low` events drive spawn rings, a low-Base alarm, a Wall-Breaker arrival growl, a heavier death sound, and bolt and mortar puffs. Pinch gesture blocked.
  - *Defaults:* Low-Base alarm at 25% HP. The soak takes its round list through `createState`, so the game never loads Rounds 6–7.
  - *Verified:* `node --check`; headless checks (spawns, auto-fire, pickups/despawn, KO, purchases, gating, low-Base alarm, round clear, restart, 7-round run, no NaN); 832 walled routes with none stuck; 2230 ground-to-ground shots with none across a wall; no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, 667x375, 375x667, 568x320, 1180x820: no errors, no target under 48px or off screen, 60 fps.
  - *Files touched:* `src/{core,data,render,audio,ui}`, src/main.js, tools/soak.mjs, index.html, README.md, CLAUDE.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. New sounds were not listened to.

- **Post-PoC: storybook diorama restyle (2026-12-22):**
  - *Actual:* Visuals only, in `src/render/` (colours in `theme.js`): baked island terrain, sculpted keep, walls, towers, hero and enemies, new coins, bolts, rings and popups. Enemy bodies are sprite-cached. Merged to `main` after the user's review.
  - *Verified:* `node --check`; headless Chromium screenshots with no page errors, about 60 fps in Round 1.
  - *Known gaps:* HUD, menus and page background (`styles.css`) still use the old dark style. South-edge enemies spawn over the cliff face. 60-enemy frame time not measured on a real device.

- **2026-12-22 / Next-version planning:**
  - *Actual:* Docs only. Recorded the direction in DESIGN.md §10 (backlog moved to §11).
  - *Files touched:* DESIGN.md, CLAUDE.md, MILESTONES.md.

- **2026-12-22 / V2 Phase 1:**
  - *Planned:* Bastion map, lane movement, walls and Wall-Breakers out, new terrain, rough tuning.
  - *Actual:* Done. Layout in `data/maps.js`; lane geometry in `core/lanes.js` (replaces wall routing). Enemies keep a place across their lane, weave, vary speed by ±10% and ease apart. Runners arrive in packs of 2-5. Attackers circle to places on the lane side of the Base.
  - *Layout:* Base (1100, 350); lanes 124 wide entering at y = 100, 350, 600; court radius 145; hero starts at (930, 350). Seven pads: (920, 232/468), (710, 225/475), (470, 225/475), (250, 475).
  - *Deviations & why:* Bottom lane at y = 600, not 610, to stay off the cliff. Near pads moved from (930, 225/480) to stay clear of the lanes. Enemy HP per round x1.0 / 1.2 / 1.3 / 1.4 / 1.6 (was 1 / 1 / 1 / 1 / 1.1): the longer single-ended path let the unchanged rounds be won 99% of the time, even by the lazy soak player. Round 4-5 Wall-Breakers replaced by Runners (XP budget unchanged). Zap Coil and Mortar unchanged.
  - *Soak (300 seeds, % winning; lazy / casual / careful):* 38 / 76 / 100. Casual filling the far pads first: 84, so massing at the meeting point is not automatically best for that player.
  - *Verified:* `node --check`; headless checks (every lane and enemy type under Defensive Pulse knockback: none off the lane, stuck or inside the Base; unlocks, all seven pads, KO, despawn, skip to win, reset, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, 568x320 with no errors.
  - *Files touched:* `src/{core,data,render,ui}`, tools/soak.mjs, index.html, DESIGN.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. In phone landscape the HUD pills overlap the top edge of the top lane. Frame time with a full swarm not measured on a device. `CLAUDE.md` still describes walls (updated in Phase 2).

- **2026-12-22 / V2 Phase 1 rework after playtest:**
  - *Planned:* Map larger than the screen, separate angled zigzag lanes, a real tower choice, and no winning from the Base.
  - *Actual:* Done. Map 2000x1500 with a following camera in both orientations and off-screen markers in landscape. Lanes enter from the top, left and bottom edges and join near the Base. Eight pads: six cover one lane, two by the Base cover two. Enemies now walk corner by corner (the old look-ahead steering could freeze on a sharp bend). Scenery scattered from a seed. Base tab is zoomed out and drags in both orientations.
  - *Tuning:* Enemy speed x1.2 (Runner 115, Crusher 48, Shooter 72) for the longer routes. Enemy HP per round x1.0 / 1.35 / 1.45 / 1.55 / 1.7.
  - *Soak (300 seeds, % winning):* lazy 21, casual 54, careful 100, camper (careful skill, never leaves the Base) 25. Building lane pads first: casual 48, camper 19.
  - *Verified:* `node --check`; headless checks (all lanes and enemy types under Pulse knockback: none off the lane, stuck or inside the Base; unlocks, purchases, KO, despawn, skip to win, reset, no NaN); Chromium touch emulation at 844x390, 390x844, 1180x820 with no errors.
  - *Files touched:* `src/{core,data,render,ui}`, tools/soak.mjs, index.html, DESIGN.md, CLAUDE.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari; scrolling and frame rate on the larger map need a device. Rounds run longer.

- **2026-12-22 / V2 Phase 1, second tuning pass:**
  - *Planned:* Early limited Base tab, towers that can't clear the Base, shorter rounds, less surplus Gold and XP.
  - *Actual:* Done. Gold opens after Round 1 with a Zap Coil on the two Base pads only; lane pads, Mortar and Base upgrades after Round 2 (separate flags in `data/unlocks.js`). Towers ignore enemies inside the court. Zap Coil 55 → 30 Gold so it is affordable from Round 1's drops. Spawning ends by about 30s, with fewer enemies; Crusher speed 48 → 56. Enemy HP x1.0 / 1.25 / 1.35 / 1.35 / 1.45. FPS readout added to the dev drawer.
  - *Soak (300 seeds):* casual rounds last about 34 / 51 / 57 / 58 / 62s (careful player before this change: 38-90s). Win %: lazy 22, casual 45, careful 100, camper 21.
  - *Verified:* `node --check`; headless checks (lanes, unlocks and locks, court rule for both towers, purchases, KO, despawn, restart, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, 1180x820.
  - *Device checks / known gaps:* Not run on real iOS Safari.

- **2026-12-23 / V2 Phase 2:**
  - *Planned:* Barricades, a slowing tower, Wall-Breakers back, CLAUDE.md wall rules replaced. Behaviour, type, unlocks and prices agreed with the user first.
  - *Actual:* Done. Barricade (25 Gold, 150 HP, full repair 12) before Round 3; Tar Pot (50 Gold, lane pads only, 55% speed, 3s puddle every 4s) before Round 4; Wall-Breakers in Rounds 4-5. New `core/barricades.js`.
  - *Chosen values:* Slow zone 110px of lane; wear per crossing 3 Runner, 4 Shooter, 25 Crusher; breaker bite 20 per 1.2s (about 9s alone). A crossing adds about 1.3s (Runner), 1.2s (Crusher), 2.5s (Shooter). Round 4: 6 Runners became 2 Wall-Breakers; Round 5: 9 became 3 (XP unchanged).
  - *Fixed:* A slowed enemy (Frost Ring was enough, before this phase) could wedge for good on the sharp first bend of the bottom lane. Lane-edge correction no longer pulls a body back to a stretch it has left.
  - *Soak (300 seeds, % winning; lazy / casual / careful / camper):* 12 / 35 / 100 / 18 (before this phase 22 / 45 / 100 / 21). Without buying barricades or tar: 22 / 35 / 100 / 18, so the drop for casual comes from Wall-Breakers, and the scripted players gain nothing from the two new defences. Their fixed buying habits are a weak test of them.
  - *Verified:* `node --check`; headless checks (every lane, enemy type and lane position with barricades, tar, chill and Pulse knockback: none off the lane or stuck; 7560 lone slowed walks all arrive; unlocks, purchases, repair price, tar on Base pads refused, breaker breaks a barricade, restart); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, 568x320 buying both by tap, no errors.
  - *Files touched:* `src/{core,data,render,audio,ui}`, tools/soak.mjs, index.html, CLAUDE.md, DESIGN.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. New sounds not listened to. Tar slows only movement, not attack speed. Barricade strength needs a human read.

- **2026-12-23 / V2 Phase 3:**
  - *Planned:* One upgrade per tower, support hero shop, Gold and XP shift, restricted Base pads. All four agreed with the user before building.
  - *Actual:* Done. Towers bank their own kills' Gold; Gold per kill up (Runner 3, Shooter 5, Crusher 8, Wall-Breaker 7); XP income unchanged and ranks cheaper. Ember Burst and Chain Arc replaced by Overcharge and Target Mark.
  - *Chosen values:* Zap 12 damage / 0.95s / range 200, upgrade (45 Gold) 18 / 0.75s / 230. Mortar 30 damage, upgrade (60) 52 with radius 95. Tar upgrade (45): radius 75, 4.5s puddle, +35% damage. Blaster damage 10 / 11 / 13. Overcharge +30 / 45 / 60% within 220 / 250 / 290. Mark +25 / 40 / 60% for 3s.
  - *Deviations & why:* Towers ended up stronger than proposed (Zap base 12, not 8; Mortar 30, not 22): at the proposed values they did only about half the damage in Rounds 4-5. Enemy HP in Rounds 3-5 is x1.45 / 1.5 / 1.65 (was 1.35 / 1.35 / 1.45) to hold difficulty.
  - *Soak (60 seeds, % winning; lazy / casual / careful / camper):* 13 / 35 / 100 / 23 (before: 12 / 38 / 100 / 25). Tower share of damage in Rounds 3 / 4 / 5: careful 52 / 54 / 57, camper 52 / 67 / 76, against at most 25 in Round 5 before. Without upgrades casual wins 28; barricades and tar still show no gain for the scripted players. With Rounds 6-7 enabled, careful wins 95.
  - *Verified:* `node --check`; headless checks (Base pad limits, upgrade gating, tower kills bank and others drop, mark and tar damage, Overcharge rate and KO, restart; 1512 lone walks with barricades, upgraded tar and Frost chill, plus crowded Rounds 1-5 with Pulse: none stuck or off its lane, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 568x320, 390x844 buying by tap, no errors.
  - *Files touched:* `src/{core,data,render,audio,ui}`, tools/soak.mjs, index.html, CLAUDE.md, DESIGN.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. The careful player still never loses the 5 rounds. Soak players use Overcharge crudely, so its value needs a human read.

- **2026-12-23 / V2 Phase 4:**
  - *Planned:* Replace the fixed XP shop with a random store (rules and 16 items agreed with the user), retune towers only if needed, soak players that shop in it.
  - *Actual:* Done. Pool in `data/shop.js`; store in `core/store.js`; item stats in `core/items.js`. Ember Burst and Chain Arc restored. No tower, enemy or round numbers changed. Balance tuning was stopped at the user's request, to be resumed after a playtest.
  - *Chosen values:* Prices and stack limits are in the DESIGN.md §10 table. Ember 5 / 8 / 12 damage and Chain Arc 5 / 7 / 10 (both lower than before Phase 3). Courier: 100px, 3 shots 0.15s apart, each tower again after 6s. Tar Trail: 55% speed puddles, radius 42, 3s. Prospector grab 22 → 40 → 58. Field Medic 5 / 10 / 15 HP per 5 coins. Target Mark now applies from every hero hit, not only the Blaster. The Twin Blaster's second bolt flies past other enemies to its target.
  - *Soak (% winning, lazy / casual / careful / camper):* 60 seeds 7 / 37 / 98 / 43; 300 seeds 14 / 37 / 98 / 37. Phase 3 build: 60 seeds 13 / 35 / 100 / 23; 300 seeds 7 / 36 / 99 / 33. Tower share of damage in Rounds 3 / 4 / 5, careful: 42 / 48 / 46 (Phase 3: 52 / 55 / 57). Median 7-8 purchases in a full run.
  - *Single items (100 seeds, before the Twin Blaster fix):* given free at the start, Twin Blaster, Chain Arc and Prospector (at its earlier, wider grab) helped most; Foreman hurt badly (casual 39 → 8, camper 29 → 1). Bought at its price, no item raised casual by more than 13 points. Pairs were not checked.
  - *Verified:* `node --check`; headless checks (offers, first-store weapon, reroll price and reset, every item's price and stack limit, item effects, restart; 180 lone slowed walks and 12 crowded 5-round runs: none stuck or off its lane, no NaN); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 667x375, 375x667, 568x320, 320x568, 844x390, 390x844, 1180x820 buying and rerolling by tap: no errors, clipping or overlap.
  - *Files touched:* `src/{core,data,render,audio,ui}`, styles.css, index.html, tools/soak.mjs, CLAUDE.md, DESIGN.md, MILESTONES.md.
  - *Device checks / known gaps:* Not run on real iOS Safari. New sounds not listened to. Scripted players use Courier, Overcharge and Foreman crudely.
- **2026-12-23 / Storybook UI restyle (branch `style/storybook-diorama`):**
  - *Planned:* Restyle every DOM screen to match the diorama canvas. UI files and index.html only.
  - *Actual:* Done. Branch first fast-forwarded to `main`, so the current random store is what got styled. Cream tactile controls, inline SVG icons (`ui/icons.js`), tinted card bands and stack sockets, live island behind title, store and end screens.
  - *Deviations & why:* Thumbstick unchanged (drawn in `render/scene.js`, out of scope). No rotate hint exists (portrait is playable). `bump-version.mjs` not run because it rewrites imports in `core/`, `data/` and `render/`; run it before merging.
  - *Verified:* `node --check`; Chromium touch emulation at 844x390, 667x375, 568x320, 390x844, 320x568, 1180x820, title through win screen: no errors, clipping or overlap.
  - *Device checks / known gaps:* Not run on real iOS Safari. Frame rate with the backdrop blur not measured on a device. Defeat screen not captured (same layout as the win screen).

- **2026-12-23 / Outposts and hero support planning:**
  - *Actual:* Docs only. Recorded the direction in DESIGN.md §10; added V2 Phases 5-6 and moved the 10-round run and UI QA to Phases 7-8.
  - *Files touched:* DESIGN.md, MILESTONES.md.

- **2026-12-23 / V2 Phase 5:**
  - *Planned:* Outposts replacing barricades, coins kept until a countdown, lane preview, towers-only soak player.
  - *Actual:* Done. New `core/outposts.js` and `core/slows.js`; `render/outposts.js`. The preview is exact: each round's arrivals now come from their own seeded stream. Off-screen marker for an outpost under attack. Build view zoomed out so all three lanes show.
  - *Chosen values:* Outpost 200 HP, 12 Gold a round, 15 to rebuild, restored free if it survives. Outposts and lane pads unlock before Round 2 (lane pads were Round 3). Countdown 6s. Wall-Breakers do 20 per hit.
  - *Soak (60 seeds, % winning; lazy / casual / careful / camper):* 32 / 50 / 100 / 3 (Phase 4: 7 / 37 / 98 / 43). Towers alone (hero sits out after Round 1) lose in Round 2 every time.
  - *Known gaps:* Not tuned. The careful player never loses Base HP, so it is still too easy for good play, while towers alone are far weaker than "just short". Not run on real iOS Safari; new marks and sounds not checked on a device.
  - *Verified:* `node --check`; headless checks (every lane and enemy type, alone and in crowds, with outposts standing and fallen and tar: none off the lane or stuck; pay, restore, rebuild, countdown, preview matches arrivals, restart); no DOM/Canvas/Audio in `core/`; Chromium touch emulation at 844x390, 390x844, no errors.
  - *Files touched:* `src/{core,data,render,audio,ui}`, tools/soak.mjs, index.html, CLAUDE.md, DESIGN.md, MILESTONES.md.

- **2026-12-23 / Bomb Test:**
  - *Planned:* A small playable trial of a skill-based hero action.
  - *Actual:* Done. `bomb.html`, `bombMain.js`, `data/bombTest.js`, `core/bombSim.js`, `render/bombScene.js`, `input/bombInput.js`; a title-screen button. The main game's rules are unchanged. Landscape only.
  - *Chosen values:* Throw range 320, 0.55s flight, blast 80 (direct 30), 24 damage (x2 direct), knockback 60, 3 charges at 1.5s each, half speed for up to 1.5s while aiming.
  - *Simulation:* Without bombs, three tower setups all lose Wave 1. Scripted throwers (sloppy and accurate) win all three; base HP left depends on placement.
  - *Verified:* `node --check`; headless runs (no NaN, all waves end); Chromium touch emulation at 844x390, two fingers, no errors. Not run on real iOS Safari.

## Playtest & Tuning Log
*(Latest entry is at the end.)*
*(After each playtest: date, device, what felt off, what changed.)*

- **Date / Device:**
  - *Felt:* ...
  - *Tuned:* ...

- **2026-12-22 / iPhone, landscape (Phase 1 build):**
  - *Felt:* Plays much better than v1 and feels good. Lost at the end of Round 3 because there were no upgrades.
  - *Tuned:* Phase 2 XP shop, aimed at making Round 3 winnable but not trivial with sensible purchases.

- **2026-12-22 / Phase 2 build:**
  - *Felt:* Beat all 5 rounds. Off-screen arrows should summarize, not show every enemy. DASH on the right is awkward for right-handed players, who reach for it with the left hand.
  - *Tuned:* Summary arrows and an action-side setting. Difficulty left for Phase 4.

- **2026-12-22 / iPhone (Phase 3 build):**
  - *Felt:* Died in Round 4. Some Gold costs should be lower, especially Base repair. Getting more than one tower seems important, so it should be realistically affordable. May want to reconsider the arena: enemies swarming any path vs. guided by the environment, as in Thronefall.
  - *Tuned:* Phase 4 cost cuts and Rounds 4–5 easing. Arena kept open for now, decision still pending.

- **2026-12-22 / Phase 4 build:**
  - *Felt:* Won all 5 rounds. Repaired the Base once, with one Zap Coil and one Boom Mortar. Wants towers to matter more, with the hero as their aide after the early rounds (see Direction After the PoC).
  - *Tuned:* Nothing. PoC phases closed; UI refinement is next.

- **2026-12-22 / V2 Phase 1 build:**
  - *Felt:* The hero can still sit by the Base; lanes are so close that the hero and one tower each cover two. Lanes are just three straight lines. The map need not fit one landscape screen.
  - *Tuned:* See the V2 Phase 1 rework entry.

- **2026-12-22 / Bastion rework build (device):**
  - *Felt:* Scrolling and indicators are great; frame rate good. Went straight for a Base pad. Rounds feel long; after Round 4 too much Gold and XP, ready for the next challenge 60-70% of the way through.
  - *Tuned:* See the second tuning pass entry. Winnability was not the focus.

- **2026-12-23 / Second tuning pass (device):**
  - *Felt:* The early Zap Coil being an automatic buy is fine as a tutorial step. The two closest pads may still be overpowered; fine for now, to be thought through separately. Round length is much better.
  - *Tuned:* Nothing. XP balance waits for the Phase 3 hero shop rework.

- **2026-12-23 / V2 Phase 2 build (device):**
  - *Felt:* All feels pretty good to play. No other immediate feedback.
  - *Tuned:* Nothing.

- **2026-12-23 / V2 Phase 3 build:**
  - *Felt:* The hero's upgrade choices are too obvious: no reason to take flight speed or gold pickup while damage is on offer. Towers will be hard to balance until this is reworked. Wants a different build each run.
  - *Tuned:* Nothing. Decided on a refreshing store (new V2 Phase 4).

- **2026-12-23 / V2 Phase 4 build:**
  - *Felt:* Visuals look good and smooth, and the skills on sale make sense. Still a little too easy and predictable: converging lanes make staying near the Base tempting, especially with Courier. Wants a Steam-game feel on iPhone/iPad.
  - *Tuned:* Nothing. Planned outposts and hero support (V2 Phases 5-6).
