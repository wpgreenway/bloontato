# Cape Watch — PoC Milestones

Execute **one phase per session**. Stop after verification so it can be playtested on iPhone/iPad before moving on.
v1 (Phases 1–5) is retired; its plan and logs are in git at commit `8254693`.

---

## PoC Phase 1 — Clean Modular Core & Round 1 Solo Loop
**Status:** Not started

- [ ] Tag the v1 commit `8254693` as `legacy-v1` before replacing code.
- [ ] Reuse verified utilities (thumbstick, synth, dev drawer shell, storage wrappers, RNG, DPR/dt loop, touch-lock and safe-area CSS).
- [ ] Wire the `src/core/` skeleton and the frame-event contract; remove retired v1 files.
- [ ] Minimal high-contrast Canvas renderer (geometric placeholders).
- [ ] Central Base, flying hero, range-limited auto-fire (Blaster).
- [ ] Runner and Crusher enemies (melee), plus a few Shooters with dodge-able bolts in Round 1, spawning from the edges.
- [ ] Enemies at the Base keep attacking until killed, spread around it; only bolts can hurt the hero.
- [ ] Portrait: scrolling camera that follows the hero, with off-screen threat indicators.
- [ ] Gold drops: tight pickup radius, ~5.5s despawn, blink. XP auto-award.
- [ ] Hero KO: ~7s dead air, revive at 50%, lose 30% unspent XP.
- [ ] Rounds 1→5 stubbed in data with a plain NEXT ROUND screen, Win/Defeat, clean Restart.
- [ ] Dev Drawer: +XP, +Gold, Skip Round, Kill Hero (same penalty path as a real KO).

**Playtest gate:** Is dodging while grabbing Gold fun in Round 1? Are bolts readable on a phone? Does a KO sting without feeling unfair?

## PoC Phase 2 — À La Carte XP Shop (unlocks after Round 1)
**Status:** Not started

- [ ] 2-row, 8-item between-round shop from data tables; Ranks 1–3, no respecs.
- [ ] Powers: Blaster R2–R3, Ember Burst, Frost Ring, Chain Arc.
- [ ] Traits: Max HP, Gold Magnet, Move Speed, Air Dash/Boost (locked at Rank 0; button appears once owned).
- [ ] Cheap Rank 1 (20–30) vs pricier Rank 2 (55–70) and Rank 3 (110–130).
- [ ] Compact landscape layout, `>=48px` targets, fits a small iPhone without scrolling.
- [ ] Unlock gating comes from data.

**Playtest gate:** Do purchases feel different? Can you read and buy quickly on a phone? Does anything make enemies melt?

## PoC Phase 3 — Gold Economy, Walls, 2 Towers & Base Upgrades (unlocks after Round 2)
**Status:** Not started

- [ ] Base Repair, Max HP, cooldown Defensive Pulse.
- [ ] Fixed tower pads: Zap Coil and Boom Mortar only.
- [ ] Fixed choke-point wall slots with two authored detour points each; streams split into two paths.
- [ ] Hero flies over walls; only Wall-Breakers damage them.
- [ ] Wall damage carries over; cheap Gold repair between rounds; destroyed walls are rebought.
- [ ] Walls block ground-to-ground shots (Shooter to Base, Zap Coil); air shots and Mortar pass over.
- [ ] Portrait: drag to scroll between rounds to reach pads and wall slots.
- [ ] Headless routing check: every slot combination, every edge, every enemy size reaches the Base.
- [ ] Pads and slots stay hidden until Gold spending unlocks.

**Playtest gate:** Is the split visible and useful? Any stuck or jittering enemies? Is Gold vs risk a real choice?

## PoC Phase 4 — 5-Round Pacing, Tuning & Polish
**Status:** Not started

- [ ] Tune Rounds 1–5: teach in 1–2, pressure in 3–5, no unfair wipes.
- [ ] Headless soak with a defined "lazy player" policy and Rounds 6–7 enabled from data; record where it loses (target ~Round 7). A guide only, confirmed by human play.
- [ ] Crisp silhouettes, VFX and SFX driven by core event records.
- [ ] iPhone/iPad Safari QA: sound unlock, Silent switch, safe areas, 60 fps, touch targets.

**Playtest gate:** Full 5-round run on a real device; a careful player can win, a careless one struggles from Round 3.

---

## Post-PoC Backlog (do not build)
Frost Emitter · Rounds 6–10+ · respecs · pre-shot laser telegraphs · extra towers and powers · full art pass · multiple maps · difficulty presets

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

## Playtest & Tuning Log
*(After each playtest: date, device, what felt off, what changed.)*

- **Date / Device:**
  - *Felt:* ...
  - *Tuned:* ...
