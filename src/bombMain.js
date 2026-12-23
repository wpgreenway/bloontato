// The Bomb Test page: RAF loop, its few DOM controls, and the event hand-off to effects and sound.
import { MAX_DT } from './data/config.js?v=my07w11l';
import { BOMB, MAP, STARS, TOWERS, WAVES } from './data/bombTest.js?v=my07w11l';
import { build, createBombState, startWave, throwBomb, tickBomb } from './core/bombSim.js?v=my07w11l';
import { createBombInput } from './input/bombInput.js?v=my07w11l';
import { createBombScene } from './render/bombScene.js?v=my07w11l';
import { createVfx } from './render/vfx.js?v=my07w11l';
import { createSfx } from './audio/sfx.js?v=my07w11l';
import { actionSide, setActionSide } from './ui/storage.js?v=my07w11l';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), bar = $('bomb-bar'), end = $('bomb-end');
const scene = createBombScene(canvas), vfx = createVfx(), sfx = createSfx();
let state = createBombState(), last = 0, aimT = 0, selected = null;

// the aim half is the action side picked in the main game
const input = createBombInput(canvas, {
  aimOnLeft: () => actionSide() === 'left',
  release(target) {
    const p = scene.aimPoint(state, target);
    if (p) throwBomb(state, p.x, p.y);
  },
});

const text = {};
const set = (el, key, v) => { if (text[key] !== v) { text[key] = v; el.textContent = v; } };

const paintMute = () => $('mute').classList.toggle('off', sfx.isMuted());
$('mute').addEventListener('click', () => { sfx.toggle(); paintMute(); });
paintMute();
$('bomb-side').addEventListener('click', () => { setActionSide(actionSide() === 'left' ? 'right' : 'left'); input.reset(); });

bar.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tower) selected = selected === b.dataset.tower ? null : b.dataset.tower;
  else { selected = null; input.reset(); startWave(state); }
});
// with a tower chosen, tap a spot to build it
canvas.addEventListener('click', e => {
  if (state.phase !== 'build' || !selected) return;
  const r = canvas.getBoundingClientRect(), w = scene.toWorld(e.clientX - r.left, e.clientY - r.top);
  const near = MAP.pads.map((p, i) => [Math.hypot(p.x - w.x, p.y - w.y), i]).sort((a, b) => a[0] - b[0])[0];
  if (near[0] <= 70 && build(state, near[1], selected)) selected = null;
});
$('bomb-again').addEventListener('click', () => { vfx.reset(); input.reset(); state = createBombState(); });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) input.reset(); });

let shown = '';
function ui() {
  const s = state;
  set($('bomb-wave'), 'wave', `Wave ${Math.min(s.wave + 1, WAVES.length)}/${WAVES.length}`);
  set($('bomb-base'), 'base', `Base ${s.base.hp}`);
  set($('bomb-gold'), 'gold', `Gold ${s.gold}`);
  set($('bomb-side'), 'side', `AIM: ${actionSide().toUpperCase()}`);
  const key = `${s.phase}|${s.gold}|${selected}`;
  if (key === shown) return;
  shown = key;
  bar.hidden = s.phase !== 'build';
  for (const b of bar.querySelectorAll('[data-tower]')) {
    const spec = TOWERS[b.dataset.tower];
    b.textContent = `${spec.name} ${spec.cost}`;
    b.disabled = s.gold < spec.cost || Object.keys(s.towers).length >= MAP.pads.length;
    b.classList.toggle('on', selected === b.dataset.tower);
  }
  const over = s.phase === 'won' || s.phase === 'lost';
  end.classList.toggle('show', over);
  if (!over) return;
  const stars = s.phase === 'won' ? 1 + (s.base.hp >= STARS[1]) + (s.base.hp >= STARS[0]) : 0;
  const { thrown, hits, direct } = s.stats;
  $('bomb-title').textContent = s.phase === 'won' ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'DEFEAT';
  $('bomb-stats').textContent = `Base ${s.base.hp}/${s.base.maxHp} · ${thrown} bombs · ${thrown ? Math.round(100 * hits / thrown) : 0}% hit · ${direct} direct`;
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  const dt = Math.min(Math.max(0, now - last) / 1000, MAX_DT);
  last = now;
  if (!document.hidden && canvas.clientWidth > canvas.clientHeight) {
    aimT = input.aiming() ? aimT + dt : 0;
    const speed = aimT > 0 && aimT < BOMB.aimSlowMax ? BOMB.aimSlow : 1;
    tickBomb(state, input.read(), dt * speed);
    vfx.update(dt * speed);
  }
  vfx.consume(state.events);
  sfx.consume(state.events);
  state.events.length = 0;
  ui();
  scene.draw(state, { aim: state.phase === 'wave' ? scene.aimPoint(state, input.target()) : null, input, vfx, pick: !!selected });
}
requestAnimationFrame(frame);
