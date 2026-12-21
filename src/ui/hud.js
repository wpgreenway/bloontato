import { WAVES } from '../data/waves.js';

export function createHud() {
  const $ = id => document.getElementById(id);
  const el = { wave: $('p-wave'), core: $('p-core'), hero: $('p-hero'), coins: $('p-coins'),
    lv: $('p-lv'), xp: $('xp-fill'), banner: $('banner') };
  const last = {};
  const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

  return {
    update(s) {
      set('wave', s.wave, v => el.wave.textContent = `🌊 Wave ${v}/${WAVES.length}`);
      set('core', s.core.hp, v => el.core.textContent = `🏰 Core ${v}/${s.core.maxHp}`);
      const h = s.hero, hv = h.koT > 0 ? 'KO' + Math.ceil(h.koT) : h.hp;
      set('hero', hv, () => el.hero.textContent = h.koT > 0 ? `💫 Recovering ${Math.ceil(h.koT)}s` : `🦸 ${h.hp}/${h.maxHp}`);
      set('coins', s.coins, v => el.coins.textContent = `🪙 ${v}`);
      set('lv', s.level, v => el.lv.textContent = `Lv ${v}`);
      set('xp', Math.round((s.xp / s.xpNext) * 100), v => el.xp.style.width = v + '%');
      const bt = s.banner ? s.banner.text : '';
      set('banner', bt, v => { el.banner.textContent = v; el.banner.classList.toggle('on', !!v); });
    },
  };
}
