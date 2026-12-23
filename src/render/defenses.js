// Tower pads, towers, lobbed shells and the Base pulse (outposts and puddles: outposts.js).
import { OUTPOST, PAD_R, PULSE, TOWERS } from '../data/defenses.js?v=my07w11l';
import { outpostsLive } from '../core/outposts.js?v=my07w11l';
import { MAP } from '../data/maps.js?v=my07w11l';
import { outpostsOpen, padOpen, towerSpec, towerTypes } from '../core/buildings.js?v=my07w11l';
import { owned } from '../core/items.js?v=my07w11l';
import { drawOutposts, drawPuddles } from './outposts.js?v=my07w11l';
import { BARRIER, BUILD, DEPTH, FX, INK, SHADOW, TAR, TOWER } from './theme.js?v=my07w11l';
import { castShadow, circle, ellipse, glow, line, local, ring, rimLight, roundPoly, solid, TAU } from './shapes.js?v=my07w11l';

export function emptyPad(ctx, p) {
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
  const fired = tower.cd > towerSpec(tower).interval - 0.15, y = p.y - 24;
  glow(ctx, p.x, y, fired ? 17 : 11 + Math.sin(t * 4) * 1.2, TOWER.orbHalo, fired ? 2 : 1.2);
  circle(ctx, p.x, y, 8.5, TOWER.orb, INK, 1.3);
  ring(ctx, p.x, y, 6, TOWER.orbGold, 1.8);
  circle(ctx, p.x - 2.5, y - 2.5, 3.2, TOWER.orbLit);
}

export function tarTower(ctx, p, tower, t) {
  plinth(ctx, p);
  const full = tower.cd < towerSpec(tower).interval - 0.4;
  ellipse(ctx, p.x, p.y - 6, 17, 14, BARRIER.iron, INK, 1.4);
  ellipse(ctx, p.x, p.y - 14, 17, 11, BARRIER.iron, INK, 1.4);
  ellipse(ctx, p.x, p.y - 14, 13, 8, full ? TAR.body : TAR.edge);
  if (full) circle(ctx, p.x + Math.sin(t * 2) * 5, p.y - 15, 3 + Math.sin(t * 5), TAR.shine);
}

// `aim` is a unit vector; `kick` is 1 right after firing and falls to 0.
export function mortarTower(ctx, p, aim, kick) {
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

// Upgraded: a gold collar and two studs. Overcharged by the hero: a turning dashed halo.
function upgradeTrim(ctx, p) {
  ring(ctx, p.x, p.y - 3, PAD_R + 1, BUILD.brass, 4);
  for (const dx of [-7, 7]) circle(ctx, p.x + dx, p.y + PAD_R - 1, 4.5, BUILD.brassLit, INK, 1.3);
}
function boostHalo(ctx, p, t) {
  ctx.save();
  ctx.lineDashOffset = -t * 30;
  ring(ctx, p.x, p.y - 3, PAD_R + 8, BUILD.boost, 4, [11, 9]);
  ctx.restore();
}

// Courier: small chevrons pointing in mark a tower that will burst when the hero flies up to it.
function burstReady(ctx, p, t) {
  const d = PAD_R + 17 + Math.sin(t * 5) * 3;
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2;
    const [tip, l, r] = local(p.x, p.y - 3, 1, a, [[d - 8, 0], [d, -7], [d, 7]]);
    for (const [w, c] of [[7, INK], [3.5, BUILD.brassLit]]) {
      line(ctx, l[0], l[1], tip[0], tip[1], w, c);
      line(ctx, r[0], r[1], tip[0], tip[1], w, c);
    }
  }
}

// Ground layer, under the enemies. Returns a draw function that remembers where each mortar last aimed.
export function createDefenseArt() {
  const aims = {};

  function tower(ctx, state, pad, type, t) {
    const tw = state.towers[pad.id];
    if (type === 'zap') return zapTower(ctx, pad, tw, t);
    if (type === 'tar') return tarTower(ctx, pad, tw, t);
    for (const s of state.shells) if (s.x0 === pad.x && s.y0 === pad.y) {
      const d = Math.hypot(s.x - pad.x, s.y - pad.y) || 1;
      aims[pad.id] = { x: (s.x - pad.x) / d, y: (s.y - pad.y) / d };
    }
    const kick = tw.cd > 0 ? Math.max(0, 1 - (towerSpec(tw).interval - tw.cd) / 0.25) : 0;
    mortarTower(ctx, pad, aims[pad.id] || { x: 0, y: -1 }, kick);
  }

  function selection(ctx, state, sel) {
    if (sel.kind === 'post') {
      const o = MAP.outposts.find(p => p.id === sel.id);
      return ring(ctx, o.x, o.y, OUTPOST.r + 16, BUILD.select, 4);
    }
    const pad = MAP.pads.find(p => p.id === sel.id);
    ring(ctx, pad.x, pad.y, PAD_R + 9, BUILD.select, 4);
    const built = state.towers[pad.id];
    for (const type of built ? [built.type] : towerTypes(state, pad))
      ring(ctx, pad.x, pad.y, (built ? towerSpec(built) : TOWERS[type]).range, type === 'zap' ? BUILD.zapRange : BUILD.range, 3, type === 'zap' ? [14, 10] : [28, 12]);
  }

  return function drawDefenses(ctx, state, build, t) {
    drawPuddles(ctx, state);
    if (outpostsLive(state.round) || (build && outpostsOpen(state))) drawOutposts(ctx, state, state.round, !!build);
    for (const p of MAP.pads) {
      const tw = state.towers[p.id];
      if (tw) {
        if (tw.boost) boostHalo(ctx, p, t);
        tower(ctx, state, p, tw.type, t);
        if (tw.level) upgradeTrim(ctx, p);
        if (!build && owned(state, 'courier') && tw.burstCd <= 0) burstReady(ctx, p, t);
      }
      else if (build && padOpen(state, p)) emptyPad(ctx, p);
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
    const tar = s.kind === 'tar', radius = s.radius;
    if (!tar) {  // only a blast gets a warning circle
      circle(ctx, s.x, s.y, radius, FX.landFill);
      ring(ctx, s.x, s.y, radius, FX.land, 3, [TAU * radius / 40, TAU * radius / 40]);
    }
    ellipse(ctx, x + SHADOW.dx * arc, y + SHADOW.dy * arc, 10 - arc * 5, 7 - arc * 3.5, SHADOW.fill);
    const sy = y - arc * 70, size = 7 + arc * 4;
    circle(ctx, x, sy + 2, size, tar ? TAR.edge : TOWER.ironSide, INK);
    circle(ctx, x, sy, size, tar ? TAR.body : TOWER.iron, INK);
    circle(ctx, x - size * 0.3, sy - size * 0.3, size * 0.32, tar ? TAR.shine : TOWER.ironLit);
  }
}
