// Lane geometry: where ground enemies may walk. One walkable() test serves movement, separation and knockback.
import { MAP } from '../data/maps.js?v=mxzb2s3y';

const EPS = 0.5;

const PATHS = MAP.lanes.map(lane => {
  const segs = [];
  let length = 0;
  for (let i = 1; i < lane.points.length; i++) {
    const a = lane.points[i - 1], b = lane.points[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, at: length, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len });
    length += len;
  }
  return { segs, length };
});

// Closest point of a lane's centre line to p: { x, y, d: distance from p, s: distance along the lane }.
export function project(lane, p) {
  let best = null;
  for (const g of PATHS[lane].segs) {
    const t = Math.max(0, Math.min(g.len, (p.x - g.a.x) * g.dx + (p.y - g.a.y) * g.dy));
    const x = g.a.x + g.dx * t, y = g.a.y + g.dy * t, d = Math.hypot(p.x - x, p.y - y);
    if (!best || d < best.d) best = { x, y, d, s: g.at + t };
  }
  return best;
}

// Centre-line point `s` along a lane, with the direction of travel there.
export function pointAt(lane, s) {
  const { segs, length } = PATHS[lane];
  const along = Math.max(0, Math.min(length, s));
  const g = segs.find(seg => along <= seg.at + seg.len) ?? segs.at(-1);
  return { x: g.a.x + g.dx * (along - g.at), y: g.a.y + g.dy * (along - g.at), dx: g.dx, dy: g.dy };
}

const inCourt = (p, r) => Math.hypot(p.x - MAP.base.x, p.y - MAP.base.y) <= MAP.court - r + EPS;

// Does a body of radius r at p lie wholly inside its lane or the court round the Base?
export const walkable = (lane, p, r) => inCourt(p, r) || project(lane, p).d <= MAP.laneHalf - r + EPS;

// Pull a body that has strayed back to the edge of its lane.
export function confine(lane, e) {
  if (inCourt(e, e.r)) return;
  const q = project(lane, e), max = MAP.laneHalf - e.r;
  if (q.d <= max) return;
  e.x = q.x + (e.x - q.x) * max / q.d;
  e.y = q.y + (e.y - q.y) * max / q.d;
}
