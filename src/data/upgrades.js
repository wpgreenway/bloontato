// 3-card upgrade pool. Cards: big icon, 2-3 word title, 1-line effect, rarity border.
export const RARITY = {
  common: { label: 'Common', weight: 60, color: '#8fa3b8' },
  rare:   { label: 'Rare',   weight: 30, color: '#2a8cff' },
  epic:   { label: 'Epic',   weight: 10, color: '#ffc400' },
};
export const WAVE_LUCK = 2;           // Rare/Epic weight multiplier on the Wave Clear pick
export const NEW_POWER_BOOST = 3;     // weight multiplier for "New Hero Power" cards
export const NEW_POWER_RARITY = 'rare';
export const POWER_LV_RARITY = [null, null, 'common', 'common', 'rare', 'epic'];  // by the level being reached
export const PICK_TITLES = { level: '⭐ Level Up! Pick one!', wave: '🌊 Wave Clear! Bonus pick!' };

// Hero Stats + Turret Tech. Effect: s[target][key] += add (heal = extra HP given when Max HP grows).
const h = (id, rarity, icon, title, desc, key, add, heal) => ({ id, rarity, icon, title, desc, target: 'hero', key, add, heal });
const t = (id, rarity, icon, title, desc, key, add) => ({ id, rarity, icon, title, desc, target: 'tech', key, add });
export const STATS = [
  h('spd1', 'common', '👟', 'Zoom Boots', '+11% Hero Speed!', 'speed', 30),
  h('spd2', 'rare',   '🚀', 'Turbo Boots', '+22% Hero Speed!', 'speed', 60),
  h('hp1',  'common', '❤️', 'Tough Cape', '+3 Max HP!', 'maxHp', 3, 3),
  h('hp2',  'rare',   '💖', 'Mega Heart', '+6 Max HP!', 'maxHp', 6, 6),
  h('mag1', 'common', '🧲', 'Coin Magnet', 'Grab loot from farther!', 'magnet', 40),
  h('mag2', 'rare',   '🌀', 'Super Magnet', 'Loot zooms to you!', 'magnet', 80),
  h('dmg1', 'common', '💪', 'Hero Muscle', '+15% Hero Damage!', 'dmgMul', 0.15),
  h('dmg2', 'epic',   '🔥', 'Hero Fury', '+50% Hero Damage!', 'dmgMul', 0.5),
  h('rate1', 'common', '✋', 'Quick Hands', '+12% Fire Rate!', 'rateMul', 0.12),
  h('rate2', 'epic',   '⚡', 'Lightning Hands', '+45% Fire Rate!', 'rateMul', 0.45),
  t('td1', 'common', '🔧', 'Turret Tune-Up', 'Turrets hit 15% harder!', 'dmg', 0.15),
  t('td2', 'rare',   '🛠️', 'Turret Boost', 'Turrets hit 30% harder!', 'dmg', 0.3),
  t('td3', 'epic',   '🤖', 'Turret Titan', 'Turrets hit 50% harder!', 'dmg', 0.5),
  t('tr1', 'common', '🔭', 'Long Lens', 'Turrets reach 10% farther!', 'range', 0.1),
  t('tr2', 'rare',   '🦅', 'Eagle Eyes', 'Turrets reach 20% farther!', 'range', 0.2),
  t('tc1', 'common', '🪙', 'Coin Boost', '+10 bonus Coins each wave!', 'coins', 10),
  t('tc2', 'rare',   '💰', 'Gold Rush', '+25 bonus Coins each wave!', 'coins', 25),
  t('tc3', 'epic',   '👑', 'Treasure Cape', '+50 bonus Coins each wave!', 'coins', 50),
];
