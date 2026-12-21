export const ARENA = { w: 1200, h: 700 };
// Phase 5: central plaza. Four straight approach lanes (first point = lane spawn, last = HQ Core) converge on the Core.
export const LANES = {
  N: [{ x: 600, y: 30 }, { x: 600, y: 350 }],
  E: [{ x: 1170, y: 350 }, { x: 600, y: 350 }],
  S: [{ x: 600, y: 670 }, { x: 600, y: 350 }],
  W: [{ x: 30, y: 350 }, { x: 600, y: 350 }],
};
export const LANE_KEYS = ['N', 'E', 'S', 'W'];
export const ROAD_WIDTH = 74;
export const PLAZA = { r: 215 };  // drawn courtyard radius around the Core
// jitter = lane spawn spread (px); edgeInset/edgeCorner shape the random perimeter ('edge') spawn ring
export const SPAWN = { jitter: 22, edgeInset: 18, edgeCorner: 90 };
export const CORE = { x: 600, y: 350, r: 44, hp: 20 };
export const HERO = {
  x: 600, y: 440, r: 18, speed: 270, hp: 12, magnet: 120, pickupR: 26,
  koTime: 4, reviveHpFrac: 0.6, hurtCooldown: 1, margin: 24,
};
export const DROP = { coinScatter: 70, magnetSpeed: 520, friction: 4 };
// XP to reach the next level = (base + perLevel * level) * mult. mult 3.5 = ~3.5x fewer level-ups (tune here).
export const XP = { base: 5, perLevel: 4, mult: 3.5, levelHeal: 2 };
export const xpToNext = lv => Math.round((XP.base + XP.perLevel * lv) * XP.mult);
export const START_COINS = 70;
export const WAVE_CLEAR_HEAL = 0.3;
// 8 fixed build pads: 4 inner plaza-corner pads + 4 outer flank pads beside the approaches
export const PADS = [
  { x: 470, y: 255 }, { x: 730, y: 255 }, { x: 470, y: 445 }, { x: 730, y: 445 },  // inner
  { x: 700, y: 140 }, { x: 980, y: 420 }, { x: 500, y: 580 }, { x: 220, y: 280 },  // outer N / E / S / W
];
// 6 static cover props (Phase 6 will let them block enemy fire). Keep pairwise gaps >= ~100px so bosses (Ø~70) never wedge. Circles use r; barriers are AABBs (w x h).
export const COVER = [
  { kind: 'planter', x: 470, y: 150, r: 30 }, { kind: 'planter', x: 730, y: 550, r: 30 },
  { kind: 'barrier', x: 880, y: 150, w: 120, h: 28 }, { kind: 'barrier', x: 320, y: 550, w: 120, h: 28 },
  { kind: 'bollard', x: 900, y: 290, r: 18 }, { kind: 'bollard', x: 300, y: 410, r: 18 },
];
// r = drawn radius, hitR = generous tap radius (logical px), nearR = walk-near radius
export const PAD = { r: 28, hitR: 66, nearR: 56 };
export const MAX_DT = 0.05;
// Phase 4 juice caps & feel (tune here, not in render code)
export const VFX = { maxParticles: 150, maxNumbers: 40, maxEvents: 24, numLife: 0.8, maxShake: 14, shakeDecay: 40,
  confettiWave: 70, confettiWin: 150 };
