// Gold spending: towers and Base upgrades. Tower pad positions live in maps.js. All prices are Gold.
// `unlock` keys are flags in unlocks.js.

export const PAD_R = 28;
export const BASE_UNLOCK = 'baseUpgrades';

// Towers cannot be damaged and do not block movement. They never hit enemies inside the court round the
// Base: whatever gets that far is the hero's job.
export const TOWERS = {
  zap: { name: 'Zap Coil', text: 'One target, fast', cost: 30, unlock: 'zapTower', range: 190, damage: 5, interval: 0.95 },
  mortar: { name: 'Boom Mortar', text: 'Area blast, long range', cost: 70, unlock: 'mortarTower', range: 290, damage: 16, interval: 3.0, radius: 75, flight: 0.6 },
};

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
