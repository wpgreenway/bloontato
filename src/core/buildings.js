// Unlock gating, plus every Gold purchase and its validation. UI only calls these.
import { UNLOCKS } from '../data/unlocks.js?v=my05ez10';
import { BASE_HP, BASE_UNLOCK, OUTPOST, PULSE, REPAIR, TOWERS } from '../data/defenses.js?v=my05ez10';
import { MAP } from '../data/maps.js?v=my05ez10';
import { emit } from './events.js?v=my05ez10';

// The one place unlock flags are read. Derived from data + round every time, never stored.
export const isUnlocked = (key, round) => round >= (UNLOCKS[key] ?? Infinity);

// Gold is spent in the break before an unlocked round.
export const buildOpen = state => state.phase === 'between' && isUnlocked('goldSpending', state.round + 1);
const featureOpen = (state, key) => buildOpen(state) && isUnlocked(key, state.round + 1);

// Each offer is { cost, can, done }: price (null when nothing is left to buy), affordable right now, sold out / not needed.
const offer = (state, cost, open = buildOpen(state)) => ({ cost, can: open && cost !== null && state.gold >= cost, done: cost === null });

const baseOffer = (state, cost) => offer(state, cost, featureOpen(state, BASE_UNLOCK));
export const repairOffer = state => baseOffer(state, state.base.hp < state.base.maxHp ? REPAIR.cost : null);
export const maxHpOffer = state => baseOffer(state, BASE_HP.costs[state.baseHpRank] ?? null);
export const pulseOffer = state => baseOffer(state, PULSE.costs[state.pulseRank] ?? null);

// What the coming round's break offers. Locked things are not shown at all.
export const baseUpgradesOpen = state => featureOpen(state, BASE_UNLOCK);
export const padOpen = (state, pad) => featureOpen(state, pad.unlock);
// With a pad, only what that pad can take.
export const towerTypes = (state, pad) => Object.keys(TOWERS).filter(type =>
  featureOpen(state, TOWERS[type].unlock) && !(pad?.join && !TOWERS[type].joinOk));
export const outpostsOpen = state => featureOpen(state, OUTPOST.unlock);

// Rebuilds a fallen outpost. A standing one needs nothing.
export function outpostOffer(state, id) {
  const cost = MAP.outposts.some(o => o.id === id) && !state.outposts[id] ? OUTPOST.rebuild : null;
  return offer(state, cost, outpostsOpen(state));
}
export function buyOutpost(state, id) {
  if (!pay(state, outpostOffer(state, id), 'outpost')) return false;
  state.outposts[id] = { hp: OUTPOST.hp, hitT: 0 };
  return true;
}

const UPGRADED = Object.fromEntries(Object.entries(TOWERS).map(([type, t]) => [type, { ...t, ...t.upgrade, cost: t.cost }]));
// The stats a built tower fights with.
export const towerSpec = tower => (tower.level ? UPGRADED : TOWERS)[tower.type];

// Can this pad's tower ever be upgraded, and has that unlocked yet?
export const upgradable = pad => !pad.join;
export const upgradesOpen = state => featureOpen(state, 'towerUpgrades');
export function upgradeOffer(state, padId) {
  const pad = MAP.pads.find(p => p.id === padId), tower = state.towers[padId];
  const left = !!pad && !!tower && upgradable(pad) && !tower.level;
  return offer(state, left ? TOWERS[tower.type].upgrade.cost : null, left && upgradesOpen(state));
}
export function upgradeTower(state, padId) {
  if (!pay(state, upgradeOffer(state, padId), 'upgrade')) return false;
  state.towers[padId].level = 1;
  return true;
}

export function towerOffer(state, padId, type) {
  const pad = MAP.pads.find(p => p.id === padId);
  const free = !!pad && !state.towers[padId] && !!TOWERS[type];
  const open = free && padOpen(state, pad) && towerTypes(state, pad).includes(type);
  return offer(state, free ? TOWERS[type].cost : null, open);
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
  state.towers[padId] = { type, level: 0, cd: 0, boost: false, near: false, burst: 0, burstT: 0, burstCd: 0 };
  return true;
}
