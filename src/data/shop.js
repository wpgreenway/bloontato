// The hero store: rules and item pool. All prices are XP. To add an item that only changes numbers, add one entry here.
//
// max: how many can be stacked. text: what buying the next one does (a list gives one line per stack).
// requires: only offered once that item is owned. unlock: a key in unlocks.js.
// mods: added up per stack and read through core/items.js. Items with their own behaviour have a table in powers.js
// or traits.js, indexed by how many are owned.
export const STORE = { slots: 4, rerollCost: 5, rerollStep: 5, unlock: 'xpShop', firstHas: 'weapon' };

export const GROUPS = { weapon: 'Weapon', tower: 'Tower', move: 'Movement', survival: 'Survival', economy: 'Economy' };

const item = (id, name, group, cost, max, text, extra) => ({ id, name, group, cost, max, text, ...extra });

export const ITEMS = [
  item('heavy', 'Heavy Rounds', 'weapon', 45, 3, 'Blaster +50% damage, fires 20% slower', { mods: { blasterDamage: 0.5, blasterDelay: 0.25 } }),
  item('twin', 'Twin Blaster', 'weapon', 70, 1, 'Also shoots a second enemy at 60% damage', { mods: { twinShot: 0.6 } }),
  item('ember', 'Ember Burst', 'weapon', 70, 3, ['Fireball: splash and burn', 'Bigger, hotter fireball', 'Biggest, hottest fireball']),
  item('arc', 'Chain Arc', 'weapon', 45, 3, ['Zap that jumps between enemies', 'Stronger, one more jump', 'Stronger, two more jumps']),
  item('frost', 'Frost Ring', 'weapon', 25, 3, ['Pulse slows enemies around you', 'Wider, colder', 'Near-freeze pulse']),
  item('overcharge', 'Overcharge', 'tower', 45, 3, ['Towers near you fire 30% faster', 'Wider, 45% faster', 'Wider, 60% faster']),
  item('mark', 'Target Mark', 'tower', 25, 3, ['Enemies you hit take +25% tower damage', 'They take +40%', 'They take +60%']),
  item('foreman', 'Foreman', 'tower', 25, 1, 'All towers +20% damage. Your damage -30%', { mods: { towerDamage: 0.2, heroDamage: -0.3 } }),
  item('courier', 'Courier', 'tower', 45, 1, 'Fly 25% faster. Passing a tower fires a burst', { mods: { speed: 0.25 } }),
  item('dash', 'Air Dash', 'move', 25, 3, ['Adds the DASH button', 'DASH recharges sooner', 'Invulnerable while dashing']),
  item('tar', 'Tar Trail', 'move', 25, 1, 'DASH leaves a slowing puddle', { requires: 'dash' }),
  item('glass', 'Glass Cape', 'survival', 45, 1, 'Your damage +40%. Max HP -4', { mods: { heroDamage: 0.4, maxHp: -4 } }),
  item('armour', 'Armour', 'survival', 25, 2, '+6 HP. Fly 10% slower', { mods: { maxHp: 6, speed: -0.1 } }),
  item('wind', 'Second Wind', 'survival', 25, 1, 'KO lasts half as long and costs no XP', { mods: { koTime: -0.5, keepXp: 1 } }),
  item('prospector', 'Prospector', 'economy', 45, 2, ['Wider grab. Coins you collect +50%', 'Wider still. Coins +100%'], { mods: { coinBonus: 0.5 } }),
  item('medic', 'Field Medic', 'economy', 25, 3, ['Every 5 coins collected: Base +5 HP', 'Every 5 coins: Base +10 HP', 'Every 5 coins: Base +15 HP']),
];
