import { HERO, DROP, XP, xpToNext, PADS } from '../data/config.js?v=mxxdf8wm';
import { TURRETS } from '../data/turrets.js?v=mxxdf8wm';
import { ENEMIES } from '../data/enemies.js?v=mxxdf8wm';
import { WEAPONS } from '../data/weapons.js?v=mxxdf8wm';
import { emit, addNum, burst, shake } from './fx.js?v=mxxdf8wm';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function nearestEnemy(s, from, range) {
  let best = null, bd = range;
  for (const e of s.enemies) {
    const d = dist(from, e);
    if (e.hp > 0 && d < bd) { bd = d; best = e; }
  }
  return best;
}

function segDist(p, a, b) {  // distance from point p to segment a-b
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + dx * u), p.y - (a.y + dy * u));
}

// Each power returns true when it fired (then its cooldown restarts).
const POWERS = {
  blaster(s, h, w) {
    const t = nearestEnemy(s, h, w.range);
    if (!t) return false;
    const a = Math.atan2(t.y - h.y, t.x - h.x);
    for (let i = 0; i < w.shots; i++) {
      const b = a + (i - (w.shots - 1) / 2) * 0.2;
      s.shots.push({ kind: 'blast', x: h.x, y: h.y, vx: Math.cos(b) * w.speed, vy: Math.sin(b) * w.speed,
        dmg: w.damage * h.dmgMul, r: w.radius, life: w.life });
    }
    h.face = Math.cos(a) >= 0 ? 1 : -1;
    emit(s, 'pew');
    return true;
  },
  shield(s, h, w) {  // thrown disc that ricochets between nearby enemies
    const t = nearestEnemy(s, h, w.range);
    if (!t) return false;
    const a = Math.atan2(t.y - h.y, t.x - h.x);
    s.shots.push({ kind: 'shield', x: h.x, y: h.y, vx: Math.cos(a) * w.speed, vy: Math.sin(a) * w.speed, speed: w.speed,
      dmg: w.damage * h.dmgMul, r: w.radius, life: w.life, life0: w.life, bounces: w.bounces, bRange: w.bounceRange, hit: [] });
    emit(s, 'pew');
    return true;
  },
  freeze(s, h, w) {  // instant short ray: damages + slows everything along it
    const t = nearestEnemy(s, h, w.range);
    if (!t) return false;
    const a = Math.atan2(t.y - h.y, t.x - h.x), end = { x: h.x + Math.cos(a) * w.range, y: h.y + Math.sin(a) * w.range };
    for (const e of s.enemies) {
      if (e.hp <= 0 || segDist(e, h, end) > w.width + e.r) continue;
      e.slow = Math.max(e.slowT > 0 ? e.slow : 0, w.slow); e.slowT = w.slowTime;
      damage(s, e, w.damage * h.dmgMul);
    }
    emit(s, 'frost');
    addFx(s, { kind: 'beam', x: h.x, y: h.y, x2: end.x, y2: end.y, w: w.width, t: 0.25, max: 0.25 });
    return true;
  },
  sonic(s, h, w) {  // expanding ring: damage + knock enemies back away from the Core
    if (!s.enemies.some(e => e.hp > 0 && dist(h, e) <= w.radius * 0.85 + e.r)) return false;
    for (const e of s.enemies) {
      if (e.hp <= 0 || dist(h, e) > w.radius + e.r) continue;
      e.kb += w.knock * (ENEMIES[e.type].knockMul ?? 1);
      damage(s, e, w.damage * h.dmgMul);
    }
    emit(s, 'boom'); shake(s, 3);
    addFx(s, { kind: 'sonic', x: h.x, y: h.y, r: w.radius, t: 0.5, max: 0.5 });
    return true;
  },
};

export function fireHero(s, dt) {
  const h = s.hero;
  for (const p of h.powers) {
    p.cd = Math.max(0, p.cd - dt);
    if (h.koT > 0 || p.cd > 0) continue;
    const w = WEAPONS[p.id].levels[p.lv - 1];
    if (POWERS[p.id](s, h, w)) p.cd = w.cooldown / h.rateMul;
  }
}

const MAX_FX = 60;
const addFx = (s, f) => { s.fx.push(f); if (s.fx.length > MAX_FX) s.fx.shift(); };

// furthest-along living enemy in range (the one closest to the HQ Core)
function pickLead(s, from, range) {
  let best = null;
  for (const e of s.enemies)
    if (e.hp > 0 && dist(from, e) <= range + e.r && (!best || e.toCore < best.toCore)) best = e;
  return best;
}

