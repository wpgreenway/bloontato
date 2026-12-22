// speed px/s; damage per hit; interval = seconds between hits (or shots). Every kill gives xp and drops gold.
export const ENEMIES = {
  runner:  { name: 'Runner',  r: 15, hp: 20,  speed: 95, damage: 2,  interval: 1.0, xp: 2, gold: 2 },
  crusher: { name: 'Crusher', r: 27, hp: 120, speed: 40, damage: 10, interval: 1.5, xp: 8, gold: 6 },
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
