// Gold spending: towers, barricades and Base upgrades. Their positions live in maps.js. All prices are Gold.
// `unlock` keys are flags in unlocks.js.

export const PAD_R = 28;
export const BASE_UNLOCK = 'baseUpgrades';

// Towers cannot be damaged and do not block movement. They never hit enemies inside the court round the
// Base: whatever gets that far is the hero's job.
export const TOWERS = {
  zap: { name: 'Zap Coil', text: 'One target, fast', cost: 30, unlock: 'zapTower', range: 190, damage: 5, interval: 0.95 },
  mortar: { name: 'Boom Mortar', text: 'Area blast, long range', cost: 70, unlock: 'mortarTower', range: 290, damage: 16, interval: 3.0, radius: 75, flight: 0.6 },
  // No damage: lobs a blob that leaves a slowing puddle. Lane pads only, so it can't strengthen the two by the Base.
  tar: { name: 'Tar Pot', text: 'Slowing puddle · lanes only', cost: 50, unlock: 'tarTower', laneOnly: true, range: 230, interval: 4.0, radius: 60, flight: 0.5, duration: 3.0, slow: 0.55 },
};
// Slows never stack: the strongest one on an enemy applies (tar, barricade or the hero's Frost Ring).

// Lies across a lane and slows ground enemies without stopping them (Wall-Breakers stop and break it).
// Each enemy wears it as it pushes through: see `barricade` in enemies.js. `repair` is the price from empty.
// `depth` is the length of lane it slows; `front` is how far its stakes reach from the middle, where a breaker stops.
export const BARRICADE = { cost: 25, repair: 12, hp: 150, depth: 110, front: 22, unlock: 'barricades' };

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
