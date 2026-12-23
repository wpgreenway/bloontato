# Cape Watch (PoC) — Game Design Brief

> **Working title:** Cape Watch (placeholder)
> **Genre:** 2D top-down solo-hero base defense: auto-fire combat, between-round spending, a few fixed towers and walls
> **Platform:** iPhone/iPad Safari first (landscape touch), desktop keyboard/mouse fallback
> **Visuals:** The arena uses a storybook-diorama style; HUD and menus still use the earlier dark style. Final theme is open (§10).
> **Status:** §1–9 describe the PoC as built. §10 is the agreed direction for the next version and replaces §1–9 where they differ.
> **Previous build:** v1 (lanes, 3-card picks, comic art) is retired. It lives in git at commit `8254693`.

Numbers below are **starting values**. They live in `src/data/` and are tuned by playtest.
Items marked **(default)** were not in the brief; they are filled in so building can proceed, and can be changed.

---

## 1. Pitch & Core Loop
A lone flying hero defends a central **Base** (HP pool) against waves arriving from all edges.

1. **Round (combat):** enemies spawn around the perimeter and converge on the Base. The hero flies, auto-fires, dodges bolts and grabs Gold before it vanishes.
2. **Between rounds:** all spending happens here. **No mid-round upgrade pop-ups.** No countdown; tap **NEXT ROUND** when ready.
3. **Win:** clear Round 5. **Defeat:** Base HP reaches 0. Hero KO is never an instant defeat.

A round ends when every enemy has spawned and been killed **and** no Gold is left on the ground (collected or despawned), so the last kill's Gold is never lost **(default)**. Enemy bolts are cleared at round end.

## 2. Arena & Controls
- Logical arena `1200 × 700`, Base at center `(600, 350)`, hero and enemies clamped inside it.
- **Touch:** floating virtual thumbstick; every button `>= 48×48 px`. **Desktop:** WASD / Arrows, mouse for buttons.
- **Auto-aim / auto-fire:** each power targets the **closest enemy inside its own range**. Some powers are radial pulses around the hero.
- **No starting dash.** Air Dash is bought in the hero store (§10); its button appears only once owned (`Space` / `Shift` on desktop). A remembered setting puts the action buttons on the left or right.
- Landscape is the main tuning target. **Portrait is supported with a scrollable map:** the camera follows the hero during a round; between rounds, drag to scroll to pads and wall slots. Off-screen threats and Base damage need edge indicators **(default)**. Threat indicators summarize (at most one per screen side, with a count and the types present), never one per enemy.

## 3. Hero, Base & Death Penalty
- The hero **flies**, so melee enemies cannot hurt them. Only ranged attacks damage the hero.
- At **0 HP** the hero is KO'd for **~7s** of dead air. Enemies keep damaging the Base unopposed (towers, once built, keep firing).
- The hero revives next to the Base at **~50% HP** with ~1.5s of invulnerability **(default)**.
- The KO removes **30% of unspent XP** (rounded down), once, at the moment of KO. **Gold is untouched.**
- While KO'd the hero cannot be targeted or collect Gold.
- If the round ends during a KO, the hero starts the next round revived **(default)**.

## 4. Two Currencies
| | XP | Gold |
| :--- | :--- | :--- |
| Source | Auto-awarded on any kill (hero or tower) | Physical drops from kills |
| Spent on | Hero (store items) | Base, towers, walls |
| Risk | 30% of unspent lost on KO | Drop despawns if not collected |

Enemies give XP and Gold only when killed, including those attacking the Base.

**Gold drops:** tight pickup radius (nearly touching), despawn after **~5.5s**, blink during the last **~2s**. Gold drops from Round 1 so players practice risky pickups; it banks until spending unlocks.

## 5. Hero Store (unlocks after Round 1)
The PoC's fixed, non-random XP shop (8 items, Ranks 1–3) was replaced by a random store in V2 Phase 4; see §10.

