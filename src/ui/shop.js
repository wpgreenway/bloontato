// Between-round XP shop. Cards are built once; only changed values are written. Purchases go through core.
import { MAX_RANK, SHOP } from '../data/shop.js?v=mxypn8s5';
import { buyRank, nextCost, shopOpen } from '../core/progression.js?v=mxypn8s5';

const ARM_MS = 600;  // purchases can't be undone: ignore taps right after the shop appears

export function createShop(rounds, { getState, next }) {
  const root = document.getElementById('shop'), game = document.getElementById('game');
  root.innerHTML = `<div class="shop-head">
      <div class="shop-info"><b class="s-title"></b><span class="s-base"></span></div>
      <div class="s-xp"></div>
      <button class="btn s-next">NEXT ROUND</button>
    </div>
    <div class="shop-grid">${SHOP.map(i => `<button class="card ${i.row}" data-id="${i.id}">
      <span class="c-name">${i.name}</span><span class="c-pips">${'<i></i>'.repeat(MAX_RANK)}</span>
      <span class="c-text"></span><span class="c-cost"></span></button>`).join('')}</div>`;
  const q = s => root.querySelector(s);
  const head = { title: q('.s-title'), base: q('.s-base'), xp: q('.s-xp'), next: q('.s-next') };
  const cards = SHOP.map(item => {
    const el = q(`[data-id="${item.id}"]`);
    return { item, el, text: el.querySelector('.c-text'), cost: el.querySelector('.c-cost'), pips: [...el.querySelectorAll('i')], key: '' };
  });
  let open = false, shownAt = 0, headKey = '';

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || performance.now() - shownAt < ARM_MS) return;
    if (b === head.next) next();
    else buyRank(getState(), b.dataset.id);
  });

  return {
    update(s) {
      const show = shopOpen(s);
      if (show !== open) {
        open = show;
        root.classList.toggle('show', open);
        game.classList.toggle('shopping', open);
        if (open) shownAt = performance.now();
      }
      if (!open) return;
      const hk = `${s.round}|${s.base.hp}|${s.xp}`;
      if (hk !== headKey) {
        headKey = hk;
        head.title.textContent = `Round ${s.round} of ${rounds} cleared`;
        head.base.textContent = `Base HP ${s.base.hp}/${s.base.maxHp}`;
        head.xp.textContent = `XP ${s.xp}`;
      }
      for (const c of cards) {
        const rank = s.ranks[c.item.id], cost = nextCost(s, c.item.id);
        const state = cost === null ? 'max' : s.xp >= cost ? 'buy' : 'poor';
        const key = `${rank}|${state}`;
        if (key === c.key) continue;
        c.key = key;
        c.el.dataset.state = state;
        c.el.setAttribute('aria-disabled', state !== 'buy');
        c.pips.forEach((p, i) => p.classList.toggle('on', i < rank));
        c.text.textContent = cost === null ? c.item.text[MAX_RANK - 1] : c.item.text[rank];
        c.cost.textContent = cost === null ? 'MAX' : `${cost} XP`;
      }
    },
  };
}
