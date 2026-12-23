import { CAPS } from '../data/config.js?v=my05ez10';
import { ENEMIES } from '../data/enemies.js?v=my05ez10';
import { MAP } from '../data/maps.js?v=my05ez10';
import { makeRng } from './rng.js?v=my05ez10';
import { laneIndex, mouth } from './lanes.js?v=my05ez10';
import { emit } from './events.js?v=my05ez10';
import { isUnlocked } from './buildings.js?v=my05ez10';

const PACK_GAP = 0.18;  // seconds between members of a pack

// Round n's arrivals. Its own seeded stream, so the preview between rounds matches what turns up.
// A group may arrive in packs: members share a lane and come almost together, and packs keep the same overall rate.
function planRound(state, n) {
  const rng = makeRng((state.seed ^ Math.imul(n, 0x9e3779b9)) >>> 0);
  const queue = [];
  for (const group of state.rounds[n - 1].groups) {
    const gate = ENEMIES[group.type].unlock;
    if (gate && !isUnlocked(gate, n)) continue;
    const size = group.pack ?? 1;
    let lane = 0;
    for (let i = 0; i < group.count; i++) {
      const member = i % size;
      if (!member) lane = laneIndex(group.lanes[Math.floor(rng() * group.lanes.length)]);
      queue.push({ type: group.type, at: group.at + (i - member) * group.every + member * PACK_GAP, lane });
    }
  }
  return queue.sort((a, b) => a.at - b.at);
}

export function loadRound(state) {
  state.spawn = { t: 0, queue: planRound(state, state.round) };
}

// What each lane will bring in round n: a rough strength (1-3, by total HP against the lane average) and types.
export function lanePreview(state, n) {
  if (!state.rounds[n - 1]) return [];
  const lanes = MAP.lanes.map(() => ({ hp: 0, types: new Set() }));
  for (const { type, lane } of planRound(state, n)) {
    lanes[lane].hp += ENEMIES[type].hp;
    lanes[lane].types.add(type);
  }
  const mean = lanes.reduce((a, l) => a + l.hp, 0) / lanes.length || 1;
  return lanes.map(l => ({ strength: !l.hp ? 0 : l.hp < mean * 0.8 ? 1 : l.hp > mean * 1.2 ? 3 : 2, types: [...l.types] }));
}

// `side` (-1..1) is the enemy's preferred place across its lane; `pace` varies speed so they don't march in file.
export function spawnEnemy(state, type, x, y, hpMul = 1, lane = 0, side = 0) {
  const def = ENEMIES[type], hp = Math.round(def.hp * hpMul);
  const e = {
    id: state.nextId++, type, x, y, r: def.r, hp, maxHp: hp,
    lane, side, seg: 0, pace: 0.9 + state.rng() * 0.2, stand: def.ranged ? def.ranged.standoff - state.rng() * 40 : 0,
    slot: null, post: null, hx: 1, hy: 0, attacking: false, slowF: 1, chillT: 0, chillMul: 1, markT: 0, markAmp: 0, burnT: 0, burnDps: 0, cooldown: def.ranged ? def.ranged.firstShot : 0, flashT: 0,
  };
  state.enemies.push(e);
  return e;
}

export function tickSpawner(state, dt) {
  const s = state.spawn;
  s.t += dt;
  // At the enemy cap the queue simply waits: nothing is dropped.
  while (s.queue.length && s.queue[0].at <= s.t && state.enemies.length < CAPS.enemies) {
    const { type, lane } = s.queue.shift();
    const r = ENEMIES[type].r, side = state.rng() * 2 - 1;
    const { x, y } = mouth(lane, r, side * (MAP.laneHalf - r));
    spawnEnemy(state, type, x, y, state.rounds[state.round - 1].hpMul ?? 1, lane, side);
    emit(state, 'enemy_spawn', { x, y, kind: type });
  }
}
