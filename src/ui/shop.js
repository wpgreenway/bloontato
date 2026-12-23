// Between-round shop: header with tabs, the XP store (Hero) and the Gold build view (Base).
// Cards are built once; only changed values are written. Purchases go through core.
import { GROUPS, ITEMS, STORE } from '../data/shop.js?v=my05ez10';
import { buyOffer, itemDef, reroll, rerollCost, shopOpen } from '../core/store.js?v=my05ez10';
import { owned } from '../core/items.js?v=my05ez10';
import { buildOpen } from '../core/buildings.js?v=my05ez10';
import { createBuildPanel } from './buildPanel.js?v=my05ez10';
import { ICONS } from './icons.js?v=my05ez10';

const ARM_MS = 600;  // purchases can't be undone: ignore taps right after the shop appears

export function createShop(rounds, { getState, next, toWorld }) {
  const root = document.getElementById('shop'), game = document.getElementById('game');
  root.innerHTML = `<div class="shop-head">
      <div class="shop-info"><b class="s-title"></b><span class="s-base">${ICONS.base}<span></span></span></div>
      <div class="s-xp">${ICONS.xp}<span></span></div>
      <div class="tabs" hidden><button class="tab" data-tab="hero">HERO<b></b></button><button class="tab" data-tab="base">BASE<b></b></button></div>
      <button class="btn s-next"><span>NEXT ROUND</span>${ICONS.play}</button>
    </div>
    <div class="store">
      <div class="shop-grid">${Array.from({ length: STORE.slots }, (_, i) => `<button class="card" data-slot="${i}">
        <span class="c-band"><span class="c-icon"></span><span class="c-kind"></span></span><span class="c-name"></span><span class="c-text"></span>
        <span class="c-have"></span><span class="c-cost"></span></button>`).join('')}</div>
      <div class="store-bar"><span class="s-build"></span><button class="s-reroll">REROLL<b></b></button></div>
    </div>
    <div class="build" hidden></div>`;
  const q = s => root.querySelector(s);
  const head = { title: q('.s-title'), base: q('.s-base span'), xp: q('.s-xp'), xpText: q('.s-xp span'), next: q('.s-next'), tabs: q('.tabs') };
  const tabs = [...root.querySelectorAll('.tab')], store = q('.store'), rolls = q('.s-reroll'), mine = q('.s-build'), build = q('.build');
  const cards = [...root.querySelectorAll('.shop-grid .card')].map(el => ({
    el, kind: el.querySelector('.c-kind'), name: el.querySelector('.c-name'), text: el.querySelector('.c-text'),
    have: el.querySelector('.c-have'), cost: el.querySelector('.c-cost'), icon: el.querySelector('.c-icon'), key: '',
  }));
  let buildKey = null, rollKey = '';
  let open = false, shownAt = 0, headKey = '', tab = 'hero', seenBase = false, run = null;
  const armed = () => performance.now() - shownAt >= ARM_MS;
  const panel = createBuildPanel(build, { getState, toWorld, armed });

  root.querySelector('.shop-head').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !armed()) return;
    if (b === head.next) next();
    else { tab = b.dataset.tab; panel.reset(); }
  });
  store.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !armed()) return;
    if (b === rolls) reroll(getState());
    else buyOffer(getState(), +b.dataset.slot);
  });

  function updateCard(s, c, offer) {
    c.el.hidden = !offer;
    if (!offer) return;
    const item = itemDef(offer.id), have = owned(s, item.id);
    const state = offer.sold ? 'sold' : s.xp >= item.cost ? 'buy' : 'poor';
    const key = `${item.id}|${have}|${state}`;
    if (key === c.key) return;
    c.key = key;
    c.el.dataset.state = state;
    c.el.dataset.group = item.group;
    if (c.el.dataset.item !== item.id) {
      c.el.dataset.item = item.id;
      c.icon.innerHTML = ICONS[item.id] ?? '';
    }
    c.el.setAttribute('aria-disabled', state !== 'buy');
    c.kind.textContent = GROUPS[item.group];
    c.name.textContent = item.name;
    // a sold card keeps describing what was just bought
    const line = offer.sold ? have - 1 : have;
    c.text.textContent = Array.isArray(item.text) ? item.text[line] : item.text;
    // one socket per stack, filled for each one owned
    c.have.innerHTML = item.max > 1 ? Array.from({ length: item.max }, (_, i) => `<i${i < have ? ' class="on"' : ''}></i>`).join('') : '';
    c.have.setAttribute('aria-label', item.max > 1 ? `Owned ${have} of ${item.max}` : '');
    const full = offer.sold && have >= item.max;
    c.el.classList.toggle('full', full);
    c.cost.textContent = full ? 'MAX' : offer.sold ? 'BOUGHT' : `${item.cost} XP`;
  }

  function updateHero(s) {
    cards.forEach((c, i) => updateCard(s, c, s.store.offers[i]));
    const list = ITEMS.filter(i => owned(s, i.id)).map(i => (owned(s, i.id) > 1 ? `${i.name} ×${owned(s, i.id)}` : i.name));
    const text = list.length ? `Your build: ${list.join(', ')}` : 'Your build: Blaster';
    if (text !== buildKey) mine.textContent = buildKey = text;
    const cost = rerollCost(s), k = `${cost}|${s.xp >= cost}`;
    if (k !== rollKey) {
      rollKey = k;
      rolls.lastElementChild.textContent = `${cost} XP`;
      rolls.dataset.state = s.xp >= cost ? 'buy' : 'poor';
      rolls.setAttribute('aria-disabled', s.xp < cost);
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
        head.xpText.textContent = `XP ${s.xp}`;
        head.xp.hidden = gold;
        head.tabs.hidden = !gold;
        tabs[0].lastElementChild.textContent = `${s.xp} XP`;
        tabs[1].lastElementChild.textContent = `${s.gold} Gold`;
        tabs.forEach(t => t.classList.toggle('on', (t.dataset.tab === 'base') === onBase));
        root.classList.toggle('building', onBase);
        store.hidden = onBase;
        build.hidden = !onBase;
      }
      if (onBase) panel.update(s);
      else updateHero(s);
    },
    // non-null while the map is showing behind the shop
    buildView: () => (open && !build.hidden ? panel.view() : null),
  };
}
