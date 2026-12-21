import { HERO, DROP, XP } from '../data/config.js';
import { ENEMIES } from '../data/enemies.js';
import { WEAPONS } from '../data/weapons.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function nearestEnemy(s, from, range) {
  let best = null, bd = range;
  for (const e of s.enemies) {
    const d = dist(from, e);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}

export function fireHero(s, dt) {
  const h = s.hero;
  h.cd -= dt;
  if (h.koT > 0 || h.cd > 0) return;
  const w = WEAPONS[h.weapon].levels[h.wlv];
  const t = nearestEnemy(s, h, w.range);
  if (!t) return;
  const d = dist(h, t) || 1;
  const vx = ((t.x - h.x) / d) * w.speed, vy = ((t.y - h.y) / d) * w.speed;
  s.shots.push({ x: h.x, y: h.y, vx, vy, dmg: w.damage, r: w.radius, life: w.life });
  h.cd = w.cooldown;
  h.face = vx >= 0 ? 1 : -1;
}

export function updateShots(s, dt) {
  for (const p of s.shots) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    for (const e of s.enemies) {
      if (e.hp > 0 && Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r) {
        damage(s, e, p.dmg); p.life = 0; break;
      }
    }
  }
  s.shots = s.shots.filter(p => p.life > 0);
  s.enemies = s.enemies.filter(e => e.hp > 0);
}

export function damage(s, e, amt) {
  e.hp -= amt; e.flash = 0.1;
  if (e.hp <= 0) killEnemy(s, e);
}

function killEnemy(s, e) {
  const def = ENEMIES[e.type];
  s.kills++;
  for (let i = 0; i < def.coins; i++) drop(s, 'coin', e, 1);
  drop(s, 'xp', e, def.xp);
}

function drop(s, kind, at, v) {
  const a = s.rng() * Math.PI * 2, sp = s.rng() * DROP.coinScatter + 20;
  s.pickups.push({ kind, v, x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
}

export function updatePickups(s, dt) {
  const h = s.hero, can = h.koT <= 0;
  for (const p of s.pickups) {
    const d = dist(h, p);
    if (can && d < h.magnet) {
      const k = DROP.magnetSpeed * dt / (d || 1);
      p.x += (h.x - p.x) * Math.min(k, 1); p.y += (h.y - p.y) * Math.min(k, 1);
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const f = Math.max(0, 1 - DROP.friction * dt);
      p.vx *= f; p.vy *= f;
    }
    if (can && d < HERO.pickupR) {
      p.got = true;
      if (p.kind === 'coin') s.coins += p.v; else gainXp(s, p.v);
    }
  }
  s.pickups = s.pickups.filter(p => !p.got);
}

function gainXp(s, v) {
  s.xp += v;
  while (s.xp >= s.xpNext) {
    s.xp -= s.xpNext; s.level++;
    s.xpNext = XP.base + XP.perLevel * s.level;
    s.hero.hp = Math.min(s.hero.maxHp, s.hero.hp + XP.levelHeal);
    s.banner = { text: 'Level ' + s.level + '!', t: 1.2 };
  }
}

export function heroContact(s, dt) {
  const h = s.hero;
  h.hurtT = Math.max(0, h.hurtT - dt);
  if (h.koT > 0 || h.hurtT > 0) return;
  for (const e of s.enemies) {
    if (dist(h, e) < h.r + e.r) {
      h.hp -= ENEMIES[e.type].contact; h.hurtT = HERO.hurtCooldown;
      if (h.hp <= 0) { h.hp = 0; h.koT = HERO.koTime; h.x = s.core.x - 90; h.y = s.core.y; }
      return;
    }
  }
}

export function reviveHero(s, dt) {
  const h = s.hero;
  if (h.koT <= 0) return;
  h.koT -= dt;
  if (h.koT <= 0) { h.koT = 0; h.hp = Math.ceil(h.maxHp * HERO.reviveHpFrac); h.hurtT = 1.5; }
}
