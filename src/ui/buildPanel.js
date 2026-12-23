// The Base tab of the between-round shop: a see-through map view (tap tower pads, drag to scroll)
// and a small dock of Gold purchases for whatever is selected. All validation is in core/buildings.js.
import { BARRICADE, BASE_HP, PULSE, REPAIR, TOWERS } from '../data/defenses.js?v=my032gd9';
import { MAP } from '../data/maps.js?v=my032gd9';
import { barricadeOffer, barricadesOpen, baseUpgradesOpen, buildTower, buyBarricade, maxHpOffer, padOpen, pulseOffer, repairBase, repairOffer, towerOffer, towerTypes, upgradable, upgradeBaseHp, upgradeOffer, upgradePulse, upgradesOpen, upgradeTower } from '../core/buildings.js?v=my032gd9';

import { ICONS } from './icons.js?v=my032gd9';
const DRAG_PX = 10, TAP_PX = 34;

// Card descriptions for the current selection.
function cardsFor(s, sel) {
  if (sel?.kind === 'pad') {
    const built = s.towers[sel.id], pad = MAP.pads.find(p => p.id === sel.id);
    if (built) {
      const def = TOWERS[built.type], name = built.level ? `${def.name} II` : def.name;
      const info = (text, label) => ({ title: 'Tower pad', cards: [{ icon: built.type, name, text, label, done: true }] });
      if (built.level) return info(def.upgrade.text, 'UPGRADED');
      if (!upgradable(pad)) return info('No upgrades by the Base', 'BUILT');
      if (!upgradesOpen(s)) return info(def.text, 'BUILT');
      return { title: name, cards: [{ icon: 'upgrade', name: 'Upgrade', text: def.upgrade.text, offer: upgradeOffer(s, sel.id), buy: () => upgradeTower(s, sel.id) }] };
    }
    return { title: 'Empty tower pad', cards: towerTypes(s, pad).map(type =>
      ({ icon: type, name: TOWERS[type].name, text: TOWERS[type].text, offer: towerOffer(s, sel.id, type), buy: () => buildTower(s, sel.id, type) })) };
  }
  if (sel?.kind === 'bar') {
    const b = s.barricades[sel.id], offer = barricadeOffer(s, sel.id);
    return { title: b ? `Barricade ${Math.ceil(b.hp)}/${BARRICADE.hp}` : 'Barricade spot', cards: [b
      ? { icon: 'repair', name: 'Repair', text: 'Restore the barricade', offer, label: offer.done ? 'FULL' : null, buy: () => buyBarricade(s, sel.id) }
      : { icon: 'barricade', name: 'Barricade', text: 'Slows the lane, can break', offer, buy: () => buyBarricade(s, sel.id) }] };
  }
  if (!baseUpgradesOpen(s)) return { title: 'Tap a pad by the Base', cards: [] };
  const pulse = PULSE.ranks[s.pulseRank + 1];
  return { title: 'Base · tap a pad, drag to look', cards: [
    { icon: 'repair', name: 'Repair', text: `+${REPAIR.amount} Base HP`, offer: repairOffer(s), label: s.base.hp >= s.base.maxHp ? 'FULL' : null, buy: () => repairBase(s) },
    { icon: 'maxhp', name: 'Max HP', text: `Base HP +${BASE_HP.bonus}`, offer: maxHpOffer(s), buy: () => upgradeBaseHp(s) },
    { icon: 'pulse', name: s.pulseRank ? 'Pulse II' : 'Pulse', text: pulse ? 'Base pushes foes back' : 'Fully upgraded', offer: pulseOffer(s), buy: () => upgradePulse(s) },
  ] };
}

export function createBuildPanel(root, { getState, toWorld, armed }) {
  root.innerHTML = `<div class="b-view" aria-label="Map: tap a tower pad"></div>
    <div class="b-dock">
      <div class="b-head"><span class="b-title"></span><button class="b-back" data-back hidden>BACK</button></div>
      <div class="b-cards">${[0, 1, 2].map(i => `<button class="card gold" data-i="${i}">
        <span class="c-icon"></span><span class="c-name"></span><span class="c-text"></span><span class="c-cost"></span></button>`).join('')}</div>
    </div>`;
  const view = root.querySelector('.b-view'), title = root.querySelector('.b-title'), back = root.querySelector('.b-back');
  const slots = [...root.querySelectorAll('.card')].map(el => ({
    el, icon: el.querySelector('.c-icon'), name: el.querySelector('.c-name'), text: el.querySelector('.c-text'), cost: el.querySelector('.c-cost'), key: '',
  }));
  const home = () => ({ ...MAP.buildFocus });
  let sel = null, cam = home(), cards = [], drag = null, headKey = '';

  root.querySelector('.b-dock').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !armed()) return;
    if (b === back) sel = null;
    else cards[+b.dataset.i]?.buy?.();
  });

  // Nearest pad to a tap, measured in screen pixels so targets stay finger sized at any zoom.
  function pick(x, y) {
    const s = getState(), w = toWorld(x, y);
    let best = null, bd = Infinity;
    const consider = (kind, id, point) => {
      const d = Math.hypot(point.x - w.x, point.y - w.y) * w.scale;
      if (d < bd) { bd = d; best = { kind, id }; }
    };
    for (const p of MAP.pads) if (s.towers[p.id] || padOpen(s, p)) consider('pad', p.id, p);
    for (const b of MAP.barricades) if (s.barricades[b.id] || barricadesOpen(s)) consider('bar', b.id, b);
    return bd <= Math.max(TAP_PX, 36 * w.scale) ? best : null;
  }

  view.addEventListener('pointerdown', e => {
    if (drag) return;
    e.preventDefault();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    view.setPointerCapture?.(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > DRAG_PX) drag.moved = true;
    if (drag.moved) {
      const { scale } = toWorld(0, 0);
      cam.x -= (e.clientX - drag.x) / scale;
      cam.y -= (e.clientY - drag.y) / scale;
    }
    drag.x = e.clientX; drag.y = e.clientY;
  });
  view.addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && armed()) sel = pick(e.clientX, e.clientY);
    drag = null;
  });
  view.addEventListener('pointercancel', () => { drag = null; });
  view.addEventListener('contextmenu', e => e.preventDefault());

  return {
    // forget selection and scroll position (new break)
    reset() { sel = null; cam = home(); drag = null; },
    update(s) {
      const next = cardsFor(s, sel);
      cards = next.cards;
      const hk = `${next.title}|${!!sel}`;
      if (hk !== headKey) { headKey = hk; title.textContent = next.title; back.hidden = !sel; }
      slots.forEach((slot, i) => {
        const c = cards[i];
        const state = !c ? 'none' : c.done || c.offer.done ? 'max' : c.offer.can ? 'buy' : 'poor';
        const label = !c ? '' : c.label ?? (c.offer.done ? 'MAX' : `${c.offer.cost} Gold`);
        const key = c ? `${c.icon}|${c.name}|${c.text}|${label}|${state}` : 'none';
        if (key === slot.key) return;
        slot.key = key;
        slot.el.hidden = !c;
        if (!c) return;
        slot.el.dataset.state = state;
        slot.el.setAttribute('aria-disabled', state !== 'buy');
        slot.icon.innerHTML = ICONS[c.icon] ?? '';
        slot.name.textContent = c.name;
        slot.text.textContent = c.text;
        slot.cost.textContent = label;
      });
    },
    // what the renderer needs; `cam` is shared so the viewport can clamp the scroll
    view() {
      const r = view.getBoundingClientRect();
      return { rect: { l: r.left, t: r.top, w: r.width, h: r.height }, cam, sel };
    },
  };
}
