// The hero's weapons, and the burn, chill and mark they leave behind. All hero attacks are air-to-ground.
import { ARC, BLASTER, EMBER, EMBER_SHOT, FROST, SHOT } from '../data/powers.js?v=my032gd9';
import { fireShot, nearestEnemy } from './combat.js?v=my032gd9';
import { emit } from './events.js?v=my032gd9';
import { heroDamageMul, mod, owned } from './items.js?v=my032gd9';
import { dist } from './movement.js?v=my032gd9';
import { hurtEnemy, killEnemy } from './pickups.js?v=my032gd9';
import { tarAmp } from './barricades.js?v=my032gd9';

const FIRE = {
  // Twin Blaster adds a second, weaker bolt at another enemy.
  blaster(state, p) {
    const target = nearestEnemy(state, state.hero, p.range);
    if (!target) return false;
    const damage = p.damage * (1 + mod(state, 'blasterDamage')) * heroDamageMul(state);
    if (!fireShot(state, target, 'bolt', SHOT, damage)) return false;
    const twin = mod(state, 'twinShot');
    const second = twin && nearestEnemy(state, state.hero, p.range, new Set([target]));
    if (second) fireShot(state, second, 'bolt', SHOT, damage * twin, true);  // or the nearer one would catch it
    return true;
  },
  ember(state, p) {
    const target = nearestEnemy(state, state.hero, p.range);
    return !!target && fireShot(state, target, 'ember', EMBER_SHOT, 0);  // damage is dealt by the burst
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
    for (const e of done) hurtEnemy(state, e, p.damage * heroDamageMul(state));
    return true;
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

// The stats each weapon fires with right now, or null while it is not owned.
const SPEC = {
  blaster: state => ({ ...BLASTER, interval: BLASTER.interval * (1 + mod(state, 'blasterDelay')) }),
  ember: state => EMBER[owned(state, 'ember')],
  arc: state => ARC[owned(state, 'arc')],
  frost: state => FROST[owned(state, 'frost')],
};

export function tickPowers(state, dt) {
  const h = state.hero;
  if (h.koT > 0) return;
  for (const id in SPEC) {
    h.cd[id] = Math.max(0, h.cd[id] - dt);
    if (h.cd[id] > 0) continue;
    const p = SPEC[id](state);
    if (p && FIRE[id](state, p)) h.cd[id] = p.interval;
  }
}

export function explodeEmber(state, x, y) {
  const p = EMBER[owned(state, 'ember')], mul = heroDamageMul(state);
  emit(state, 'ember_burst', { x, y, radius: p.radius });
  for (const e of state.enemies.filter(e => Math.hypot(e.x - x, e.y - y) - e.r <= p.radius)) {
    e.burnT = p.burnTime;
    e.burnDps = p.burnDps * mul;
    hurtEnemy(state, e, p.damage * mul);
  }
}

export function tickStatuses(state, dt) {
  for (const e of [...state.enemies]) {
    e.chillT = Math.max(0, e.chillT - dt);
    e.markT = Math.max(0, e.markT - dt);
    if (e.burnT <= 0) continue;
    const hit = e.burnDps * tarAmp(state, e) * Math.min(dt, e.burnT);
    state.dealt.hero += Math.min(hit, e.hp);
    e.hp -= hit;  // silent: no per-frame hit events
    e.burnT -= dt;
    if (e.hp <= 0) killEnemy(state, e);
  }
}
