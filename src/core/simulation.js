import { PATH, ARENA, HERO, WAVE_BREAK } from '../data/config.js';
import { ENEMIES } from '../data/enemies.js';
import { WAVES } from '../data/waves.js';
import { fireHero, updateShots, updatePickups, heroContact, reviveHero } from './combat.js';

const CUM = [0];
for (let i = 1; i < PATH.length; i++)
  CUM.push(CUM[i - 1] + Math.hypot(PATH[i].x - PATH[i - 1].x, PATH[i].y - PATH[i - 1].y));
export const PATH_LEN = CUM[CUM.length - 1];

export function posAt(d) {
  let i = 1;
  while (i < PATH.length - 1 && d > CUM[i]) i++;
  const t = Math.min(1, Math.max(0, (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1])));
  return { x: PATH[i - 1].x + (PATH[i].x - PATH[i - 1].x) * t, y: PATH[i - 1].y + (PATH[i].y - PATH[i - 1].y) * t };
}

export function startWave(s) {
  const def = WAVES[s.wave - 1];
  s.queue = [];
  for (const g of def.groups)
    for (let i = 0; i < g.count; i++) s.queue.push({ at: g.delay + i * g.interval, type: g.type });
  s.queue.sort((a, b) => a.at - b.at);
  s.waveT = 0; s.phase = 'wave';
  s.banner = { text: 'Wave ' + s.wave, t: 1.5 };
}

function spawn(s, type) {
  const d = ENEMIES[type], p = posAt(0);
  s.enemies.push({ id: s.nextId++, type, hp: d.hp, r: d.r, x: p.x, y: p.y, dist: 0, flash: 0 });
}

function moveHero(s, input, dt) {
  const h = s.hero;
  if (h.koT > 0) { h.moving = false; return; }
  let mx = input.x || 0, my = input.y || 0;
  const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  h.moving = m > 0.05;
  h.x = Math.min(ARENA.w - HERO.margin, Math.max(HERO.margin, h.x + mx * h.speed * dt));
  h.y = Math.min(ARENA.h - HERO.margin, Math.max(HERO.margin, h.y + my * h.speed * dt));
  if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
}

function moveEnemies(s, dt) {
  for (const e of s.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    e.dist += ENEMIES[e.type].speed * dt;
    if (e.dist >= PATH_LEN) {
      s.core.hp = Math.max(0, s.core.hp - ENEMIES[e.type].contact);
      e.hp = 0; e.reached = true;
    } else Object.assign(e, posAt(e.dist));
  }
  s.enemies = s.enemies.filter(e => e.hp > 0);
}

export function tick(s, input, dt) {
  if (s.result) return;
  s.time += dt;
  if (s.banner && (s.banner.t -= dt) <= 0) s.banner = null;
  moveHero(s, input, dt);
  reviveHero(s, dt);
  if (s.phase === 'wave') {
    s.waveT += dt;
    while (s.queue.length && s.queue[0].at <= s.waveT) spawn(s, s.queue.shift().type);
  } else if ((s.breakT -= dt) <= 0) { s.wave++; startWave(s); }
  moveEnemies(s, dt);
  fireHero(s, dt);
  updateShots(s, dt);
  heroContact(s, dt);
  updatePickups(s, dt);
  if (s.core.hp <= 0) { s.result = 'lose'; return; }
  if (s.phase === 'wave' && !s.queue.length && !s.enemies.length) {
    const bonus = WAVES[s.wave - 1].bonusCoins;
    s.coins += bonus;
    s.hero.hp = Math.min(s.hero.maxHp, s.hero.hp + Math.ceil(s.hero.maxHp * 0.2));
    if (s.wave >= WAVES.length) { s.result = 'win'; return; }
    s.phase = 'break'; s.breakT = WAVE_BREAK;
    s.banner = { text: 'Wave Clear! +' + bonus, t: WAVE_BREAK };
  }
}
