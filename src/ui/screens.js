// Title, win, defeat (and the between-round screen while the shop is locked; ui/shop.js replaces it after). Rebuilt only when the phase or round changes.
import { shopOpen } from '../core/progression.js?v=mxzb2s3y';
import { buildOpen } from '../core/buildings.js?v=mxzb2s3y';

const ARM_MS = 450;  // ignore taps right after a screen appears under a busy thumb

export function createScreens(rounds, { start, restart }) {
  const root = document.getElementById('screen');
  let key = '', shownAt = 0, action = null;

  root.addEventListener('click', e => {
    if (!e.target.closest('button') || performance.now() - shownAt < ARM_MS) return;
    action?.();
  });

  const stats = s => `<div class="stats">
    <div class="stat">Base HP<b>${s.base.hp}/${s.base.maxHp}</b></div>
    <div class="stat">XP<b>${s.xp}</b></div>
    <div class="stat">Gold<b>${s.gold}</b></div></div>`;

  function content(s, best) {
    switch (s.phase) {
      case 'title': return ['<h1>CAPE WATCH</h1><p>Defend the Base. Grab the gold before it fades.</p>' +
        '<p class="hint">Drag anywhere to fly (or WASD / arrows). You fire on your own.</p>' +
        (best ? `<p class="hint">Best round cleared: ${best}</p>` : ''), 'START', start];
      case 'between': return shopOpen(s) || buildOpen(s) ? null : [`<h2>Round ${s.round} cleared</h2>${stats(s)}<p>Round ${s.round + 1} of ${rounds} is next.</p>`, 'NEXT ROUND', start];
      case 'won': return [`<h1>YOU WIN</h1><p>All ${rounds} rounds cleared.</p>${stats(s)}`, 'PLAY AGAIN', restart];
      case 'lost': return [`<h1>DEFEAT</h1><p>The Base fell in round ${s.round}.</p>${stats(s)}`, 'RESTART', restart];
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
      root.innerHTML = `${c[0]}<button class="btn">${c[1]}</button>`;
      action = c[2];
      if (!samePhase) shownAt = performance.now();
    },
  };
}
