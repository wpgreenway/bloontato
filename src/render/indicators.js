// Screen-space edge arrows for off-screen enemies and the Base (portrait camera).
import { COLORS, circle, polygon } from './shapes.js?v=mxyraret';

const HUD_H = 84;
const THREAT = ['crusher', 'breaker', 'shooter', 'runner'];  // most dangerous first
const SHAPE = { runner: [3, -Math.PI / 2], crusher: [4, Math.PI / 4], shooter: [4, 0], breaker: [5, -Math.PI / 2] };

export function drawIndicators(ctx, view, state, t) {
  if (!view.portrait) return;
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
    polygon(ctx, p.x, p.y, size, 3, p.a, color, COLORS.ink, 2);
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
    arrow(p, COLORS[types[0]], 11);
    const bx = p.x + inX * 22, by = p.y + inY * 22;
    circle(ctx, bx, by, 13, COLORS[types[0]], COLORS.ink, 2);
    ctx.fillStyle = COLORS.ink; ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(g.n), bx, by + 1);
    ctx.textBaseline = 'alphabetic';
    types.forEach((type, i) => {
      const off = (i - (types.length - 1) / 2) * 14;
      const sx = bx + inX * 24 + (inX ? 0 : off), sy = by + inY * 24 + (inX ? off : 0);
      const [sides, rot] = SHAPE[type];
      polygon(ctx, sx, sy, 7, sides, rot, COLORS[type], COLORS.ink, 2);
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

  const bs = toScreen(state.base);
  if (offscreen(bs, state.base.r * view.scale)) {
    const p = edge(bs), hurt = state.base.hitT > 0 && Math.floor(t * 8) % 2 === 0;
    const bx = p.x - Math.cos(p.a) * 14, by = p.y - Math.sin(p.a) * 14;
    if (state.base.hitT > 0) circle(ctx, bx, by, 24, null, COLORS.baseHurt, 4);
    polygon(ctx, bx, by, 15, 6, 0, hurt ? COLORS.baseHurt : COLORS.base, COLORS.ink, 3);
    arrow({ x: p.x + Math.cos(p.a) * 6, y: p.y + Math.sin(p.a) * 6, a: p.a }, state.base.hitT > 0 ? COLORS.baseHurt : COLORS.base, 8);
  }
}
