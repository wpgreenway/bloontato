import { ARENA, HERO } from '../data/config.js?v=mxypn8s5';
import { emit } from './events.js?v=mxypn8s5';
import { DASH, DASH_RANKS, SPEED } from '../data/traits.js?v=mxypn8s5';
import { ENEMIES } from '../data/enemies.js?v=mxypn8s5';

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// kind: 'air-ground' | 'ground-air' | 'ground-ground'. Only ground-ground can be blocked, by walls,
// which arrive in Phase 3: the wall/segment test goes here so routing and line of sight share it.
export function hasLineOfSight(state, from, to, kind) {
  return true;
}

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

function stepToward(e, tx, ty, step) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d <= step) { e.x = tx; e.y = ty; return true; }
  e.x += dx / d * step; e.y += dy / d * step;
  return false;
}

export function moveEnemies(state, dt) {
  const base = state.base;
  for (const e of state.enemies) {
    const def = ENEMIES[e.type];
    const speed = def.speed * (e.chillT > 0 ? e.chillMul : 1);
    if (def.ranged) {
      const d = dist(e, base);
      if (d > def.ranged.standoff || !hasLineOfSight(state, e, base, 'ground-ground'))
        stepToward(e, base.x, base.y, Math.min(speed * dt, Math.max(0, d - base.r - e.r)));
      continue;
    }
    if (!e.slot && dist(e, base) < base.r + 130) e.slot = claimSlot(state, e);
    if (!e.slot) { stepToward(e, base.x, base.y, speed * dt); continue; }
    const a = e.slot.i * TAU / SLOTS;
    e.attacking = stepToward(e, base.x + Math.cos(a) * e.slot.radius, base.y + Math.sin(a) * e.slot.radius, speed * dt);
  }
}

export function moveProjectile(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.life -= dt;
  return p.life > 0 && p.x > -20 && p.y > -20 && p.x < ARENA.w + 20 && p.y < ARENA.h + 20;
}
