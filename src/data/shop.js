// XP shop catalogue. costs[i] / text[i] belong to buying Rank i+1. `unlock` is a key in unlocks.js.
// Rank stats live in powers.js and traits.js.
const item = (id, name, row, costs, text, startRank = 0) => ({ id, name, row, costs, text, startRank, unlock: 'xpShop' });

export const MAX_RANK = 3;

export const SHOP = [
  item('blaster', 'Blaster', 'power', [0, 60, 120], ['Auto bolts', 'Harder, faster bolts', 'One-shots Runners'], 1),
  item('ember', 'Ember Burst', 'power', [25, 65, 125], ['Splash + burn', 'Bigger blast', 'Huge blast, hot burn']),
  item('frost', 'Frost Ring', 'power', [25, 60, 115], ['Pulse slows nearby', 'Wider, colder', 'Near-freeze pulse']),
  item('arc', 'Chain Arc', 'power', [25, 65, 125], ['Zap jumps to 3', 'Jumps to 4', 'Jumps to 6']),
  item('maxHp', 'Max HP', 'trait', [20, 55, 110], ['Hero HP 13', 'Hero HP 17', 'Hero HP 22']),
  item('magnet', 'Gold Magnet', 'trait', [20, 55, 110], ['Wider gold grab', 'Much wider grab', 'Huge grab']),
  item('speed', 'Move Speed', 'trait', [20, 55, 110], ['Fly +12%', 'Fly +23%', 'Fly +38%']),
  item('dash', 'Air Dash', 'trait', [30, 65, 120], ['Unlock DASH button', 'Shorter cooldown', 'Invulnerable dash']),
];
