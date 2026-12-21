import { MAX_DT, PADS } from './data/config.js?v=mxwnycod';
import { createState } from './core/gameState.js?v=mxwnycod';
import { choosePick } from './core/picks.js?v=mxwnycod';
import { startWave, tick, padAt, padNear, buildTurret, upgradeTurret, sellTurret } from './core/simulation.js?v=mxwnycod';
import { createInput } from './input/inputManager.js?v=mxwnycod';
import { createRenderer } from './render/renderer.js?v=mxwnycod';
import { createHud } from './ui/hud.js?v=mxwnycod';
import { createModals } from './ui/modals.js?v=mxwnycod';

const canvas = document.getElementById('canvas');
const input = createInput(canvas);
const renderer = createRenderer(canvas, input);
const hud = createHud();
let state = createState();
let playing = false, hidden = document.hidden, last = 0;
let sel = -1, selBy = null, nearPad = -1;  // selected pad, how it was opened, walk-near tracking

const modals = createModals(() => {
  state = createState(); deselect(); nearPad = -1;
  input.reset(); modals.hide(); playing = true; last = 0;
}, {
  pick: i => choosePick(state, i),
  build: (i, t) => { buildTurret(state, i, t); modals.refresh(state); },
  upgrade: i => { upgradeTurret(state, i); modals.refresh(state); },
  sell: i => { sellTurret(state, i); modals.refresh(state); },
  close: () => deselect(),
  anchor: i => renderer.toClient(PADS[i].x, PADS[i].y),
});
modals.title();

function select(i, by) { sel = i; selBy = by; modals.openPad(state, i); }
function deselect() { sel = -1; selBy = null; modals.closePad(); }
function beginWave() {
  if (!playing || state.phase !== 'prep' || state.result || state.pick) return;
  deselect(); nearPad = -1; startWave(state);
}

document.getElementById('start').addEventListener('click', beginWave);
window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); beginWave(); } });
input.onTap = (x, y) => {
  if (!playing || state.phase !== 'prep' || state.pick) return;
  const [lx, ly] = renderer.toLogical(x, y), i = padAt(lx, ly);
  if (i >= 0) select(i, 'tap'); else deselect();
};
document.addEventListener('visibilitychange', () => { hidden = document.hidden; last = 0; });

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  const dt = Math.min((now - last) / 1000, MAX_DT);
  last = now;
  if (playing && !hidden) {
    tick(state, input.read(), dt);
    if (state.result) { playing = false; deselect(); modals.end(state.result, state); }
    else if (state.pick) { if (sel >= 0) deselect(); nearPad = -1; }
    else if (state.phase === 'prep') {  // walk-near-pad convenience
      const n = padNear(state.hero);
      if (n !== nearPad) {
        nearPad = n;
        if (n >= 0 && sel !== n) select(n, 'near'); else if (n < 0 && selBy === 'near') deselect();
      }
      modals.refresh(state);
    }
  }
  if (state.pick && !modals.picking()) input.reset();
  modals.pick(playing && !state.result ? state.pick : null);
  renderer.draw(state, { sel });
  hud.update(state);
}
requestAnimationFrame(frame);
