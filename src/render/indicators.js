// Screen-space edge arrows for off-screen enemies and the Base (portrait camera).
import { COLORS, circle, polygon } from './shapes.js?v=mxy3x24u';

const HUD_H = 84;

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

  // one arrow per screen direction and type, so a pack doesn't become a smear
  const seen = new Map();
  for (const e of state.enemies) {
    const s = toScreen(e);
    if (!offscreen(s, e.r * view.scale)) continue;
    const p = edge(s), key = e.type + Math.round(p.a / 0.3);
    if (!seen.has(key) || seen.get(key).p.d > p.d) seen.set(key, { p, type: e.type });
  }
  for (const { p, type } of seen.values()) arrow(p, COLORS[type], type === 'crusher' ? 15 : 11);

  const bs = toScreen(state.base);
  if (offscreen(bs, state.base.r * view.scale)) {
    const p = edge(bs), hurt = state.base.hitT > 0 && Math.floor(t * 8) % 2 === 0;
    const bx = p.x - Math.cos(p.a) * 14, by = p.y - Math.sin(p.a) * 14;
    if (state.base.hitT > 0) circle(ctx, bx, by, 24, null, COLORS.baseHurt, 4);
    polygon(ctx, bx, by, 15, 6, 0, hurt ? COLORS.baseHurt : COLORS.base, COLORS.ink, 3);
    arrow({ x: p.x + Math.cos(p.a) * 6, y: p.y + Math.sin(p.a) * 6, a: p.a }, state.base.hitT > 0 ? COLORS.baseHurt : COLORS.base, 8);
  }
}
