// Hero traits that are not plain mods, indexed by how many of the item are owned.
import { HERO } from './config.js?v=my07w11l';

export const PICKUP_R = [HERO.pickupR, 40, 58];   // Prospector
export const MEDIC = [null, { every: 5, heal: 5 }, { every: 5, heal: 10 }, { every: 5, heal: 15 }];

// No Air Dash, no dash at all. `safe` = invulnerable while dashing (plus DASH.grace).
export const DASH_RANKS = [null, { cooldown: 3.5, safe: false }, { cooldown: 2.2, safe: false }, { cooldown: 2.0, safe: true }];
export const DASH = { time: 0.18, speed: 850, grace: 0.12 };
// Tar Trail: puddles dropped every `every` seconds of a dash.
export const TRAIL = [null, { every: 0.06, radius: 42, slow: 0.55, duration: 3 }];
