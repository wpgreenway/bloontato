// Walls, tower pads, towers, mortar shells and the Base pulse. Shapes differ as well as colours.
import { PADS, PAD_R, PULSE, TOWERS, WALL, WALL_SLOTS } from '../data/defenses.js?v=mxyraret';
import { isUnlocked } from '../core/buildings.js?v=mxyraret';
import { COLORS, circle, polygon } from './shapes.js?v=mxyraret';

const STONE = '#c3a37a', ZAP = '#7df9d0', MORTAR = '#ffffff', MARK = 'rgba(255,214,10,0.9)';

function line(ctx, a, b, width, color) {
  ctx.lineCap = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}

function wall(ctx, w, hp) {
  line(ctx, w.a, w.b, WALL.half * 2 + 6, COLORS.ink);
  line(ctx, w.a, w.b, WALL.half * 2, STONE);
  const frac = hp / WALL.hp;
  if (frac >= 1) return;
  // cracks: more gaps the more damaged it is
  const cracks = Math.ceil((1 - frac) * 6);
  for (let i = 1; i <= cracks; i++) {
    const k = i / (cracks + 1), x = w.a.x + (w.b.x - w.a.x) * k, y = w.a.y + (w.b.y - w.a.y) * k;
    line(ctx, { x: x - 7, y: y - 8 }, { x: x + 6, y: y + 8 }, 4, COLORS.ink);
  }
  const mx = (w.a.x + w.b.x) / 2, my = (w.a.y + w.b.y) / 2;
  ctx.fillStyle = COLORS.ink; ctx.fillRect(mx - 32, my - 25, 64, 9);
  ctx.fillStyle = frac > 0.5 ? '#3ddc84' : frac > 0.25 ? COLORS.gold : COLORS.baseHurt;
  ctx.fillRect(mx - 30, my - 23, 60 * frac, 5);
}

function tower(ctx, pad, type, aim) {
  circle(ctx, pad.x, pad.y, PAD_R, '#2b3a5c', COLORS.ink, 3);
  if (type === 'zap') {
    circle(ctx, pad.x, pad.y, 17, null, ZAP, 5);
    polygon(ctx, pad.x, pad.y, 11, 4, 0, ZAP, COLORS.ink, 2);
  } else {
    polygon(ctx, pad.x, pad.y, 23, 4, Math.PI / 4, '#8fa3c8', COLORS.ink, 3);
    circle(ctx, pad.x + aim.x * 4, pad.y + aim.y * 4, 10, COLORS.ink, MORTAR, 4);
  }
}

// Ground layer, under the enemies.
export function drawDefenses(ctx, state, build) {
  const open = build && isUnlocked(WALL.unlock, state.round + 1);
  for (const w of WALL_SLOTS) {
    const hp = state.walls[w.id];
    if (hp > 0) wall(ctx, w, hp);
    else if (open) {
      ctx.setLineDash([2, 26]);
      line(ctx, w.a, w.b, WALL.half * 2, 'rgba(195,163,122,0.75)');
      ctx.setLineDash([]);
    }
  }
  for (const p of PADS) {
    const t = state.towers[p.id];
    if (t) tower(ctx, p, t.type, { x: 0, y: -1 });
    else if (open) {
      circle(ctx, p.x, p.y, PAD_R, 'rgba(255,214,10,0.14)', MARK, 3);
      line(ctx, { x: p.x - 11, y: p.y }, { x: p.x + 11, y: p.y }, 5, MARK);
      line(ctx, { x: p.x, y: p.y - 11 }, { x: p.x, y: p.y + 11 }, 5, MARK);
    }
  }
  const pulse = PULSE.ranks[state.pulseRank];
  if (pulse) {
    const ready = state.base.pulseCd <= 0;
    circle(ctx, state.base.x, state.base.y, pulse.radius, null, `rgba(232,241,255,${ready ? 0.3 : 0.08})`, ready ? 3 : 2);
  }
  if (build?.sel) selection(ctx, state, build.sel);
}

function selection(ctx, state, sel) {
  if (sel.kind === 'wall') {
    const w = WALL_SLOTS.find(s => s.id === sel.id);
    ctx.globalAlpha = 0.55; line(ctx, w.a, w.b, WALL.half * 2 + 18, COLORS.white); ctx.globalAlpha = 1;
    if (state.walls[w.id] > 0) wall(ctx, w, state.walls[w.id]);
    for (const d of w.detours) circle(ctx, d.x, d.y, 8, null, COLORS.white, 3);  // where the stream splits
    return;
  }
  const pad = PADS.find(p => p.id === sel.id);
  circle(ctx, pad.x, pad.y, PAD_R + 9, null, COLORS.white, 5);
  const t = state.towers[pad.id];
  for (const type of t ? [t.type] : Object.keys(TOWERS))
    circle(ctx, pad.x, pad.y, TOWERS[type].range, null, type === 'zap' ? ZAP : 'rgba(255,255,255,0.45)', 3);
}

// Shells fly above everything on the ground.
export function drawShells(ctx, state) {
  for (const s of state.shells) {
    const k = Math.min(1, s.t / s.dur);
    const x = s.x0 + (s.x - s.x0) * k, y = s.y0 + (s.y - s.y0) * k;
    circle(ctx, s.x, s.y, TOWERS.mortar.radius, null, 'rgba(255,255,255,0.18)', 2);
    circle(ctx, x, y - Math.sin(k * Math.PI) * 70, 8 + Math.sin(k * Math.PI) * 4, COLORS.ink, MORTAR, 3);
  }
}
