import { ARENA, HERO } from '../data/config.js?v=mxysbsau';
import { emit } from './events.js?v=mxysbsau';
import { DASH, DASH_RANKS, SPEED } from '../data/traits.js?v=mxysbsau';
import { ENEMIES } from '../data/enemies.js?v=mxysbsau';
import { WALL } from '../data/defenses.js?v=mxysbsau';
import { closestOn, hasLineOfSight, wallInWay, waypoint } from './routing.js?v=mxysbsau';

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function placeHero(h, x, y) {
  h.x = clamp(x, HERO.margin, ARENA.w - HERO.margin);
  h.y = clamp(y, HERO.margin, ARENA.h - HERO.margin);
}

// `input.dash` is a one-shot press. The dash follows the stick, or the last heading when the stick is idle.
export function moveHero(state, input, dt) {
  const h = state.hero;
  if (h.koT > 0) return;
  h.dashCd = Math.max(0, h.dashCd - dt);
  let x = input?.x || 0, y = input?.y || 0;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  if (m > 0) h.face = Math.atan2(y, x);

  const dash = DASH_RANKS[state.ranks.dash];
  if (input?.dash && dash && h.dashCd <= 0 && h.dashT <= 0) {
    h.dashT = DASH.time;
    h.dashCd = dash.cooldown;
    h.dashX = Math.cos(h.face);
    h.dashY = Math.sin(h.face);
    if (dash.safe) h.invulnT = Math.max(h.invulnT, DASH.time + DASH.grace);
    emit(state, 'dash', { x: h.x, y: h.y });
  }
  if (h.dashT > 0) {
    const step = DASH.speed * Math.min(dt, h.dashT);
    h.dashT -= dt;
    placeHero(h, h.x + h.dashX * step, h.y + h.dashY * step);
  } else if (m > 0) {
    const speed = SPEED[state.ranks.speed];
    placeHero(h, h.x + x * speed * dt, h.y + y * speed * dt);
  }
}

// ---- Attack positions around the Base ----
const SLOTS = 16;
const TAU = Math.PI * 2;

// Least crowded angle, nearest to the enemy's approach. Crowded angles stack outward in a second ring.
function claimSlot(state, e) {
  const load = new Array(SLOTS).fill(0);
  for (const o of state.enemies)
    if (o !== e && o.slot && !ENEMIES[o.type].ranged) {
      const spread = o.r > 20 ? 1 : 0;  // big enemies also crowd the neighbouring angles
      for (let k = -spread; k <= spread; k++) load[(o.slot.i + k + SLOTS) % SLOTS]++;
    }
  const a = Math.atan2(e.y - state.base.y, e.x - state.base.x);
  let best = 0, bestScore = Infinity;
  for (let i = 0; i < SLOTS; i++) {
    const d = Math.abs(Math.atan2(Math.sin(i * TAU / SLOTS - a), Math.cos(i * TAU / SLOTS - a)));
    const score = load[i] * 10 + d;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  const ring = Math.min(load[best], 2);
  return { i: best, radius: state.base.r + e.r + ring * 20 };
}

const slotPoint = (base, slot) => ({ x: base.x + Math.cos(slot.i * TAU / SLOTS) * slot.radius, y: base.y + Math.sin(slot.i * TAU / SLOTS) * slot.radius });

function stepToward(e, tx, ty, step) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d > 0) { e.hx = dx / d; e.hy = dy / d; }  // heading, for towers leading their shots
  if (d <= step) { e.x = tx; e.y = ty; return true; }
  e.x += dx / d * step; e.y += dy / d * step;
  return false;
}

// Walk toward the Base, round any walls. `stopAt` limits how close a straight approach may get.
function approach(state, e, step, stopAt = 0) {
  const base = state.base, next = waypoint(state, e, base, e.r);
  if (next === base) step = Math.min(step, Math.max(0, dist(e, base) - stopAt));
  stepToward(e, next.x, next.y, step);
}

// Wall-Breakers do not detour: a wall across their straight path gets attacked. Returns true while busy with one.
function breachWall(state, e, step) {
  const wall = wallInWay(state, e, state.base, e.r);
  e.wall = null;
  if (!wall) return false;
  const c = closestOn(wall.a, wall.b, e), gap = dist(e, c) - (WALL.half + e.r);
  if (gap <= 0.5) e.wall = wall.id;
  else stepToward(e, c.x, c.y, Math.min(step, gap));
  return true;
}

export function moveEnemies(state, dt) {
  const base = state.base;
  for (const e of state.enemies) {
    const def = ENEMIES[e.type];
    const step = def.speed * (e.chillT > 0 ? e.chillMul : 1) * dt;
    if (def.ranged) {
      if (dist(e, base) > def.ranged.standoff || !hasLineOfSight(state, e, base, 'ground-ground'))
        approach(state, e, step, base.r + e.r);
      continue;
    }
    if (def.wallDamage && !e.slot && breachWall(state, e, step)) continue;
    if (!e.slot && dist(e, base) < base.r + 130 && !wallInWay(state, e, base, e.r)) {
      e.slot = claimSlot(state, e);
      if (wallInWay(state, e, slotPoint(base, e.slot), e.r)) e.slot = null;
    }
    if (!e.slot) { approach(state, e, step); continue; }
    const p = slotPoint(base, e.slot);
    e.attacking = stepToward(e, p.x, p.y, step);
  }
}

export function moveProjectile(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.life -= dt;
  return p.life > 0 && p.x > -20 && p.y > -20 && p.x < ARENA.w + 20 && p.y < ARENA.h + 20;
}
