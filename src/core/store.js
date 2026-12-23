// The hero store: what a break offers, buying and rerolling. UI only calls these.
import { ITEMS, STORE } from '../data/shop.js?v=my03fgfb';
import { isUnlocked } from './buildings.js?v=my03fgfb';
import { emit } from './events.js?v=my03fgfb';
import { maxHp, owned } from './items.js?v=my03fgfb';

export const itemDef = id => ITEMS.find(i => i.id === id);

// The store belongs to the break before an unlocked round.
export const shopOpen = state => state.phase === 'between' && isUnlocked(STORE.unlock, state.round + 1);

const eligible = (state, i) => owned(state, i.id) < i.max && (!i.requires || owned(state, i.requires) > 0);

// Different items in every slot. `group` guarantees one of that group.
function draw(state, group) {
  const pool = ITEMS.filter(i => eligible(state, i)), picks = [];
  const take = list => {
    const i = list[Math.floor(state.storeRng() * list.length)];
    pool.splice(pool.indexOf(i), 1);
    picks.push(i);
  };
  const wanted = pool.filter(i => i.group === group);
  if (wanted.length) take(wanted);
  while (picks.length < STORE.slots && pool.length) take(pool);
  if (wanted.length) {  // don't always put the guaranteed one first
    const at = Math.floor(state.storeRng() * picks.length);
    [picks[0], picks[at]] = [picks[at], picks[0]];
  }
  state.store.offers = picks.map(i => ({ id: i.id, sold: false }));
}

// A new break: fresh offers, reroll price back to the start.
export function openStore(state) {
  state.store.rerolls = 0;
  draw(state, state.store.visits++ ? null : STORE.firstHas);
}

export const rerollCost = state => STORE.rerollCost + STORE.rerollStep * state.store.rerolls;

export function reroll(state) {
  const cost = rerollCost(state);
  if (!shopOpen(state) || state.xp < cost) return false;
  state.xp -= cost;
  state.store.rerolls++;
  draw(state);
  emit(state, 'reroll');
  return true;
}

// The only way items are gained. No selling.
export function buyOffer(state, slot) {
  const offer = state.store.offers[slot], def = offer && itemDef(offer.id);
  if (!def || offer.sold || !shopOpen(state) || !eligible(state, def) || state.xp < def.cost) return false;
  state.xp -= def.cost;
  state.items[def.id] = owned(state, def.id) + 1;
  offer.sold = true;
  state.hero.hp = state.hero.maxHp = maxHp(state);
  emit(state, 'buy', { id: def.id });
  return true;
}
