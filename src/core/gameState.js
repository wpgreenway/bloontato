import { BASE, HERO } from '../data/config.js?v=mxzks7t6';
import { ROUNDS } from '../data/rounds.js?v=mxzks7t6';
import { SHOP } from '../data/shop.js?v=mxzks7t6';
import { makeRng } from './rng.js?v=mxzks7t6';

// phase: 'title' | 'combat' | 'between' | 'won' | 'lost'
// `rounds` is the run's round list; only the balance soak passes anything but the default.
export function createState(seed = 1, rounds = ROUNDS) {
  return {
    phase: 'title',
    round: 1,
    rounds,
    time: 0,
    rng: makeRng(seed),
    nextId: 1,
    base: { x: BASE.x, y: BASE.y, r: BASE.r, hp: BASE.hp, maxHp: BASE.hp, hitT: 0, pulseCd: 0 },
    hero: {
      x: HERO.spawn.x, y: HERO.spawn.y, r: HERO.r, hp: HERO.hp, maxHp: HERO.hp,
      face: -Math.PI / 2, koT: 0, invulnT: 0,
      cd: { blaster: 0, frost: 0 },
      dashT: 0, dashCd: 0, dashX: 0, dashY: 0,
    },
    ranks: Object.fromEntries(SHOP.map(i => [i.id, i.startRank])),
    xp: 0,
    gold: 0,
    // Gold purchases: all of these carry between rounds
    baseHpRank: 0,
    pulseRank: 0,
    towers: {},  // padId -> { type, level, cd, boost }
    dealt: { hero: 0, tower: 0, base: 0 },  // damage done this round, by source (read by the balance soak)
    barricades: {},  // spot id -> { hp }; absent until bought, and again once destroyed
    spawn: { t: 0, queue: [] },
    enemies: [],
    shots: [],   // hero projectiles (air-to-ground)
    bolts: [],   // enemy projectiles (ground-to-air at the hero, ground-to-ground at the Base)
    drops: [],   // gold on the ground
    shells: [],  // Boom Mortar shells in the air
    puddles: [], // tar on the ground
    events: [],
  };
}
