// Each group spawns `count` of `type`: first at `at` seconds, then every `every` seconds, on a random listed edge.
// XP per round: 40 / 70 / 110 / 160 for Rounds 1-4 (DESIGN.md budget), 208 for Round 5.
// hpMul scales enemy HP for the round (XP and Gold are unchanged).
const ALL = ['N', 'E', 'S', 'W'];
const g = (type, count, at, every, edges = ALL) => ({ type, count, at, every, edges });

export const ROUNDS = [
  { groups: [
    g('runner', 4, 1, 1.6, ['W']), g('runner', 4, 9, 1.6, ['E']), g('runner', 4, 22, 1.4),
    g('shooter', 1, 14, 0, ['N']), g('shooter', 1, 27, 0, ['S']),
    g('crusher', 1, 18, 0, ['N', 'S']),
  ] },
  { groups: [
    g('runner', 6, 1, 1.3, ['W', 'N']), g('runner', 6, 14, 1.2, ['E', 'S']), g('runner', 5, 30, 1.0),
    g('shooter', 5, 8, 7),
    g('crusher', 2, 12, 16),
  ] },
  { groups: [
    g('runner', 10, 1, 1.0, ['W', 'E']), g('runner', 8, 18, 0.9, ['N', 'S']), g('runner', 7, 38, 0.8),
    g('shooter', 7, 6, 7),
    g('crusher', 4, 10, 12),
  ] },
  { hpMul: 1.15, groups: [
    g('runner', 12, 1, 0.9, ['N', 'E']), g('runner', 12, 18, 0.8, ['S', 'W']), g('runner', 6, 40, 1.4),
    g('breaker', 2, 16, 22),
    g('shooter', 10, 5, 5.5),
    g('crusher', 6, 8, 9),
  ] },
  { hpMul: 1.3, groups: [
    g('runner', 14, 1, 0.8), g('runner', 15, 22, 0.7), g('runner', 6, 45, 1.4),
    g('breaker', 3, 14, 18),
    g('shooter', 12, 4, 5),
    g('crusher', 9, 6, 7),
  ] },
];
