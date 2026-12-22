// Gold spending: walls, tower pads, towers and Base upgrades. All prices are Gold.
// `unlock` keys are flags in unlocks.js.

// Walls are thick line segments from `a` to `b`. `detours` are the two authored points ground enemies
// walk through to get round either end; each keeps more than (half + biggest enemy radius) clear of every wall.
const wall = (id, name, a, b, d1, d2) => ({ id, name, a, b, detours: [d1, d2] });
const p = (x, y) => ({ x, y });

export const WALL = { half: 11, hp: 200, cost: 30, repairFull: 14, unlock: 'wallSlots' };

export const WALL_SLOTS = [
  wall('n', 'North wall', p(500, 165), p(700, 165), p(440, 165), p(760, 165)),
  wall('s', 'South wall', p(500, 535), p(700, 535), p(440, 535), p(760, 535)),
  wall('w', 'West wall', p(370, 255), p(370, 445), p(370, 195), p(370, 505)),
  wall('e', 'East wall', p(830, 255), p(830, 445), p(830, 195), p(830, 505)),
];

export const PADS = [
  { id: 'nw', x: 455, y: 245 }, { id: 'ne', x: 745, y: 245 },
  { id: 'sw', x: 455, y: 455 }, { id: 'se', x: 745, y: 455 },
];
export const PAD_R = 28;
export const PAD_UNLOCK = 'towerPads';

// Towers cannot be damaged and do not block movement.
export const TOWERS = {
  zap: { name: 'Zap Coil', text: 'One target. Walls block it', cost: 90, range: 190, damage: 5, interval: 0.95 },
  mortar: { name: 'Boom Mortar', text: 'Blast. Lobs over walls', cost: 100, range: 290, damage: 16, interval: 3.0, radius: 75, flight: 0.6 },
};

export const REPAIR = { cost: 35, amount: 45 };
// costs[i] buys level i+1
export const BASE_HP = { costs: [55, 80], bonus: 60 };
export const PULSE = {
  costs: [75, 100],
  ranks: [
    null,
    { radius: 140, damage: 14, knock: 70, cooldown: 9 },
    { radius: 165, damage: 26, knock: 90, cooldown: 7 },
  ],
  heavyR: 25, heavyKnock: 0.5,  // enemies at least this big are pushed half as far
};
