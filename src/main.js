import { MAX_DT } from './data/config.js?v=mxyq6k9f';
import { createState } from './core/gameState.js?v=mxyq6k9f';
import { roundCount, skipRound, startRound, tick } from './core/simulation.js?v=mxyq6k9f';
import { koHero } from './core/combat.js?v=mxyq6k9f';
import { devAddGold, devAddXp } from './core/progression.js?v=mxyq6k9f';
import { createInput } from './input/inputManager.js?v=mxyq6k9f';
import { createScene } from './render/scene.js?v=mxyq6k9f';
import { createVfx } from './render/vfx.js?v=mxyq6k9f';
import { createSfx } from './audio/sfx.js?v=mxyq6k9f';
import { createHud } from './ui/hud.js?v=mxyq6k9f';
import { createShop } from './ui/shop.js?v=mxyq6k9f';
import { createDashButton } from './ui/dashButton.js?v=mxyq6k9f';
import { createSideToggle } from './ui/sideToggle.js?v=mxyq6k9f';
import { createScreens } from './ui/screens.js?v=mxyq6k9f';
import { createDevDrawer } from './ui/devDrawer.js?v=mxyq6k9f';
import { bestRound, recordRound } from './ui/storage.js?v=mxyq6k9f';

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

createDevDrawer({
  xp: () => devAddXp(state),
  gold: () => devAddGold(state),
  skip: () => { input.reset(); skipRound(state); },
  kill: () => { if (state.phase === 'combat') koHero(state); },
});

document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) input.reset(); });

function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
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

  scene.draw(state);
  hud.update(state);
  screens.update(state, bestRound());
  shop.update(state);
  dashBtn.update(state);
  sideToggle.update(state);
}
requestAnimationFrame(frame);