## 6. Gold Spending (unlocks after Round 2)

### Base
- **Repair HP**
- **Max HP**
- **Defensive Pulse:** radial pushback + damage around the Base. Fires automatically when an enemy is inside its radius and the cooldown is ready. Walls don't block it **(default)**.

### Towers (two types only, on fixed pads)
- **Zap Coil:** basic single-target. Ground-to-ground, so **walls block it**.
- **Boom Mortar:** AoE blast; lobbed, so it **arcs over walls** **(default)**.

### Walls (fixed choke-point slots only)
- A built wall **splits an incoming stream into two paths around it**. Walls never seal an approach: with every slot filled, every spawn point still has a walkable route to the Base.
- The **hero flies over** walls.
- **Air-to-ground and ground-to-air shots pass over walls:** hero shots at enemies, and enemy bolts aimed at the hero.
- **Ground-to-ground shots are blocked by walls:** e.g. a Shooter within range of the Base but with a wall in between cannot fire at it. It keeps moving until it has a clear line.
- **Normal enemies detour** and never damage walls. Only **Wall-Breakers** attack a wall in their path.
- Damage to a surviving wall **carries over**. Between rounds it can be **repaired for a small amount of Gold**, competing with new purchases. A destroyed wall must be bought again at full price.

## 7. Enemies (perimeter spawns, multi-direction)
| Role | Feel | Priority tradeoff |
| :--- | :--- | :--- |
| **Runner** | Melee. Fast, low HP, low Base damage | Arrives soon |
| **Crusher** | Melee. Slow, high HP, high Base damage | Must die before it arrives |
| **Shooter** | Stops at range, fires slow, readable bolts/orbs | Pressures the hero's position |
| **Wall-Breaker** | Melee. Attacks walls in its path; otherwise walks to the Base | Protects your layout |

- An enemy that reaches the Base **stays and keeps attacking** (damage per hit on an attack interval) until it is killed. Attackers spread around the Base rather than stacking **(default)**.
- **Melee** enemies only attack the Base (Wall-Breakers also walls); they cannot reach the flying hero.
- **Shooters** fire at the hero when in range, otherwise at the Base (also during a KO) if in range with a clear line.
- A bolt damages only what it was aimed at, so a missed shot at the hero never hurts the Base **(default)**.
- Bolts are high-contrast and slow enough to dodge. Pre-shot laser telegraphs are post-PoC.

## 8. Rollout (data-driven)
Unlocks are flags in `src/data/`, never `if (round === 1)` checks in logic or rendering.

| Round | New for the player | Shown |
| :--- | :--- | :--- |
| 1 | Solo combat: move, auto-fire, dodge a few Shooters' bolts, grab Gold | No shops, no pads, no wall slots |
| Before 2 | **Hero store** | Still no pads or wall slots |
| Before 3 | **Gold spending:** Base, towers, walls | Pads, wall slots, Gold shop |
| 4–5 | Escalation; Wall-Breakers join | Everything |

## 9. Run Length & Difficulty
- **5 rounds.** The round schema takes 7–10+ without code changes.
- Rounds 1–2 teach. Rounds 3–5 are challenging and punish sloppy play without unfair wipes.
- **Slope target:** a player who isn't trying or spending smartly would probably lose around **Round 7** once Rounds 6–7 are enabled. Rounds 6–7 exist only as disabled data for checking this.

## 10. Next Version Direction (agreed 2026-12-22)
Phased in `MILESTONES.md`. Built so far: the Bastion map and lane movement (walls removed), barricades, the slowing tower, tower upgrades and the hero store.

The core loop is strong. The gaps are a map that isn't engaging and no progression past Round 5.

