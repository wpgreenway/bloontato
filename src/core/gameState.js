import { BASE, HERO } from '../data/config.js?v=mxy3x24u';
import { makeRng } from './rng.js?v=mxy3x24u';

// phase: 'title' | 'combat' | 'between' | 'won' | 'lost'
export function createState(seed = 1) {
  return {
    phase: 'title',
    round: 1,
    time: 0,
    rng: makeRng(seed),
    nextId: 1,
    base: { x: BASE.x, y: BASE.y, r: BASE.r, hp: BASE.hp, maxHp: BASE.hp, hitT: 0 },
    hero: {
      x: HERO.spawn.x, y: HERO.spawn.y, r: HERO.r, hp: HERO.hp, maxHp: HERO.hp,
      face: -Math.PI / 2, koT: 0, invulnT: 0, cooldown: 0,
    },
    xp: 0,
    gold: 0,
    spawn: { t: 0, queue: [] },
    enemies: [],
    shots: [],   // hero projectiles (air-to-ground)
    bolts: [],   // enemy projectiles (ground-to-air at the hero, ground-to-ground at the Base)
    drops: [],   // gold on the ground
    events: [],
  };
}
