import { MAX_DT } from './data/config.js';
import { createState } from './core/gameState.js';
import { startWave, tick } from './core/simulation.js';
import { createInput } from './input/inputManager.js';
import { createRenderer } from './render/renderer.js';
import { createHud } from './ui/hud.js';
import { createModals } from './ui/modals.js';

const canvas = document.getElementById('canvas');
const input = createInput(canvas);
const renderer = createRenderer(canvas, input);
const hud = createHud();
let state = createState();
let playing = false, hidden = document.hidden, last = 0;

const modals = createModals(() => {
  state = createState(); startWave(state);
  input.reset(); modals.hide(); playing = true; last = 0;
});
modals.title();

document.addEventListener('visibilitychange', () => { hidden = document.hidden; last = 0; });

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  const dt = Math.min((now - last) / 1000, MAX_DT);
  last = now;
  if (playing && !hidden) {
    tick(state, input.read(), dt);
    if (state.result) { playing = false; modals.end(state.result, state); }
  }
  renderer.draw(state);
  hud.update(state);
}
requestAnimationFrame(frame);
