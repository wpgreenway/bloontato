// Hero powers, indexed by rank (0 = not owned). The hero supports the towers: only the Blaster does real damage.
export const BLASTER = [
  null,
  { range: 230, damage: 10, interval: 0.45 },
  { range: 240, damage: 11, interval: 0.42 },
  { range: 260, damage: 13, interval: 0.40 },
];
export const SHOT = { speed: 750, r: 6, life: 0.6 };

// Towers within `radius` of the flying hero fire this much faster. Not while KO'd.
export const OVERCHARGE = [
  null,
  { radius: 220, boost: 0.3 },
  { radius: 250, boost: 0.45 },
  { radius: 290, boost: 0.6 },
];

// Blaster hits mark an enemy: towers deal `amp` more damage to it for `time` seconds.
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
