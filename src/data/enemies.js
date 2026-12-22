// speed px/s; damage per hit; interval = seconds between hits (or shots). Every kill gives xp and drops gold.
export const ENEMIES = {
  runner:  { name: 'Runner',  r: 15, hp: 20,  speed: 95, damage: 2,  interval: 1.0, xp: 2, gold: 2 },
  crusher: { name: 'Crusher', r: 27, hp: 120, speed: 40, damage: 10, interval: 1.5, xp: 8, gold: 6 },
  // Attacks a wall across its path (wallDamage per hit); otherwise walks to the Base.
  breaker: { name: 'Wall-Breaker', r: 22, hp: 70, speed: 55, damage: 6, wallDamage: 20, interval: 1.2, xp: 6, gold: 5, unlock: 'wallBreakers' },
  shooter: {
    name: 'Shooter', r: 19, hp: 30, speed: 60, interval: 2.4, xp: 4, gold: 4,
    ranged: {
      standoff: 230,               // advances until this far from the Base centre
      range: 300,                  // fires at the hero (first) or the Base inside this
      boltSpeed: 200,
      heroDamage: 2, baseDamage: 3,
      firstShot: 1.5,              // seconds after spawning
    },
  },
};
