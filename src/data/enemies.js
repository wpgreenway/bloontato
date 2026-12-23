// speed px/s; damage per hit; interval = seconds between hits (or shots). Every kill gives xp and gold: a tower kill banks it, any other drops it.
// postDamage: damage per hit to an outpost, where it differs from `damage`.
export const ENEMIES = {
  runner:  { name: 'Runner',  r: 15, hp: 20,  speed: 115, damage: 2,  interval: 1.0, xp: 2, gold: 3 },
  crusher: { name: 'Crusher', r: 27, hp: 120, speed: 56, damage: 10, interval: 1.5, xp: 8, gold: 8 },
  breaker: { name: 'Wall-Breaker', r: 22, hp: 70, speed: 66, damage: 6, interval: 1.2, xp: 6, gold: 7, unlock: 'wallBreakers', postDamage: 20 },
  shooter: {
    name: 'Shooter', r: 19, hp: 30, speed: 72, interval: 2.4, xp: 4, gold: 5,
    ranged: {
      standoff: 230,               // advances until this far from the Base centre
      range: 300,                  // fires at the hero (first) or the Base inside this
      boltSpeed: 200,
      heroDamage: 2, baseDamage: 3,
      firstShot: 1.5,              // seconds after spawning
    },
  },
};
