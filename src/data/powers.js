// Hero powers, indexed by rank (0 = not owned). Every owned power fires on its own cooldown.
export const BLASTER = [
  null,
  { range: 230, damage: 10, interval: 0.45 },
  { range: 240, damage: 13, interval: 0.40 },
  { range: 260, damage: 20, interval: 0.36 },
];
export const SHOT = { speed: 750, r: 6, life: 0.6 };

// Splash on impact, then burn for `burnTime` seconds.
export const EMBER = [
  null,
  { range: 240, interval: 3.2, damage: 7, radius: 55, burnDps: 2, burnTime: 3 },
  { range: 250, interval: 2.8, damage: 11, radius: 70, burnDps: 4, burnTime: 3 },
  { range: 270, interval: 2.4, damage: 18, radius: 90, burnDps: 7, burnTime: 3 },
];
export const EMBER_SHOT = { speed: 480, r: 10, life: 0.8 };

// Radial pulse around the hero. `slow` multiplies enemy move and attack speed.
export const FROST = [
  null,
  { radius: 120, interval: 4.5, damage: 3, slow: 0.6, time: 2.0 },
  { radius: 150, interval: 3.8, damage: 7, slow: 0.45, time: 2.5 },
  { radius: 185, interval: 3.4, damage: 11, slow: 0.3, time: 3.0 },
];

// Instant zap: nearest enemy in range, then up to `jumps` more, each within `jumpRange` of the last.
export const ARC = [
  null,
  { range: 200, interval: 2.4, damage: 6, jumps: 2, jumpRange: 150 },
  { range: 215, interval: 2.1, damage: 10, jumps: 3, jumpRange: 170 },
  { range: 240, interval: 1.7, damage: 16, jumps: 5, jumpRange: 200 },
];
