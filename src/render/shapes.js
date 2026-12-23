// Canvas primitives shared by every drawing module. No shadowBlur: glows are stacked low-alpha discs.
import { BAR, INK, LIGHT, SHADOW, STROKE, TRACK } from './theme.js?v=my032gd9';

export const TAU = Math.PI * 2;

export function circle(ctx, x, y, r, fill, stroke, lw = STROKE.unit) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke, lw = STROKE.unit, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function ring(ctx, x, y, r, color, lw, dash) {
  if (dash) ctx.setLineDash(dash);
  circle(ctx, x, y, r, null, color, lw);
  if (dash) ctx.setLineDash([]);
}

export function line(ctx, ax, ay, bx, by, width, color) {
  ctx.lineCap = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}

// Closed path through `pts` ([x, y] pairs) with corners rounded by `r`.
export function roundPoly(pts, r, path = new Path2D()) {
  const n = pts.length, last = pts[n - 1];
  path.moveTo((last[0] + pts[0][0]) / 2, (last[1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    path.arcTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, r);
  }
  path.closePath();
  return path;
}

export const roundRect = (x, y, w, h, r) => roundPoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Math.min(r, w / 2, h / 2));

export function ngon(x, y, radius, sides, rot) {
  const pts = [];
  for (let i = 0; i < sides; i++) pts.push([x + Math.cos(rot + i * TAU / sides) * radius, y + Math.sin(rot + i * TAU / sides) * radius]);
  return pts;
}

// Points given in units of `r`, facing +x, turned to `face`.
export function local(x, y, r, face, pts) {
  const c = Math.cos(face) * r, s = Math.sin(face) * r;
  return pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
}

// Extruded miniature: the side wall hangs `depth` below the top face.
export function solid(ctx, path, top, side, depth, ink = INK) {
  ctx.lineJoin = 'round';
  ctx.save();
  ctx.translate(0, depth);
  if (ink) { ctx.lineWidth = STROKE.unit * 2; ctx.strokeStyle = ink; ctx.stroke(path); }
  ctx.fillStyle = side;
  ctx.fill(path);
  ctx.translate(0, -depth / 2);
  ctx.fill(path);
  ctx.restore();
  ctx.fillStyle = top; ctx.fill(path);
  if (ink) { ctx.lineWidth = STROKE.unit; ctx.strokeStyle = ink; ctx.stroke(path); }
}

export function castShadow(ctx, x, y, rx, ry, color = SHADOW.fill) {
  ellipse(ctx, x + SHADOW.dx, y + SHADOW.dy, rx, ry, color);
}

// Sunlit crescent on the upper-left of a round form.
export function rimLight(ctx, x, y, r, width = 3, color = LIGHT.rim) {
  ctx.lineCap = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.02, Math.PI * 1.55); ctx.stroke();
}

export function glow(ctx, x, y, r, rgb, strength = 1) {
  for (let i = 3; i > 0; i--) circle(ctx, x, y, r * (0.45 + i * 0.28), `rgba(${rgb},${0.11 * strength})`);
}

export const hpColor = frac => (frac > 0.5 ? BAR.good : frac > 0.25 ? BAR.mid : BAR.low);

// Dark rounded track with a fill; (x, y) is the top-left of the fill.
export function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = TRACK; ctx.fill(roundRect(x - 2.5, y - 2.5, w + 5, h + 5, (h + 5) / 2));
  if (frac <= 0) return;
  const fw = Math.max(h, w * Math.min(1, frac));
  ctx.fillStyle = color; ctx.fill(roundRect(x, y, fw, h, h / 2));
  ctx.fillStyle = LIGHT.soft; ctx.fill(roundRect(x + 1, y + 1, fw - 2, h * 0.35, h * 0.2));
}
