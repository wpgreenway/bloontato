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
export const XP = { base: 5, perLevel: 4, levelHeal: 2 };
export const WAVE_BREAK = 3;
export const MAX_DT = 0.05;
