// Outposts, the lane preview over them, and tar puddles. Ground art is drawn under the enemies.
import { OUTPOST } from '../data/defenses.js?v=my07w11l';
import { SPOTS, standing } from '../core/outposts.js?v=my07w11l';
import { lanePreview } from '../core/spawner.js?v=my07w11l';
import { enemyShape } from './enemies.js?v=my07w11l';
import { BAR, BARRIER, BUILD, CREAM, INK, KEEP, MASONRY, TAR, TRACK } from './theme.js?v=my07w11l';
import { bar, castShadow, circle, ellipse, line, ring, roundPoly, solid, ngon } from './shapes.js?v=my07w11l';

// A small timber watch-house with a flag.
function house(ctx, s, hurt) {
  castShadow(ctx, s.x, s.y, OUTPOST.r + 4, OUTPOST.r);
  solid(ctx, roundPoly(ngon(s.x, s.y - 4, OUTPOST.r, 8, Math.PI / 8), 5), MASONRY.top, MASONRY.side, 9);
  solid(ctx, roundPoly(ngon(s.x, s.y - 12, OUTPOST.r - 9, 4, Math.PI / 4), 3), hurt ? KEEP.hurtRoof : KEEP.roof, hurt ? KEEP.hurtRoofShade : KEEP.roofShade, 6);
  line(ctx, s.x, s.y - 14, s.x, s.y - 52, 4, INK);
  solid(ctx, roundPoly([[s.x + 2, s.y - 52], [s.x + 28, s.y - 45], [s.x + 2, s.y - 36]], 2), BUILD.brassLit, BUILD.brass, 3);
}

function rubble(ctx, s, showSpot) {
  for (const [u, v, r] of [[-16, 6, 12], [8, -8, 10], [14, 12, 9], [-4, -2, 8], [-18, -12, 6]]) circle(ctx, s.x + u, s.y + v, r, MASONRY.side, INK, 1.2);
  line(ctx, s.x - 14, s.y + 16, s.x + 18, s.y - 4, 6, BARRIER.woodSide);
  if (showSpot) ring(ctx, s.x, s.y, OUTPOST.r + 8, BARRIER.spot, 3.5, [10, 6]);
}

export function drawOutposts(ctx, state, round, build) {
  for (const s of SPOTS) {
    const o = state.outposts[s.id];
    if (!o) { rubble(ctx, s, build); continue; }
    const frac = o.hp / OUTPOST.hp;
    house(ctx, s, o.hitT > 0.75);
    if (frac < 1) bar(ctx, s.x - 34, s.y + OUTPOST.r + 8, 68, 7, frac, frac > 0.5 ? BAR.good : frac > 0.25 ? BAR.mid : BAR.low);
  }
}

// Between rounds: a tag over each lane's outpost with its strength (1-3 pips) and enemy types.
export function drawPreview(ctx, state) {
  lanePreview(state, state.round + 1).forEach((lane, i) => {
    const s = SPOTS.find(o => o.lane === i);
    if (!s || !lane.strength) return;
    const w = Math.max(3, lane.types.length) * 40 + 16, x = s.x - w / 2, y = s.y < 300 ? s.y + 50 : s.y - 160;  // below, on the top lane, clear of the header
    ctx.fillStyle = TRACK; ctx.strokeStyle = CREAM; ctx.lineWidth = 4;
    const tag = roundPoly([[x, y], [x + w, y], [x + w, y + 84], [x, y + 84]], 12);
    ctx.fill(tag); ctx.stroke(tag);
    for (let k = 0; k < 3; k++) circle(ctx, s.x + (k - 1) * 30, y + 22, 11, k < lane.strength ? BAR.low : BAR.empty, CREAM, 2);
    lane.types.forEach((type, k) => {
      const cx = s.x + (k - (lane.types.length - 1) / 2) * 40;
      circle(ctx, cx, y + 58, 18, CREAM, INK, 1.5);
      enemyShape(ctx, type, cx, y + 58, 13, -Math.PI / 2, 1);
    });
  });
}

export function drawPuddles(ctx, state) {
  for (const p of state.puddles) {
    ctx.globalAlpha = Math.min(1, p.t / 0.5) * 0.85;  // fades as it dries
    ellipse(ctx, p.x, p.y, p.r, p.r * 0.86, TAR.body, TAR.edge, 3);
    for (const [u, v, k] of [[-0.6, 0.35, 0.28], [0.65, -0.2, 0.22], [0.15, 0.62, 0.2]]) circle(ctx, p.x + u * p.r, p.y + v * p.r, k * p.r, TAR.body);
    ellipse(ctx, p.x - p.r * 0.35, p.y - p.r * 0.3, p.r * 0.2, p.r * 0.09, TAR.shine);
    ctx.globalAlpha = 1;
  }
}
