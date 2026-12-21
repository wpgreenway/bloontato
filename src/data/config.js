export const ARENA = { w: 1200, h: 700 };
export const PATH = [
  { x: 40, y: 170 }, { x: 380, y: 170 }, { x: 380, y: 540 },
  { x: 780, y: 540 }, { x: 780, y: 330 }, { x: 1090, y: 330 },
];
export const ROAD_WIDTH = 74;
export const CORE = { x: 1110, y: 330, r: 44, hp: 20 };
export const HERO = {
  x: 600, y: 350, r: 18, speed: 270, hp: 12, magnet: 120, pickupR: 26,
  koTime: 4, reviveHpFrac: 0.6, hurtCooldown: 1, margin: 24,
};
export const DROP = { coinScatter: 70, magnetSpeed: 520, friction: 4 };
// XP to reach the next level = (base + perLevel * level) * mult. mult 3.5 = ~3.5x fewer level-ups (tune here).
export const XP = { base: 5, perLevel: 4, mult: 3.5, levelHeal: 2 };
export const xpToNext = lv => Math.round((XP.base + XP.perLevel * lv) * XP.mult);
export const START_COINS = 70;
export const WAVE_CLEAR_HEAL = 0.3;
// 6 fixed build pads tucked along the lane bends (inside/outside corners)
export const PADS = [
  { x: 300, y: 260 }, { x: 480, y: 260 }, { x: 520, y: 450 },
  { x: 680, y: 635 }, { x: 690, y: 440 }, { x: 900, y: 440 },
];
// r = drawn radius, hitR = generous tap radius (logical px), nearR = walk-near radius
export const PAD = { r: 28, hitR: 66, nearR: 56 };
export const MAX_DT = 0.05;
// Phase 4 juice caps & feel (tune here, not in render code)
export const VFX = { maxParticles: 150, maxNumbers: 40, maxEvents: 24, numLife: 0.8, maxShake: 14, shakeDecay: 40,
  confettiWave: 70, confettiWin: 150 };
