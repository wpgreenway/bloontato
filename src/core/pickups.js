import { ARENA, CAPS, GOLD, HERO } from '../data/config.js?v=my03fgfb';
import { MARK } from '../data/powers.js?v=my03fgfb';
import { MEDIC } from '../data/traits.js?v=my03fgfb';
import { mod, owned, pickupRadius, towerDamageMul } from './items.js?v=my03fgfb';
import { ENEMIES } from '../data/enemies.js?v=my03fgfb';
import { tarAmp } from './barricades.js?v=my03fgfb';
import { emit } from './events.js?v=my03fgfb';
import { addGold, addXp } from './progression.js?v=my03fgfb';
import { clamp, dist } from './movement.js?v=my03fgfb';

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

// Single exit for every enemy death. A tower kill banks its Gold at once: it is too far out to fetch.
export function killEnemy(state, e, source = 'hero') {
  const i = state.enemies.indexOf(e);
  if (i < 0) return;
  state.enemies.splice(i, 1);
  const def = ENEMIES[e.type];
  addXp(state, def.xp);
  if (source === 'tower') {
    addGold(state, def.gold);
    emit(state, 'gold_bank', { x: e.x, y: e.y, value: def.gold });
  } else {
    const jitter = () => (state.rng() - 0.5) * 2 * GOLD.scatter;
    dropGold(state, e.x + jitter(), e.y + jitter(), def.gold);
  }
  emit(state, 'enemy_die', { x: e.x, y: e.y, kind: e.type, xp: def.xp });
}

// source: 'hero' | 'tower' | 'base'. The hero's hits leave a Target Mark, which raises tower damage, as Foreman
// does. Upgraded tar raises all damage.
export function hurtEnemy(state, e, amount, source = 'hero') {
  if (e.hp <= 0) return;
  const mark = source === 'hero' && MARK[owned(state, 'mark')];
  if (mark) { e.markT = mark.time; e.markAmp = mark.amp; }
  const tower = source === 'tower' ? towerDamageMul(state) * (e.markT > 0 ? 1 + e.markAmp : 1) : 1;
  const hit = amount * tarAmp(state, e) * tower;
  state.dealt[source] += Math.min(hit, e.hp);
  e.hp -= hit;
  e.flashT = 0.1;
  emit(state, 'hit', { x: e.x, y: e.y, amount: hit });
  if (e.hp <= 0) killEnemy(state, e, source);
}

// A coin the hero flew over: Prospector adds to its worth, Field Medic counts it.
function collect(state, d) {
  const owed = d.value * mod(state, 'coinBonus') + state.coinFrac, bonus = Math.floor(owed);
  state.coinFrac = owed - bonus;
  addGold(state, d.value + bonus);
  emit(state, 'gold_pickup', { x: d.x, y: d.y, value: d.value + bonus });
  const medic = MEDIC[owned(state, 'medic')], b = state.base;
  if (!medic || ++state.coins % medic.every || b.hp >= b.maxHp) return;
  const amount = Math.min(medic.heal, b.maxHp - b.hp);
  b.hp += amount;
  emit(state, 'base_heal', { amount });
}

export function tickPickups(state, dt) {
  const h = state.hero;
  for (let i = state.drops.length - 1; i >= 0; i--) {
    const d = state.drops[i];
    if (h.koT <= 0 && dist(h, d) <= pickupRadius(state) + GOLD.r) {
      state.drops.splice(i, 1);
      collect(state, d);
      continue;
    }
    d.t -= dt;
    if (d.t <= 0) {
      state.drops.splice(i, 1);
      emit(state, 'gold_despawn', { x: d.x, y: d.y });
    }
  }
}
