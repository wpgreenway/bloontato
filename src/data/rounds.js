// Each group spawns `count` of `type`: first at `at` seconds, then one every `every` seconds, in a random listed lane
// (T top, M middle, B bottom). `pack` sends that many together down one lane; the overall rate stays the same.
// XP per round: 40 / 70 / 110 / 160 for Rounds 1-4 (DESIGN.md budget), 208 for Round 5.
// hpMul scales enemy HP for the round (XP and Gold are unchanged).
const ALL = ['T', 'M', 'B'];
const g = (type, count, at, every, lanes = ALL, pack = 1) => ({ type, count, at, every, lanes, pack });

export const ROUNDS = [
  { groups: [
    g('runner', 4, 1, 1.6, ['M']), g('runner', 4, 9, 1.6, ['T', 'B']), g('runner', 4, 22, 1.4, ALL, 2),
    g('shooter', 1, 14, 0, ['T']), g('shooter', 1, 27, 0, ['B']),
    g('crusher', 1, 18, 0, ['M']),
  ] },
  { hpMul: 1.35, groups: [
    g('runner', 6, 1, 1.3, ['T', 'M'], 3), g('runner', 6, 14, 1.2, ['M', 'B'], 3), g('runner', 5, 30, 1.0, ALL, 5),
    g('shooter', 5, 8, 7),
    g('crusher', 2, 12, 16),
  ] },
  { hpMul: 1.45, groups: [
    g('runner', 10, 1, 1.0, ['T', 'B'], 5), g('runner', 8, 18, 0.9, ['M', 'T'], 4), g('runner', 7, 38, 0.8, ALL, 4),
    g('shooter', 7, 6, 7),
    g('crusher', 4, 10, 12),
  ] },
  { hpMul: 1.55, groups: [
    g('runner', 12, 1, 0.95, ['T', 'M'], 4), g('runner', 12, 19, 0.85, ['M', 'B'], 4), g('runner', 12, 40, 0.9, ALL, 4),
    g('shooter', 10, 5, 6),
    g('crusher', 6, 8, 10),
  ] },
  { hpMul: 1.7, groups: [
    g('runner', 14, 1, 0.85, ALL, 5), g('runner', 15, 23, 0.75, ALL, 5), g('runner', 15, 44, 0.8, ALL, 5),
    g('shooter', 12, 4, 5.5),
    g('crusher', 9, 6, 7.5),
  ] },
];

// Disabled Rounds 6-7: not part of the game. tools/soak.mjs --extra appends them to check the difficulty slope.
export const EXTRA_ROUNDS = [
  { hpMul: 1.9, groups: [
    g('runner', 16, 1, 0.7, ALL, 6), g('runner', 17, 22, 0.65, ALL, 6), g('runner', 20, 42, 0.7, ALL, 5),
    g('shooter', 14, 4, 4.5),
    g('crusher', 11, 6, 6),
  ] },
  { hpMul: 2.1, groups: [
    g('runner', 18, 1, 0.65, ALL, 6), g('runner', 20, 20, 0.6, ALL, 6), g('runner', 25, 42, 0.6, ALL, 5),
    g('shooter', 16, 4, 4),
    g('crusher', 13, 5, 5.5),
  ] },
];