export function updateTurrets(s, dt) {
  s.pads.forEach((t, i) => {
    if (!t) return;
    t.cd = Math.max(0, t.cd - dt);
    if (t.cd > 0) return;
    const def = TURRETS[t.type], st0 = def.levels[t.lv - 1], p = PADS[i];
    const st = { ...st0, range: st0.range * s.tech.range, damage: st0.damage * s.tech.dmg };
    if (t.type === 'frost') {
      let hit = false;
      for (const e of s.enemies) {
        if (e.hp <= 0 || dist(p, e) > st.range + e.r) continue;
        hit = true; e.slow = Math.max(e.slowT > 0 ? e.slow : 0, st.slow); e.slowT = st.slowTime;
      }
      if (hit) { t.cd = st.cooldown; emit(s, 'frost'); addFx(s, { kind: 'frost', x: p.x, y: p.y, r: st.range, t: 0.55, max: 0.55 }); }
      return;
    }
    const tgt = pickLead(s, p, st.range);
    if (!tgt) return;
    t.cd = st.cooldown; t.aim = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    if (t.type === 'zap') {
      addFx(s, { kind: 'zap', x: p.x, y: p.y - 22, x2: tgt.x, y2: tgt.y, t: 0.12, max: 0.12 });
      emit(s, 'zap'); damage(s, tgt, st.damage, true);
    } else {
      s.shells.push({ sx: p.x, sy: p.y, tx: tgt.x + tgt.vx * st.flight, ty: tgt.y + tgt.vy * st.flight,
        t: 0, dur: st.flight, dmg: st.damage, splash: st.splash });
    }
  });
  for (const sh of s.shells) {
    sh.t += dt;
    if (sh.t < sh.dur) continue;
    sh.done = true;
    for (const e of s.enemies)
      if (e.hp > 0 && Math.hypot(e.x - sh.tx, e.y - sh.ty) <= sh.splash + e.r) damage(s, e, sh.dmg);
    emit(s, 'boom'); shake(s, 5);
    addFx(s, { kind: 'blast', x: sh.tx, y: sh.ty, r: sh.splash, t: 0.45, max: 0.45 });
  }
  s.shells = s.shells.filter(sh => !sh.done);
  for (const f of s.fx) f.t -= dt;
  s.fx = s.fx.filter(f => f.t > 0);
}

export function updateShots(s, dt) {
  for (const p of s.shots) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    for (const e of s.enemies) {
      if (e.hp <= 0 || (p.hit && p.hit.includes(e.id)) || Math.hypot(p.x - e.x, p.y - e.y) >= p.r + e.r) continue;
      damage(s, e, p.dmg);
      if (p.kind === 'shield') bounce(s, p, e); else p.life = 0;
      break;
    }
  }
  s.shots = s.shots.filter(p => p.life > 0);
  s.enemies = s.enemies.filter(e => e.hp > 0);
}

function bounce(s, p, from) {  // redirect the shield to the nearest enemy it has not hit yet
  p.hit.push(from.id);
  let best = null, bd = p.bRange;
  if (p.bounces > 0)
    for (const e of s.enemies) {
      const d = dist(from, e);
      if (e.hp > 0 && !p.hit.includes(e.id) && d < bd) { bd = d; best = e; }
    }
  if (!best) { p.life = 0; return; }
  p.bounces--; p.life = p.life0;
  const a = Math.atan2(best.y - p.y, best.x - p.x);
  p.vx = Math.cos(a) * p.speed; p.vy = Math.sin(a) * p.speed;
}

export function damage(s, e, amt, pierce = false) {
  if (!pierce) amt = Math.max(amt * 0.25, amt - (ENEMIES[e.type].armor || 0));
  e.hp -= amt; e.flash = 0.1;
  addNum(s, e.x, e.y - e.r, amt, ENEMIES[e.type].boss);
  if (e.hp <= 0) killEnemy(s, e);
}

function killEnemy(s, e) {
  const def = ENEMIES[e.type];
  s.kills++;
  burst(s, e.x, e.y, def.boss ? 24 : 8, [def.color, '#fff', '#ffd23f'], def.boss ? 260 : 150);
  if (def.boss) { shake(s, 12); emit(s, 'boom'); }
  for (let i = 0; i < def.coins; i++) drop(s, 'coin', e, def.coinV || 1);
  const gems = def.gems || 1;
  for (let i = 0; i < gems; i++) drop(s, 'xp', e, def.xp / gems);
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
      burst(s, p.x, p.y, 4, p.kind === 'coin' ? ['#ffd23f', '#fff6b0'] : ['#b983ff', '#e6d0ff'], 90, 'star');
      if (p.kind === 'coin') { s.coins += p.v; emit(s, 'coin'); } else gainXp(s, p.v);
    }
  }
  s.pickups = s.pickups.filter(p => !p.got);
}

function gainXp(s, v) {
  s.xp += v;
  while (s.xp >= s.xpNext) {
    s.xp -= s.xpNext; s.level++;
    s.xpNext = xpToNext(s.level);
    s.hero.hp = Math.min(s.hero.maxHp, s.hero.hp + XP.levelHeal);
    s.banner = { text: 'Level ' + s.level + '!', t: 1.2 };
    s.picks.push('level'); emit(s, 'level');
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
