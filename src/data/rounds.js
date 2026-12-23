// Each group spawns `count` of `type`: first at `at` seconds, then one every `every` seconds, in a random listed lane
// (T top, M middle, B bottom). `pack` sends that many together down one lane; the overall rate stays the same.
// Spawning ends by about 30s so a round does not drag. XP per round: 40 / 56 / 84 / 112 / 140.
// hpMul scales enemy HP for the round (XP and Gold are unchanged).
const ALL = ['T', 'M', 'B'];
const g = (type, count, at, every, lanes = ALL, pack = 1) => ({ type, count, at, every, lanes, pack });

export const ROUNDS = [
  { groups: [
    g('runner', 4, 1, 1.2, ['M']), g('runner', 4, 7, 1.2, ['T', 'B']), g('runner', 4, 14, 1.0, ALL, 2),
    g('shooter', 1, 9, 0, ['T']), g('shooter', 1, 17, 0, ['B']),
    g('crusher', 1, 6, 0, ['M']),
  ] },
  { hpMul: 1.25, groups: [
    g('runner', 5, 1, 1.0, ['T', 'M'], 5), g('runner', 5, 10, 1.0, ['M', 'B'], 5), g('runner', 4, 20, 0.8, ALL, 4),
    g('shooter', 4, 5, 6),
    g('crusher', 2, 6, 10),
  ] },
  { hpMul: 1.35, groups: [
    g('runner', 8, 1, 0.8, ['T', 'B'], 4), g('runner', 6, 11, 0.8, ['M', 'T'], 3), g('runner', 6, 21, 0.7, ALL, 3),
    g('shooter', 5, 4, 5),
    g('crusher', 3, 5, 8),
  ] },
  { hpMul: 1.35, groups: [
    g('runner', 9, 1, 0.8, ['T', 'M'], 3), g('runner', 9, 11, 0.8, ['M', 'B'], 3), g('runner', 2, 22, 0.8, ALL, 2),
    g('shooter', 7, 4, 4),
    g('crusher', 4, 4, 7),
    g('breaker', 2, 12, 9),
  ] },
  { hpMul: 1.45, groups: [
    g('runner', 12, 1, 0.7, ALL, 4), g('runner', 12, 12, 0.7, ALL, 4), g('runner', 2, 23, 0.7, ALL, 2),
    g('shooter', 9, 3, 3.5),
    g('crusher', 6, 4, 5),
    g('breaker', 3, 8, 8),
  ] },
];

// Disabled Rounds 6-7: not part of the game. tools/soak.mjs --extra appends them to check the difficulty slope.
export const EXTRA_ROUNDS = [
  { hpMul: 1.6, groups: [
    g('runner', 14, 1, 0.6, ALL, 5), g('runner', 14, 12, 0.6, ALL, 5), g('runner', 12, 23, 0.6, ALL, 4),
    g('shooter', 11, 3, 3),
    g('crusher', 8, 3, 4), g('breaker', 4, 6, 7),
  ] },
  { hpMul: 1.75, groups: [
    g('runner', 16, 1, 0.55, ALL, 5), g('runner', 16, 12, 0.55, ALL, 5), g('runner', 15, 23, 0.55, ALL, 5),
    g('shooter', 13, 3, 2.5),
    g('crusher', 10, 3, 3.2), g('breaker', 5, 5, 6),
  ] },
];
