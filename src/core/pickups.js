import { ARENA, CAPS, GOLD, HERO } from '../data/config.js?v=mxzbv7ss';
import { PICKUP_R } from '../data/traits.js?v=mxzbv7ss';
import { ENEMIES } from '../data/enemies.js?v=mxzbv7ss';
import { emit } from './events.js?v=mxzbv7ss';
import { addGold, addXp } from './progression.js?v=mxzbv7ss';
import { clamp, dist } from './movement.js?v=mxzbv7ss';

export const isBlinking = drop => drop.t <= GOLD.blink;

export function dropGold(state, x, y, value) {
  // keep every drop somewhere the hero can reach
  const px = clamp(x, HERO.margin, ARENA.w - HERO.margin), py = clamp(y, HERO.margin, ARENA.h - HERO.margin);
  if (state.drops.length >= CAPS.gold) {  // gold is value: merge rather than discard
    let best = state.drops[0];
    for (const d of state.drops) if (Math.hypot(d.x - px, d.y - py) < Math.hypot(best.x - px, best.y - py)) best = d;
    best.value += value;
    best.t = GOLD.life;
    return;
  }
  state.drops.push({ x: px, y: py, value, t: GOLD.life });
}

// Single exit for every enemy death, whoever caused it.
export function killEnemy(state, e) {
  const i = state.enemies.indexOf(e);
  if (i < 0) return;
  state.enemies.splice(i, 1);
  const def = ENEMIES[e.type];
  addXp(state, def.xp);
  const jitter = () => (state.rng() - 0.5) * 2 * GOLD.scatter;
  dropGold(state, e.x + jitter(), e.y + jitter(), def.gold);
  emit(state, 'enemy_die', { x: e.x, y: e.y, kind: e.type, xp: def.xp });
}

export function hurtEnemy(state, e, amount) {
  if (e.hp <= 0) return;
  e.hp -= amount;
  e.flashT = 0.1;
  emit(state, 'hit', { x: e.x, y: e.y, amount });
  if (e.hp <= 0) killEnemy(state, e);
}

export function tickPickups(state, dt) {
  const h = state.hero;
  for (let i = state.drops.length - 1; i >= 0; i--) {
    const d = state.drops[i];
    if (h.koT <= 0 && dist(h, d) <= PICKUP_R[state.ranks.magnet] + GOLD.r) {
      addGold(state, d.value);
      state.drops.splice(i, 1);
      emit(state, 'gold_pickup', { x: d.x, y: d.y, value: d.value });
      continue;
    }
    d.t -= dt;
    if (d.t <= 0) {
      state.drops.splice(i, 1);
      emit(state, 'gold_despawn', { x: d.x, y: d.y });
    }
  }
}
