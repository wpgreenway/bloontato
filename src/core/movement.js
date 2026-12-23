import { ARENA, CAPS, HERO } from '../data/config.js?v=my05ez10';
import { emit } from './events.js?v=my05ez10';
import { DASH, DASH_RANKS, TRAIL } from '../data/traits.js?v=my05ez10';
import { heroSpeed, owned } from './items.js?v=my05ez10';
import { ENEMIES } from '../data/enemies.js?v=my05ez10';
import { MAP } from '../data/maps.js?v=my05ez10';
import { OUTPOST } from '../data/defenses.js?v=my05ez10';
import { holdingPost } from './outposts.js?v=my05ez10';
import { slowFactor } from './slows.js?v=my05ez10';
import { confine, corner, turned, walkable } from './lanes.js?v=my05ez10';

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function placeHero(h, x, y) {
  h.x = clamp(x, HERO.margin, ARENA.w - HERO.margin);
  h.y = clamp(y, HERO.margin, ARENA.h - HERO.margin);
}

// Tar Trail: a slowing puddle under the dashing hero. Slows never stack (slows.js).
function dropTar(state) {
  const spec = TRAIL[owned(state, 'tar')], h = state.hero;
  if (!spec) return;
  if (state.puddles.length >= CAPS.puddles) state.puddles.shift();
  state.puddles.push({ x: h.x, y: h.y, r: spec.radius, slow: spec.slow, amp: 1, t: spec.duration });
  h.trailT = spec.every;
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

  const dash = DASH_RANKS[owned(state, 'dash')];
  if (input?.dash && dash && h.dashCd <= 0 && h.dashT <= 0) {
    h.dashT = DASH.time;
    h.dashCd = dash.cooldown;
    h.dashX = Math.cos(h.face);
    h.dashY = Math.sin(h.face);
    if (dash.safe) h.invulnT = Math.max(h.invulnT, DASH.time + DASH.grace);
    emit(state, 'dash', { x: h.x, y: h.y });
    dropTar(state);
  }
  if (h.dashT > 0) {
    const step = DASH.speed * Math.min(dt, h.dashT);
    h.dashT -= dt;
    placeHero(h, h.x + h.dashX * step, h.y + h.dashY * step);
    if ((h.trailT -= dt) <= 0 || h.dashT <= 0) dropTar(state);
  } else if (m > 0) {
    const speed = heroSpeed(state);
    placeHero(h, h.x + x * speed * dt, h.y + y * speed * dt);
  }
}

// ---- Attack positions around the Base ----
// An arc on the Base's lane side: slot 0 is directly below it, the last directly above.
const SLOTS = 9;
const slotAngle = i => Math.PI / 2 + i * Math.PI / (SLOTS - 1);

// Least crowded angle, nearest to the enemy's approach. Crowded angles stack outward in a second ring.
function claimSlot(state, e) {
  const load = new Array(SLOTS).fill(0);
  for (const o of state.enemies)
    if (o !== e && o.slot && !o.post && !ENEMIES[o.type].ranged) {
      const spread = o.r > 20 ? 1 : 0;  // big enemies also crowd the neighbouring angles
      for (let k = o.slot.i - spread; k <= o.slot.i + spread; k++) if (k >= 0 && k < SLOTS) load[k]++;
    }
  const a = Math.atan2(e.y - state.base.y, e.x - state.base.x);
  let best = 0, bestScore = Infinity;
  for (let i = 0; i < SLOTS; i++) {
    const d = Math.abs(Math.atan2(Math.sin(slotAngle(i) - a), Math.cos(slotAngle(i) - a)));
    const score = load[i] * 10 + d;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  const ring = Math.min(load[best], 2);
  return { i: best, radius: state.base.r + e.r + ring * 20 };
}


function stepToward(e, tx, ty, step) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d > 0) { e.hx = dx / d; e.hy = dy / d; }  // heading, for towers leading their shots
  if (d <= step) { e.x = tx; e.y = ty; return true; }
  e.x += dx / d * step; e.y += dy / d * step;
  return false;
}

