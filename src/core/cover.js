// Pure cover-prop collision & steering (no DOM/Canvas). Circles use r; barriers are AABBs (w x h).
// Phase 6 can reuse COVER + nearestPoint() for projectile/laser blocking.
import { COVER } from '../data/config.js?v=mxxdf8wm';

// closest point on a prop's solid area to (x, y)
export function nearestPoint(p, x, y) {
  if (p.w) {
    return { x: Math.min(p.x + p.w / 2, Math.max(p.x - p.w / 2, x)), y: Math.min(p.y + p.h / 2, Math.max(p.y - p.h / 2, y)) };
  }
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, p.r / d);
  return { x: p.x + dx * k, y: p.y + dy * k };
}

// Push a circle (x, y, r) out of every prop; returns the corrected position plus the last push normal (nx, ny; 0,0 if free).
export function pushOut(x, y, r) {
  let nx = 0, ny = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (const p of COVER) {
      const c = nearestPoint(p, x, y);
      let dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy);
      if (d >= r) continue;
      if (d < 1e-6) {  // centre is inside the solid: shove out along the shortest axis (or radially)
        if (p.w) {
          const ox = p.w / 2 - Math.abs(x - p.x), oy = p.h / 2 - Math.abs(y - p.y);
          if (ox < oy) { dx = x >= p.x ? 1 : -1; dy = 0; d = -ox; } else { dx = 0; dy = y >= p.y ? 1 : -1; d = -oy; }
        } else { dx = 1; dy = 0; d = -p.r; }
      } else { dx /= d; dy /= d; }
      x += dx * (r - d); y += dy * (r - d); nx = dx; ny = dy;
    }
  }
  return { x, y, nx, ny };
}

// Bend a unit heading (hx, hy) around nearby props so walkers curve around cover instead of grinding into it.
export function steer(e, hx, hy, look = 46) {
  let sx = hx, sy = hy;
  for (const p of COVER) {
    const c = nearestPoint(p, e.x, e.y), vx = c.x - e.x, vy = c.y - e.y, d = Math.hypot(vx, vy);
    const gap = d - e.r;
    if (gap > look || vx * hx + vy * hy <= 0) continue;  // far away or behind us
    const cross = hx * vy - hy * vx, side = Math.abs(cross) < 1e-3 ? (e.id % 2 ? 1 : -1) : (cross > 0 ? -1 : 1);
    const w = (1 - Math.max(0, gap) / look) * 2.2;
    sx += -hy * side * w; sy += hx * side * w;
  }
  const m = Math.hypot(sx, sy) || 1;
  return [sx / m, sy / m];
}
