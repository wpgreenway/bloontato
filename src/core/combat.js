import { HERO, DROP, XP, PADS } from '../data/config.js?v=mxwno48i';
import { TURRETS } from '../data/turrets.js?v=mxwno48i';
import { ENEMIES } from '../data/enemies.js?v=mxwno48i';
import { WEAPONS } from '../data/weapons.js?v=mxwno48i';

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

const MAX_FX = 60;
const addFx = (s, f) => { s.fx.push(f); if (s.fx.length > MAX_FX) s.fx.shift(); };

// furthest-along living enemy in range (the one closest to the HQ Core)
function pickLead(s, from, range) {
  let best = null;
  for (const e of s.enemies)
    if (e.hp > 0 && dist(from, e) <= range + e.r && (!best || e.dist > best.dist)) best = e;
  return best;
}

export function updateTurrets(s, dt) {
  s.pads.forEach((t, i) => {
    if (!t) return;
    t.cd = Math.max(0, t.cd - dt);
    if (t.cd > 0) return;
    const def = TURRETS[t.type], st = def.levels[t.lv - 1], p = PADS[i];
    if (t.type === 'frost') {
      let hit = false;
      for (const e of s.enemies) {
        if (e.hp <= 0 || dist(p, e) > st.range + e.r) continue;
        hit = true; e.slow = Math.max(e.slowT > 0 ? e.slow : 0, st.slow); e.slowT = st.slowTime;
      }
      if (hit) { t.cd = st.cooldown; addFx(s, { kind: 'frost', x: p.x, y: p.y, r: st.range, t: 0.55, max: 0.55 }); }
      return;
    }
    const tgt = pickLead(s, p, st.range);
    if (!tgt) return;
    t.cd = st.cooldown; t.aim = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    if (t.type === 'zap') {
      addFx(s, { kind: 'zap', x: p.x, y: p.y - 22, x2: tgt.x, y2: tgt.y, t: 0.12, max: 0.12 });
      damage(s, tgt, st.damage, true);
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
      if (e.hp > 0 && Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r) {
        damage(s, e, p.dmg); p.life = 0; break;
      }
    }
  }
  s.shots = s.shots.filter(p => p.life > 0);
  s.enemies = s.enemies.filter(e => e.hp > 0);
}

export function damage(s, e, amt, pierce = false) {
  if (!pierce) amt = Math.max(amt * 0.25, amt - (ENEMIES[e.type].armor || 0));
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
