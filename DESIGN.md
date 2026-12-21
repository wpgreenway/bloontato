# Cape Watch — Game Design Brief (v1)

> **Working title:** Cape Watch (placeholder — rename anytime)  
> **Genre:** 2D top-down Action Tower Defense (*Thronefall* fixed build pads × *Bloons TD* lane waves × *Brotato* auto-firing hero & 3-card upgrades)  
> **Target audience:** Ages 7–10 to start (forgiving, readable, punchy; structured in data tables so harder modes and deeper mechanics can be layered in later)  
> **Platform:** iPad Safari first (landscape touch), with desktop keyboard/mouse fallback

---

## 1. Elevator Pitch & Tone
A bright, comic-book **Super Hero vs. Everything** plaza defense game. Between waves, you walk or tap glowing build pads to place superhero gadget turrets along the lane. During waves, you zoom around with a thumbstick dodging enemies, auto-firing comic powers, scooping up Coins and XP gems, and picking fun 3-card upgrades as waves escalate from sneaky Bugs and Goblins all the way to Rogue Bots, Dragons, and Super Villain bosses.

**Visual & UI feel:** Bold dark outlines, saturated comic colors, clean rounded shapes, big icons, short 1-line card descriptions (no paragraphs of lore), instant Restart.

---

## 2. Core Loop
1. **Prep Phase (between waves):** Calm pause with no stressful countdown timer. Glowing build pads ring the plaza. Walk near or tap a pad to build/upgrade a turret with Coins. Tap the big **START WAVE** button when ready.
2. **Wave Phase (combat):** Enemies spawn from the lane portals and the arena perimeter and march in toward the central **HQ Power Core**.
   - The **Hero** moves freely anywhere in the arena via floating virtual thumbstick (or WASD / Arrow keys) and **auto-aims + auto-fires** all equipped powers.
   - **Turrets** auto-target and fire at enemies in range.
   - Defeated enemies burst into **Coins** (turret currency) and **XP Gems** (hero level-up) with generous magnetic pull toward the Hero.
3. **3-Card Upgrade Picks:**
   - **Hero Level-Up:** Cleanly pauses combat and shows 3 colorful upgrade cards (pick 1).
   - **Wave Clear:** Awards bonus Coins, heals the Hero slightly, and grants a guaranteed Wave-Clear 3-card pick before entering Prep Phase. *(Multiple pending picks queue one at a time—never overlap.)*
4. **Win / Lose:**
   - **Hero KO (forgiving for ages 7–10):** If Hero HP reaches `0`, the Hero takes a short 4-second **Stunned / Recovering** breather at the HQ Core while turrets keep defending—then pops back up at 60% HP.
   - **Defeat:** Only happens when the **HQ Power Core** reaches `0 HP`.
   - **Victory:** Clear **Wave 10** (defeating the final Super Villain boss) → celebration screen + **Play Again**.

---

## 3. Arena & Controls
- **Logical coordinate space:** `1200 × 700` landscape canvas, uniformly scaled to fit any iPad/desktop viewport cleanly.
- **Map layout (v1):** One bright central plaza with the **HQ Power Core** at the center `(600, 350)`. Four straight approach lanes (N/E/S/W) converge on it, and some enemies also spawn at random points around the arena perimeter. Six static cover props (planters, bollards, barriers) sit around the approaches; the Hero slides around them and walkers steer around them (flyers glide over). Early waves use 1–2 sides, later waves open all four plus the perimeter; Prep shows pulsing arrows for the next wave's sides.
- **Fixed Build Pads:** **8 glowing circular pads** (4 inner plaza-corner pads + 4 outer flank pads beside the approaches) so turrets get strong coverage without fiddly grid dragging.
- **Touch controls (iPad primary):**
  - Floating **virtual thumbstick** appears wherever you touch inside the left combat area (avoiding buttons/pads).
  - **Tap a Build Pad** directly during Prep Phase (or walk within pad range and tap the icon) to open a compact build/upgrade popover.
  - All buttons and card targets are **at least 48×48 px**.
- **Desktop fallback:** `WASD` / Arrow keys to move, mouse click on pads/buttons, `Space` to start next wave during Prep.

