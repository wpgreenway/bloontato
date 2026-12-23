import { BASE, BOLT, CAPS, HERO, KO } from '../data/config.js?v=my07w11l';
import { OUTPOST } from '../data/defenses.js?v=my07w11l';
import { ENEMIES } from '../data/enemies.js?v=my07w11l';
import { damageOutpost, spot, standing } from './outposts.js?v=my07w11l';
import { emit } from './events.js?v=my07w11l';
import { koTime } from './items.js?v=my07w11l';
import { explodeEmber } from './powers.js?v=my07w11l';
import { dist, moveProjectile } from './movement.js?v=my07w11l';
import { hurtEnemy } from './pickups.js?v=my07w11l';
import { loseXpOnKo } from './progression.js?v=my07w11l';

export const heroTargetable = state => state.hero.koT <= 0;

export function aim(from, to, speed) {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  return { x: from.x, y: from.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed };
}

export function damageBase(state, amount, x, y) {
  const b = state.base;
  if (b.hp <= 0) return;
  const low = b.maxHp * BASE.lowFrac, wasAbove = b.hp > low;
  b.hp = Math.max(0, b.hp - amount);
  if (wasAbove && b.hp <= low && b.hp > 0) emit(state, 'base_low');
  b.hitT = 1;
  emit(state, 'base_hit', { x, y, amount });
}

// The only KO path: real damage and the dev "Kill Hero" button both land here.
export function koHero(state) {
  const h = state.hero;
  if (h.koT > 0) return;
  h.hp = 0;
  h.koT = koTime(state);
  h.invulnT = 0;
  h.dashT = 0;
  emit(state, 'hero_ko', { x: h.x, y: h.y, xpLost: loseXpOnKo(state) });
}

export function reviveHero(state) {
  const h = state.hero;
  h.koT = 0;
  h.hp = Math.max(1, Math.round(h.maxHp * KO.reviveHpFrac));
  h.invulnT = KO.invuln;
  h.x = HERO.spawn.x; h.y = HERO.spawn.y;
  emit(state, 'hero_revive', { x: h.x, y: h.y });
}

export function damageHero(state, amount) {
  const h = state.hero;
  if (h.koT > 0 || h.invulnT > 0) return;
  h.hp -= amount;
  h.invulnT = HERO.hurtInvuln;
  emit(state, 'hero_hit', { x: h.x, y: h.y, amount });
  if (h.hp <= 0) koHero(state);
}

export function nearestEnemy(state, from, range, skip) {
  let best = null, bd = Infinity;
  for (const e of state.enemies) {
    if (skip?.has(e)) continue;
    const d = dist(from, e) - e.r;
    if (d <= range && d < bd) { bd = d; best = e; }
  }
  return best;
}

export function tickHero(state, dt) {
  const h = state.hero;
  if (h.koT > 0) {
    h.koT -= dt;
    if (h.koT <= 0) reviveHero(state);
    return;
  }
  h.invulnT = Math.max(0, h.invulnT - dt);
}

// A homing bolt or fireball. `spec` is its speed, size and life. With `only` it flies past everything but its target.
export function fireShot(state, target, kind, spec, damage, only = false) {
  if (state.shots.length >= CAPS.shots) return false;
  const h = state.hero;
  state.shots.push({ ...aim(h, target, spec.speed), kind, damage, speed: spec.speed, r: spec.r, life: spec.life, target: target.id, only });
  emit(state, 'shot', { x: h.x, y: h.y });
  return true;
}

export function tickShots(state, dt) {
  for (let i = state.shots.length - 1; i >= 0; i--) {
    const s = state.shots[i];
    const target = state.enemies.find(e => e.id === s.target);
    if (target) {  // light homing so a shot at a live target lands
      const v = aim(s, target, s.speed);
      s.vx = v.vx; s.vy = v.vy;
    }
    const alive = moveProjectile(s, dt);
    const hit = state.enemies.find(e => (!s.only || !target || e === target) && dist(s, e) <= e.r + s.r);
    if (!hit && alive) continue;
    state.shots.splice(i, 1);
    if (s.kind === 'ember') explodeEmber(state, s.x, s.y);  // bursts where it ends, hit or not
    else if (hit) hurtEnemy(state, hit, s.damage);
  }
}

function fireBolt(state, e, target, aimedAt, damage, speed, post) {
  if (state.bolts.length >= CAPS.bolts) return false;
  state.bolts.push({ ...aim(e, target, speed), life: BOLT.life, aimedAt, damage, post });
  emit(state, 'bolt_fire', { x: e.x, y: e.y });
  return true;
}

export function tickEnemyAttacks(state, dt) {
  const { base, hero } = state;
  base.hitT = Math.max(0, base.hitT - dt);
  for (const id in state.outposts) state.outposts[id].hitT = Math.max(0, state.outposts[id].hitT - dt);
  for (const e of state.enemies) {
    const def = ENEMIES[e.type];
    e.flashT = Math.max(0, e.flashT - dt);
    e.cooldown = Math.max(0, e.cooldown - dt * (e.chillT > 0 ? e.chillMul : 1));
    if (def.ranged) {
      if (e.cooldown > 0) continue;
      const r = def.ranged;
      let fired = false;
      if (heroTargetable(state) && dist(e, hero) <= r.range)
        fired = fireBolt(state, e, hero, 'hero', r.heroDamage, r.boltSpeed);
      else if (e.post && standing(state, e.post))
        fired = fireBolt(state, e, spot(e.post), 'post', r.baseDamage, r.boltSpeed, e.post);
      else if (dist(e, base) <= r.range)
        fired = fireBolt(state, e, base, 'base', r.baseDamage, r.boltSpeed);
      if (fired) e.cooldown = def.interval;
    } else if (e.post) {
      if (!e.attacking || e.cooldown > 0 || !standing(state, e.post)) continue;
      damageOutpost(state, e.post, def.postDamage ?? def.damage);
      e.cooldown = def.interval;
    } else if (e.attacking && e.cooldown <= 0) {
      damageBase(state, def.damage, e.x, e.y);
      e.cooldown = def.interval;
    }
  }
}

// A bolt only damages what it was aimed at.
export function tickBolts(state, dt) {
  const { base, hero } = state;
  for (let i = state.bolts.length - 1; i >= 0; i--) {
    const b = state.bolts[i];
    const alive = moveProjectile(b, dt);
    if (b.aimedAt === 'base' && dist(b, base) <= base.r) {
      state.bolts.splice(i, 1);
      damageBase(state, b.damage, b.x, b.y);
    } else if (b.aimedAt === 'post' && dist(b, spot(b.post)) <= OUTPOST.r) {
      state.bolts.splice(i, 1);
      damageOutpost(state, b.post, b.damage);
    } else if (b.aimedAt === 'hero' && heroTargetable(state) && hero.invulnT <= 0 && dist(b, hero) <= HERO.hurtR + BOLT.r) {
      state.bolts.splice(i, 1);
      damageHero(state, b.damage);
    } else if (!alive) state.bolts.splice(i, 1);
  }
}
