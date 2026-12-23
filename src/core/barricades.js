// Barricades across the lanes and every ground slow (barricade, tar puddle, Frost Ring chill).
import { BARRICADE } from '../data/defenses.js?v=my03fgfb';
import { ENEMIES } from '../data/enemies.js?v=my03fgfb';
import { MAP } from '../data/maps.js?v=my03fgfb';
import { emit } from './events.js?v=my03fgfb';
import { laneIndex, project, segDir } from './lanes.js?v=my03fgfb';

// Each spot with its lane index and the direction enemies cross it.
export const SPOTS = MAP.barricades.map(b => {
  const lane = laneIndex(b.lane), { dx, dy } = segDir(lane, project(lane, b).seg);
  return { id: b.id, x: b.x, y: b.y, lane, dx, dy };
});

// The standing barricade in e's lane whose stretch runs from `from` to `to` px past the spot and holds e.
function standingAt(state, e, from, to) {
  for (const s of SPOTS) {
    if (s.lane !== e.lane || !state.barricades[s.id]) continue;
    const x = e.x - s.x, y = e.y - s.y, along = x * s.dx + y * s.dy;
    if (along >= from && along <= to && Math.abs(y * s.dx - x * s.dy) <= MAP.laneHalf) return s;
  }
  return null;
}
const HALF = BARRICADE.depth / 2;
export const crossing = (state, e) => standingAt(state, e, -HALF, HALF);
// A breaker stops as soon as it touches the stakes.
export const blocking = (state, e) => ENEMIES[e.type].bite ? standingAt(state, e, -BARRICADE.front - e.r, 0) : null;

// Speed multiplier for e right now. Slows never stack: the strongest wins.
export function slowFactor(state, e) {
  let f = e.chillT > 0 ? e.chillMul : 1;
  for (const p of state.puddles) if (Math.hypot(e.x - p.x, e.y - p.y) - e.r <= p.r) f = Math.min(f, p.slow);
  if (crossing(state, e)) f = Math.min(f, ENEMIES[e.type].barricade.slow);
  return f;
}

// Damage multiplier for e standing in tar (only an upgraded Tar Pot's puddles raise it). Never stacks.
export function tarAmp(state, e) {
  let f = 1;
  for (const p of state.puddles) if (p.amp > f && Math.hypot(e.x - p.x, e.y - p.y) - e.r <= p.r) f = p.amp;
  return f;
}

export function damageBarricade(state, spot, amount) {
  const b = state.barricades[spot.id];
  if (!b || amount <= 0) return;
  b.hp -= amount;
  if (b.hp > 0) return;
  delete state.barricades[spot.id];  // destroyed: it has to be bought again
  emit(state, 'barricade_down', { x: spot.x, y: spot.y });
}

// `moved` px walked this tick. A whole crossing adds up to the type's wear, however slowly it was made.
export function wearBarricade(state, e, moved) {
  const spot = crossing(state, e);
  if (spot && !e.barred) emit(state, 'barricade_hit', { x: e.x, y: e.y });
  e.barred = !!spot;
  if (spot) damageBarricade(state, spot, ENEMIES[e.type].barricade.wear * moved / BARRICADE.depth);
}
