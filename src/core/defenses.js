// Built defences in action: Zap Coil, Boom Mortar and Tar Pot (both lobbed) and the Base's Defensive Pulse.
import { ARENA, CAPS } from '../data/config.js?v=mxzf5b6i';
import { ENEMIES } from '../data/enemies.js?v=mxzf5b6i';
import { PULSE, TOWERS } from '../data/defenses.js?v=mxzf5b6i';
import { MAP } from '../data/maps.js?v=mxzf5b6i';
import { inCourt, project, walkable } from './lanes.js?v=mxzf5b6i';
import { slowFactor } from './barricades.js?v=mxzf5b6i';
import { emit } from './events.js?v=mxzf5b6i';
import { dist, clamp } from './movement.js?v=mxzf5b6i';
import { hurtEnemy } from './pickups.js?v=mxzf5b6i';

// Closest enemy inside `range` and outside the court.
function nearest(state, from, range) {
  let best = null, bd = Infinity;
  for (const e of state.enemies) {
    if (inCourt(e)) continue;
    const d = dist(from, e) - e.r;
    if (d <= range && d < bd) { bd = d; best = e; }
  }
  return best;
}

const FIRE = {
  zap(state, pad, spec) {
    const e = nearest(state, pad, spec.range);
    if (!e) return false;
    emit(state, 'tower_zap', { x: pad.x, y: pad.y, tx: e.x, ty: e.y });
    hurtEnemy(state, e, spec.damage);
    return true;
  },
  mortar: (state, pad, spec) => lob(state, pad, spec, 'mortar'),
  tar: (state, pad, spec) => lob(state, pad, spec, 'tar'),
};

// Throw at the nearest enemy, leading a walking target along its current heading.
function lob(state, pad, spec, kind) {
  const e = nearest(state, pad, spec.range);
  if (!e || state.shells.length >= CAPS.shells) return false;
  const stopped = e.attacking || e.chewing || (ENEMIES[e.type].ranged && dist(e, state.base) <= e.stand);
  const lead = stopped ? 0 : ENEMIES[e.type].speed * e.pace * slowFactor(state, e) * spec.flight;
  state.shells.push({ kind, x0: pad.x, y0: pad.y, x: e.x + e.hx * lead, y: e.y + e.hy * lead, t: 0, dur: spec.flight });
  emit(state, `${kind}_fire`, { x: pad.x, y: pad.y });
  return true;
}

function land(state, s) {
  const spec = TOWERS[s.kind];
  emit(state, `${s.kind}_hit`, { x: s.x, y: s.y, radius: spec.radius });
  if (s.kind === 'tar') {
    if (state.puddles.length >= CAPS.puddles) state.puddles.shift();
    state.puddles.push({ x: s.x, y: s.y, r: spec.radius, slow: spec.slow, t: spec.duration });
    return;
  }
  for (const e of state.enemies.filter(e => !inCourt(e) && dist(s, e) - e.r <= spec.radius)) hurtEnemy(state, e, spec.damage);
}

export function tickTowers(state, dt) {
  for (const pad of MAP.pads) {
    const tower = state.towers[pad.id];
    if (!tower) continue;
    const spec = TOWERS[tower.type];
    tower.cd = Math.max(0, tower.cd - dt);
    if (tower.cd <= 0 && FIRE[tower.type](state, pad, spec)) tower.cd = spec.interval;
  }
  for (let i = state.puddles.length - 1; i >= 0; i--)
    if ((state.puddles[i].t -= dt) <= 0) state.puddles.splice(i, 1);
  for (let i = state.shells.length - 1; i >= 0; i--) {
    const s = state.shells[i];
    s.t += dt;
    if (s.t < s.dur) continue;
    state.shells.splice(i, 1);
    land(state, s);
  }
}

// Push straight away from the Base, stopping short of the lane edge.
function knockBack(state, e, amount) {
  const b = state.base, a = Math.atan2(e.y - b.y, e.x - b.x);
  for (let k = 1; k > 0.1; k /= 2) {
    const to = { x: clamp(e.x + Math.cos(a) * amount * k, e.r, ARENA.w - e.r), y: clamp(e.y + Math.sin(a) * amount * k, e.r, ARENA.h - e.r) };
    if (!walkable(e.lane, to, e.r)) continue;
    e.x = to.x; e.y = to.y;
    e.seg = project(e.lane, e).seg;  // it may be back before a bend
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
