// Balance and layout for the Bomb Test (bomb.html): a one-screen trial of drag-to-throw. Logical px, seconds.
export const MAP = {
  w: 1200, h: 700, laneHalf: 46,
  base: { x: 1100, y: 350, r: 46, hp: 100 },
  lanes: [
    [[-20, 140], [320, 140], [520, 270], [820, 220], [1100, 350]],
    [[-20, 560], [300, 560], [500, 430], [810, 490], [1100, 350]],
  ],
  pads: [{ x: 330, y: 250 }, { x: 310, y: 455 }, { x: 670, y: 148 }, { x: 650, y: 555 }, { x: 870, y: 355 }],
};

export const HERO = { spawn: { x: 930, y: 350 }, r: 20, hurtR: 14, speed: 280, hp: 8, ko: 4, hurtInvuln: 0.6, margin: 24 };

// `core` is the direct-hit radius at the centre of the blast. `aimSlow` is game speed while aiming, for `aimSlowMax` s.
export const BOMB = {
  range: 320, flight: 0.55, radius: 80, core: 30, damage: 24, coreMul: 2, knock: 60, heavyKnock: 0.35,
  charges: 3, recharge: 1.5, aimSlow: 0.5, aimSlowMax: 1.5,
};

// A blast that touches a tar puddle sets it alight.
export const FIRE = { time: 3, dps: 18 };

export const TOWERS = {
  mortar: { name: 'Mortar', cost: 60, range: 210, interval: 2.8, damage: 20, radius: 65, flight: 0.6 },
  tar: { name: 'Tar Pot', cost: 40, range: 190, interval: 4, radius: 55, flight: 0.5, duration: 3.5, slow: 0.5 },
};

// `look` picks which existing art draws the enemy. `gold` banks on the kill.
export const ENEMIES = {
  runner: { look: 'runner', r: 16, hp: 40, speed: 95, damage: 4, interval: 1, gold: 3 },
  mite: { look: 'breaker', r: 11, hp: 14, speed: 72, damage: 1, interval: 1, gold: 1 },
  brute: { look: 'crusher', r: 28, hp: 200, speed: 42, damage: 14, interval: 1.5, gold: 12, heavy: true },
  spitter: {
    look: 'shooter', r: 19, hp: 45, speed: 60, damage: 3, interval: 2.2, gold: 5,
    ranged: { standoff: 270, range: 300, boltSpeed: 210, heroDamage: 2, firstShot: 1.5 },
  },
};

export const START_GOLD = 100;
export const CLEAR_GOLD = 50;

// Groups: `count` of `type` down lane 0 or 1, from `at` seconds, one every `every` seconds.
const g = (type, count, lane, at, every) => ({ type, count, lane, at, every });
export const WAVES = [
  [g('runner', 6, 0, 1, 1.4), g('mite', 10, 1, 6, 0.3), g('runner', 6, 1, 14, 1.2), g('mite', 10, 0, 18, 0.3)],
  [g('mite', 16, 0, 1, 0.25), g('spitter', 2, 1, 3, 5), g('runner', 8, 1, 9, 0.9), g('mite', 16, 1, 16, 0.25),
    g('spitter', 2, 0, 15, 4), g('runner', 8, 0, 20, 0.9)],
  [g('brute', 1, 0, 2, 0), g('mite', 20, 1, 3, 0.22), g('spitter', 3, 0, 6, 4), g('runner', 10, 1, 11, 0.7),
    g('brute', 1, 1, 14, 0), g('mite', 24, 0, 17, 0.22), g('spitter', 2, 1, 20, 3), g('runner', 10, 0, 23, 0.7)],
];

export const STARS = [80, 40];  // Base HP for three and two stars