- **Towers lead.** After the early rounds the hero aids the towers, not the other way round.
- **Looser lanes, still a swarm.** Set approach lanes with freedom inside them, as in Thronefall. Enemies should not file along a narrow Bloons-style track.
- **The Base can move.** A map may put it off centre, e.g. fortified at the far right, defending several lanes from the left with real vertical spread.
- **Barricades replace walls.** They slow ground enemies without stopping them (crossed iron bars or wooden stakes). They are breakable: they take damage as enemies push through and can be repaired with Gold between rounds.
- **Towers:** three types to start: Zap Coil (one target), Boom Mortar (area blast) and the Tar Pot (leaves a slowing puddle, no damage). Later, more are unlocked through play and each gets a deeper upgrade tree.
- **Run length:** about 10 rounds per map.
- **Deferred:** tower unlocks and endless mode.

**First new map: the Bastion (revised after the first playtest; layout lives in `src/data/maps.js`)**
- The map is 2000×1500, larger than the screen. The camera follows the hero in landscape and portrait; between rounds, drag to look around.
- Base near the right edge. Three lanes enter from separate places (top edge, left edge, bottom edge), zigzag at angles, and join only close to the Base. Ground enemies stay in the lanes.
- Eight tower spots. Six cover one lane each, well out along it, and thin it early. Two just outside the court cover two lanes each, but only once enemies are nearly at the Base. Those two take only a basic Zap Coil and are never upgraded.
- One barricade spot per lane, about halfway. A barricade slows enemies to 40% speed as they cross it (Crushers only to 60%) and each crossing wears it, Crushers far more than the rest. Wall-Breakers stop and break it. It can be repaired between rounds; a destroyed one is bought again.
- The Boom Mortar and Tar Pot go on lane spots only.
- Slows never stack: the strongest applies.
- Barricades unlock with the lane spots; the Tar Pot and Wall-Breakers one round later.
- Gold spending starts after Round 1 with only a Zap Coil on the two spots by the Base. Lane spots, the Mortar, barricades and Base upgrades follow after Round 2.
- Towers never hit enemies inside the court. Anything that gets that far is the hero's job.
- Rounds are short: spawning ends by about 30s.
- Main decision: thin certain lanes early, or catch more of them late where they converge. The hero can't hold everything from the Base and has to fly out.

**Towers lead (replaces the hero shop in §5 and the tower list in §6; numbers in `src/data/`)**
- Each tower has one upgrade, bought with Gold on a lane spot after Round 2: Zap Coil hits harder, faster and farther; Boom Mortar has a much bigger blast; an upgraded Tar Pot's puddle is larger, lasts longer and makes enemies in it take 35% more damage.
- A tower's killing blow banks the Gold at once. Hero and Defensive Pulse kills still drop coins to fetch.
- Rounds 1–2 are hero-led. By Rounds 4–5 towers should do most of the damage, and where the hero flies (which tower to boost, whom to mark, what leaked into the court) should still decide the result.

**Hero store (built 2026-12-23; replaces the fixed hero shop; pool and numbers in `src/data/shop.js`, `powers.js`, `traits.js`)**

Why: in the fixed shop the best buys were obvious. Each run should build differently.

- Each break shows 4 different items. Buy any you can afford, with XP. No locking, no selling.
- Reroll costs 5 XP, rising by 5 each time within the same break.
- Items cost 25 / 45 / 70 XP by strength, aiming at about 8 purchases a run. Every level of a stacking item costs the same. XP income is unchanged.
- Some items stack up to 3 times; maxed items stop being offered. The first store of a run has at least one weapon.
- The Blaster is owned from the start and has no upgrades of its own.