---

## 4. Hero Powers (Auto-Fire, up to 4 Active Slots)
Each power levels from **Lv 1 → Lv 5** via 3-card picks.

| Power | Slot | Behavior | Best Against |
| :--- | :--- | :--- | :--- |
| **Power Blaster** | Starter | Fast energy bolts aimed at the nearest enemy | Everything |
| **Bouncing Shield** | Unlockable | Ricochets between 2–4 nearby enemies | Bugs & Goblins |
| **Freeze Beam** | Unlockable | Short chilling ray that damages + slows | Rogue Bots & Dragons |
| **Sonic Boom** | Unlockable | Expanding radial ring around Hero with knockback | Getting swarmed |

---

## 5. Fixed Build Pad Turrets (Lv 1 → Lv 3)
Players can also sell a turret back for **75% refund** if they want to swap combos.

| Turret | Build / Up 2 / Up 3 (starter coins) | Behavior | Combo Role |
| :--- | :--- | :--- | :--- |
| **Zap Coil** | `30` / `45` / `70` | Rapid single-target lightning bolts | Melts Rogue Bots, Dragons & Bosses |
| **Frost Emitter** | `35` / `50` / `75` | Cold pulse slowing all enemies in radius | Locks groups in place for Boom Mortar |
| **Boom Mortar** | `45` / `65` / `95` | Lobbed AoE blast shells on target spot | Clears Bug & Goblin swarms |

*(All costs, damage values, and ranges are starter targets living strictly in `src/data/` for easy balancing after playtesting.)*

---

## 6. Enemy Roster (All 5 Enemy Families + Bosses)
All v1 enemies walk (or fly) straight toward the HQ Core, steering around cover, keeping pathing reliable and readable while giving each family a distinct silhouette, color, speed, and reward.

| Family | Variant Name | Intro Wave | Look & Silhouette | Behavior / Feel |
| :--- | :--- | :--- | :--- | :--- |
| **Bugs** | Beetle Bug | Wave 1 | Bright lime/teal rounded shell, bobbing legs | Fast, tiny, low HP swarms |
| **Goblins** | Scrap Goblin | Wave 1 | Green pointed ears, mischievous grin, coin sack | Quick runner, drops extra Coins |
| **Rogue Bots** | Tin Bot | Wave 3 | Chunky steel square, glowing visor | Slow, armored high HP; vulnerable to Zap Coil |
| **Dragons** | Mini Drake | Wave 5 | Crimson body, flapping wings, slight hover shadow | Sturdy flyer/glider sweeping along the lane |
| **Super Villains** | *Baron Volt* (Mini-Boss) / *Overlord Grime* (Final Boss) | Wave 5 & Wave 10 | Oversized cape, crown/helm, boss HP bar at top | Heavy HP, periodic telegraphed speed surge, drops huge Coin + XP burst |

---

## 7. 3-Card Upgrade Picks (Ages 7–10 Readable)
- Each card shows: **Large icon**, **2–3 word title**, **1 short effect line** (e.g., `"+25% Faster Zaps!"`), and a **rarity border** (`Common` gray-blue / `Rare` bright blue / `Epic` gold).
- **Upgrade pool categories:**
  - **New Hero Power** (if fewer than 4 active slots filled)
  - **Power Upgrade** (`+Damage`, `+Fire Rate`, or `+Bounce/Radius` on an owned power)
  - **Hero Stat Boost** (Move Speed, Max HP, Coin/XP Magnet Range, Hero Damage, Fire Rate)
  - **Turret Tech** (All Turret Damage, Turret Range, Bonus Coins each Wave)

---

## 8. Not in v1 (Planned Backlog)
Keep these **out** of v1 so the first playable game finishes cleanly and stays fun to iterate on:
- Economy build pads (coin generators / farms)
- Multiple maps or multi-lane arenas
- Difficulty toggles (*Heroic*, *Nightmare*) & Endless Mode
- Unlockable heroes, capes, and color cosmetics
- 2-player shared-screen / pass-the-iPad co-op
- External spritesheets, sound packs, or `npm` build tools
