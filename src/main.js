import { MAX_DT } from './data/config.js?v=my07w11l';
import { createState } from './core/gameState.js?v=my07w11l';
import { roundCount, skipRound, startRound, tick } from './core/simulation.js?v=my07w11l';
import { koHero } from './core/combat.js?v=my07w11l';
import { devAddGold, devAddXp } from './core/progression.js?v=my07w11l';
import { createInput } from './input/inputManager.js?v=my07w11l';
import { createScene } from './render/scene.js?v=my07w11l';
import { createVfx } from './render/vfx.js?v=my07w11l';
import { createSfx } from './audio/sfx.js?v=my07w11l';
import { createHud } from './ui/hud.js?v=my07w11l';
import { createShop } from './ui/shop.js?v=my07w11l';
import { createDashButton } from './ui/dashButton.js?v=my07w11l';
import { createSideToggle } from './ui/sideToggle.js?v=my07w11l';
import { createScreens } from './ui/screens.js?v=my07w11l';
import { createPerfMeter } from './ui/perfMeter.js?v=my07w11l';
import { createDevDrawer } from './ui/devDrawer.js?v=my07w11l';
import { bestRound, recordRound } from './ui/storage.js?v=my07w11l';

const canvas = document.getElementById('canvas');
const input = createInput(canvas, () => state.phase === 'combat');
const vfx = createVfx();
const scene = createScene(canvas, input, vfx);
const sfx = createSfx();
const hud = createHud(roundCount());

const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
let state = createState(newSeed());
let last = 0;

const screens = createScreens(roundCount(), {
  start: () => { input.reset(); startRound(state); },
  restart: () => { input.reset(); vfx.reset(); state = createState(newSeed()); startRound(state); },
});

const shop = createShop(roundCount(), {
  getState: () => state,
  toWorld: (x, y) => scene.toWorld(x, y),
  next: () => { input.reset(); startRound(state); },
});
const dashBtn = createDashButton(() => input.pressDash());

const sideToggle = createSideToggle();

const muteBtn = document.getElementById('mute');
const paintMute = () => {
  muteBtn.textContent = sfx.isMuted() ? '🔇' : '🔊';
  muteBtn.classList.toggle('off', sfx.isMuted());
};
paintMute();
muteBtn.addEventListener('click', () => { sfx.toggle(); paintMute(); });

const perf = createPerfMeter();
createDevDrawer({
  perf: () => perf.toggle(),
  xp: () => devAddXp(state),
  gold: () => devAddGold(state),
  skip: () => { input.reset(); skipRound(state); },
  kill: () => { if (state.phase === 'combat') koHero(state); },
});

// iOS Safari can pinch-zoom the page despite the viewport tag
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) input.reset(); });

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  const interval = now - last, began = performance.now();
  const dt = Math.min(Math.max(0, now - last) / 1000, MAX_DT);
  last = now;

  if (!document.hidden) {
    const was = state.phase;
    tick(state, input.read(), dt);
    vfx.update(dt);
    if (was === 'combat' && state.phase !== 'combat') input.reset();
  }
  // every frame: hand the events to each consumer, then clear once
  vfx.consume(state.events);
  sfx.consume(state.events);
  state.events.length = 0;

  if (state.phase === 'between' || state.phase === 'won') recordRound(state.round);

  shop.update(state);
  scene.draw(state, shop.buildView());
  hud.update(state);
  screens.update(state, bestRound());
  dashBtn.update(state);
  sideToggle.update(state);
  perf.frame(interval, performance.now() - began, state);
}
requestAnimationFrame(frame);
