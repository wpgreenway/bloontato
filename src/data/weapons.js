// Hero auto-fire powers, Lv 1-5. levels[n-1] = stats at Lv n; `up` = the 1-line card text for reaching that level.
export const STARTER_WEAPON = 'blaster';
export const HERO_SLOTS = 4;
export const MAX_POWER_LV = 5;
export const WEAPONS = {
  blaster: {
    name: 'Power Blaster', short: 'Blaster', icon: '🔫', blurb: 'Fast energy bolts!',
    levels: [
      { damage: 4,   cooldown: 0.34, speed: 640, range: 400, radius: 7, life: 0.9, shots: 1, up: 'Fast energy bolts!' },
      { damage: 5,   cooldown: 0.32, speed: 640, range: 410, radius: 7, life: 0.9, shots: 1, up: 'Bolts hit harder!' },
      { damage: 5,   cooldown: 0.30, speed: 660, range: 420, radius: 8, life: 0.9, shots: 2, up: 'Twin bolts at once!' },
      { damage: 6.5, cooldown: 0.27, speed: 680, range: 430, radius: 8, life: 0.9, shots: 2, up: 'Bolts fire faster!' },
      { damage: 8,   cooldown: 0.24, speed: 700, range: 450, radius: 9, life: 0.9, shots: 3, up: 'Triple bolt blast!' } ],
  },
  shield: {
    name: 'Bouncing Shield', short: 'Shield', icon: '🛡️', blurb: 'Ricochets between baddies!',
    levels: [
      { damage: 6,  cooldown: 1.5, speed: 480, range: 300, radius: 14, life: 1.0, bounces: 1, bounceRange: 170, up: 'Bounces between baddies!' },
      { damage: 7,  cooldown: 1.4, speed: 480, range: 310, radius: 14, life: 1.0, bounces: 2, bounceRange: 170, up: 'One more bounce!' },
      { damage: 8,  cooldown: 1.3, speed: 500, range: 320, radius: 15, life: 1.0, bounces: 2, bounceRange: 190, up: 'Bigger, faster shield!' },
      { damage: 10, cooldown: 1.2, speed: 500, range: 330, radius: 15, life: 1.0, bounces: 3, bounceRange: 190, up: 'Bounces 3 times!' },
      { damage: 12, cooldown: 1.0, speed: 520, range: 340, radius: 16, life: 1.0, bounces: 3, bounceRange: 210, up: 'Super bouncy smash!' } ],
  },
  freeze: {
    name: 'Freeze Beam', short: 'Freeze Beam', icon: '🧊', blurb: 'Chills and zaps in a line!',
    levels: [
      { damage: 3, cooldown: 0.8,  range: 180, width: 12, slow: 0.35, slowTime: 1.5, up: 'Chills baddies in a line!' },
      { damage: 4, cooldown: 0.75, range: 200, width: 13, slow: 0.4,  slowTime: 1.6, up: 'Longer, colder beam!' },
      { damage: 5, cooldown: 0.7,  range: 220, width: 14, slow: 0.45, slowTime: 1.8, up: 'Slows even more!' },
      { damage: 6, cooldown: 0.65, range: 250, width: 15, slow: 0.5,  slowTime: 2.0, up: 'Wider freezing ray!' },
      { damage: 8, cooldown: 0.6,  range: 280, width: 17, slow: 0.6,  slowTime: 2.2, up: 'Deep freeze blast!' } ],
  },
  sonic: {
    name: 'Sonic Boom', short: 'Sonic Boom', icon: '🔊', blurb: 'Shoves baddies away!',
    levels: [
      { damage: 5,  cooldown: 2.6, radius: 100, knock: 60,  up: 'Pushes baddies back!' },
      { damage: 7,  cooldown: 2.4, radius: 115, knock: 80,  up: 'Bigger boom ring!' },
      { damage: 9,  cooldown: 2.2, radius: 130, knock: 100, up: 'Shoves them farther!' },
      { damage: 12, cooldown: 2.0, radius: 150, knock: 130, up: 'Booms more often!' },
      { damage: 15, cooldown: 1.8, radius: 170, knock: 160, up: 'MEGA boom ring!' } ],
  },
};
