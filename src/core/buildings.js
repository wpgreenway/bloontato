// Unlock gating, plus every Gold purchase and its validation. UI only calls these.
import { UNLOCKS } from '../data/unlocks.js?v=mxzc0mdu';
import { BASE_HP, PAD_UNLOCK, PULSE, REPAIR, TOWERS } from '../data/defenses.js?v=mxzc0mdu';
import { MAP } from '../data/maps.js?v=mxzc0mdu';
import { emit } from './events.js?v=mxzc0mdu';

// The one place unlock flags are read. Derived from data + round every time, never stored.
export const isUnlocked = (key, round) => round >= (UNLOCKS[key] ?? Infinity);

// Gold is spent in the break before an unlocked round.
export const buildOpen = state => state.phase === 'between' && isUnlocked('goldSpending', state.round + 1);
const featureOpen = (state, key) => buildOpen(state) && isUnlocked(key, state.round + 1);

// Each offer is { cost, can, done }: price (null when nothing is left to buy), affordable right now, sold out / not needed.
const offer = (state, cost, open = buildOpen(state)) => ({ cost, can: open && cost !== null && state.gold >= cost, done: cost === null });

export const repairOffer = state => offer(state, state.base.hp < state.base.maxHp ? REPAIR.cost : null);
export const maxHpOffer = state => offer(state, BASE_HP.costs[state.baseHpRank] ?? null);
export const pulseOffer = state => offer(state, PULSE.costs[state.pulseRank] ?? null);
export function towerOffer(state, padId, type) {
  const free = MAP.pads.some(p => p.id === padId) && !state.towers[padId];
  return offer(state, free && TOWERS[type] ? TOWERS[type].cost : null, featureOpen(state, PAD_UNLOCK));
}
function pay(state, o, id) {
  if (!o.can) return false;
  state.gold -= o.cost;
  emit(state, 'buy', { id });
  return true;
}

export function repairBase(state) {
  if (!pay(state, repairOffer(state), 'repair')) return false;
  state.base.hp = Math.min(state.base.maxHp, state.base.hp + REPAIR.amount);
  return true;
}
export function upgradeBaseHp(state) {
  if (!pay(state, maxHpOffer(state), 'baseHp')) return false;
  state.baseHpRank++;
  state.base.maxHp += BASE_HP.bonus;
  state.base.hp += BASE_HP.bonus;
  return true;
}
export function upgradePulse(state) {
  if (!pay(state, pulseOffer(state), 'pulse')) return false;
  state.pulseRank++;
  return true;
}
export function buildTower(state, padId, type) {
  if (!pay(state, towerOffer(state, padId, type), type)) return false;
  state.towers[padId] = { type, cd: 0 };
  return true;
}
