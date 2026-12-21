import { TURRETS, TURRET_ORDER } from '../data/turrets.js?v=mxxdf8wm';
import { RARITY, PICK_TITLES } from '../data/upgrades.js?v=mxxdf8wm';
import { upgradeCost, sellValue } from '../core/simulation.js?v=mxxdf8wm';
import { records } from './storage.js?v=mxxdf8wm';

// hooks: { pick(i), build(i, type), upgrade(i), sell(i), close(), anchor(i) -> [clientX, clientY, scale] }
export function createModals(onPlay, hooks) {
  const m = document.getElementById('modal'), pop = document.getElementById('pop');
  const cards = document.getElementById('cards');
  let kind = null, padIdx = -1, key = '', offer = null, shownAt = 0;
  const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const recHtml = (fresh = {}) => { const r = records();
    return `<p class="rec">🏆 Best wave: <b>${r.best || '–'}</b>${fresh.best ? ' ✨ NEW!' : ''} · ⚡ Fastest win: <b>${r.fast ? fmt(r.fast) : '–'}</b>${fresh.fast ? ' ✨ NEW!' : ''}</p>`; };
  const statsHtml = s => `<div class="stats"><div class="stat">⏱️ Time<b>${fmt(s.time)}</b></div>` +
    `<div class="stat">👾 Enemies Defeated<b>${s.kills}</b></div><div class="stat">🌊 Wave Reached<b>${s.wave}</b></div></div>`;
  // one delegated listener; a short grace period stops stray thumbstick taps from picking a card
  cards.addEventListener('click', e => {
    const b = e.target.closest('.card');
    if (b && offer && performance.now() - shownAt > 350) hooks.pick(+b.dataset.i);
  });
  const show = (html) => {
    m.innerHTML = html; m.classList.add('show');
    m.querySelector('button').addEventListener('click', onPlay, { once: true });
  };

  // Build / Upgrade / Sell popover: one delegated listener, DOM rebuilt only when its key changes
  pop.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || padIdx < 0) return;
    const a = b.dataset.act;
    if (a === 'build') hooks.build(padIdx, b.dataset.type);
    else if (a === 'up') hooks.upgrade(padIdx);
    else if (a === 'sell') hooks.sell(padIdx);
    else hooks.close();
  });

  function render(s) {
    const t = s.pads[padIdx];
    let html;
    if (!t) {
      html = '<div class="ttl">Build a gadget</div><div class="row">' + TURRET_ORDER.map(k => {
        const d = TURRETS[k], c = d.levels[0].cost;
        return `<button data-act="build" data-type="${k}" ${s.coins < c ? 'disabled' : ''}>${d.icon} ${d.name.split(' ')[0]}<br>🪙${c}</button>`;
      }).join('') + '<button class="x" data-act="close">✕</button></div>';
    } else {
      const d = TURRETS[t.type], uc = upgradeCost(t);
      html = `<div class="ttl">${d.icon} ${d.name} · Lv ${t.lv}</div><div class="row">` +
        (uc === null ? '<button class="up" disabled>MAX<br>Lv 3</button>'
          : `<button class="up" data-act="up" ${s.coins < uc ? 'disabled' : ''}>⬆ Upgrade<br>🪙${uc}</button>`) +
        `<button class="sell" data-act="sell">💰 Sell<br>+${sellValue(t)}</button><button class="x" data-act="close">✕</button></div>`;
    }
    pop.innerHTML = html; pop.classList.add('show');
    const [cx, cy, sc] = hooks.anchor(padIdx), w = pop.offsetWidth, h = pop.offsetHeight, gap = 36 * sc;
    const left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
    let top = cy - gap - h;
    if (top < 64) top = Math.min(innerHeight - h - 8, cy + gap);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }

  return {
    title() { kind = 'title'; show('<h1>Cape Watch</h1><p>Drag to fly. Your hero fires automatically!</p>' + recHtml() + '<button class="btn">PLAY</button>'); },
    end(result, s, fresh) {
      if (kind === result) return; kind = result;
      show(result === 'win'
        ? `<h1>🎉 Victory!</h1><p>Overlord Grime is beaten! You saved the city!</p>${statsHtml(s)}${recHtml(fresh)}<button class="btn">Play Again</button>`
        : `<h1>Core Down!</h1><p>The bad guys got through. Try again!</p>${statsHtml(s)}${recHtml(fresh)}<button class="btn">Play Again</button>`);
    },
    pick(o) {  // dirty-checked: DOM is rebuilt only when a different offer appears
      if (o === offer) return;
      offer = o; shownAt = performance.now();
      cards.classList.toggle('show', !!o);
      cards.innerHTML = !o ? '' : `<h2>${PICK_TITLES[o.src]}</h2><div class="row">` + o.cards.map((c, i) =>
        `<button class="card ${c.rarity}" style="--rc:${RARITY[c.rarity].color}" data-i="${i}"><span class="rr">${RARITY[c.rarity].label}</span>` +
        `<span class="ic">${c.icon}</span><span class="nm">${c.title}</span><span class="ds">${c.desc}</span></button>`).join('') + '</div>';
    },
    picking: () => !!offer,
    hide() { kind = null; m.classList.remove('show'); m.innerHTML = ''; },
    openPad(s, i) { padIdx = i; key = ''; this.refresh(s); },
    closePad() { padIdx = -1; key = ''; pop.classList.remove('show'); pop.innerHTML = ''; },
    refresh(s) {
      if (padIdx < 0) return;
      const t = s.pads[padIdx];
      const k = [padIdx, t ? t.type + t.lv : '-', TURRET_ORDER.map(q => s.coins >= TURRETS[q].levels[0].cost ? 1 : 0).join(''),
        t && upgradeCost(t) !== null && s.coins >= upgradeCost(t) ? 1 : 0, innerWidth, innerHeight].join('|');
      if (k !== key) { key = k; render(s); }
    },
  };
}
