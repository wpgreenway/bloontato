// Walls, tower pads, towers, mortar shells and the Base pulse.
import { PADS, PAD_R, PULSE, TOWERS, WALL, WALL_SLOTS } from '../data/defenses.js?v=diorama1';
import { isUnlocked } from '../core/buildings.js?v=diorama1';
import { BUILD, DEPTH, FX, INK, LIGHT, MASONRY, SHADOW, TOWER } from './theme.js?v=diorama1';
import { bar, castShadow, circle, ellipse, glow, hpColor, line, local, ring, rimLight, roundPoly, roundRect, solid, TAU } from './shapes.js?v=diorama1';

// Wall footprint as a rectangle: the segment grown by its half thickness.
function rectOf(w, grow = 0) {
  const h = WALL.half + grow;
  return { x: w.a.x - h, y: w.a.y - h, w: w.b.x - w.a.x + h * 2, h: w.b.y - w.a.y + h * 2 };
}
const along = (w, k) => ({ x: w.a.x + (w.b.x - w.a.x) * k, y: w.a.y + (w.b.y - w.a.y) * k });

function wall(ctx, w, hp) {
  const f = rectOf(w), d = DEPTH.wall, vertical = w.a.x === w.b.x, up = d / 2;
  ctx.fillStyle = SHADOW.fill; ctx.fill(roundRect(f.x + SHADOW.dx, f.y + SHADOW.dy, f.w, f.h, 8));
  const n = 7, len = Math.hypot(w.b.x - w.a.x, w.b.y - w.a.y) / n;
  // back to front so each block's south face sits behind the next one
  for (let i = 0; i < n; i++) {
    const c = along(w, (i + 0.5) / n);
    const bw = vertical ? WALL.half * 1.8 : len - 1, bh = vertical ? len - 1 : WALL.half * 1.8;
    solid(ctx, roundRect(c.x - bw / 2, c.y - bh / 2 - up, bw, bh, 4), i % 2 ? MASONRY.topAlt : MASONRY.top, MASONRY.side, d);
    line(ctx, c.x - bw / 2 + 4, c.y - bh / 2 - up + 3, c.x + bw / 2 - 6, c.y - bh / 2 - up + 3, 2.2, LIGHT.rim);
  }
  for (const [i, p] of [w.a, w.b].entries()) {  // capped end posts with moss
    solid(ctx, roundRect(p.x - 13, p.y - 13 - up - 2, 26, 26, 7), MASONRY.topAlt, MASONRY.side, d + 2);
    circle(ctx, p.x, p.y - up - 2, 7, MASONRY.top, MASONRY.joint, 1.5);
    rimLight(ctx, p.x, p.y - up - 2, 5, 2);
    for (let m = 0; m < 4; m++) circle(ctx, p.x + (i ? -9 : 7) + m * 2.4, p.y + 7 - up + (m % 2) * 2.5, 2.6, MASONRY.moss);
  }
  const frac = hp / WALL.hp;
  if (frac >= 1) return;
  const cracks = Math.ceil((1 - frac) * 6);  // more cracks the more damaged it is
  for (let i = 1; i <= cracks; i++) {
    const c = along(w, i / (cracks + 1)), y = c.y - up;
    const pts = vertical ? [[-10, -5], [-2, 1], [1, -3], [9, 5]] : [[-5, -10], [2, -2], [-3, 1], [5, 9]];
    for (let j = 1; j < pts.length; j++)
      line(ctx, c.x + pts[j - 1][0], y + pts[j - 1][1], c.x + pts[j][0], y + pts[j][1], 3, MASONRY.crack);
  }
  const mid = along(w, 0.5);
  bar(ctx, mid.x - 28, mid.y - 26, 56, 5, frac, hpColor(frac));
}

// Recessed foundation trench with stone footings.
function emptySlot(ctx, w) {
  const f = rectOf(w, 2);
  ctx.fillStyle = BUILD.trench; ctx.fill(roundRect(f.x, f.y, f.w, f.h, 7));
  const vertical = w.a.x === w.b.x;
  for (let i = 0; i < 6; i++) {
    const c = along(w, (i + 0.5) / 6), bw = vertical ? 14 : 24, bh = vertical ? 24 : 14;
    ctx.fillStyle = BUILD.socketDeep; ctx.fill(roundRect(c.x - bw / 2, c.y - bh / 2, bw, bh, 4));
    ctx.fillStyle = BUILD.footing; ctx.fill(roundRect(c.x - bw / 2 + 1, c.y - bh / 2 + 2.5, bw - 2, bh - 3, 3));
  }
}

