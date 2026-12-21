import { CORE, HERO, xpToNext, PADS, START_COINS } from '../data/config.js?v=mxxdf8wm';
import { STARTER_WEAPON } from '../data/weapons.js?v=mxxdf8wm';
import { waveSides } from '../data/waves.js?v=mxxdf8wm';
import { makeRng } from './rng.js?v=mxxdf8wm';
import { initVfx } from './fx.js?v=mxxdf8wm';

export function createState(seed = (Math.random() * 1e9) | 0) {
  return {
    rng: makeRng(seed), time: 0, result: null, phase: 'prep', wave: 1,
    queue: [], waveT: 0, warn: waveSides(1), nextId: 1, banner: { text: 'Build turrets, then START WAVE!', t: 3.5 },
    core: { ...CORE, maxHp: CORE.hp },
    hero: { x: HERO.x, y: HERO.y, r: HERO.r, hp: HERO.hp, maxHp: HERO.hp, koT: 0, hurtT: 0,
      face: 1, moving: false, powers: [{ id: STARTER_WEAPON, lv: 1, cd: 0 }], dmgMul: 1, rateMul: 1,
      magnet: HERO.magnet, speed: HERO.speed },
    coins: START_COINS, xp: 0, level: 1, xpNext: xpToNext(1),
    enemies: [], shots: [], pickups: [], kills: 0,
    pads: PADS.map(() => null), shells: [], fx: [],
    tech: { dmg: 1, range: 1, coins: 0 },  // Turret Tech upgrades
    vfx: initVfx(),
    picks: [], pick: null,                 // pending pick sources ('level' | 'wave') and the one on screen
  };
}
