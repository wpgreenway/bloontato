import { ARENA, CAPS } from '../data/config.js?v=mxypn8s5';
import { ENEMIES } from '../data/enemies.js?v=mxypn8s5';
import { ROUNDS } from '../data/rounds.js?v=mxypn8s5';

export function loadRound(state) {
  const queue = [];
  for (const group of ROUNDS[state.round - 1].groups)
    for (let i = 0; i < group.count; i++)
      queue.push({ type: group.type, at: group.at + i * group.every, edges: group.edges });
  queue.sort((a, b) => a.at - b.at);
  state.spawn = { t: 0, queue };
}

// Random point just inside one of the arena edges, avoiding the corners.
function edgePoint(rng, edge, r) {
  const along = (len) => 90 + rng() * (len - 180);
  if (edge === 'N') return { x: along(ARENA.w), y: r };
  if (edge === 'S') return { x: along(ARENA.w), y: ARENA.h - r };
  if (edge === 'W') return { x: r, y: along(ARENA.h) };
  return { x: ARENA.w - r, y: along(ARENA.h) };
}

export function spawnEnemy(state, type, x, y) {
  const def = ENEMIES[type];
  const e = {
    id: state.nextId++, type, x, y, r: def.r, hp: def.hp, maxHp: def.hp,
    slot: null, attacking: false, burnT: 0, burnDps: 0, chillT: 0, chillMul: 1, cooldown: def.ranged ? def.ranged.firstShot : 0, flashT: 0,
  };
  state.enemies.push(e);
  return e;
}

export function tickSpawner(state, dt) {
  const s = state.spawn;
  s.t += dt;
  // At the enemy cap the queue simply waits: nothing is dropped.
  while (s.queue.length && s.queue[0].at <= s.t && state.enemies.length < CAPS.enemies) {
    const next = s.queue.shift();
    const edge = next.edges[Math.floor(state.rng() * next.edges.length)];
    const p = edgePoint(state.rng, edge, ENEMIES[next.type].r);
    spawnEnemy(state, next.type, p.x, p.y);
  }
}
