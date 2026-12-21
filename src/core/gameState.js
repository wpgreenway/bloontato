import { CORE, HERO, XP, PADS, START_COINS } from '../data/config.js?v=mxwno48i';
import { STARTER_WEAPON } from '../data/weapons.js?v=mxwno48i';
import { makeRng } from './rng.js?v=mxwno48i';

export function createState(seed = (Math.random() * 1e9) | 0) {
  return {
    rng: makeRng(seed), time: 0, result: null, phase: 'prep', wave: 1,
    queue: [], waveT: 0, nextId: 1, banner: { text: 'Build turrets, then START WAVE!', t: 3.5 },
    core: { ...CORE, maxHp: CORE.hp },
    hero: { x: HERO.x, y: HERO.y, r: HERO.r, hp: HERO.hp, maxHp: HERO.hp, koT: 0, hurtT: 0,
      cd: 0, face: 1, moving: false, weapon: STARTER_WEAPON, wlv: 0, magnet: HERO.magnet, speed: HERO.speed },
    coins: START_COINS, xp: 0, level: 1, xpNext: XP.base + XP.perLevel,
    enemies: [], shots: [], pickups: [], kills: 0,
    pads: PADS.map(() => null), shells: [], fx: [],
  };
}
