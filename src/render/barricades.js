// Barricades and tar puddles. All drawn on the ground, under the enemies.
import { BARRICADE } from '../data/defenses.js?v=my032gd9';
import { MAP } from '../data/maps.js?v=my032gd9';
import { SPOTS } from '../core/barricades.js?v=my032gd9';
import { BAR, BARRIER, INK, TAR } from './theme.js?v=my032gd9';
import { bar, circle, ellipse, line, ring } from './shapes.js?v=my032gd9';

// A row of crossed wooden stakes on an iron rail, across the lane.
function barricade(ctx, s, frac) {
  const nx = -s.dy, ny = s.dx, half = MAP.laneHalf - 6;
  const at = (across, along) => [s.x + nx * across + s.dx * along, s.y + ny * across + s.dy * along];
  const stroke = (a, b, w, color) => line(ctx, a[0], a[1], b[0], b[1], w, color);
  const deep = BARRICADE.depth / 2;  // churned ground shows how far the slow reaches
  ctx.beginPath();
  for (const [u, v] of [[-half, -deep], [half, -deep], [half, deep], [-half, deep]]) ctx.lineTo(...at(u, v));
  ctx.fillStyle = BARRIER.ground; ctx.fill();
  for (let i = 0; i < 14; i++) circle(ctx, ...at(((i * 37) % 100 / 50 - 1) * (half - 6), ((i * 61) % 100 / 50 - 1) * (deep - 6)), 3.5, BARRIER.ground);
  stroke(at(-half, 4), at(half, 4), 12, 'rgba(31,52,64,0.28)');
  stroke(at(-half, 0), at(half, 0), 9, INK);
  stroke(at(-half, 0), at(half, 0), 6, BARRIER.iron);
  const count = 5, gap = half * 2 / count;
  for (let i = 0; i < count; i++) {
    const mid = -half + gap * (i + 0.5), broken = i / count >= frac;  // stakes snap off as it wears
    const reach = broken ? 9 : BARRICADE.front;
    for (const turn of [-1, 1]) {
      const a = at(mid - turn * gap * 0.4, reach), b = at(mid + turn * gap * 0.4, -reach);
      stroke(a, b, 10, INK);
      stroke(a, b, 7, turn < 0 ? BARRIER.woodSide : BARRIER.wood);
      if (!broken) circle(ctx, b[0], b[1], 3.5, BARRIER.tip, INK, 1);  // points face the oncoming enemies
    }
  }
}

export function drawBarricades(ctx, state, showSpots) {
  for (const s of SPOTS) {
    const b = state.barricades[s.id];
    if (b) {
      const frac = b.hp / BARRICADE.hp;
      barricade(ctx, s, frac);
      if (frac < 1) bar(ctx, s.x - 34, s.y - 44, 68, 7, frac, frac > 0.5 ? BAR.good : frac > 0.25 ? BAR.mid : BAR.low);
    } else if (showSpots) {
      circle(ctx, s.x, s.y, 30, 'rgba(31,52,64,0.3)');
      ring(ctx, s.x, s.y, 30, BARRIER.spot, 3.5, [10, 6]);
      line(ctx, s.x - 12, s.y - 12, s.x + 12, s.y + 12, 6, BARRIER.spot);
      line(ctx, s.x - 12, s.y + 12, s.x + 12, s.y - 12, 6, BARRIER.spot);
    }
  }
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
