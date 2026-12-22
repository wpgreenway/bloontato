// Walls as geometry: one segment test shared by routing, line of sight and knockback, so they never disagree.
import { WALL, WALL_SLOTS } from '../data/defenses.js?v=diorama1';

const EPS = 0.5;

// Closest point to p on the segment a-b.
export function closestOn(a, b, p) {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return { x: a.x + dx * t, y: a.y + dy * t };
}
const pointDist = (a, b, p) => { const c = closestOn(a, b, p); return Math.hypot(p.x - c.x, p.y - c.y); };
const side = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

export function segmentDistance(a, b, c, d) {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
  return Math.min(pointDist(a, b, c), pointDist(a, b, d), pointDist(c, d, a), pointDist(c, d, b));
}

export const builtWalls = state => WALL_SLOTS.filter(w => state.walls[w.id] > 0);

// The wall nearest `from` that a body of radius `pad` would touch walking straight to `to`, or null.
export function wallInWay(state, from, to, pad) {
  let best = null, bd = Infinity;
  for (const w of WALL_SLOTS) {
    if (!(state.walls[w.id] > 0) || segmentDistance(from, to, w.a, w.b) >= WALL.half + pad - EPS) continue;
    const d = pointDist(w.a, w.b, from);
    if (d < bd) { bd = d; best = w; }
  }
  return best;
}

// kind: 'air-ground' | 'ground-air' | 'ground-ground'. Only ground-ground is blocked by walls.
export function hasLineOfSight(state, from, to, kind) {
  return kind !== 'ground-ground' || !wallInWay(state, from, to, EPS);
}

// Next point to walk to on the way to `goal`: the goal itself when nothing is in the way, otherwise
// the detour point that starts the shortest clear route (a tiny visibility graph, at most 8 nodes).
export function waypoint(state, from, goal, r) {
  if (!wallInWay(state, from, goal, r)) return goal;
  const nodes = builtWalls(state).flatMap(w => w.detours);
  const clear = (a, b) => !wallInWay(state, a, b, r);
  const len = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cost = nodes.map(n => (clear(n, goal) ? len(n, goal) : Infinity));
  for (let pass = 1; pass < nodes.length; pass++)
    for (let i = 0; i < nodes.length; i++)
      for (let j = 0; j < nodes.length; j++) {
        const via = len(nodes[i], nodes[j]) + cost[j];
        if (via < cost[i] && clear(nodes[i], nodes[j])) cost[i] = via;
      }
  let best = null, bc = Infinity, near = goal, nd = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    const d = len(from, nodes[i]);
    if (d <= 2) continue;  // already there
    if (d < nd) { nd = d; near = nodes[i]; }
    if (d + cost[i] < bc && clear(from, nodes[i])) { bc = d + cost[i]; best = nodes[i]; }
  }
  return best || near;  // `near` only if something was pushed into a wall
}
