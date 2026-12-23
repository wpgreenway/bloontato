// XP shop catalogue. costs[i] / text[i] belong to buying Rank i+1. `unlock` is a key in unlocks.js.
// Rank stats live in powers.js and traits.js.
const item = (id, name, row, costs, text, startRank = 0) => ({ id, name, row, costs, text, startRank, unlock: 'xpShop' });

export const MAX_RANK = 3;

export const SHOP = [
  item('blaster', 'Blaster', 'power', [0, 40, 80], ['Auto bolts', 'Harder bolts', 'Harder, longer bolts'], 1),
  item('overcharge', 'Overcharge', 'power', [25, 50, 85], ['Towers near you +30%', 'Wider, +45% speed', 'Wider, +60% speed']),
  item('mark', 'Target Mark', 'power', [25, 50, 85], ['Hits: tower dmg +25%', 'Marked +40%', 'Marked +60%']),
  item('frost', 'Frost Ring', 'power', [25, 45, 80], ['Pulse slows nearby', 'Wider, colder', 'Near-freeze pulse']),
  item('maxHp', 'Max HP', 'trait', [15, 35, 65], ['Hero HP 13', 'Hero HP 17', 'Hero HP 22']),
  item('magnet', 'Gold Magnet', 'trait', [15, 35, 65], ['Wider gold grab', 'Much wider grab', 'Huge grab']),
  item('speed', 'Move Speed', 'trait', [15, 35, 65], ['Fly +12%', 'Fly +23%', 'Fly +38%']),
  item('dash', 'Air Dash', 'trait', [25, 45, 80], ['Unlock DASH button', 'Shorter cooldown', 'Invulnerable dash']),
];
