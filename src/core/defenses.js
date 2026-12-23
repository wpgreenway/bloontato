// Built defences in action: Zap Coil, Boom Mortar and Tar Pot (both lobbed) and the Base's Defensive Pulse.
import { ARENA, CAPS } from '../data/config.js?v=my032gd9';
import { ENEMIES } from '../data/enemies.js?v=my032gd9';
import { PULSE } from '../data/defenses.js?v=my032gd9';
import { COURIER, OVERCHARGE } from '../data/powers.js?v=my032gd9';
import { towerSpec } from './buildings.js?v=my032gd9';
import { MAP } from '../data/maps.js?v=my032gd9';
import { inCourt, project, walkable } from './lanes.js?v=my032gd9';
import { slowFactor } from './barricades.js?v=my032gd9';
import { emit } from './events.js?v=my032gd9';
import { owned } from './items.js?v=my032gd9';
import { dist, clamp } from './movement.js?v=my032gd9';
import { hurtEnemy } from './pickups.js?v=my032gd9';

// Closest enemy inside `range` and outside the court, leaving out any in `skip`.
function nearest(state, from, range, skip) {
  let best = null, bd = Infinity;
  for (const e of state.enemies) {
    if (inCourt(e) || skip?.has(e)) continue;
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
    hurtEnemy(state, e, spec.damage, 'tower');
    return true;
  },
  mortar: (state, pad, spec, level) => lob(state, pad, spec, 'mortar', level),
  tar: (state, pad, spec, level, skip) => lob(state, pad, spec, 'tar', level, skip),
};

// Throw at the nearest enemy, leading a walking target along its current heading.
function lob(state, pad, spec, kind, level, skip) {
  const e = (skip && nearest(state, pad, spec.range, skip)) || nearest(state, pad, spec.range);
  if (!e || state.shells.length >= CAPS.shells) return false;
  skip?.add(e);
  const stopped = e.attacking || e.chewing || (ENEMIES[e.type].ranged && dist(e, state.base) <= e.stand);
  const lead = stopped ? 0 : ENEMIES[e.type].speed * e.pace * slowFactor(state, e) * spec.flight;
  state.shells.push({ kind, level, radius: spec.radius, x0: pad.x, y0: pad.y, x: e.x + e.hx * lead, y: e.y + e.hy * lead, t: 0, dur: spec.flight });
  emit(state, `${kind}_fire`, { x: pad.x, y: pad.y });
  return true;
}

function land(state, s) {
  const spec = towerSpec({ type: s.kind, level: s.level });
  emit(state, `${s.kind}_hit`, { x: s.x, y: s.y, radius: spec.radius });
  if (s.kind === 'tar') {
    if (state.puddles.length >= CAPS.puddles) state.puddles.shift();
    state.puddles.push({ x: s.x, y: s.y, r: spec.radius, slow: spec.slow, amp: spec.amp, t: spec.duration });
    return;
  }
  for (const e of state.enemies.filter(e => !inCourt(e) && dist(s, e) - e.r <= spec.radius)) hurtEnemy(state, e, spec.damage, 'tower');
}

// Courier: flying up to a tower sets off a burst, on top of its normal fire.
function courier(state, pad, tower, spec, dt) {
  const c = COURIER[owned(state, 'courier')];
  if (!c) return;
  const near = state.hero.koT <= 0 && dist(state.hero, pad) <= c.radius;
  tower.burstCd = Math.max(0, tower.burstCd - dt);
  if (near && !tower.near && tower.burstCd <= 0 && nearest(state, pad, spec.range)) {
    Object.assign(tower, { burst: c.shots, burstT: 0, burstCd: c.recharge, hit: new Set() });
    emit(state, 'courier', { x: pad.x, y: pad.y, radius: c.radius });
  }
  tower.near = near;
  if (tower.burst <= 0 || (tower.burstT -= dt) > 0) return;
  // a Tar Pot spreads its burst over different enemies; the others hit the closest
  const fired = FIRE[tower.type](state, pad, spec, tower.level, tower.type === 'tar' ? tower.hit : undefined);
  tower.burst = fired ? tower.burst - 1 : 0;
  tower.burstT = c.gap;
}

export function tickTowers(state, dt) {
  const aura = state.hero.koT <= 0 ? OVERCHARGE[owned(state, 'overcharge')] : null;
  for (const pad of MAP.pads) {
    const tower = state.towers[pad.id];
    if (!tower) continue;
    const spec = towerSpec(tower);
    tower.boost = !!aura && dist(state.hero, pad) <= aura.radius;
    tower.cd = Math.max(0, tower.cd - dt * (tower.boost ? 1 + aura.boost : 1));
    if (tower.cd <= 0 && FIRE[tower.type](state, pad, spec, tower.level)) tower.cd = spec.interval;
    courier(state, pad, tower, spec, dt);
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
    hurtEnemy(state, e, spec.damage, 'base');
  }
}
