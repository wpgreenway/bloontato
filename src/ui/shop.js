// Between-round shop: header with tabs, the XP grid (Hero) and the Gold build view (Base).
// Cards are built once; only changed values are written. Purchases go through core.
import { MAX_RANK, SHOP } from '../data/shop.js?v=mxzc0mdu';
import { buyRank, nextCost, shopOpen } from '../core/progression.js?v=mxzc0mdu';
import { buildOpen } from '../core/buildings.js?v=mxzc0mdu';
import { createBuildPanel } from './buildPanel.js?v=mxzc0mdu';

const ARM_MS = 600;  // purchases can't be undone: ignore taps right after the shop appears

export function createShop(rounds, { getState, next, toWorld }) {
  const root = document.getElementById('shop'), game = document.getElementById('game');
  root.innerHTML = `<div class="shop-head">
      <div class="shop-info"><b class="s-title"></b><span class="s-base"></span></div>
      <div class="s-xp"></div>
      <div class="tabs" hidden><button class="tab" data-tab="hero">HERO<b></b></button><button class="tab" data-tab="base">BASE<b></b></button></div>
      <button class="btn s-next">NEXT ROUND</button>
    </div>
    <div class="shop-grid">${SHOP.map(i => `<button class="card ${i.row}" data-id="${i.id}">
      <span class="c-name">${i.name}</span><span class="c-pips">${'<i></i>'.repeat(MAX_RANK)}</span>
      <span class="c-text"></span><span class="c-cost"></span></button>`).join('')}</div>
    <div class="build" hidden></div>`;
  const q = s => root.querySelector(s);
  const head = { title: q('.s-title'), base: q('.s-base'), xp: q('.s-xp'), next: q('.s-next'), tabs: q('.tabs') };
  const tabs = [...root.querySelectorAll('.tab')], grid = q('.shop-grid'), build = q('.build');
  const cards = SHOP.map(item => {
    const el = q(`.shop-grid [data-id="${item.id}"]`);
    return { item, el, text: el.querySelector('.c-text'), cost: el.querySelector('.c-cost'), pips: [...el.querySelectorAll('i')], key: '' };
  });
  let open = false, shownAt = 0, headKey = '', tab = 'hero', seenBase = false, run = null;
  const armed = () => performance.now() - shownAt >= ARM_MS;
  const panel = createBuildPanel(build, { getState, toWorld, armed });

  root.querySelector('.shop-head').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !armed()) return;
    if (b === head.next) next();
    else { tab = b.dataset.tab; panel.reset(); }
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && armed()) buyRank(getState(), b.dataset.id);
  });

  function updateHero(s) {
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
  }

  return {
    update(s) {
      if (s !== run) { run = s; seenBase = false; }  // Restart makes a new state object
      const gold = buildOpen(s), show = shopOpen(s) || gold;
      if (show !== open) {
        open = show;
        root.classList.toggle('show', open);
        game.classList.toggle('shopping', open);
        if (open) {
          shownAt = performance.now();
          // open on the Base tab the first time it exists, so nobody misses it
          tab = gold && !seenBase ? 'base' : 'hero';
          panel.reset();
        }
      }
      if (!open) return;
      if (tab === 'base') seenBase = true;
      const onBase = gold && tab === 'base';
      const hk = `${s.round}|${s.base.hp}|${s.base.maxHp}|${s.xp}|${s.gold}|${gold}|${onBase}`;
      if (hk !== headKey) {
        headKey = hk;
        head.title.textContent = `Round ${s.round}/${rounds}${gold ? '' : ' done'}`;
        head.base.textContent = `Base ${s.base.hp}/${s.base.maxHp}`;
        head.xp.textContent = `XP ${s.xp}`;
        head.xp.hidden = gold;
        head.tabs.hidden = !gold;
        tabs[0].lastElementChild.textContent = `${s.xp} XP`;
        tabs[1].lastElementChild.textContent = `${s.gold} Gold`;
        tabs.forEach(t => t.classList.toggle('on', (t.dataset.tab === 'base') === onBase));
        root.classList.toggle('building', onBase);
        grid.hidden = onBase;
        build.hidden = !onBase;
      }
      if (onBase) panel.update(s);
      else updateHero(s);
    },
    // non-null while the map is showing behind the shop
    buildView: () => (open && !build.hidden ? panel.view() : null),
  };
}
