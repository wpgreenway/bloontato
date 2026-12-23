// Hero weapons and tower powers. Tables are indexed by how many of the item are owned (0 = none).
// The Blaster is always owned; store items change it through their mods.
export const BLASTER = { range: 230, damage: 10, interval: 0.45 };
export const SHOT = { speed: 750, r: 6, life: 0.6 };

// A fireball: splash on impact, then burn for `burnTime` seconds.
export const EMBER = [
  null,
  { range: 240, interval: 3.4, damage: 5, radius: 55, burnDps: 1.5, burnTime: 3 },
  { range: 250, interval: 3.0, damage: 8, radius: 70, burnDps: 2.5, burnTime: 3 },
  { range: 270, interval: 2.6, damage: 12, radius: 85, burnDps: 4, burnTime: 3 },
];
export const EMBER_SHOT = { speed: 480, r: 10, life: 0.8 };

// Instant zap: nearest enemy in range, then up to `jumps` more, each within `jumpRange` of the last.
export const ARC = [
  null,
  { range: 200, interval: 2.6, damage: 5, jumps: 2, jumpRange: 150 },
  { range: 215, interval: 2.3, damage: 7, jumps: 3, jumpRange: 170 },
  { range: 240, interval: 2.0, damage: 10, jumps: 4, jumpRange: 190 },
];

// Towers within `radius` of the flying hero fire this much faster. Not while KO'd.
export const OVERCHARGE = [
  null,
  { radius: 220, boost: 0.3 },
  { radius: 250, boost: 0.45 },
  { radius: 290, boost: 0.6 },
];

// The hero's hits mark an enemy: towers deal `amp` more damage to it for `time` seconds.
export const MARK = [
  null,
  { amp: 0.25, time: 3 },
  { amp: 0.4, time: 3 },
  { amp: 0.6, time: 3 },
];

// Radial pulse around the hero. No damage. `slow` multiplies enemy move and attack speed.
export const FROST = [
  null,
  { radius: 120, interval: 4.5, slow: 0.6, time: 2.0 },
  { radius: 150, interval: 3.8, slow: 0.45, time: 2.5 },
  { radius: 185, interval: 3.4, slow: 0.3, time: 3.0 },
];

// Flying within `radius` of a tower makes it fire `shots` extra shots, `gap` seconds apart, whatever its cooldown.
// The same tower is ready again after `recharge` seconds, and only once the hero has left it.
export const COURIER = [null, { radius: 100, shots: 3, gap: 0.15, recharge: 6 }];
