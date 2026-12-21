import { LANES, LANE_KEYS, SPAWN, CORE, ARENA, HERO, PADS, PAD, WAVE_CLEAR_HEAL, VFX } from '../data/config.js?v=mxxdf8wm';
import { TURRETS, SELL_REFUND } from '../data/turrets.js?v=mxxdf8wm';
import { ENEMIES } from '../data/enemies.js?v=mxxdf8wm';
import { WAVES, waveSides } from '../data/waves.js?v=mxxdf8wm';
import { emit, shake, confetti } from './fx.js?v=mxxdf8wm';
import { pushOut, steer } from './cover.js?v=mxxdf8wm';
import { nextPick } from './picks.js?v=mxxdf8wm';
import { fireHero, updateTurrets, updateShots, updatePickups, heroContact, reviveHero } from './combat.js?v=mxxdf8wm';

export function startWave(s) {
  const def = WAVES[s.wave - 1];
  s.queue = [];
  for (const g of def.groups)
    for (let i = 0; i < g.count; i++) s.queue.push({ at: g.delay + i * g.interval, type: g.type, from: g.from });
  s.queue.sort((a, b) => a.at - b.at);
  s.waveT = 0; s.phase = 'wave'; s.warn = null;
  s.banner = { text: 'Wave ' + s.wave, t: 1.5 };
}

// Spawn point for a side: a lane mouth ('N' 'E' 'S' 'W', small jitter) or a random point on the perimeter ('edge').
export function spawnPoint(s, from) {
  const w = ARENA.w, h = ARENA.h, i = SPAWN.edgeInset, c = SPAWN.edgeCorner, j = (s.rng() - 0.5) * 2 * SPAWN.jitter;
  if (from === 'edge') {
    const side = LANE_KEYS[(s.rng() * 4) | 0], u = s.rng();
    return side === 'N' ? { x: c + u * (w - 2 * c), y: i } : side === 'S' ? { x: c + u * (w - 2 * c), y: h - i }
      : side === 'W' ? { x: i, y: c + u * (h - 2 * c) } : { x: w - i, y: c + u * (h - 2 * c) };
  }
  const lane = LANES[from] || LANES[LANE_KEYS[(s.rng() * 4) | 0]], p = lane[0];
  return lane[0].x === lane[1].x ? { x: p.x + j, y: p.y } : { x: p.x, y: p.y + j };
}

export function spawn(s, type, from) {
  const d = ENEMIES[type], p = spawnPoint(s, from);
  s.enemies.push({ id: s.nextId++, type, hp: d.hp, r: d.r, x: p.x, y: p.y, toCore: Math.hypot(CORE.x - p.x, CORE.y - p.y),
    hx: 0, hy: 0, flash: 0, slow: 0, slowT: 0, vx: 0, vy: 0, kb: 0, sg: 0, sc: d.surge ? d.surge.every : 0 });
  if (d.boss) { s.banner = { text: '⚠ ' + d.name + ' appears!', t: 2.2 }; emit(s, 'horn'); shake(s, 8); }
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
  let po = pushOut(h.x, h.y, h.r);  // slide around cover props
  if ((po.nx || po.ny) && m > 0.05) {  // walking straight into a prop: nudge sideways so the Hero never snags
    const tx = -po.ny, ty = po.nx, dot = mx * tx + my * ty;
    if (Math.abs(dot) < 0.4) { const k = (dot < 0 ? -1 : 1) * 0.6 * h.speed * dt; po = pushOut(po.x + tx * k, po.y + ty * k, h.r); }
  }
  h.x = po.x; h.y = po.y;
  if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
}

