// Gold coins and projectiles: the things that must read instantly on both stone and grass.
import { BOLT } from '../data/config.js?v=my07w11l';
import { BOLT_ART, DEPTH, GOLD_ART, SHADOW, SHOT_ART, TRACK } from './theme.js?v=my07w11l';
import { circle, ellipse, glow, line, TAU } from './shapes.js?v=my07w11l';

// `blink` is null, or the share of the last-chance countdown left.
export function drawDrop(ctx, d, r, blink, t) {
  ellipse(ctx, d.x + 4, d.y + 7, r, r * 0.6, SHADOW.fill);
  if (blink !== null) {  // countdown arc over a dark track
    ctx.lineCap = 'round';
    for (const [w, c, k] of [[6.5, TRACK, 1], [3.5, GOLD_ART.warn, Math.max(0, blink)]]) {
      ctx.lineWidth = w; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(d.x, d.y, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    }
    if (Math.floor(t * 8) % 2) ctx.globalAlpha = 0.45;
  }
  const y = d.y - 1.5;
  ellipse(ctx, d.x, y + DEPTH.coin, r, r * 0.88, GOLD_ART.edge, GOLD_ART.rim, 1.8);
  ellipse(ctx, d.x, y, r, r * 0.88, GOLD_ART.face, GOLD_ART.rim, 1.4);
  ellipse(ctx, d.x, y, r * 0.62, r * 0.52, GOLD_ART.inner, GOLD_ART.edge, 1.4);
  circle(ctx, d.x - r * 0.38, y - r * 0.38, r * 0.2, GOLD_ART.glint);
  ctx.globalAlpha = 1;
}

export function drawBolt(ctx, b, r = BOLT.drawR) {
  const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v;
  ellipse(ctx, b.x + SHADOW.dx, b.y + SHADOW.dy + 6, r * 0.75, r * 0.45, SHADOW.soft);
  line(ctx, b.x - ux * r, b.y - uy * r, b.x - ux * r * 2.2, b.y - uy * r * 2.2, r * 0.8, BOLT_ART.trail);
  glow(ctx, b.x, b.y, r * 1.1, BOLT_ART.halo, 1.2);
  circle(ctx, b.x, b.y, r, BOLT_ART.body, BOLT_ART.rim, 2.2);
  circle(ctx, b.x, b.y, r * 0.45, BOLT_ART.dot);
}

export function drawShot(ctx, s) {
  if (s.kind === 'ember') {
    const v = Math.hypot(s.vx, s.vy) || 1;
    line(ctx, s.x, s.y, s.x - s.vx / v * s.r * 2, s.y - s.vy / v * s.r * 2, s.r, 'rgba(255,138,42,0.5)');
    circle(ctx, s.x, s.y, s.r, SHOT_ART.ember, TRACK, 1.6);
    circle(ctx, s.x - 1.5, s.y - 1.5, s.r * 0.48, SHOT_ART.emberCore);
    return;
  }
  const tx = s.x - s.vx * 0.022, ty = s.y - s.vy * 0.022;
  line(ctx, s.x, s.y, tx, ty, 9, SHOT_ART.edge);
  line(ctx, s.x, s.y, tx, ty, 5.5, SHOT_ART.body);
  circle(ctx, s.x, s.y, 2.4, SHOT_ART.core);
}
