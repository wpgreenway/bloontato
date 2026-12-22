import { HERO } from '../data/config.js?v=mxzd4a5w';
import { ROUNDS } from '../data/rounds.js?v=mxzd4a5w';
import { emit } from './events.js?v=mxzd4a5w';
import { loadRound, tickSpawner } from './spawner.js?v=mxzd4a5w';
import { moveEnemies, moveHero } from './movement.js?v=mxzd4a5w';
import { tickBolts, tickEnemyAttacks, tickHero, tickShots } from './combat.js?v=mxzd4a5w';
import { tickPowers, tickStatuses } from './powers.js?v=mxzd4a5w';
import { tickPulse, tickTowers } from './defenses.js?v=mxzd4a5w';
import { tickPickups } from './pickups.js?v=mxzd4a5w';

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
  state.base.pulseCd = 0;
  for (const id in state.towers) state.towers[id].cd = 0;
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
  state.shots.length = 0;
  state.bolts.length = 0;
  state.hero.koT = 0;
  if (state.round >= state.rounds.length) {
    state.phase = 'won';
    emit(state, 'win');
  } else {
    state.phase = 'between';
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
