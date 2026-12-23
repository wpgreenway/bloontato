// Dirty-checked DOM HUD: reads state, writes only what changed.
import { BASE } from '../data/config.js?v=my05ez10';
import { ICONS } from './icons.js?v=my05ez10';

export function createHud(rounds) {
  const $ = id => document.getElementById(id);
  const el = { hud: $('hud'), round: $('p-round'), base: $('p-base'), hero: $('p-hero'), xp: $('p-xp'), gold: $('p-gold') };
  const text = {};
  for (const k of ['round', 'base', 'hero', 'xp', 'gold']) {
    el[k].innerHTML = `${ICONS[k]}<span></span>`;
    text[k] = el[k].lastElementChild;
  }
  const last = {};
  const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

  return {
    update(s) {
      set('show', s.phase === 'combat', v => { el.hud.hidden = !v; });
      set('round', s.sweepT > 0 ? `Grab gold ${Math.ceil(s.sweepT)}s` : `Round ${s.round}/${rounds}`, v => { text.round.textContent = v; });
      set('base', s.base.hp, v => { text.base.textContent = `Base ${v}`; });
      set('baseLow', s.base.hp <= s.base.maxHp * BASE.lowFrac, v => el.base.classList.toggle('low', v));
      const h = s.hero;
      set('heroLow', h.koT > 0 || h.hp <= h.maxHp * BASE.lowFrac, v => el.hero.classList.toggle('low', v));
      set('hero', h.koT > 0 ? `KO ${Math.ceil(h.koT)}s` : `Hero ${h.hp}/${h.maxHp}`, v => { text.hero.textContent = v; });
      set('xp', s.xp, v => { text.xp.textContent = `XP ${v}`; });
      set('gold', s.gold, v => { text.gold.textContent = `Gold ${v}`; });
    },
  };
}
