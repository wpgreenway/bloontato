// armor = flat damage cut per hit (Zap Coil pierces it). speed in logical px/sec.
// coinV = value of each Coin drop, gems = number of XP gems (xp is split between them).
// boss: shows the Boss HP bar. surge = telegraphed speed burst (windup slow-down, then mul x speed).
// slowResist scales slows (1 = normal, 0.5 = half as chilly); knockMul scales Sonic Boom knockback.
export const ENEMIES = {
  bug:    { name: 'Beetle Bug',   hp: 6,  speed: 95, r: 13, contact: 1, coins: 1, xp: 1, armor: 0, color: '#7cdc3c' },
  goblin: { name: 'Scrap Goblin', hp: 14, speed: 75, r: 16, contact: 1, coins: 3, xp: 2, armor: 0, color: '#4caf50' },
  bot:    { name: 'Tin Bot',      hp: 60, speed: 42, r: 19, contact: 2, coins: 8, xp: 5, armor: 2, color: '#9aa7b5' },
  dragon: { name: 'Mini Drake',   hp: 90, speed: 58, r: 20, contact: 3, coins: 12, xp: 8, armor: 1, color: '#e53935', flying: true },
  volt:   { name: 'Baron Volt',   hp: 700, speed: 34, r: 34, contact: 6, coins: 24, coinV: 3, xp: 30, gems: 6, armor: 2,
            color: '#ffd23f', boss: true, slowResist: 0.5, knockMul: 0.25,
            surge: { every: 7, telegraph: 1.2, windup: 0.3, dur: 2.2, mul: 2.6 } },
  grime:  { name: 'Overlord Grime', hp: 2200, speed: 30, r: 42, contact: 10, coins: 40, coinV: 4, xp: 80, gems: 12, armor: 2,
            color: '#7b3fb8', boss: true, slowResist: 0.5, knockMul: 0.2,
            surge: { every: 6.5, telegraph: 1.4, windup: 0.25, dur: 2.5, mul: 2.8 } },
};
