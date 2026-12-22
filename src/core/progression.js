import { KO, DEV } from '../data/config.js?v=mxyq6k9f';
import { MAX_RANK, SHOP } from '../data/shop.js?v=mxyq6k9f';
import { MAX_HP } from '../data/traits.js?v=mxyq6k9f';
import { isUnlocked } from './buildings.js?v=mxyq6k9f';
import { emit } from './events.js?v=mxyq6k9f';

export const addXp = (state, n) => { state.xp += n; };
export const addGold = (state, n) => { state.gold += n; };

// Returns the XP actually lost. Gold is never touched.
export function loseXpOnKo(state) {
  const lost = Math.floor(state.xp * KO.xpLossFrac);
  state.xp -= lost;
  return lost;
}

// The shop belongs to the break before an unlocked round.
const itemOpen = (state, item) => state.phase === 'between' && isUnlocked(item.unlock, state.round + 1);
export const shopOpen = state => SHOP.some(i => itemOpen(state, i));

// XP price of the next rank, or null when maxed.
export function nextCost(state, id) {
  const item = SHOP.find(i => i.id === id), rank = state.ranks[id];
  return item && rank < MAX_RANK ? item.costs[rank] : null;
}

// The only way ranks go up. No respecs.
export function buyRank(state, id) {
  const item = SHOP.find(i => i.id === id), cost = nextCost(state, id);
  if (!item || cost === null || !itemOpen(state, item) || state.xp < cost) return false;
  state.xp -= cost;
  state.ranks[id]++;
  if (id === 'maxHp') state.hero.hp = state.hero.maxHp = MAX_HP[state.ranks.maxHp];
  emit(state, 'buy', { id, rank: state.ranks[id] });
  return true;
}

export const devAddXp = state => addXp(state, DEV.xp);
export const devAddGold = state => addGold(state, DEV.gold);
