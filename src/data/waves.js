export const WAVES = [
  { bonusCoins: 10, groups: [{ type: 'bug', count: 8, delay: 1, interval: 1.1 }] },
  { bonusCoins: 15, groups: [
    { type: 'bug', count: 10, delay: 1, interval: 0.8 },
    { type: 'goblin', count: 4, delay: 4, interval: 1.8 } ] },
  { bonusCoins: 25, groups: [
    { type: 'bug', count: 14, delay: 1, interval: 0.6 },
    { type: 'goblin', count: 8, delay: 3, interval: 1.2 },
    { type: 'bot', count: 2, delay: 8, interval: 4 } ] },
  { bonusCoins: 30, groups: [
    { type: 'bug', count: 16, delay: 1, interval: 0.6 },
    { type: 'goblin', count: 10, delay: 3, interval: 1.0 },
    { type: 'bot', count: 4, delay: 6, interval: 3 } ] },
  { bonusCoins: 40, groups: [
    { type: 'bug', count: 20, delay: 1, interval: 0.5 },
    { type: 'goblin', count: 12, delay: 3, interval: 0.9 },
    { type: 'bot', count: 6, delay: 5, interval: 2.6 },
    { type: 'dragon', count: 2, delay: 14, interval: 4 },
    { type: 'volt', count: 1, delay: 20, interval: 1 } ] },
  { bonusCoins: 45, groups: [
    { type: 'bug', count: 24, delay: 1, interval: 0.45 },
    { type: 'goblin', count: 14, delay: 3, interval: 0.8 },
    { type: 'bot', count: 6, delay: 5, interval: 2.4 },
    { type: 'dragon', count: 3, delay: 10, interval: 3.5 } ] },
  { bonusCoins: 50, groups: [
    { type: 'bug', count: 26, delay: 1, interval: 0.42 },
    { type: 'goblin', count: 16, delay: 3, interval: 0.75 },
    { type: 'bot', count: 8, delay: 5, interval: 2.2 },
    { type: 'dragon', count: 4, delay: 9, interval: 3 } ] },
  { bonusCoins: 55, groups: [
    { type: 'bug', count: 30, delay: 1, interval: 0.4 },
    { type: 'goblin', count: 18, delay: 3, interval: 0.7 },
    { type: 'bot', count: 9, delay: 5, interval: 2 },
    { type: 'dragon', count: 5, delay: 8, interval: 2.8 } ] },
  { bonusCoins: 65, groups: [
    { type: 'bug', count: 32, delay: 1, interval: 0.38 },
    { type: 'goblin', count: 20, delay: 3, interval: 0.65 },
    { type: 'bot', count: 10, delay: 5, interval: 1.9 },
    { type: 'dragon', count: 7, delay: 8, interval: 2.5 } ] },
  // Wave 10: final boss Overlord Grime with an escort
  { bonusCoins: 100, groups: [
    { type: 'bug', count: 30, delay: 1, interval: 0.4 },
    { type: 'goblin', count: 20, delay: 3, interval: 0.7 },
    { type: 'bot', count: 10, delay: 5, interval: 2 },
    { type: 'dragon', count: 6, delay: 8, interval: 3 },
    { type: 'grime', count: 1, delay: 20, interval: 1 } ] },
];
