// Pure simulation for the Bomb Test. Enemies are a distance along their lane plus an offset across it, so
// walking and knockback can never leave a lane or wedge at a bend.
import { BOMB, CLEAR_GOLD, ENEMIES, FIRE, HERO, MAP, START_GOLD, TOWERS, WAVES } from '../data/bombTest.js?v=my07w11l';
import { emit } from './events.js?v=my07w11l';

const CAP = { enemies: 90, bolts: 30, puddles: 12 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

const LANES = MAP.lanes.map(pts => {
  let len = 0;
  const segs = pts.slice(1).map(([bx, by], i) => {
    const [ax, ay] = pts[i], l = Math.hypot(bx - ax, by - ay), s = { ax, ay, dx: (bx - ax) / l, dy: (by - ay) / l, from: len, len: l };
    len += l;
    return s;
  });
  return { segs, len };
});

export function lanePoint(lane, d, off = 0) {
  const { segs } = LANES[lane], s = segs.find(g => d <= g.from + g.len) ?? segs.at(-1), t = d - s.from;
  return { x: s.ax + s.dx * t - s.dy * off, y: s.ay + s.dy * t + s.dx * off };
}

// phase: 'build' | 'wave' | 'won' | 'lost'
export function createBombState() {
  return {
    phase: 'build', wave: 0, time: 0, t: 0, nextId: 1, gold: START_GOLD, spent: 0,
    base: { ...MAP.base, maxHp: MAP.base.hp, hitT: 0 },
    hero: { x: HERO.spawn.x, y: HERO.spawn.y, r: HERO.r, hp: HERO.hp, maxHp: HERO.hp, face: Math.PI, koT: 0, invulnT: 0 },
    charges: BOMB.charges, rechargeT: 0,
    towers: {},  // pad index -> { type, level, cd }
    queue: [], enemies: [], bombs: [], shells: [], puddles: [], bolts: [], events: [],
    stats: { thrown: 0, hits: 0, direct: 0 },
  };
}

export function build(state, pad, type) {
  const spec = TOWERS[type];
  if (state.phase !== 'build' || !MAP.pads[pad] || !spec || state.towers[pad] || state.gold < spec.cost) return false;
  state.gold -= spec.cost;
  state.towers[pad] = { type, level: 0, cd: 0 };
  emit(state, 'buy', { id: type });
  return true;
}

export function startWave(state) {
  if (state.phase !== 'build' || !WAVES[state.wave]) return false;
  state.queue = WAVES[state.wave].flatMap(g => Array.from({ length: g.count }, (_, i) => ({ type: g.type, lane: g.lane, at: g.at + i * g.every })))
    .sort((a, b) => a.at - b.at);
  state.t = 0;
  state.charges = BOMB.charges;
  Object.assign(state.hero, { hp: state.hero.maxHp, koT: 0 });
  state.phase = 'wave';
  emit(state, 'round_start');
  return true;
}

export function spawn(state, type, lane, off) {
  const def = ENEMIES[type], max = MAP.laneHalf - def.r;
  const e = {
    id: state.nextId++, type, lane, d: 0, off: off ?? Math.sin(state.nextId * 2.4) * max, r: def.r, hp: def.hp, maxHp: def.hp,
    hx: 1, hy: 0, cooldown: def.ranged?.firstShot ?? 0, flashT: 0, attacking: false, slowF: 1,
  };
  Object.assign(e, lanePoint(lane, 0, e.off));
  state.enemies.push(e);
  return e;
}

// Where a throw would land: toward (x, y), no farther than the bomb's range.
export function clampThrow(hero, x, y) {
  const dx = x - hero.x, dy = y - hero.y, d = Math.hypot(dx, dy), k = d > BOMB.range ? BOMB.range / d : 1;
  return { x: hero.x + dx * k, y: hero.y + dy * k };
}

export function throwBomb(state, x, y) {
  const h = state.hero;
  if (state.phase !== 'wave' || h.koT > 0 || state.charges < 1) return false;
  const to = clampThrow(h, x, y);
  state.charges--;
  state.stats.thrown++;
  state.bombs.push({ x0: h.x, y0: h.y, x: to.x, y: to.y, t: 0, dur: BOMB.flight });
  h.face = Math.atan2(to.y - h.y, to.x - h.x);
  emit(state, 'mortar_fire', { x: h.x, y: h.y });
  return true;
}

function hurt(state, e, amount) {
  if (e.hp <= 0) return;
  e.hp -= amount;
  e.flashT = 0.1;
  if (e.hp > 0) return;
  const def = ENEMIES[e.type];
  state.enemies.splice(state.enemies.indexOf(e), 1);
  state.gold += def.gold;
  emit(state, 'enemy_die', { x: e.x, y: e.y, kind: def.look });
  emit(state, 'gold_bank', { x: e.x, y: e.y, value: def.gold });
}

function explodeBomb(state, b) {
  emit(state, 'mortar_hit', { x: b.x, y: b.y, radius: BOMB.radius });
  let hit = false, direct = false;
  for (const e of state.enemies.filter(e => dist(b, e) - e.r <= BOMB.radius)) {
    const core = dist(b, e) <= BOMB.core + e.r * 0.5;
    hit = true;
    direct ||= core;
    e.d = Math.max(0, e.d - BOMB.knock * (ENEMIES[e.type].heavy ? BOMB.heavyKnock : 1));
    e.attacking = false;
    if (core) emit(state, 'crit', { x: e.x, y: e.y });
    hurt(state, e, BOMB.damage * (core ? BOMB.coreMul : 1));
  }
  if (hit) state.stats.hits++;
  if (direct) state.stats.direct++;
  for (const p of state.puddles) if (dist(b, p) <= BOMB.radius + p.r * 0.5) {
    p.fire = FIRE.time;
    p.t = Math.max(p.t, FIRE.time);
    emit(state, 'ember_burst', { x: p.x, y: p.y, radius: p.r });
  }
}

function tickHero(state, input, dt) {
  const h = state.hero;
  if (state.charges < BOMB.charges && (state.rechargeT += dt) >= BOMB.recharge) { state.charges++; state.rechargeT = 0; }
  if (h.koT > 0) {
    if ((h.koT -= dt) <= 0) {
      Object.assign(h, { koT: 0, hp: h.maxHp, invulnT: 1.5, x: HERO.spawn.x, y: HERO.spawn.y });
      emit(state, 'hero_revive', { x: h.x, y: h.y });
    }
    return;
  }
  h.invulnT = Math.max(0, h.invulnT - dt);
  let x = input?.x || 0, y = input?.y || 0;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  if (m > 0) h.face = Math.atan2(y, x);
  h.x = clamp(h.x + x * HERO.speed * dt, HERO.margin, MAP.w - HERO.margin);
  h.y = clamp(h.y + y * HERO.speed * dt, HERO.margin, MAP.h - HERO.margin);
}

function slowAt(state, e) {
  return state.puddles.reduce((f, p) => (dist(p, e) - e.r <= p.r ? Math.min(f, TOWERS.tar.slow) : f), 1);
}

function fireBolt(state, e, target, aimedAt, speed, damage) {
  if (state.bolts.length >= CAP.bolts) return;
  const a = Math.atan2(target.y - e.y, target.x - e.x);
  state.bolts.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, aimedAt, damage, life: 4 });
  emit(state, 'bolt_fire', { x: e.x, y: e.y });
}

