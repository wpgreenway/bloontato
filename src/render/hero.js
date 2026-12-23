// The flying hero: detached shadow, swaying two-segment cape, HP track and KO ring.
import { BAR, BUILD, CREAM, FONT, HERO_ART, INK, SHADOW, TRACK } from './theme.js?v=my032gd9';
import { bar, circle, ellipse, line, local, ring, rimLight, roundPoly, roundRect, solid, TAU } from './shapes.js?v=my032gd9';

const HOVER = 7;  // the model floats this far above its gameplay point

export function createHeroArt() {
  // velocity is estimated from positions: the cape trails opposite to it
  let px = 0, py = 0, vx = 0, vy = 0, last = 0, koFull = 0;

  function track(h, t) {
    const dt = t - last, dx = h.x - px, dy = h.y - py;
    last = t; px = h.x; py = h.y;
    if (dt <= 0 || dt > 0.1 || Math.hypot(dx, dy) > 60) { vx = vy = 0; return; }  // pause, revive, new round
    const k = Math.min(1, dt * 10);
    vx += (dx / dt - vx) * k; vy += (dy / dt - vy) * k;
  }

  function cape(ctx, x, y, r, h, t) {
    const speed = Math.hypot(vx, vy);
    const back = speed > 25 ? Math.atan2(-vy, -vx) : h.face + Math.PI;
    const stretch = 1 + Math.min(speed / 260, 1) * 0.3;
    const sway = Math.sin(t * (6 + speed * 0.02)) * 0.28;
    const at = (from, a, d) => [from[0] + Math.cos(a) * d, from[1] + Math.sin(a) * d];
    const neck = [x, y], mid = at(neck, back + sway * 0.6, r * 0.95 * stretch), tip = at(mid, back - sway, r * 0.85 * stretch);
    const side = back + Math.PI / 2;
    const lower = [at(mid, side, r * 0.72), at(tip, side, r * 0.5), at(tip, back - sway, r * 0.2), at(tip, side, -r * 0.5), at(mid, side, -r * 0.72)];
    solid(ctx, roundPoly(lower, 4), HERO_ART.capeShade, HERO_ART.capeShade, 3);
    const upper = [at(neck, side, r * 0.62), at(mid, side, r * 0.72), at(mid, side, -r * 0.72), at(neck, side, -r * 0.62)];
    solid(ctx, roundPoly(upper, 5), HERO_ART.cape, HERO_ART.capeShade, 3);
  }

  function knockedOut(ctx, h) {
    koFull = Math.max(koFull, h.koT);
    circle(ctx, h.x, h.y, h.r + 7, 'rgba(232,244,248,0.82)', HERO_ART.koEdge, 2);
    ring(ctx, h.x, h.y, h.r + 12, TRACK, 6);
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = CREAM;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * h.koT / koFull); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = TRACK; ctx.fillStyle = CREAM;
    const word = (text, y, size) => {
      ctx.font = `900 ${size}px ${FONT}`; ctx.lineWidth = 5;
      ctx.strokeText(text, h.x, y); ctx.fillText(text, h.x, y);
    };
    word(String(Math.ceil(h.koT)), h.y + 1, 26);
    word('KO', h.y - h.r - 26, 19);
    ctx.textBaseline = 'alphabetic';
  }

  function hpPips(ctx, h) {
    const gap = 2, w = Math.min(8, 130 / h.maxHp - gap), total = h.maxHp * (w + gap) - gap;
    const x = h.x - total / 2, y = h.y + h.r + 10;
    ctx.fillStyle = TRACK; ctx.fill(roundRect(x - 3.5, y - 3.5, total + 7, 13, 6.5));
    for (let i = 0; i < h.maxHp; i++) {
      ctx.fillStyle = i < h.hp ? BAR.good : BAR.empty;
      ctx.fillRect(x + i * (w + gap), y, w, 6);
    }
  }

  return function drawHero(ctx, h, t, range, grab, aura) {
    track(h, t);
    if (h.koT > 0) return knockedOut(ctx, h);
    koFull = 0;
    if (aura) ring(ctx, h.x, h.y, aura, BUILD.aura, 3, [4, 12]);
    ring(ctx, h.x, h.y, range, HERO_ART.rangeUnder, 4.5, [16, 14]);
    ring(ctx, h.x, h.y, range, HERO_ART.range, 2.2, [16, 14]);
    if (grab) ring(ctx, h.x, h.y, grab, HERO_ART.grab, 2.2, [6, 8]);
    // small soft shadow far below: this is what says "flying"
    ellipse(ctx, h.x + SHADOW.dx + 3, h.y + SHADOW.dy + 9, h.r * 0.72, h.r * 0.42, SHADOW.fill);
    ellipse(ctx, h.x + SHADOW.dx + 3, h.y + SHADOW.dy + 9, h.r * 0.95, h.r * 0.6, SHADOW.soft);

    if (h.invulnT > 0 && Math.floor(t * 12) % 2) ctx.globalAlpha = 0.4;
    const x = h.x, y = h.y - HOVER + Math.sin(t * 3.2) * 1.5, r = h.r, face = h.face;
    cape(ctx, x, y, r, h, t);
    const tunic = local(x, y, r, face, [[0.55, -0.55], [0.3, -0.92], [-0.45, -0.85], [-0.72, 0], [-0.45, 0.85], [0.3, 0.92], [0.55, 0.55], [0.7, 0]]);
    solid(ctx, roundPoly(tunic, r * 0.3), HERO_ART.tunic, HERO_ART.tunicSide, 5);
    for (const v of [-0.68, 0.68]) {  // gold shoulders
      const [p] = local(x, y, r, face, [[0, v]]);
      circle(ctx, p[0], p[1] + 1.5, r * 0.3, HERO_ART.tunicSide);
      circle(ctx, p[0], p[1], r * 0.3, HERO_ART.gold, INK, 1.2);
    }
    const [head] = local(x, y - 3, r, face, [[0.18, 0]]);
    circle(ctx, head[0], head[1] + 2.5, r * 0.52, HERO_ART.tunicSide, INK);
    circle(ctx, head[0], head[1], r * 0.52, HERO_ART.helmet, INK);
    const [a, b] = local(head[0], head[1], r, face, [[0.3, -0.24], [0.3, 0.24]]);
    line(ctx, a[0], a[1], b[0], b[1], r * 0.2, HERO_ART.visor);
    rimLight(ctx, head[0], head[1], r * 0.36, 3);
    ctx.globalAlpha = 1;
    hpPips(ctx, h);
  };
}
