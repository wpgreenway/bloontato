// What the hero's owned items add up to. Derived from state.items every time, never stored.
import { ITEMS } from '../data/shop.js?v=my05ez10';
import { HERO, KO } from '../data/config.js?v=my05ez10';
import { PICKUP_R } from '../data/traits.js?v=my05ez10';

export const owned = (state, id) => state.items[id] ?? 0;

// Sum of one mod over everything owned.
export function mod(state, key) {
  let n = 0;
  for (const i of ITEMS) if (i.mods?.[key]) n += i.mods[key] * owned(state, i.id);
  return n;
}

// Each item's damage change multiplies with the others.
export const heroDamageMul = state => ITEMS.reduce((m, i) => m * (1 + (i.mods?.heroDamage ?? 0) * owned(state, i.id)), 1);
export const towerDamageMul = state => 1 + mod(state, 'towerDamage');
export const maxHp = state => Math.max(1, HERO.hp + mod(state, 'maxHp'));
export const heroSpeed = state => HERO.speed * (1 + mod(state, 'speed'));
export const koTime = state => KO.time * (1 + mod(state, 'koTime'));
export const pickupRadius = state => PICKUP_R[owned(state, 'prospector')];
