# Cape Watch (PoC) — Game Design Brief

> **Working title:** Cape Watch (placeholder)
> **Genre:** 2D top-down solo-hero base defense: auto-fire combat, between-round spending, a few fixed towers and walls
> **Platform:** iPhone/iPad Safari first (landscape touch), desktop keyboard/mouse fallback
> **Visuals:** Clean, high-contrast minimal geometric placeholders. Art direction stays open until after the PoC.
> **Previous build:** v1 (lanes, 3-card picks, comic art) is retired. It lives in git at commit `8254693`.

Numbers below are **starting values**. They live in `src/data/` and are tuned by playtest.
Items marked **(default)** were not in the brief; they are filled in so building can proceed, and can be changed.

---

## 1. Pitch & Core Loop
A lone flying hero defends a central **Base** (HP pool) against waves arriving from all edges.

1. **Round (combat):** enemies spawn around the perimeter and converge on the Base. The hero flies, auto-fires, dodges bolts and grabs Gold before it vanishes.
2. **Between rounds:** all spending happens here. **No mid-round upgrade pop-ups.** No countdown; tap **NEXT ROUND** when ready.
3. **Win:** clear Round 5. **Defeat:** Base HP reaches 0. Hero KO is never an instant defeat.

A round ends when every enemy has spawned and is gone **and** no Gold is left on the ground (collected or despawned), so the last kill's Gold is never lost **(default)**. Enemy bolts are cleared at round end.

## 2. Arena & Controls
- Logical arena `1200 × 700`, Base at center `(600, 350)`, hero and enemies clamped inside it.
- **Touch:** floating virtual thumbstick; every button `>= 48×48 px`. **Desktop:** WASD / Arrows, mouse for buttons.
- **Auto-aim / auto-fire:** each power targets the **closest enemy inside its own range**. Some powers are radial pulses around the hero.
- **No starting dash.** Air Dash/Boost is bought in the XP shop; its button appears only once owned (`Space` / `Shift` on desktop).
- Landscape is the design and tuning target. Portrait must not break (follow camera), but is not tuned **(default)**.

## 3. Hero, Base & Death Penalty
- At **0 HP** the hero is KO'd for **~7s** of dead air. Enemies keep damaging the Base unopposed (towers, once built, keep firing).
- The hero revives next to the Base at **~50% HP** with ~1.5s of invulnerability **(default)**.
- The KO removes **30% of unspent XP** (rounded down), once, at the moment of KO. **Gold is untouched.**
- While KO'd the hero cannot be targeted or collect Gold.
- If the round ends during a KO, the hero starts the next round revived **(default)**.

## 4. Two Currencies
| | XP | Gold |
| :--- | :--- | :--- |
| Source | Auto-awarded on any kill (hero or tower) | Physical drops from kills |
| Spent on | Hero (powers, traits) | Base, towers, walls |
| Risk | 30% of unspent lost on KO | Drop despawns if not collected |

Enemies that reach the Base give neither.

**Gold drops:** tight pickup radius (nearly touching), despawn after **~5.5s**, blink during the last **~2s**. Gold drops from Round 1 so players practice risky pickups; it banks until spending unlocks.

## 5. Hero XP Shop (unlocks after Round 1)
Non-random, à la carte. **2 compact rows, 8 items, Ranks 1–3, no respecs.** All owned powers fire at once.

| Row | Item | Rank 0 → 3 |
| :--- | :--- | :--- |
| Powers | **Blaster** (owned at Rank 1) | Single bolts; R2–R3 damage / fire rate |
| Powers | **Ember Burst** | Splash + burn; good vs clumps |
| Powers | **Frost Ring** | Radial hero pulse that chills/slows; buys time |
| Powers | **Chain Arc** | Zap that jumps between enemies; good vs spread packs |
| Traits | **Max HP** | More hero HP |
| Traits | **Gold Magnet** | Wider pickup radius |
| Traits | **Move Speed** | Faster flight |
| Traits | **Air Dash/Boost** | Starts locked. R1 dash; R2 shorter cooldown; R3 brief invulnerability during dash **(default)** |

**Cost curve (XP):** Rank 1 **20–30** (cheap utility, modest DPS so enemies don't melt) · Rank 2 **55–70** · Rank 3 **110–130** (real power spikes).

**Budget hypothesis (default):** about 40 / 70 / 110 / 160 XP earned in Rounds 1–4 (~380 total) against ~1,600 to max everything, so choices matter.

## 6. Gold Spending (unlocks after Round 2)

### Base
- **Repair HP**
- **Max HP**
- **Defensive Pulse:** radial pushback + damage around the Base. Fires automatically when an enemy is inside its radius and the cooldown is ready **(default)**.

### Towers (two types only, on fixed pads)
- **Zap Coil:** basic single-target.
- **Boom Mortar:** lobbed AoE blast.

### Walls (fixed choke-point slots only)
- A built wall **splits an incoming stream into two paths around it**. Walls never seal an approach: with every slot filled, every spawn point still has a walkable route to the Base.
- The **hero flies over** walls. Hero shots, tower shots and enemy bolts pass over them too **(default)**.
- **Normal enemies detour** and never damage walls. Only **Wall-Breakers** attack a wall in their path.
- A surviving wall returns to full HP at the next round; a destroyed one must be bought again **(default)**, so walls are not a repair chore.

## 7. Enemies (perimeter spawns, multi-direction)
| Role | Feel | Priority tradeoff |
| :--- | :--- | :--- |
| **Runner** | Fast, low HP, low Base damage | Arrives soon |
| **Crusher** | Slow, high HP, high Base damage | Must die before it arrives |
| **Shooter** | Stops at range, fires slow, readable bolts/orbs | Pressures the hero's position |
| **Wall-Breaker** | Attacks walls in its path; otherwise walks to the Base | Protects your layout |

- An enemy that reaches the Base deals its damage once and is removed **(default)**.
- Shooters fire at the hero when in range, otherwise at the Base (also during a KO) **(default)**.
- Bolts are high-contrast and slow enough to dodge. Pre-shot laser telegraphs are post-PoC.

## 8. Rollout (data-driven)
Unlocks are flags in `src/data/`, never `if (round === 1)` checks in logic or rendering.

| Round | New for the player | Shown |
| :--- | :--- | :--- |
| 1 | Solo combat: move, auto-fire, dodge, grab Gold | No shops, no pads, no wall slots |
| Before 2 | **XP shop** | Still no pads or wall slots |
| Before 3 | **Gold spending:** Base, towers, walls | Pads, wall slots, Gold shop |
| 4–5 | Escalation; Wall-Breakers join | Everything |

## 9. Run Length & Difficulty
- **5 rounds.** The round schema takes 7–10+ without code changes.
- Rounds 1–2 teach. Rounds 3–5 are challenging and punish sloppy play without unfair wipes.
- **Slope target:** a player who isn't trying or spending smartly would probably lose around **Round 7** once Rounds 6–7 are enabled. Rounds 6–7 exist only as disabled data for checking this.

## 10. Post-PoC Backlog (do not build)
Frost Emitter · Rounds 6–10+ · respecs · pre-shot laser telegraphs · extra towers and powers · full art pass · multiple maps · difficulty presets
