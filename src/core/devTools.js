// Pure debug actions used by the dev drawer (no DOM). Each returns nothing and leaves state valid.
import { startWave, spawn } from './simulation.js?v=mxwswkkm';

export const DEV_COINS = 100;

export function addCoins(s) { s.coins += DEV_COINS; }

// Skip Wave: clears the field with no drops; the next tick runs the normal Wave Clear (bonus, pick, or Victory).
export function skipWave(s) {
  if (s.result) return;
  if (s.phase === 'prep') startWave(s);
  s.queue = []; s.enemies = []; s.shots = []; s.shells = [];
}

export function healAll(s) {
  s.core.hp = s.core.maxHp;
  const h = s.hero; h.hp = h.maxHp; h.koT = 0; h.hurtT = 1;
}

export function spawnMiniBoss(s) { if (!s.result) spawn(s, 'volt'); }
