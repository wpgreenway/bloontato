// Hero traits, indexed by rank (0 = the unupgraded hero).
import { HERO } from './config.js?v=mxyraret';

export const MAX_HP = [HERO.hp, 13, 17, 22];
export const PICKUP_R = [HERO.pickupR, 42, 62, 90];
export const SPEED = [HERO.speed, 290, 320, 360];

// Rank 0 has no dash at all. `safe` = invulnerable while dashing (plus DASH.grace).
export const DASH_RANKS = [null, { cooldown: 3.5, safe: false }, { cooldown: 2.2, safe: false }, { cooldown: 2.0, safe: true }];
export const DASH = { time: 0.18, speed: 850, grace: 0.12 };
