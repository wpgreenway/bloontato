// 3-card upgrade offers: build the pool, roll cards, apply the chosen one. Pure (no DOM).
import { WEAPONS, HERO_SLOTS, MAX_POWER_LV } from '../data/weapons.js?v=mxwt9lm9';
import { RARITY, WAVE_LUCK, NEW_POWER_BOOST, NEW_POWER_RARITY, POWER_LV_RARITY, STATS } from '../data/upgrades.js?v=mxwt9lm9';

function pool(s) {
  const own = s.hero.powers, c = [];
  if (own.length < HERO_SLOTS)
    for (const id in WEAPONS) if (!own.some(p => p.id === id)) {
      const w = WEAPONS[id];
      c.push({ kind: 'new', ref: id, rarity: NEW_POWER_RARITY, icon: w.icon, title: 'New: ' + w.short, desc: w.blurb });
    }
  for (const p of own) if (p.lv < MAX_POWER_LV) {
    const w = WEAPONS[p.id];
    c.push({ kind: 'lv', ref: p.id, rarity: POWER_LV_RARITY[p.lv + 1], icon: w.icon, title: `${w.short} Lv ${p.lv + 1}`, desc: w.levels[p.lv].up });
  }
  for (const u of STATS) c.push({ kind: 'stat', ref: u.id, rarity: u.rarity, icon: u.icon, title: u.title, desc: u.desc });
  return c;
}

export function makeOffer(s, src) {
  const c = pool(s), cards = [];
  const weight = k => RARITY[k.rarity].weight * (k.kind === 'new' ? NEW_POWER_BOOST : 1) *
    (src === 'wave' && k.rarity !== 'common' ? WAVE_LUCK : 1);
  while (cards.length < 3 && c.length) {
    let r = s.rng() * c.reduce((a, k) => a + weight(k), 0), i = 0;
    for (; i < c.length - 1; i++) { r -= weight(c[i]); if (r < 0) break; }
    cards.push(c.splice(i, 1)[0]);
  }
  return { src, cards };
}

// Shows at most one pick at a time; the rest wait in s.picks (FIFO).
export function nextPick(s) {
  if (!s.pick && s.picks.length) s.pick = makeOffer(s, s.picks.shift());
}

export function choosePick(s, i) {
  const k = s.pick && s.pick.cards[i];
  if (!k) return false;
  const h = s.hero;
  if (k.kind === 'new') h.powers.push({ id: k.ref, lv: 1, cd: 0 });
  else if (k.kind === 'lv') h.powers.find(p => p.id === k.ref).lv++;
  else {
    const u = STATS.find(x => x.id === k.ref);
    s[u.target][u.key] += u.add;
    if (u.heal) h.hp = Math.min(h.maxHp, h.hp + u.heal);
  }
  s.pick = null;
  nextPick(s);
  return true;
}