| Kind | Item | XP | Stacks | Effect |
| :--- | :--- | :--- | :--- | :--- |
| Weapon | Heavy Rounds | 45 | 3 | Blaster +50% damage, fires 20% slower |
| Weapon | Twin Blaster | 70 | 1 | Also shoots a second enemy at 60% damage |
| Weapon | Ember Burst | 70 | 3 | Fireball: splash and burn |
| Weapon | Chain Arc | 45 | 3 | Zap that jumps between enemies |
| Weapon | Frost Ring | 25 | 3 | Slows enemies around the hero |
| Tower | Overcharge | 45 | 3 | Towers near the hero fire 30 / 45 / 60% faster |
| Tower | Target Mark | 25 | 3 | Enemies the hero hits take +25 / 40 / 60% tower damage |
| Tower | Foreman | 25 | 1 | All towers +20% damage, hero damage -30% |
| Tower | Courier | 45 | 1 | Fly 25% faster; flying up to a tower makes it fire 3 extra shots (each tower again after 6s) |
| Movement | Air Dash | 25 | 3 | DASH button; shorter cooldown; then invulnerable while dashing |
| Movement | Tar Trail | 25 | 1 | Dash leaves a slowing puddle; offered only once Dash is owned |
| Survival | Glass Cape | 45 | 1 | Hero damage +40%, max HP -4 |
| Survival | Armour | 25 | 2 | +6 HP, fly 10% slower |
| Survival | Second Wind | 25 | 1 | KO time halved, no XP lost |
| Economy | Prospector | 45 | 2 | Wider grab; collected coins worth 50 / 100% more (not tower kills) |
| Economy | Field Medic | 25 | 3 | Every 5 coins collected repairs the Base 5 / 10 / 15 HP |

**Outposts and hero support (agreed 2026-12-23; outposts, coins and preview built, the rest not; replaces barricades, and the Gold despawn in §4)**

Why: the lanes meet at the Base, so staying home is the best play, and each round asks the same question.

- **Planning comes first.** Towers are the primary damage and the hero is real-time support. Target: each round is just a little too hard for towers alone.
- **One outpost per lane**, part way out. While it stands, enemies stop to attack it, and it pays Gold at round end. Once it falls, enemies walk through to the Base and it pays nothing that round. Rebuilding costs Gold and is optional, so a lane can be left open.
- **Outposts replace barricades.**
- **Coins no longer despawn during combat.** A short countdown after the last enemy dies (about 6s **(default)**) is the last chance to collect.
- **Lane preview:** before a round, each lane shows a rough strength and the enemy types **(default)**.
- **Hero tuned for support:** the Blaster finishes off leaks but cannot hold a lane alone, store weapons lean toward control, and Courier no longer rewards camping a tower cluster **(default)**.
- **Mid-round events (later phase, default):** towers answer what the preview shows, the hero answers what it doesn't. Each event gives a few seconds' warning and can be handled by flying there, whatever was built. Candidates: a flank party entering behind an outpost, a sapper heading for a tower, a fleeing Gold carrier, a surge in one lane.

Starting values, for playtest (`data/defenses.js`, `unlocks.js`): outposts stand from Round 2, along with the lane tower spots; 200 HP, restored if they survive; each pays 12 Gold at round end and costs 15 to rebuild; Wall-Breakers hit them hardest.

Still open: whether these values are right and whether outposts later come in types (mine, beacon, barracks).

**Bomb Test (trial, built 2026-12-23; not a decided direction)**

A separate one-screen page behind the title screen, to answer one question: is a good throw satisfying enough to want a replay? The hero has no auto-fire; drag to aim a bomb (3 charges). A blast knocks enemies back up the lane, its centre does double damage, and it sets tar alight. Mortar and Tar Pot only, three waves. Numbers in `data/bombTest.js`. If it lands, the next step is a smaller level-based game: a few towers with clear strengths and weaknesses, one new idea per level, stars and permanent upgrades.

**Ideas, not decided:** damaging the ground (holes) or other debuffs on ground enemies; mud or spikes; a castle theme in place of the superhero one; flying enemies that ignore ground traps.

**Open questions**
- What is the Base, and what is the theme and lore?
- What do later maps add (likely lanes, enemies and towers)?

## 11. Later Backlog (do not build)
Frost Emitter · respecs · pre-shot laser telegraphs · full art pass · tower unlocks and deeper trees · endless mode · difficulty presets
