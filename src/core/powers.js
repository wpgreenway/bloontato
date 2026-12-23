// The hero's cooldown powers, and the chill and mark they leave behind. All hero attacks are air-to-ground.
import { BLASTER, FROST } from '../data/powers.js?v=mxzks7t6';
import { fireShot, nearestEnemy } from './combat.js?v=mxzks7t6';
import { emit } from './events.js?v=mxzks7t6';
import { dist } from './movement.js?v=mxzks7t6';

const FIRE = {
  blaster(state, p) {
    const target = nearestEnemy(state, state.hero, p.range);
    return !!target && fireShot(state, target);
  },
  frost(state, p) {
    const h = state.hero;
    const hit = state.enemies.filter(e => dist(h, e) - e.r <= p.radius);
    if (!hit.length) return false;
    emit(state, 'frost', { x: h.x, y: h.y, radius: p.radius });
    for (const e of hit) {
      e.chillT = p.time;
      e.chillMul = p.slow;
    }
    return true;
  },
};
const RANKS = { blaster: BLASTER, frost: FROST };

export function tickPowers(state, dt) {
  const h = state.hero;
  if (h.koT > 0) return;
  for (const id in RANKS) {
    h.cd[id] = Math.max(0, h.cd[id] - dt);
    const p = RANKS[id][state.ranks[id]];
    if (p && h.cd[id] <= 0 && FIRE[id](state, p)) h.cd[id] = p.interval;
  }
}

export function tickStatuses(state, dt) {
  for (const e of state.enemies) {
    e.chillT = Math.max(0, e.chillT - dt);
    e.markT = Math.max(0, e.markT - dt);
  }
}
