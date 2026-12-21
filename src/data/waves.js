// Phase 5: each group has `from` = list of spawn sides: lanes 'N' 'E' 'S' 'W' and/or 'edge' (random perimeter point).
// Every spawn picks one entry at random, so listing 1-2 sides keeps early waves readable.
const L4 = ['N', 'E', 'S', 'W'], ALL = [...L4, 'edge'];
export const WAVES = [
  { bonusCoins: 10, groups: [{ type: 'bug', count: 8, delay: 1, interval: 1.1, from: ['W'] }] },
  { bonusCoins: 15, groups: [
    { type: 'bug', count: 10, delay: 1, interval: 0.8, from: ['W', 'E'] },
    { type: 'goblin', count: 4, delay: 4, interval: 1.8, from: ['E'] } ] },
  { bonusCoins: 25, groups: [
    { type: 'bug', count: 14, delay: 1, interval: 0.6, from: ['N', 'W', 'E'] },
    { type: 'goblin', count: 8, delay: 3, interval: 1.2, from: ['N', 'E'] },
    { type: 'bot', count: 2, delay: 8, interval: 4, from: ['W'] } ] },
  { bonusCoins: 30, groups: [
    { type: 'bug', count: 16, delay: 1, interval: 0.6, from: L4 },
    { type: 'goblin', count: 10, delay: 3, interval: 1.0, from: L4 },
    { type: 'bot', count: 4, delay: 6, interval: 3, from: ['N', 'S'] } ] },
  { bonusCoins: 40, groups: [
    { type: 'bug', count: 20, delay: 1, interval: 0.5, from: ALL },
    { type: 'goblin', count: 12, delay: 3, interval: 0.9, from: L4 },
    { type: 'bot', count: 6, delay: 5, interval: 2.6, from: L4 },
    { type: 'dragon', count: 2, delay: 14, interval: 4, from: ['N', 'S'] },
    { type: 'volt', count: 1, delay: 20, interval: 1, from: ['W'] } ] },
  { bonusCoins: 45, groups: [
    { type: 'bug', count: 24, delay: 1, interval: 0.45, from: ALL },
    { type: 'goblin', count: 14, delay: 3, interval: 0.8, from: ALL },
    { type: 'bot', count: 6, delay: 5, interval: 2.4, from: L4 },
    { type: 'dragon', count: 3, delay: 10, interval: 3.5, from: ['E', 'W', 'N'] } ] },
  { bonusCoins: 50, groups: [
    { type: 'bug', count: 26, delay: 1, interval: 0.42, from: ALL },
    { type: 'goblin', count: 16, delay: 3, interval: 0.75, from: ALL },
    { type: 'bot', count: 8, delay: 5, interval: 2.2, from: L4 },
    { type: 'dragon', count: 4, delay: 9, interval: 3, from: L4 } ] },
  { bonusCoins: 55, groups: [
    { type: 'bug', count: 30, delay: 1, interval: 0.4, from: ALL },
    { type: 'goblin', count: 18, delay: 3, interval: 0.7, from: ALL },
    { type: 'bot', count: 9, delay: 5, interval: 2, from: ALL },
    { type: 'dragon', count: 5, delay: 8, interval: 2.8, from: L4 } ] },
  { bonusCoins: 65, groups: [
    { type: 'bug', count: 32, delay: 1, interval: 0.38, from: ALL },
    { type: 'goblin', count: 20, delay: 3, interval: 0.65, from: ALL },
    { type: 'bot', count: 10, delay: 5, interval: 1.9, from: ALL },
    { type: 'dragon', count: 7, delay: 8, interval: 2.5, from: L4 } ] },
  // Wave 10: final boss Overlord Grime marches in down the East lane with an all-sides escort
  { bonusCoins: 100, groups: [
    { type: 'bug', count: 30, delay: 1, interval: 0.4, from: ALL },
    { type: 'goblin', count: 20, delay: 3, interval: 0.7, from: ALL },
    { type: 'bot', count: 10, delay: 5, interval: 2, from: ALL },
    { type: 'dragon', count: 6, delay: 8, interval: 3, from: L4 },
    { type: 'grime', count: 1, delay: 20, interval: 1, from: ['E'] } ] },
];

// Which sides the given wave (1-based) spawns from -> { N, E, S, W, edge } flags for the Prep Phase warning arrows.
export function waveSides(n) {
  const f = { N: false, E: false, S: false, W: false, edge: false };
  const def = WAVES[n - 1];
  if (def) for (const g of def.groups) for (const k of g.from) f[k] = true;
  return f;
}
