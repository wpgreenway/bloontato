import { BASE, HERO } from '../data/config.js?v=mxzf5b6i';
import { ROUNDS } from '../data/rounds.js?v=mxzf5b6i';
import { SHOP } from '../data/shop.js?v=mxzf5b6i';
import { makeRng } from './rng.js?v=mxzf5b6i';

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
      cd: { blaster: 0, ember: 0, frost: 0, arc: 0 },
      dashT: 0, dashCd: 0, dashX: 0, dashY: 0,
    },
    ranks: Object.fromEntries(SHOP.map(i => [i.id, i.startRank])),
    xp: 0,
    gold: 0,
    // Gold purchases: all of these carry between rounds
    baseHpRank: 0,
    pulseRank: 0,
    towers: {},  // padId -> { type, cd }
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
