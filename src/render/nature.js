// Pines and shrubs for the baked terrain. Corners only: enemies never spawn within 90 of a corner.
import { NATURE, SHADOW } from './theme.js?v=mxysbsau';
import { circle, ellipse, rimLight, roundPoly, solid } from './shapes.js?v=mxysbsau';

function pine(ctx, x, y, s) {
  ellipse(ctx, x + 11 * s, y + 9 * s, 19 * s, 10 * s, SHADOW.fill);
  ctx.fillStyle = NATURE.trunk; ctx.fillRect(x - 3 * s, y - 2 * s, 6 * s, 10 * s);
  [[18, 0], [14.5, -11], [10.5, -21]].forEach(([w, up], i) => {
    const b = y + up * s, tier = roundPoly([[x, b - 21 * s], [x + w * s, b + 1 * s], [x, b + 6 * s], [x - w * s, b + 1 * s]], 6 * s);
    solid(ctx, tier, NATURE.pine[i], NATURE.pineShade, 3 * s, null);
    ctx.save(); ctx.clip(tier);
    ellipse(ctx, x - w * s * 0.55, b - 7 * s, w * s * 0.5, 13 * s, NATURE.pineLit);
    ctx.restore();
  });
}

function shrub(ctx, x, y, r) {
  ellipse(ctx, x + 6, y + 6, r * 1.25, r * 0.7, SHADOW.fill);
  for (const [dx, dy, k] of [[-0.6, 0.15, 0.75], [0.65, 0.2, 0.7], [0, -0.2, 1]]) {
    circle(ctx, x + dx * r, y + dy * r + 3, r * k, NATURE.shrubShade);
    circle(ctx, x + dx * r, y + dy * r, r * k, NATURE.shrub);
    rimLight(ctx, x + dx * r, y + dy * r, r * k * 0.65, 3, NATURE.shrubLit);
  }
}

// Offsets from a corner, inward (x, y). Listed back to front.
const GROVE = [['pine', 44, 46, 1], ['pine', 80, 40, 0.75], ['shrub', 114, 32, 9], ['pine', 40, 82, 0.8], ['shrub', 70, 70, 10], ['shrub', 34, 118, 8]];

export function drawCornerGroves(ctx) {
  for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [1200, 0, -1, 1], [0, 682, 1, -1], [1200, 682, -1, -1]]) {
    const items = GROVE.map(([kind, x, y, s]) => ({ kind, x: cx + sx * x, y: cy + sy * y, s }));
    items.sort((a, b) => a.y - b.y);
    for (const i of items) (i.kind === 'pine' ? pine : shrub)(ctx, i.x, i.kind === 'pine' && i.y < 120 ? i.y + 8 : i.y, i.s);
  }
}
