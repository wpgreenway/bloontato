// Outposts: which enemies they hold, the damage they take and the Gold they pay.
import { OUTPOST } from '../data/defenses.js?v=my07w11l';
import { ENEMIES } from '../data/enemies.js?v=my07w11l';
import { MAP } from '../data/maps.js?v=my07w11l';
import { UNLOCKS } from '../data/unlocks.js?v=my07w11l';
import { emit } from './events.js?v=my07w11l';
import { laneIndex, project, segDir } from './lanes.js?v=my07w11l';
import { addGold } from './progression.js?v=my07w11l';

// Each spot with its lane index and the direction enemies arrive in.
export const SPOTS = MAP.outposts.map(o => {
  const lane = laneIndex(o.lane), { dx, dy } = segDir(lane, project(lane, o).seg);
  return { id: o.id, x: o.x, y: o.y, lane, dx, dy };
});
export const spot = id => SPOTS.find(s => s.id === id);

export const outpostsLive = round => round >= (UNLOCKS[OUTPOST.unlock] ?? Infinity);
export const standing = (state, id) => outpostsLive(state.round) && !!state.outposts[id];

function release(e) {
  if (!e.post) return;
  e.post = null;
  e.slot = null;
  e.attacking = false;
}

// The outpost holding e, or null. Once engaged an enemy stays until the outpost falls.
export function holdingPost(state, e) {
  const s = SPOTS.find(o => o.lane === e.lane);
  if (!s || !standing(state, s.id)) { release(e); return null; }
  if (e.post) return s;
  const x = e.x - s.x, y = e.y - s.y, along = x * s.dx + y * s.dy;
  const reach = ENEMIES[e.type].ranged ? OUTPOST.rangedReach : OUTPOST.reach;
  if (along < -reach - e.r || along > 0 || Math.abs(y * s.dx - x * s.dy) > MAP.laneHalf) return null;
  e.post = s.id;
  return s;
}

export function damageOutpost(state, id, amount) {
  const o = state.outposts[id], s = spot(id);
  if (!o) return;
  o.hp -= amount;
  o.hitT = 1;
  emit(state, 'outpost_hit', { x: s.x, y: s.y });
  if (o.hp > 0) return;
  delete state.outposts[id];
  emit(state, 'outpost_down', { x: s.x, y: s.y });
}

// Round end: every survivor pays and is restored.
export function payOutposts(state) {
  state.income = 0;
  if (!outpostsLive(state.round)) return;
  for (const s of SPOTS) {
    const o = state.outposts[s.id];
    if (!o) continue;
    Object.assign(o, { hp: OUTPOST.hp, hitT: 0 });
    state.income += OUTPOST.income;
    emit(state, 'gold_bank', { x: s.x, y: s.y, value: OUTPOST.income });
  }
  addGold(state, state.income);
}
