// Unlock gating, plus every Gold purchase and its validation. UI only calls these.
import { UNLOCKS } from '../data/unlocks.js?v=mxyraret';
import { BASE_HP, PADS, PAD_UNLOCK, PULSE, REPAIR, TOWERS, WALL, WALL_SLOTS } from '../data/defenses.js?v=mxyraret';
import { emit } from './events.js?v=mxyraret';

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
  const free = PADS.some(p => p.id === padId) && !state.towers[padId];
  return offer(state, free && TOWERS[type] ? TOWERS[type].cost : null, featureOpen(state, PAD_UNLOCK));
}
// Build an empty slot (a destroyed wall counts as empty), or repair a damaged one for a share of repairFull.
export function wallOffer(state, slotId) {
  const hp = state.walls[slotId] || 0;
  const cost = !WALL_SLOTS.some(w => w.id === slotId) ? null
    : hp <= 0 ? WALL.cost
    : hp < WALL.hp ? Math.ceil((WALL.hp - hp) / WALL.hp * WALL.repairFull) : null;
  return offer(state, cost, featureOpen(state, WALL.unlock));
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
export function buyWall(state, slotId) {
  if (!pay(state, wallOffer(state, slotId), 'wall')) return false;
  state.walls[slotId] = WALL.hp;
  return true;
}

export function damageWall(state, slotId, amount, x, y) {
  if (!(state.walls[slotId] > 0)) return;
  state.walls[slotId] = Math.max(0, state.walls[slotId] - amount);
  emit(state, 'wall_hit', { x, y });
  if (state.walls[slotId] > 0) return;
  delete state.walls[slotId];
  emit(state, 'wall_down', { x, y, id: slotId });
}
