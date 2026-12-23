// On-screen DASH button, shown only once owned. Uses pointerdown: iOS sends no `click` for a second finger.
import { DASH_RANKS } from '../data/traits.js?v=my07w11l';
import { owned } from '../core/items.js?v=my07w11l';

export function createDashButton(press) {
  const el = document.getElementById('dash');
  let shown = false, fill = -1;
  el.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
  el.addEventListener('contextmenu', e => e.preventDefault());

  return {
    update(s) {
      const rank = DASH_RANKS[owned(s, 'dash')];
      const show = !!rank && s.phase === 'combat';
      if (show !== shown) { shown = show; el.hidden = !show; }
      if (!show) return;
      const pct = s.hero.koT > 0 ? 100 : Math.ceil(s.hero.dashCd / rank.cooldown * 20) * 5;
      if (pct !== fill) {
        fill = pct;
        el.style.setProperty('--wait', `${pct}%`);
        el.classList.toggle('cooling', pct > 0);
      }
    },
  };
}
