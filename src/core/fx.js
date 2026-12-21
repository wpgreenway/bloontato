// Pure juice pools (no DOM/Canvas): capped particles, floating damage numbers, screen shake, SFX event queue.
import { VFX } from '../data/config.js?v=mxwt9lm9';

export const initVfx = () => ({ parts: [], nums: [], shake: 0, ev: [] });

// sound cues for main.js to hand to the audio module (capped so a paused/hidden tab can't pile them up)
export function emit(s, name) { const e = s.vfx.ev; if (e.length < VFX.maxEvents) e.push(name); }
export function shake(s, amt) { s.vfx.shake = Math.min(VFX.maxShake, Math.max(s.vfx.shake, amt)); }

function addPart(s, p) {
  const a = s.vfx.parts;
  if (a.length >= VFX.maxParticles) a.shift();  // oldest sparkle makes room
  a.push(p);
}

export function addNum(s, x, y, amt, crit) {
  const a = s.vfx.nums;
  if (a.length >= VFX.maxNumbers) a.shift();
  a.push({ x: x + (s.rng() - 0.5) * 16, y: y - 18, t: VFX.numLife, max: VFX.numLife, text: String(Math.max(1, Math.round(amt))), big: !!crit });
}

// radial burst of dots/stars: coins gold, XP purple, kills use the enemy colour
export function burst(s, x, y, n, colors, speed = 140, kind = 'dot') {
  for (let i = 0; i < n; i++) {
    const a = s.rng() * 6.283, v = speed * (0.4 + s.rng() * 0.8), life = 0.35 + s.rng() * 0.35;
    addPart(s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 220, t: life, max: life,
      r: 2.5 + s.rng() * 3, c: colors[(s.rng() * colors.length) | 0], kind, rot: s.rng() * 6 });
  }
}

export function confetti(s, n, w) {
  const cols = ['#ff5252', '#ffd23f', '#39d353', '#2a8cff', '#b983ff', '#ff8a3d'];
  for (let i = 0; i < n; i++) {
    const life = 1.8 + s.rng() * 1.4;
    addPart(s, { x: s.rng() * w, y: -10 - s.rng() * 60, vx: (s.rng() - 0.5) * 120, vy: 60 + s.rng() * 120, g: 60, t: life, max: life,
      r: 4 + s.rng() * 4, c: cols[(s.rng() * cols.length) | 0], kind: 'conf', rot: s.rng() * 6 });
  }
}

export function updateVfx(s, dt) {
  const v = s.vfx;
  for (const p of v.parts) { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8; }
  if (v.parts.some(p => p.t <= 0)) v.parts = v.parts.filter(p => p.t > 0);
  for (const n of v.nums) { n.t -= dt; n.y -= 38 * dt; }
  if (v.nums.some(n => n.t <= 0)) v.nums = v.nums.filter(n => n.t > 0);
  v.shake = Math.max(0, v.shake - VFX.shakeDecay * dt);
}
