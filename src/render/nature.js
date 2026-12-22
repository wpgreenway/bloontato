// Pines and shrubs for the baked terrain, kept clear of the lanes, the court and the tower spots.
import { NATURE, SHADOW } from './theme.js?v=mxzb2s3y';
import { circle, ellipse, rimLight, roundPoly, solid } from './shapes.js?v=mxzb2s3y';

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

// [kind, x, y, scale]: the far corners, then clumps in the gaps between lanes
const SCENERY = [
  ['pine', 1154, 52, 1], ['pine', 1118, 46, 0.75], ['shrub', 1084, 38, 9], ['pine', 1158, 92, 0.8], ['shrub', 1128, 78, 10],
  ['pine', 1154, 636, 1], ['pine', 1116, 644, 0.75], ['shrub', 1082, 650, 9], ['pine', 1158, 594, 0.8], ['shrub', 1128, 606, 10],
  ['pine', 52, 232, 0.85], ['shrub', 88, 236, 10], ['shrub', 130, 224, 8],
  ['pine', 54, 482, 0.85], ['shrub', 92, 486, 10], ['shrub', 140, 470, 8],
  ['shrub', 340, 222, 8], ['shrub', 590, 228, 9], ['shrub', 368, 478, 9], ['shrub', 590, 472, 8], ['shrub', 824, 214, 8], ['shrub', 824, 488, 8],
];

export function drawGroves(ctx) {
  const items = SCENERY.map(([kind, x, y, s]) => ({ kind, x, y, s })).sort((a, b) => a.y - b.y);
  for (const i of items) (i.kind === 'pine' ? pine : shrub)(ctx, i.x, i.y, i.s);
}
