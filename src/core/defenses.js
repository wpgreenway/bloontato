// Built defences in action: Zap Coil, Boom Mortar (lobbed shells) and the Base's Defensive Pulse.
import { ARENA, CAPS } from '../data/config.js?v=mxyraret';
import { ENEMIES } from '../data/enemies.js?v=mxyraret';
import { PADS, PULSE, TOWERS } from '../data/defenses.js?v=mxyraret';
import { emit } from './events.js?v=mxyraret';
import { dist, clamp } from './movement.js?v=mxyraret';
import { hurtEnemy } from './pickups.js?v=mxyraret';
import { hasLineOfSight, wallInWay } from './routing.js?v=mxyraret';

// Closest enemy inside `range` that `canHit` accepts.
function nearest(state, from, range, canHit) {
  let best = null, bd = Infinity;
  for (const e of state.enemies) {
    const d = dist(from, e) - e.r;
    if (d <= range && d < bd && (!canHit || canHit(e))) { bd = d; best = e; }
  }
  return best;
}

const FIRE = {
  zap(state, pad, spec) {
    const e = nearest(state, pad, spec.range, o => hasLineOfSight(state, pad, o, 'ground-ground'));
    if (!e) return false;
    emit(state, 'tower_zap', { x: pad.x, y: pad.y, tx: e.x, ty: e.y });
    hurtEnemy(state, e, spec.damage);
    return true;
  },
  mortar(state, pad, spec) {
    const e = nearest(state, pad, spec.range);
    if (!e || state.shells.length >= CAPS.shells) return false;
    // lead a walking target along its current heading
    const lead = e.attacking || e.wall ? 0 : ENEMIES[e.type].speed * (e.chillT > 0 ? e.chillMul : 1) * spec.flight;
    state.shells.push({ x0: pad.x, y0: pad.y, x: e.x + e.hx * lead, y: e.y + e.hy * lead, t: 0, dur: spec.flight });
    emit(state, 'mortar_fire', { x: pad.x, y: pad.y });
    return true;
  },
};

export function tickTowers(state, dt) {
  for (const pad of PADS) {
    const tower = state.towers[pad.id];
    if (!tower) continue;
    const spec = TOWERS[tower.type];
    tower.cd = Math.max(0, tower.cd - dt);
    if (tower.cd <= 0 && FIRE[tower.type](state, pad, spec)) tower.cd = spec.interval;
  }
  const m = TOWERS.mortar;
  for (let i = state.shells.length - 1; i >= 0; i--) {
    const s = state.shells[i];
    s.t += dt;
    if (s.t < s.dur) continue;
    state.shells.splice(i, 1);
    emit(state, 'mortar_hit', { x: s.x, y: s.y, radius: m.radius });
    for (const e of state.enemies.filter(e => dist(s, e) - e.r <= m.radius)) hurtEnemy(state, e, m.damage);
  }
}

// Push straight away from the Base, stopping short of any wall.
function knockBack(state, e, amount) {
  const b = state.base, a = Math.atan2(e.y - b.y, e.x - b.x);
  for (let k = 1; k > 0.1; k /= 2) {
    const to = { x: clamp(e.x + Math.cos(a) * amount * k, e.r, ARENA.w - e.r), y: clamp(e.y + Math.sin(a) * amount * k, e.r, ARENA.h - e.r) };
    if (wallInWay(state, e, to, e.r)) continue;
    e.x = to.x; e.y = to.y;
    return;
  }
}

// Fires by itself when something is in reach and it is off cooldown. Walls do not block it.
export function tickPulse(state, dt) {
  const spec = PULSE.ranks[state.pulseRank];
  if (!spec) return;
  state.base.pulseCd = Math.max(0, state.base.pulseCd - dt);
  if (state.base.pulseCd > 0) return;
  const hit = state.enemies.filter(e => dist(state.base, e) - e.r <= spec.radius);
  if (!hit.length) return;
  state.base.pulseCd = spec.cooldown;
  emit(state, 'pulse', { x: state.base.x, y: state.base.y, radius: spec.radius });
  for (const e of hit) {
    knockBack(state, e, spec.knock * (e.r >= PULSE.heavyR ? PULSE.heavyKnock : 1));
    e.slot = null;
    e.attacking = false;
    hurtEnemy(state, e, spec.damage);
  }
}
