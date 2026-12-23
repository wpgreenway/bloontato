// Screen-space edge arrows for off-screen enemies and the Base.
import { OUTPOST } from '../data/defenses.js?v=my07w11l';
import { SPOTS, standing } from '../core/outposts.js?v=my07w11l';
import { enemyShape } from './enemies.js?v=my07w11l';
import { circle, ngon, roundPoly, solid } from './shapes.js?v=my07w11l';
import { CREAM, FONT, INK, KEEP, ROLE, TRACK } from './theme.js?v=my07w11l';

const HUD_H = 84;
const THREAT = ['crusher', 'breaker', 'shooter', 'runner'];  // most dangerous first

export function drawIndicators(ctx, view, state, t) {
  const x0 = view.safe.l + 16, x1 = view.W - view.safe.r - 16;
  const y0 = view.safe.t + HUD_H + 16, y1 = view.H - view.safe.b - 16;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const toScreen = o => [view.ox + o.x * view.scale, view.oy + o.y * view.scale];
  // `m` = on-screen radius: partly visible things need no arrow
  const offscreen = ([x, y], m = 0) => x < -m || x > view.W + m || y < -m || y > view.H + m;

  // ray from the view centre to the target, clipped to the indicator rectangle
  function edge([x, y]) {
    const dx = x - cx, dy = y - cy;
    const k = Math.min(1, (x1 - x0) / 2 / Math.abs(dx || 1e-6), (y1 - y0) / 2 / Math.abs(dy || 1e-6));
    return { x: cx + dx * k, y: cy + dy * k, a: Math.atan2(dy, dx), d: Math.hypot(dx, dy) };
  }
  function arrow(p, color, size) {
    solid(ctx, roundPoly(ngon(p.x, p.y, size, 3, p.a), 3), color, color, 0);
  }

  // Arrow at the group's average bearing on that side, a count badge coloured by the biggest threat,
  // and one small shape for each enemy type present.
  function marker(side, g) {
    const x = g.x / g.n, y = g.y / g.n;
    const along = (v, lo, hi) => Math.min(hi - 30, Math.max(lo + 30, v));
    const p = side === 'W' || side === 'E'
      ? { x: side === 'W' ? x0 : x1, y: along(y, y0, y1), a: side === 'W' ? Math.PI : 0 }
      : { x: along(x, x0, x1), y: side === 'N' ? y0 : y1, a: side === 'N' ? -Math.PI / 2 : Math.PI / 2 };
    const types = THREAT.filter(type => g.types.has(type));
    const inX = -Math.cos(p.a), inY = -Math.sin(p.a);  // towards the screen centre
    const color = ROLE[types[0]].top;
    arrow(p, color, 11);
    const bx = p.x + inX * 22, by = p.y + inY * 22;
    circle(ctx, bx, by, 13, color, CREAM, 2);
    ctx.font = `900 15px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5;
    ctx.strokeStyle = TRACK; ctx.fillStyle = CREAM;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(String(g.n), bx, by + 1); ctx.fillText(String(g.n), bx, by + 1);
    ctx.textBaseline = 'alphabetic';
    types.forEach((type, i) => {
      const off = (i - (types.length - 1) / 2) * 14;
      const sx = bx + inX * 24 + (inX ? 0 : off), sy = by + inY * 24 + (inX ? off : 0);
      circle(ctx, sx, sy, 9, CREAM, INK, 1);
      enemyShape(ctx, type, sx, sy, 6, -Math.PI / 2, 1);
    });
  }

  // Summaries, not instances: at most one marker per screen side, however many enemies are out there.
  const sides = {};
  for (const e of state.enemies) {
    const s = toScreen(e);
    if (!offscreen(s, e.r * view.scale)) continue;
    const dx = (s[0] - cx) / (x1 - x0), dy = (s[1] - cy) / (y1 - y0);
    const key = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'W' : 'E') : (dy < 0 ? 'N' : 'S');
    const g = sides[key] ||= { x: 0, y: 0, n: 0, types: new Set() };
    g.x += s[0]; g.y += s[1]; g.n++; g.types.add(e.type);
  }
  for (const key in sides) marker(key, sides[key]);

  // an outpost under attack off screen: fly there
  for (const s of SPOTS) {
    if (!standing(state, s.id) || state.outposts[s.id].hitT <= 0 || !offscreen(toScreen(s), OUTPOST.r * view.scale)) continue;
    const p = edge(toScreen(s)), x = p.x - Math.cos(p.a) * 62, y = p.y - Math.sin(p.a) * 62;
    const lit = Math.floor(t * 8) % 2 === 0;
    circle(ctx, x, y, 17, lit ? ROLE.runner.top : TRACK, CREAM, 3);
    solid(ctx, roundPoly([[x, y - 10], [x + 9, y - 1], [x + 6, y - 1], [x + 6, y + 8], [x - 6, y + 8], [x - 6, y - 1], [x - 9, y - 1]], 1), CREAM, CREAM, 0);
    arrow({ x: x + Math.cos(p.a) * 26, y: y + Math.sin(p.a) * 26, a: p.a }, ROLE.runner.top, 9);
  }

  const bs = toScreen(state.base);
  if (offscreen(bs, state.base.r * view.scale)) {
    const p = edge(bs), hurt = state.base.hitT > 0 && Math.floor(t * 8) % 2 === 0;
    const bx = p.x - Math.cos(p.a) * 14, by = p.y - Math.sin(p.a) * 14;
    const alarm = state.base.hitT > 0;
    if (alarm) circle(ctx, bx, by, 24, null, ROLE.runner.top, 4);
    solid(ctx, roundPoly(ngon(bx, by - 2, 15, 8, Math.PI / 8), 3), hurt ? KEEP.hurtTop : KEEP.top, hurt ? KEEP.hurtSide : KEEP.side, 4);
    circle(ctx, bx, by - 2, 5.5, hurt ? KEEP.hurtCore : KEEP.core, INK, 1);
    arrow({ x: p.x + Math.cos(p.a) * 6, y: p.y + Math.sin(p.a) * 6, a: p.a }, alarm ? KEEP.hurtTop : KEEP.top, 8);
  }
}
