// Lane geometry: where ground enemies may walk. One walkable() test serves movement, separation and knockback.
import { MAP } from '../data/maps.js?v=mxzks7t6';

const EPS = 0.5;

const PATHS = MAP.lanes.map(({ points }) => points.slice(1).map((b, i) => {
  const a = points[i], len = Math.hypot(b.x - a.x, b.y - a.y);
  return { a, b, len, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len };
}));

export const laneIndex = id => MAP.lanes.findIndex(l => l.id === id);
// Unit direction of travel on segment `seg`.
export const segDir = (lane, seg) => PATHS[lane][seg];

// Closest point of a lane's centre line to p: distance `d` from p and which segment it is on.
// Segments before `from` are ignored.
export function project(lane, p, from = 0) {
  let best = null;
  PATHS[lane].forEach((g, seg) => {
    if (seg < from) return;
    const t = Math.max(0, Math.min(g.len, (p.x - g.a.x) * g.dx + (p.y - g.a.y) * g.dy));
    const x = g.a.x + g.dx * t, y = g.a.y + g.dy * t, d = Math.hypot(p.x - x, p.y - y);
    if (!best || d < best.d) best = { x, y, d, seg };
  });
  return best;
}

// Where to walk to on segment `seg`, keeping `off` to one side: the end of the segment, mitred at bends.
export function corner(lane, seg, off) {
  const g = PATHS[lane][seg], next = PATHS[lane][seg + 1];
  let nx = -g.dy, ny = g.dx;
  if (next) {
    const k = 1 + g.dx * next.dx + g.dy * next.dy;
    nx = (nx - next.dy) / k; ny = (ny + next.dx) / k;
  }
  return { x: g.b.x + nx * off, y: g.b.y + ny * off };
}

// Has p walked past the bend at the end of segment `seg`? (The last segment has none.)
export function turned(lane, seg, p) {
  const g = PATHS[lane][seg], next = PATHS[lane][seg + 1];
  return !!next && (p.x - g.b.x) * (g.dx + next.dx) + (p.y - g.b.y) * (g.dy + next.dy) >= -1;
}

// The point just inside the lane's entrance, `off` to one side.
export function mouth(lane, inset, off) {
  const g = PATHS[lane][0];
  return { x: g.a.x + g.dx * inset - g.dy * off, y: g.a.y + g.dy * inset + g.dx * off };
}

// Is a body of radius r wholly inside the court? With no radius: is its centre?
export const inCourt = (p, r = 0) => Math.hypot(p.x - MAP.base.x, p.y - MAP.base.y) <= MAP.court - r + EPS;

// Does a body of radius r at p lie wholly inside its lane or the court round the Base?
export const walkable = (lane, p, r) => inCourt(p, r) || project(lane, p).d <= MAP.laneHalf - r + EPS;

// Pull a body that has strayed back to the edge of its lane. Never onto a stretch it has already left: at a bend
// sharper than a right angle that would drag it backwards, and a slow walker would wedge there for good.
export function confine(lane, e) {
  if (inCourt(e, e.r)) return;
  const q = project(lane, e, e.seg), max = MAP.laneHalf - e.r;
  if (q.d <= max) return;
  e.x = q.x + (e.x - q.x) * max / q.d;
  e.y = q.y + (e.y - q.y) * max / q.d;
}
