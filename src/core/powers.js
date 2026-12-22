// The four hero powers and the burn / chill they leave behind. All hero attacks are air-to-ground.
import { ARC, BLASTER, EMBER, FROST } from '../data/powers.js?v=mxzbv7ss';
import { fireShot, nearestEnemy } from './combat.js?v=mxzbv7ss';
import { emit } from './events.js?v=mxzbv7ss';
import { dist } from './movement.js?v=mxzbv7ss';
import { hurtEnemy, killEnemy } from './pickups.js?v=mxzbv7ss';

const FIRE = {
  blaster(state, p) {
    const target = nearestEnemy(state, state.hero, p.range);
    return !!target && fireShot(state, 'bolt', target);
  },
  ember(state, p) {
    const target = nearestEnemy(state, state.hero, p.range);
    return !!target && fireShot(state, 'ember', target);
  },
  frost(state, p) {
    const h = state.hero;
    const hit = state.enemies.filter(e => dist(h, e) - e.r <= p.radius);
    if (!hit.length) return false;
    emit(state, 'frost', { x: h.x, y: h.y, radius: p.radius });
    for (const e of hit) {
      e.chillT = p.time;
      e.chillMul = p.slow;
      hurtEnemy(state, e, p.damage);
    }
    return true;
  },
  arc(state, p) {
    let target = nearestEnemy(state, state.hero, p.range);
    if (!target) return false;
    const done = new Set(), points = [{ x: state.hero.x, y: state.hero.y }];
    while (target && done.size <= p.jumps) {
      done.add(target);
      points.push({ x: target.x, y: target.y });
      target = nearestEnemy(state, target, p.jumpRange, done);
    }
    emit(state, 'arc', { points });
    for (const e of done) hurtEnemy(state, e, p.damage);
    return true;
  },
};
const RANKS = { blaster: BLASTER, ember: EMBER, frost: FROST, arc: ARC };

export function tickPowers(state, dt) {
  const h = state.hero;
  if (h.koT > 0) return;
  for (const id in RANKS) {
    h.cd[id] = Math.max(0, h.cd[id] - dt);
    const p = RANKS[id][state.ranks[id]];
    if (p && h.cd[id] <= 0 && FIRE[id](state, p)) h.cd[id] = p.interval;
  }
}

export function explodeEmber(state, x, y, p) {
  emit(state, 'ember_burst', { x, y, radius: p.radius });
  for (const e of state.enemies.filter(e => Math.hypot(e.x - x, e.y - y) - e.r <= p.radius)) {
    e.burnT = p.burnTime;
    e.burnDps = p.burnDps;
    hurtEnemy(state, e, p.damage);
  }
}

export function tickStatuses(state, dt) {
  for (const e of [...state.enemies]) {
    e.chillT = Math.max(0, e.chillT - dt);
    if (e.burnT <= 0) continue;
    e.hp -= e.burnDps * Math.min(dt, e.burnT);  // silent: no per-frame hit events
    e.burnT -= dt;
    if (e.hp <= 0) killEnemy(state, e);
  }
}