function emptyPad(ctx, p) {
  circle(ctx, p.x, p.y, PAD_R, BUILD.socket);
  circle(ctx, p.x + 1.5, p.y + 2.5, PAD_R - 5, BUILD.socketDeep);
  rimLight(ctx, p.x + 2, p.y + 3, PAD_R - 7, 3, 'rgba(40,30,20,0.25)');
  ring(ctx, p.x, p.y, PAD_R - 1, BUILD.brass, 3.5, [10, 6]);
  for (const [w, c] of [[8, BUILD.brass], [3.5, BUILD.brassLit]]) {
    line(ctx, p.x - 9, p.y, p.x + 9, p.y, w, c);
    line(ctx, p.x, p.y - 9, p.x, p.y + 9, w, c);
  }
}

function plinth(ctx, p) {
  castShadow(ctx, p.x, p.y, PAD_R, PAD_R * 0.85);
  circle(ctx, p.x, p.y + DEPTH.plinth - 3, PAD_R, TOWER.plinthSide, INK, 1.3);
  circle(ctx, p.x, p.y - 3, PAD_R, TOWER.plinth, INK, 1.3);
  circle(ctx, p.x, p.y - 4, PAD_R - 7, TOWER.plinthSide);
  circle(ctx, p.x, p.y - 6, PAD_R - 7, TOWER.step);
  rimLight(ctx, p.x, p.y - 3, PAD_R - 3);
}

function zapTower(ctx, p, tower, t) {
  plinth(ctx, p);
  const coils = [[15, -8], [12, -13], [9, -18]];
  for (const [r, dy] of coils) {
    ellipse(ctx, p.x, p.y + dy + 2.5, r, r * 0.62, TOWER.copperSide, INK, 1.2);
    ellipse(ctx, p.x, p.y + dy, r, r * 0.62, TOWER.copper);
    ellipse(ctx, p.x - 1, p.y + dy - 1, r * 0.68, r * 0.36, TOWER.brass);
  }
  const fired = tower.cd > TOWERS.zap.interval - 0.15, y = p.y - 24;
  glow(ctx, p.x, y, fired ? 17 : 11 + Math.sin(t * 4) * 1.2, TOWER.orbHalo, fired ? 2 : 1.2);
  circle(ctx, p.x, y, 8.5, TOWER.orb, INK, 1.3);
  ring(ctx, p.x, y, 6, TOWER.orbGold, 1.8);
  circle(ctx, p.x - 2.5, y - 2.5, 3.2, TOWER.orbLit);
}

// `aim` is a unit vector; `kick` is 1 right after firing and falls to 0.
function mortarTower(ctx, p, aim, kick) {
  plinth(ctx, p);
  const x = p.x, y = p.y - 9, face = Math.atan2(aim.y, aim.x);
  for (const v of [-0.72, 0.72]) {  // timber cradle cheeks
    const beam = local(x, y + 2, 20, face, [[-0.8, v - 0.2], [0.7, v - 0.2], [0.7, v + 0.2], [-0.8, v + 0.2]]);
    solid(ctx, roundPoly(beam, 3), TOWER.timber, TOWER.timberSide, 4);
  }
  const bx = x - aim.x * kick * 6, by = y - aim.y * kick * 6;
  const barrel = local(bx, by - 3, 20, face, [[-0.65, -0.52], [0.7, -0.44], [0.85, 0], [0.7, 0.44], [-0.65, 0.52], [-0.85, 0]]);
  solid(ctx, roundPoly(barrel, 6), TOWER.iron, TOWER.ironSide, 5);
  const [m, band1, band2] = local(bx, by - 3, 20, face, [[0.66, 0], [-0.1, -0.46], [-0.1, 0.46]]);
  line(ctx, band1[0], band1[1], band2[0], band2[1], 4, TOWER.ironLit);
  circle(ctx, m[0], m[1], 7.5, TOWER.ironLit, INK, 1.2);
  circle(ctx, m[0], m[1], 4.8, TOWER.muzzle);
  if (kick > 0.4) glow(ctx, m[0] + aim.x * 8, m[1] + aim.y * 8, 10, '255,190,90', kick * 2);
}