// Circle round the Base to a claimed slot: a straight line to a far slot would cut through the keep.
function takeSlot(state, e, step) {
  const b = state.base, d = dist(e, b) || 1, at = Math.atan2(e.y - b.y, e.x - b.x);
  const want = slotAngle(e.slot.i), off = Math.atan2(Math.sin(want - at), Math.cos(want - at));
  const a = at + clamp(off, -step / d, step / d), r = d + clamp(e.slot.radius - d, -step, step);
  stepToward(e, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, step * 2);
  return Math.abs(off) <= step / d && Math.abs(e.slot.radius - d) <= step;
}

// Walk the lane bend by bend, weaving about a preferred place across its width.
const WEAVE = 0.3, WEAVE_RATE = 0.8;
function march(state, e, step) {
  while (turned(e.lane, e.seg, e)) e.seg++;
  const off = clamp(e.side + WEAVE * Math.sin(state.time * WEAVE_RATE + e.id), -1, 1) * (MAP.laneHalf - e.r);
  const to = corner(e.lane, e.seg, off);
  stepToward(e, to.x, to.y, step);
  confine(e.lane, e);
}

// Ease apart bodies that overlap, so a crowd spreads across the lane instead of stacking.
const OVERLAP = 0.85, PUSH = 30;  // PUSH stays under the slowest walk, so a crowd can't hold anyone back
function separate(state, dt) {
  const list = state.enemies, max = PUSH * dt;
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], want = (a.r + b.r) * OVERLAP;
      if (a.slot || b.slot) continue;  // attackers have their own places, and don't block the way in
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= want) continue;
      // a slowed body is pushed less too, so a crowd can't hold it back
      const half = (want - d) / 2, ka = Math.min(max * a.slowF, half) / (d || 1), kb = Math.min(max * b.slowF, half) / (d || 1);
      nudge(a, -dx * ka, -dy * ka);
      nudge(b, d ? dx * kb : max * b.slowF, dy * kb);
    }
}
// Nobody is pushed off the lane or into the Base.
function nudge(e, dx, dy) {
  const to = { x: e.x + dx, y: e.y + dy };
  if (dist(to, MAP.base) < e.r || !walkable(e.lane, to, e.r)) return;
  e.x = to.x; e.y = to.y;
}

// Places on an arc facing up the lane, kept inside its width. Crowded ones stack further back.
const POST_SLOTS = 5, POST_SPREAD = 0.5;
function claimPostSlot(state, e) {
  const load = new Array(POST_SLOTS).fill(0);
  for (const o of state.enemies) if (o !== e && o.post === e.post && o.slot) load[o.slot.i]++;
  let best = 0;
  for (let i = 1; i < POST_SLOTS; i++) if (load[i] < load[best]) best = i;
  return { i: best, ring: Math.min(load[best], 3) };
}
function takePostSlot(e, post, step) {
  const a = (e.slot.i - (POST_SLOTS - 1) / 2) * POST_SPREAD, far = OUTPOST.r + e.r + e.slot.ring * 24;
  const max = MAP.laneHalf - e.r, side = clamp(Math.sin(a) * far, -max, max), back = Math.cos(a) * far;
  const there = stepToward(e, post.x - post.dx * back - post.dy * side, post.y - post.dy * back + post.dx * side, step);
  confine(e.lane, e);
  return there;
}

export function moveEnemies(state, dt) {
  const base = state.base;
  for (const e of state.enemies) {
    const def = ENEMIES[e.type];
    e.slowF = slowFactor(state, e);
    const step = def.speed * e.pace * e.slowF * dt;
    const post = holdingPost(state, e);
    if (post) {
      if (def.ranged) continue;  // stands and shoots
      e.slot ||= claimPostSlot(state, e);
      e.attacking = takePostSlot(e, post, step);
      continue;
    }
    if (def.ranged) {
      const gap = dist(e, base) - e.stand;
      if (gap > 0) march(state, e, Math.min(step, gap));
      continue;
    }
    // claimed only once inside the court, so the way to the slot never crosses open ground
    if (!e.slot && dist(e, base) <= MAP.court - e.r) e.slot = claimSlot(state, e);
    if (!e.slot) march(state, e, step);
    else e.attacking = takeSlot(state, e, step);
  }
  separate(state, dt);
}

export function moveProjectile(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.life -= dt;
  return p.life > 0 && p.x > -20 && p.y > -20 && p.x < ARENA.w + 20 && p.y < ARENA.h + 20;
}
