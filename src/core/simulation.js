import { HERO } from '../data/config.js?v=my032gd9';
import { ROUNDS } from '../data/rounds.js?v=my032gd9';
import { emit } from './events.js?v=my032gd9';
import { loadRound, tickSpawner } from './spawner.js?v=my032gd9';
import { moveEnemies, moveHero } from './movement.js?v=my032gd9';
import { tickBolts, tickEnemyAttacks, tickHero, tickShots } from './combat.js?v=my032gd9';
import { tickPowers, tickStatuses } from './powers.js?v=my032gd9';
import { tickPulse, tickTowers } from './defenses.js?v=my032gd9';
import { openStore, shopOpen } from './store.js?v=my032gd9';
import { tickPickups } from './pickups.js?v=my032gd9';

export const roundCount = () => ROUNDS.length;

function beginCombat(state) {
  const h = state.hero;
  Object.assign(h, { x: HERO.spawn.x, y: HERO.spawn.y, hp: h.maxHp, koT: 0, invulnT: 0, dashT: 0, dashCd: 0, face: -Math.PI / 2 });
  for (const k in h.cd) h.cd[k] = 0;
  state.shots.length = 0;
  state.bolts.length = 0;
  state.drops.length = 0;
  state.enemies.length = 0;
  state.shells.length = 0;
  state.puddles.length = 0;
  state.base.pulseCd = 0;
  Object.assign(state.dealt, { hero: 0, tower: 0, base: 0 });
  for (const id in state.towers) Object.assign(state.towers[id], { cd: 0, near: false, burst: 0, burstT: 0, burstCd: 0 });
  loadRound(state);
  state.phase = 'combat';
  emit(state, 'round_start', { round: state.round });
}

// START from the title, or NEXT ROUND from the between-round screen.
export function startRound(state) {
  if (state.phase === 'between') state.round++;
  else if (state.phase !== 'title') return;
  beginCombat(state);
}

function endRound(state) {
  state.shells.length = 0;
  state.puddles.length = 0;
  state.shots.length = 0;
  state.bolts.length = 0;
  state.hero.koT = 0;
  if (state.round >= state.rounds.length) {
    state.phase = 'won';
    emit(state, 'win');
  } else {
    state.phase = 'between';
    if (shopOpen(state)) openStore(state);
    emit(state, 'round_clear', { round: state.round });
  }
}

export function tick(state, input, dt) {
  if (state.phase !== 'combat' || !(dt > 0)) return;
  state.time += dt;
  tickSpawner(state, dt);
  moveHero(state, input, dt);
  moveEnemies(state, dt);
  tickHero(state, dt);
  tickPowers(state, dt);
  tickShots(state, dt);
  tickTowers(state, dt);
  tickPulse(state, dt);
  tickStatuses(state, dt);
  tickEnemyAttacks(state, dt);
  tickBolts(state, dt);
  tickPickups(state, dt);

  if (state.base.hp <= 0) {
    state.phase = 'lost';
    emit(state, 'lose');
  } else if (!state.spawn.queue.length && !state.enemies.length && !state.drops.length) endRound(state);
}

// Dev tool: end the current round at once (from the between screen it skips the next one). No XP or Gold awarded.
export function skipRound(state) {
  if (state.phase === 'between') startRound(state);
  if (state.phase !== 'combat') return;
  state.spawn.queue.length = 0;
  state.enemies.length = 0;
  state.drops.length = 0;
  endRound(state);
}