// Ground layer, under the enemies. Returns a draw function that remembers where each mortar last aimed.
export function createDefenseArt() {
  const aims = {};

  function tower(ctx, state, pad, type, t) {
    const tw = state.towers[pad.id];
    if (type === 'zap') return zapTower(ctx, pad, tw, t);
    for (const s of state.shells) if (s.x0 === pad.x && s.y0 === pad.y) {
      const d = Math.hypot(s.x - pad.x, s.y - pad.y) || 1;
      aims[pad.id] = { x: (s.x - pad.x) / d, y: (s.y - pad.y) / d };
    }
    const kick = tw.cd > 0 ? Math.max(0, 1 - (TOWERS.mortar.interval - tw.cd) / 0.25) : 0;
    mortarTower(ctx, pad, aims[pad.id] || { x: 0, y: -1 }, kick);
  }

  function selection(ctx, state, sel) {
    if (sel.kind === 'wall') {
      const w = WALL_SLOTS.find(s => s.id === sel.id), f = rectOf(w, 9);
      ctx.fillStyle = BUILD.selectSoft; ctx.fill(roundRect(f.x, f.y, f.w, f.h, 16));
      ctx.lineWidth = 2.5; ctx.strokeStyle = BUILD.select; ctx.stroke(roundRect(f.x, f.y, f.w, f.h, 16));
      if (state.walls[w.id] > 0) wall(ctx, w, state.walls[w.id]);
      else emptySlot(ctx, w);
      for (const d of w.detours) {  // where the stream splits
        circle(ctx, d.x, d.y, 9, BUILD.selectSoft, BUILD.select, 3);
        circle(ctx, d.x, d.y, 3, BUILD.select);
      }
      return;
    }
    const pad = PADS.find(p => p.id === sel.id);
    ring(ctx, pad.x, pad.y, PAD_R + 9, BUILD.select, 4);
    const built = state.towers[pad.id];
    for (const type of built ? [built.type] : Object.keys(TOWERS))
      ring(ctx, pad.x, pad.y, TOWERS[type].range, type === 'zap' ? BUILD.zapRange : BUILD.range, 3, type === 'zap' ? [14, 10] : [28, 12]);
  }

  return function drawDefenses(ctx, state, build, t) {
    const open = build && isUnlocked(WALL.unlock, state.round + 1);
    for (const w of WALL_SLOTS) {
      const hp = state.walls[w.id];
      if (hp > 0) wall(ctx, w, hp);
      else if (open) emptySlot(ctx, w);
    }
    for (const p of PADS) {
      const tw = state.towers[p.id];
      if (tw) tower(ctx, state, p, tw.type, t);
      else if (open) emptyPad(ctx, p);
    }
    const pulse = PULSE.ranks[state.pulseRank];
    if (pulse) {
      const ready = state.base.pulseCd <= 0;
      ring(ctx, state.base.x, state.base.y, pulse.radius, `rgba(${BUILD.pulse},${ready ? 0.55 : 0.2})`, ready ? 3 : 2, [22, 16]);
    }
    if (build?.sel) selection(ctx, state, build.sel);
  };
}

// Shells fly above everything on the ground.
export function drawShells(ctx, state) {
  for (const s of state.shells) {
    const k = Math.min(1, s.t / s.dur), arc = Math.sin(k * Math.PI);
    const x = s.x0 + (s.x - s.x0) * k, y = s.y0 + (s.y - s.y0) * k;
    circle(ctx, s.x, s.y, TOWERS.mortar.radius, FX.landFill);
    ring(ctx, s.x, s.y, TOWERS.mortar.radius, FX.land, 3, [TAU * TOWERS.mortar.radius / 40, TAU * TOWERS.mortar.radius / 40]);
    ellipse(ctx, x + SHADOW.dx * arc, y + SHADOW.dy * arc, 10 - arc * 5, 7 - arc * 3.5, SHADOW.fill);
    const sy = y - arc * 70, size = 7 + arc * 4;
    circle(ctx, x, sy + 2, size, TOWER.ironSide, INK);
    circle(ctx, x, sy, size, TOWER.iron, INK);
    circle(ctx, x - size * 0.3, sy - size * 0.3, size * 0.32, TOWER.ironLit);
  }
}
