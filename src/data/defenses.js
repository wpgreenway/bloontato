// Gold spending: towers, outposts and Base upgrades. Their positions live in maps.js. All prices are Gold.
// `unlock` keys are flags in unlocks.js.

export const PAD_R = 28;
export const BASE_UNLOCK = 'baseUpgrades';

// Towers cannot be damaged and do not block movement. They never hit enemies inside the court round the
// Base: whatever gets that far is the hero's job. Each has one upgrade (`upgrade` overrides the base stats).
// Only types with `joinOk` fit the two pads by the Base, and nothing there can be upgraded.
export const TOWERS = {
  zap: {
    name: 'Zap Coil', text: 'One target, fast', cost: 30, unlock: 'zapTower', joinOk: true, range: 200, damage: 12, interval: 0.95,
    upgrade: { cost: 45, text: 'Harder, faster, longer', damage: 18, interval: 0.75, range: 230 },
  },
  mortar: {
    name: 'Boom Mortar', text: 'Area blast · lanes only', cost: 70, unlock: 'mortarTower', range: 290, damage: 30, interval: 3.0, radius: 75, flight: 0.6,
    upgrade: { cost: 60, text: 'Much bigger blast', damage: 52, radius: 95 },
  },
  // No damage: lobs a blob that leaves a slowing puddle. `amp` multiplies all damage to enemies standing in it.
  tar: {
    name: 'Tar Pot', text: 'Slow puddle · lanes only', cost: 50, unlock: 'tarTower', range: 230, interval: 4.0, radius: 60, flight: 0.5, duration: 3.0, slow: 0.55, amp: 1,
    upgrade: { cost: 45, text: 'Bigger · foes +35% dmg', radius: 75, duration: 4.5, amp: 1.35 },
  },
};
// Slows never stack: the strongest one on an enemy applies (tar or the hero's Frost Ring).

// Stands in a lane. Ground enemies stop to attack it until it falls. Each one still standing when the round
// ends pays `income` Gold and is restored; a fallen one stays down until rebuilt. `reach` is how far up the
// lane an enemy notices it (`rangedReach` for Shooters).
export const OUTPOST = { r: 30, hp: 200, income: 12, rebuild: 15, reach: 90, rangedReach: 190, unlock: 'outposts' };

export const REPAIR = { cost: 20, amount: 60 };
// costs[i] buys level i+1
export const BASE_HP = { costs: [40, 60], bonus: 60 };
export const PULSE = {
  costs: [55, 80],
  ranks: [
    null,
    { radius: 140, damage: 14, knock: 70, cooldown: 9 },
    { radius: 165, damage: 26, knock: 90, cooldown: 7 },
  ],
  heavyR: 25, heavyKnock: 0.5,  // enemies at least this big are pushed half as far
};
