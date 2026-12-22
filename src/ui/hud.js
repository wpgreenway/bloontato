// Dirty-checked DOM HUD: reads state, writes only what changed.
import { BASE } from '../data/config.js?v=mxysbsau';

export function createHud(rounds) {
  const $ = id => document.getElementById(id);
  const el = { hud: $('hud'), round: $('p-round'), base: $('p-base'), hero: $('p-hero'), xp: $('p-xp'), gold: $('p-gold') };
  const last = {};
  const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

  return {
    update(s) {
      set('show', s.phase === 'combat', v => { el.hud.hidden = !v; });
      set('round', s.round, v => { el.round.textContent = `Round ${v}/${rounds}`; });
      set('base', s.base.hp, v => { el.base.textContent = `Base ${v}`; });
      set('baseLow', s.base.hp <= s.base.maxHp * BASE.lowFrac, v => el.base.classList.toggle('low', v));
      const h = s.hero;
      set('hero', h.koT > 0 ? `KO ${Math.ceil(h.koT)}s` : `Hero ${h.hp}/${h.maxHp}`, v => { el.hero.textContent = v; });
      set('xp', s.xp, v => { el.xp.textContent = `XP ${v}`; });
      set('gold', s.gold, v => { el.gold.textContent = `Gold ${v}`; });
    },
  };
}
