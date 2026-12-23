import { MAP } from './maps.js?v=my05ez10';

// Core balance values (logical px, seconds). Tune here, not in logic or render code.
export const ARENA = MAP.size;          // the whole map
export const VIEW = { w: 1200, h: 700 };  // how much of it the combat camera aims to show in landscape
export const MAX_DT = 0.05;

export const BASE = { x: MAP.base.x, y: MAP.base.y, r: 46, hp: 250, lowFrac: 0.25 };  // lowFrac: HUD warning and alarm

export const HERO = {
  spawn: MAP.heroSpawn,
  r: 20, hurtR: 14,           // drawn radius; bolts test against the smaller hurtR
  speed: 260, hp: 10, margin: 24,
  pickupR: 22,                // gold is collected within pickupR + GOLD.r: nearly touching
  hurtInvuln: 0.5,
};

export const KO = { time: 7, reviveHpFrac: 0.5, invuln: 1.5, xpLossFrac: 0.3 };

// Coins stay until `sweep` seconds after the last enemy dies; they blink for the last `blink` of those.
export const GOLD = { r: 10, sweep: 6, blink: 2, scatter: 16 };

export const BOLT = { r: 9, drawR: 12, life: 5 };  // drawn larger than it hits, for phone readability

// Hard caps. The spawner waits at the enemy cap; gold merges at its cap.
export const CAPS = { enemies: 60, bolts: 60, shots: 60, gold: 60, events: 128, particles: 150, numbers: 40, fx: 24, shells: 16, puddles: 32 };

export const DEV = { xp: 50, gold: 50 };
