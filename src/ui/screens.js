// Title, win, defeat (and the between-round screen while the shop is locked; ui/shop.js replaces it after). Rebuilt only when the phase or round changes.
import { shopOpen } from '../core/store.js?v=my07w11l';
import { buildOpen } from '../core/buildings.js?v=my07w11l';
import { ICONS } from './icons.js?v=my07w11l';

// the trial mode's page, carrying this build's cache version
const BOMB_PAGE = `./bomb.html${new URL(import.meta.url).search}`;
const ARM_MS = 450;  // ignore taps right after a screen appears under a busy thumb

export function createScreens(rounds, { start, restart }) {
  const root = document.getElementById('screen');
  let key = '', shownAt = 0, action = null;

  // The Home Screen app has no reload control. Refetch the page past the HTTP cache first, so the new ?v= files are picked up.
  async function refresh(btn) {
    btn.disabled = true;
    btn.lastElementChild.textContent = 'REFRESHING…';
    try {
      const res = await fetch(location.href, { cache: 'reload' });
      if (!res.ok) throw new Error();
      location.reload();
    } catch {   // offline: stay on the working page rather than reload into an error
      btn.disabled = false;
      btn.lastElementChild.textContent = 'NO CONNECTION – RETRY';
    }
  }

  root.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || performance.now() - shownAt < ARM_MS) return;
    if (btn.classList.contains('refresh')) refresh(btn);
    else action?.();
  });

  const tile = (icon, label, value) => `<div class="stat">${ICONS[icon]}<span>${label}</span><b>${value}</b></div>`;
  const stats = s => `<div class="stats">${tile('base', 'Base HP', `${s.base.hp}/${s.base.maxHp}`)}${
    tile('xp', 'XP', s.xp)}${tile('gold', 'Gold', s.gold)}</div>`;
  const banner = (kind, title, text, s) => `<div class="panel ${kind}">${title}<p>${text}</p>${stats(s)}</div>`;

  function content(s, best) {
    switch (s.phase) {
      case 'title': return ['<h1 class="logo">CAPE WATCH</h1><div class="panel intro"><p>Defend the Base. Hold the outposts. Grab the gold.</p>' +
        '<p class="hint">Drag anywhere to fly (or WASD / arrows). You fire on your own.</p>' +
        (best ? `<p class="hint">Best round cleared: ${best}</p>` : '') + '</div>', 'START', start];
      case 'between': return shopOpen(s) || buildOpen(s) ? null
        : [banner('won', `<h2>Round ${s.round} cleared</h2>`, `Round ${s.round + 1} of ${rounds} is next.`, s), 'NEXT ROUND', start];
      case 'won': return [banner('won', '<h1>YOU WIN</h1>', `All ${rounds} rounds cleared.`, s), 'PLAY AGAIN', restart];
      case 'lost': return [banner('lost', '<h1>DEFEAT</h1>', `The Base fell in round ${s.round}.`, s), 'PLAY AGAIN', restart];
      default: return null;
    }
  }

  return {
    update(s, best) {
      // XP and Gold are part of the key so the dev buttons refresh the between screen
      const k = s.phase === 'combat' ? 'combat' : `${s.phase}:${s.round}:${s.xp}:${s.gold}`;
      if (k === key) return;
      const samePhase = k.split(':')[0] === key.split(':')[0] && k.split(':')[1] === key.split(':')[1];
      key = k;
      const c = content(s, best);
      root.classList.toggle('show', !!c);
      if (!c) { root.innerHTML = ''; action = null; return; }
      // not offered between rounds: a reload would lose the run
      const reload = s.phase === 'between' ? '' : `<button class="refresh">${ICONS.refresh}<span>REFRESH</span></button>`;
      const trial = s.phase === 'title' ? `<a class="trial" href="${BOMB_PAGE}">BOMB TEST</a>` : '';
      root.innerHTML = `${c[0]}<button class="btn"><span>${c[1]}</span>${ICONS.play}</button>${trial}${reload}`;
      action = c[2];
      if (!samePhase) shownAt = performance.now();
    },
  };
}
