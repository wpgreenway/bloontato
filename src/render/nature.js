// Pines and shrubs for the baked terrain, kept clear of the lanes, the court and the tower spots.
import { MAP } from '../data/maps.js?v=my07w11l';
import { project } from '../core/lanes.js?v=my07w11l';
import { NATURE, SHADOW } from './theme.js?v=my07w11l';
import { circle, ellipse, rimLight, roundPoly, solid } from './shapes.js?v=my07w11l';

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

// Clumps of pines and shrubs scattered over the open ground. `rand` is seeded, so the map always looks the same.
function open(x, y) {
  return MAP.lanes.every((_, i) => project(i, { x, y }).d > MAP.laneHalf + 34)
    && MAP.pads.every(p => Math.hypot(p.x - x, p.y - y) > 66)
    && Math.hypot(MAP.base.x - x, MAP.base.y - y) > MAP.court + 40;
}

export function drawGroves(ctx, rand) {
  const { w, h } = MAP.size, items = [];
  for (let n = 0; n < 130; n++) {
    const x = 40 + rand() * (w - 80), y = 40 + rand() * (h - 100), big = rand() < 0.45;
    for (let k = 0; k < (big ? 3 : 2); k++) {
      const px = x + rand() * 70 - 35, py = y + rand() * 44 - 22;
      if (px < 30 || px > w - 30 || py < 40 || py > h - 55 || !open(px, py)) continue;
      items.push(big && k < 2 ? { draw: pine, x: px, y: py, s: 0.7 + rand() * 0.35 } : { draw: shrub, x: px, y: py, s: 7 + rand() * 4 });
    }
  }
  items.sort((a, b) => a.y - b.y);
  for (const i of items) i.draw(ctx, i.x, i.y, i.s);
}