function moveEnemies(s, dt) {
  for (const e of s.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    e.slowT = Math.max(0, e.slowT - dt);
    const ox = e.x, oy = e.y, def = ENEMIES[e.type];
    let sp = def.speed;
    const g = def.surge;
    if (g) {  // boss surge cycle: 0 walk -> 1 telegraph (rears back) -> 2 speed burst -> 0
      e.sc -= dt;
      if (e.sc <= 0) {
        e.sg = (e.sg + 1) % 3; e.sc = [g.every, g.telegraph, g.dur][e.sg];
        if (e.sg === 1) { emit(s, 'horn'); shake(s, 4); }
        if (e.sg === 1) s.banner = { text: '⚠ ' + def.name + ' is charging!', t: 1.4 };
      }
      sp *= e.sg === 1 ? g.windup : e.sg === 2 ? g.mul : 1;
    }
    const cx = s.core.x - e.x, cy = s.core.y - e.y, cd = Math.hypot(cx, cy) || 1;
    if (cd <= CORE.r + e.r * 0.5) {  // reached the HQ Core
      s.core.hp = Math.max(0, s.core.hp - def.contact);
      e.hp = 0; e.reached = true; continue;
    }
    // heading: straight at the Core, bent around cover (flyers glide over everything)
    const [hx, hy] = def.flying ? [cx / cd, cy / cd] : steer(e, cx / cd, cy / cd);
    e.hx = hx; e.hy = hy;
    if (e.kb > 0) { const k = Math.min(e.kb, 500 * dt); e.kb -= k; e.x -= hx * k; e.y -= hy * k; }  // Sonic Boom: shove back
    const v = sp * (e.slowT > 0 ? 1 - e.slow * (def.slowResist ?? 1) : 1) * dt;
    e.x = Math.min(ARENA.w - 4, Math.max(4, e.x + hx * v)); e.y = Math.min(ARENA.h - 4, Math.max(4, e.y + hy * v));
    if (!def.flying) Object.assign(e, pushOut(e.x, e.y, e.r * 0.8));
    e.toCore = Math.hypot(s.core.x - e.x, s.core.y - e.y);
    if (dt > 0) { e.vx = (e.x - ox) / dt; e.vy = (e.y - oy) / dt; }
  }
  s.enemies = s.enemies.filter(e => e.hp > 0);
}

export function tick(s, input, dt) {
  if (s.result) return;
  s.warn = s.phase === 'prep' ? waveSides(s.wave) : null;  // Prep Phase warning-arrow flags
  nextPick(s);
  if (s.pick) return;  // an upgrade modal is open: combat is paused
  s.time += dt;
  if (s.banner && (s.banner.t -= dt) <= 0) s.banner = null;
  moveHero(s, input, dt);
  reviveHero(s, dt);
  if (s.phase === 'wave') {
    s.waveT += dt;
    while (s.queue.length && s.queue[0].at <= s.waveT) { const q = s.queue.shift(); spawn(s, q.type, q.from[(s.rng() * q.from.length) | 0]); }
  }
  moveEnemies(s, dt);
  fireHero(s, dt);
  updateTurrets(s, dt);
  updateShots(s, dt);
  heroContact(s, dt);
  updatePickups(s, dt);
  if (s.core.hp <= 0) { s.result = 'lose'; return; }
  if (s.phase === 'wave' && !s.queue.length && !s.enemies.length) {
    const bonus = WAVES[s.wave - 1].bonusCoins + s.tech.coins;
    s.coins += bonus;
    if (s.hero.koT <= 0) s.hero.hp = Math.min(s.hero.maxHp, s.hero.hp + Math.ceil(s.hero.maxHp * WAVE_CLEAR_HEAL));
    if (s.wave >= WAVES.length) { s.result = 'win'; emit(s, 'win'); confetti(s, VFX.confettiWin, ARENA.w); return; }
    s.wave++; s.phase = 'prep'; s.picks.push('wave');
    s.banner = { text: 'Wave Clear! +' + bonus + ' 🪙', t: 3 };
    emit(s, 'level'); confetti(s, VFX.confettiWave, ARENA.w);
  }
}

// ---- Build pads & turret economy (prep phase only) ----
export function padAt(x, y) {
  let best = -1, bd = PAD.hitR;
  PADS.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
  return best;
}
export function padNear(h) {
  if (h.koT > 0) return -1;
  let best = -1, bd = PAD.nearR;
  PADS.forEach((p, i) => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < bd) { bd = d; best = i; } });
  return best;
}
export const upgradeCost = t => (t.lv < TURRETS[t.type].levels.length ? TURRETS[t.type].levels[t.lv].cost : null);
export const sellValue = t => Math.floor(t.invested * SELL_REFUND);

export function buildTurret(s, i, type) {
  const def = TURRETS[type];
  if (s.phase !== 'prep' || !def || s.pads[i]) return false;
  const c = def.levels[0].cost;
  if (s.coins < c) return false;
  s.coins -= c; s.pads[i] = { type, lv: 1, cd: 0, invested: c, aim: 0 };
  return true;
}
export function upgradeTurret(s, i) {
  const t = s.pads[i];
  if (s.phase !== 'prep' || !t) return false;
  const c = upgradeCost(t);
  if (c === null || s.coins < c) return false;
  s.coins -= c; t.lv++; t.invested += c;
  return true;
}
export function sellTurret(s, i) {
  const t = s.pads[i];
  if (s.phase !== 'prep' || !t) return false;
  s.coins += sellValue(t); s.pads[i] = null;
  return true;
}