function damageBase(state, amount, x, y) {
  state.base.hp = Math.max(0, state.base.hp - amount);
  state.base.hitT = 1;
  emit(state, 'base_hit', { x, y, amount });
}

function tickEnemies(state, dt) {
  const { base, hero } = state;
  for (const e of state.enemies) {
    const def = ENEMIES[e.type], len = LANES[e.lane].len;
    const stop = len - (def.ranged ? def.ranged.standoff : base.r + e.r + 4);
    e.flashT = Math.max(0, e.flashT - dt);
    e.cooldown = Math.max(0, e.cooldown - dt);
    e.slowF = slowAt(state, e);
    if (e.d < stop) e.d = Math.min(stop, e.d + def.speed * e.slowF * dt);
    // the body eases to its place on the path, so a knockback reads as a slide
    const to = lanePoint(e.lane, e.d, e.off), k = Math.min(1, dt * 14);
    const mx = to.x - e.x, my = to.y - e.y, m = Math.hypot(mx, my);
    if (m > 0.5) { e.hx = mx / m; e.hy = my / m; }
    e.x += mx * k; e.y += my * k;
    e.attacking = !def.ranged && e.d >= stop - 1;
    if (e.cooldown > 0) continue;
    if (def.ranged) {
      const r = def.ranged;
      if (hero.koT <= 0 && dist(e, hero) <= r.range) fireBolt(state, e, hero, 'hero', r.boltSpeed, r.heroDamage);
      else if (e.d >= stop - 1) fireBolt(state, e, base, 'base', r.boltSpeed, def.damage);
      else continue;
      e.cooldown = def.interval;
    } else if (e.attacking) {
      damageBase(state, def.damage, e.x, e.y);
      e.cooldown = def.interval;
    }
  }
}

