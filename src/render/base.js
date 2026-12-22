// The central keep: extruded octagon, corner turrets, core crystal and HP track.
import { BASE } from '../data/config.js?v=mxzd4a5w';
import { DEPTH, INK, KEEP, LIGHT, MASONRY, SHADOW } from './theme.js?v=mxzd4a5w';
import { bar, circle, ellipse, glow, hpColor, line, ngon, rimLight, roundPoly, solid, TAU } from './shapes.js?v=mxzd4a5w';

const CRACKS = [[[-30, -12], [-19, -5], [-22, 5], [-13, 14]], [[24, -22], [18, -10], [27, -3]], [[8, 36], [13, 26], [6, 18]]];

export function drawBase(ctx, b, t) {
  const frac = Math.max(0, b.hp / b.maxHp);
  const low = frac <= BASE.lowFrac, hurt = low || b.hitT > 0.75;
  const top = hurt ? KEEP.hurtTop : KEEP.top, side = hurt ? KEEP.hurtSide : KEEP.side;
  const x = b.x, y = b.y - DEPTH.base / 2, r = b.r;

  ellipse(ctx, b.x + SHADOW.dx + 6, b.y + SHADOW.dy + 7, r * 1.08, r * 0.88, SHADOW.fill);
  const hull = roundPoly(ngon(x, y, r, 8, Math.PI / 8), 6);
  solid(ctx, hull, top, side, DEPTH.base);
  for (let i = 0; i < 8; i++) {  // crenellations: a merlon over each wall face
    const a = i * TAU / 8 + TAU / 4;
    const mx = x + Math.cos(a) * r * 0.81, my = y + Math.sin(a) * r * 0.81;
    const block = roundPoly(ngon(mx, my - 2, 8, 4, a + Math.PI / 4), 2);
    solid(ctx, block, top, side, 4, null);
  }
  const court = roundPoly(ngon(x, y, r * 0.66, 8, Math.PI / 8), 5);
  ctx.fillStyle = hurt ? KEEP.hurtInner : KEEP.inner; ctx.fill(court);
  ctx.lineWidth = 3; ctx.strokeStyle = side; ctx.stroke(court);
  for (let i = 0; i < 4; i++) {  // corner turrets with terracotta caps
    const a = i * TAU / 4 + TAU / 8, tx = x + Math.cos(a) * r * 0.82, ty = y + Math.sin(a) * r * 0.82;
    circle(ctx, tx, ty + 4, 12, side, INK, 1.4);
    circle(ctx, tx, ty, 12, top, INK, 1.4);
    circle(ctx, tx, ty - 3, 9, hurt ? KEEP.hurtRoofShade : KEEP.roofShade);
    circle(ctx, tx - 1.5, ty - 5, 7, hurt ? KEEP.hurtRoof : KEEP.roof);
    rimLight(ctx, tx - 1.5, ty - 5, 4.5, 2.5);
  }
  // recessed glowing core
  circle(ctx, x, y + 1, 19, KEEP.socket, INK, 1.4);
  const halo = hurt ? KEEP.hurtHalo : KEEP.coreHalo;
  glow(ctx, x, y, 17 + Math.sin(t * 2.4) * 1.5, halo);
  const crystal = roundPoly([[x, y - 16], [x + 11, y - 2], [x, y + 13], [x - 11, y - 2]], 2);
  solid(ctx, crystal, hurt ? KEEP.hurtCore : KEEP.core, hurt ? KEEP.hurtRoof : KEEP.core, 2);
  ctx.fillStyle = hurt ? KEEP.hurtCoreLit : KEEP.coreLit;
  ctx.fill(roundPoly([[x, y - 13], [x - 8, y - 2], [x - 1, y - 1]], 1));
  line(ctx, x - r * 0.72, y - r * 0.5, x - r * 0.3, y - r * 0.86, 3, LIGHT.rim);

  if (low) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pts of CRACKS) for (let i = 1; i < pts.length; i++)
      line(ctx, x + pts[i - 1][0], y + pts[i - 1][1], x + pts[i][0], y + pts[i][1], 4 - i * 0.6, MASONRY.crack);
  }
  bar(ctx, b.x - 48, b.y + r + 14, 96, 8, frac, hpColor(frac));
}
