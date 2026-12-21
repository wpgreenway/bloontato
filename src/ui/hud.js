import { ENEMIES } from '../data/enemies.js?v=mxwswkkm';
import { WAVES } from '../data/waves.js?v=mxwswkkm';

export function createHud() {
  const $ = id => document.getElementById(id);
  const el = { wave: $('p-wave'), core: $('p-core'), hero: $('p-hero'), coins: $('p-coins'),
    lv: $('p-lv'), xp: $('xp-fill'), banner: $('banner'), start: $('start'), boss: $('boss'), bossName: $('boss-name'), bossFill: $('boss-fill') };
  const last = {};
  const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

  return {
    update(s) {
      const prep = s.phase === 'prep' && !s.result;
      set('wave', s.wave + (prep ? 'p' : ''), () => el.wave.textContent = `🌊 Wave ${s.wave}/${WAVES.length}${prep ? ' · Prep' : ''}`);
      set('start', prep && !s.pick, v => el.start.hidden = !v);
      set('core', s.core.hp, v => el.core.textContent = `🏰 Core ${v}/${s.core.maxHp}`);
      const h = s.hero, hv = h.koT > 0 ? 'KO' + Math.ceil(h.koT) : h.hp;
      set('hero', hv, () => el.hero.textContent = h.koT > 0 ? `💫 Recovering ${Math.ceil(h.koT)}s` : `🦸 ${h.hp}/${h.maxHp}`);
      set('coins', s.coins, v => el.coins.textContent = `🪙 ${v}`);
      set('lv', s.level, v => el.lv.textContent = `Lv ${v}`);
      set('xp', Math.round((s.xp / s.xpNext) * 100), v => el.xp.style.width = v + '%');
      let b = null;  // Boss HP bar (Wave 5 Baron Volt / Wave 10 Overlord Grime)
      for (const e of s.enemies) if (ENEMIES[e.type].boss) { b = e; break; }
      set('boss', b ? b.id : 0, () => { el.boss.hidden = !b; if (b) el.bossName.textContent = ENEMIES[b.type].name; });
      set('bossHp', b ? Math.max(0, Math.round((b.hp / ENEMIES[b.type].hp) * 100)) : 0, v => el.bossFill.style.width = v + '%');
      const bt = s.banner ? s.banner.text : '';
      set('banner', bt, v => { el.banner.textContent = v; el.banner.classList.toggle('on', !!v); });
    },
  };
}