function tickBolts(state, dt) {
  const { base, hero } = state;
  for (let i = state.bolts.length - 1; i >= 0; i--) {
    const b = state.bolts[i];
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.aimedAt === 'base' && dist(b, base) <= base.r) damageBase(state, b.damage, b.x, b.y);
    else if (b.aimedAt === 'hero' && hero.koT <= 0 && hero.invulnT <= 0 && dist(b, hero) <= HERO.hurtR + 9) {
      hero.hp -= b.damage;
      hero.invulnT = HERO.hurtInvuln;
      emit(state, 'hero_hit', { x: hero.x, y: hero.y, amount: b.damage });
      if (hero.hp <= 0) {
        Object.assign(hero, { hp: 0, koT: HERO.ko });
        emit(state, 'hero_ko', { x: hero.x, y: hero.y });
      }
    } else if (b.life > 0) continue;
    state.bolts.splice(i, 1);
  }
}

function tickTowers(state, dt) {
  for (const id in state.towers) {
    const tower = state.towers[id], pad = MAP.pads[id], spec = TOWERS[tower.type];
    tower.cd = Math.max(0, tower.cd - dt);
    if (tower.cd > 0) continue;
    // whatever is in reach and farthest along
    let best = null, bd = -1;
    for (const e of state.enemies) {
      const left = e.d / LANES[e.lane].len;
      if (dist(pad, e) - e.r <= spec.range && left > bd) { bd = left; best = e; }
    }
    if (!best) continue;
    const def = ENEMIES[best.type], lead = best.attacking ? 0 : def.speed * best.slowF * spec.flight;
    const to = lanePoint(best.lane, Math.min(LANES[best.lane].len, best.d + lead), best.off);
    state.shells.push({ kind: tower.type, radius: spec.radius, x0: pad.x, y0: pad.y, x: to.x, y: to.y, t: 0, dur: spec.flight });
    tower.cd = spec.interval;
    emit(state, `${tower.type}_fire`, { x: pad.x, y: pad.y });
  }
}

function land(state, s) {
  const spec = TOWERS[s.kind];
  emit(state, `${s.kind}_hit`, { x: s.x, y: s.y, radius: spec.radius });
  if (s.kind === 'tar') {
    if (state.puddles.length >= CAP.puddles) state.puddles.shift();
    state.puddles.push({ x: s.x, y: s.y, r: spec.radius, t: spec.duration, fire: 0 });
    return;
  }
  for (const e of state.enemies.filter(e => dist(s, e) - e.r <= spec.radius)) hurt(state, e, spec.damage);
}

// Advance anything thrown; `done` runs when it lands.
function tickLobs(state, list, dt, done) {
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    if ((s.t += dt) < s.dur) continue;
    list.splice(i, 1);
    done(state, s);
  }
}

function tickPuddles(state, dt) {
  for (let i = state.puddles.length - 1; i >= 0; i--) {
    const p = state.puddles[i];
    if (p.fire > 0) {
      p.fire -= dt;
      for (const e of state.enemies.filter(e => dist(p, e) - e.r <= p.r)) hurt(state, e, FIRE.dps * dt);
    }
    if ((p.t -= dt) <= 0) state.puddles.splice(i, 1);
  }
}

export function tickBomb(state, input, dt) {
  if (state.phase !== 'wave' || !(dt > 0)) return;
  state.time += dt;
  state.t += dt;
  while (state.queue.length && state.queue[0].at <= state.t && state.enemies.length < CAP.enemies) {
    const q = state.queue.shift();
    spawn(state, q.type, q.lane);
  }
  state.base.hitT = Math.max(0, state.base.hitT - dt);
  tickHero(state, input, dt);
  tickEnemies(state, dt);
  tickTowers(state, dt);
  tickLobs(state, state.bombs, dt, explodeBomb);
  tickLobs(state, state.shells, dt, land);
  tickPuddles(state, dt);
  tickBolts(state, dt);

  if (state.base.hp <= 0) {
    state.phase = 'lost';
    emit(state, 'lose');
  } else if (!state.queue.length && !state.enemies.length) {
    for (const list of [state.bombs, state.shells, state.puddles, state.bolts]) list.length = 0;
    state.hero.koT = 0;
    if (++state.wave >= WAVES.length) {
      state.phase = 'won';
      emit(state, 'win');
    } else {
      state.phase = 'build';
      state.gold += CLEAR_GOLD;
      emit(state, 'round_clear', { round: state.wave });
    }
  }
}
