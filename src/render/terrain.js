// The static island, baked once per canvas size / DPR. Only the foam pulse is drawn every frame.
import { ARENA } from '../data/config.js?v=mxzd4a5w';
import { MAP } from '../data/maps.js?v=mxzd4a5w';
import { COURT, DEPTH, INK, LAND, PATH, LIGHT, ROCK, SHADOW, WATER } from './theme.js?v=mxzd4a5w';
import { circle, ellipse, line, roundPoly, roundRect, TAU } from './shapes.js?v=mxzd4a5w';
import { drawGroves } from './nature.js?v=mxzd4a5w';

const MARGIN = 70;          // world units of sea baked round the arena
const MAX_PIXELS = 7e6;     // keeps the bitmap well inside iOS Safari's canvas limit
const BUILD_SCALE = 0.85;   // the Base tab may zoom past the combat scale
const COAST = { l: 14, t: 13, r: ARENA.w - 14, b: ARENA.h - 33, corner: 62 };
// an octagon round the walkable court, kept inside the coast on the east
const COURT_PTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i + 0.5) * Math.PI / 4, r = MAP.court * 1.05;
  return [Math.min(COAST.r - 16, MAP.base.x + Math.cos(a) * r), MAP.base.y + Math.sin(a) * r];
});

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Wobbly rounded rectangle, clockwise from the top-left corner.
function coastPoints() {
  const { l, t, r, b, corner } = COAST, pts = [];
  const wob = i => Math.sin(i * 2.3) * 3.5 + Math.sin(i * 0.9 + 1) * 2.5;
  let n = 0;
  const side = (x0, y0, x1, y1, steps, nx, ny) => {
    for (let i = 0; i <= steps; i++, n++) {
      const k = i / steps;
      pts.push([x0 + (x1 - x0) * k + nx * wob(n), y0 + (y1 - y0) * k + ny * wob(n)]);
    }
  };
  const bend = (cx, cy, from) => {
    for (let i = 1; i < 4; i++) {
      const a = from + i * Math.PI / 8;
      pts.push([cx + Math.cos(a) * corner, cy + Math.sin(a) * corner]);
    }
  };
  const across = Math.round((r - l) / 58), down = Math.round((b - t) / 58);
  side(l + corner, t, r - corner, t, across, 0, 1);  bend(r - corner, t + corner, -Math.PI / 2);
  side(r, t + corner, r, b - corner, down, 1, 0);  bend(r - corner, b - corner, 0);
  side(r - corner, b, l + corner, b, across, 0, 1);  bend(l + corner, b - corner, Math.PI / 2);
  side(l, b - corner, l, t + corner, down, 1, 0);  bend(l + corner, t + corner, Math.PI);
  return pts;
}

const COAST_PTS = coastPoints();
const LAND_PATH = roundPoly(COAST_PTS, 30);
// silhouette including the cliff: where the sea actually meets the island
// how much bigger than one screen's worth of ground the map is
const SPREAD = ARENA.w * ARENA.h / (1200 * 700);
const SHORE_PATH = roundPoly(COAST_PTS.map(([x, y]) => [x, y > COAST.b - COAST.corner ? y + DEPTH.cliff : y]), 30);

function strokePath(ctx, path, width, color) {
  ctx.lineJoin = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(path);
}

function sea(ctx, rand) {
  ctx.fillStyle = WATER.deep;
  ctx.fillRect(-MARGIN, -MARGIN, ARENA.w + MARGIN * 2, ARENA.h + MARGIN * 2);
  strokePath(ctx, SHORE_PATH, 100, WATER.mid);
  strokePath(ctx, SHORE_PATH, 46, WATER.shallow);
  for (let i = 0; i < 90 * SPREAD; i++) {  // glints in the open water
    const x = -MARGIN + rand() * (ARENA.w + MARGIN * 2), y = rand() < 0.5 ? -MARGIN + rand() * 50 : ARENA.h + 18 + rand() * 45;
    line(ctx, x, y, x + 8 + rand() * 14, y, 2, 'rgba(226,250,250,0.22)');
  }
  strokePath(ctx, SHORE_PATH, 13, WATER.foam);
}

function cliff(ctx, rand) {
  const h = DEPTH.cliff;
  ctx.save(); ctx.translate(0, h); ctx.fillStyle = ROCK.dark; ctx.fill(LAND_PATH); ctx.restore();
  const shades = [ROCK.light, ROCK.mid, ROCK.dark];
  for (let i = 0; i < COAST_PTS.length; i++) {
    const a = COAST_PTS[i], b = COAST_PTS[(i + 1) % COAST_PTS.length];
    if (Math.min(a[1], b[1]) < COAST.b - COAST.corner) continue;
    const split = 0.3 + rand() * 0.4, mx = a[0] + (b[0] - a[0]) * split, my = a[1] + (b[1] - a[1]) * split;
    const facet = (p, q, color) => {
      ctx.fillStyle = color; ctx.beginPath();
      ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0] - 3, q[1] + h - rand() * 4); ctx.lineTo(p[0] + 2, p[1] + h - rand() * 4);
      ctx.fill();
    };
    facet(a, [mx, my], shades[i % 3]);
    facet([mx, my], b, shades[(i + 1) % 3]);
    line(ctx, mx, my + 3, mx - 3, my + h - 5, 1.2, 'rgba(255,250,230,0.16)');
  }
}

function meadow(ctx, rand) {
  ctx.fillStyle = LAND.grass; ctx.fill(LAND_PATH);
  ctx.save(); ctx.clip(LAND_PATH);
  for (let i = 0; i < 46 * SPREAD; i++) {  // soft sunlit patches and shade bands
    const x = rand() * ARENA.w, y = rand() * ARENA.h, rx = 50 + rand() * 90, ry = rx * (0.35 + rand() * 0.3);
    const color = i % 5 < 3 ? LAND.sun : LAND.shade, rot = rand() * 0.6 - 0.3;
    ctx.globalAlpha = 0.45; ellipse(ctx, x, y, rx, ry, color, null, 0, rot);
    ctx.globalAlpha = 0.6; ellipse(ctx, x - 4, y - 3, rx * 0.65, ry * 0.65, color, null, 0, rot);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 3200 * SPREAD; i++) {
    ctx.fillStyle = i % 2 ? LAND.grainDark : LAND.grainLit;
    ctx.fillRect(rand() * ARENA.w, rand() * ARENA.h, 2.2, 2.2);
  }
  for (let i = 0; i < 150 * SPREAD; i++) {  // two-blade tufts
    const x = 24 + rand() * (ARENA.w - 48), y = 24 + rand() * (COAST.b - 44);
    line(ctx, x, y + 3, x - 4, y - 3, 2, LAND.tuft);
    line(ctx, x, y + 3, x + 4, y - 5, 2, LAND.tuftLit);
  }
  for (let i = 0; i < 22 * SPREAD; i++) {
    const x = 40 + rand() * (ARENA.w - 80), y = 36 + rand() * (COAST.b - 70);
    for (let k = 0; k < 3; k++) {
      const fx = x + rand() * 18 - 9, fy = y + rand() * 12 - 6;
      circle(ctx, fx, fy, 2.4, LAND.flower);
      circle(ctx, fx, fy, 0.9, LAND.flowerHeart);
    }
  }
  // overhanging lip and sunlit upper rim
  ctx.save(); ctx.translate(0, -2); strokePath(ctx, LAND_PATH, 11, LAND.lipShade); ctx.restore();
  ctx.save(); ctx.translate(0, -5); strokePath(ctx, LAND_PATH, 9, LAND.lip); ctx.restore();
  ctx.save(); ctx.translate(3, 4); strokePath(ctx, LAND_PATH, 4, LIGHT.rim); ctx.restore();
  ctx.restore();
}

// Trodden dirt tracks: exactly as wide as the walkable lanes, so what you see is where they can go.
function lanes(ctx, rand) {
  const path = new Path2D(), width = MAP.laneHalf * 2;
  for (const { points } of MAP.lanes) {
    const [a, b] = points, k = MARGIN / Math.hypot(b.x - a.x, b.y - a.y);  // run on past the shore
    path.moveTo(a.x - (b.x - a.x) * k, a.y - (b.y - a.y) * k);
    for (const q of points.slice(1)) path.lineTo(q.x, q.y);
  }
  ctx.save(); ctx.clip(LAND_PATH);
  ctx.lineCap = 'round';
  strokePath(ctx, path, width + 14, PATH.verge);
  strokePath(ctx, path, width + 3, PATH.edge);
  strokePath(ctx, path, width - 8, PATH.dirt);
  strokePath(ctx, path, width * 0.45, PATH.worn);
  for (const { points } of MAP.lanes) for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], len = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    for (let n = 0; n < len / 9; n++) {  // pebbles and grit
      const k = rand(), off = (rand() * 2 - 1) * (MAP.laneHalf - 8);
      circle(ctx, a.x + (b.x - a.x) * k + nx * off, a.y + (b.y - a.y) * k + ny * off, 1 + rand() * 2.2, n % 2 ? PATH.grit : PATH.pebble);
    }
  }
  ctx.restore();
}

function courtyard(ctx, rand) {
  const plaza = roundPoly(COURT_PTS, 16), d = DEPTH.court;
  const xs = COURT_PTS.map(c => c[0]), ys = COURT_PTS.map(c => c[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save(); ctx.translate(SHADOW.dx + 2, d + 4); ctx.fillStyle = SHADOW.fill; ctx.fill(plaza); ctx.restore();
  ctx.save(); ctx.translate(0, d); ctx.fillStyle = COURT.lipDark; ctx.fill(plaza);
  ctx.translate(0, -d / 2); ctx.fillStyle = COURT.lip; ctx.fill(plaza); ctx.restore();
  ctx.fillStyle = COURT.mortar; ctx.fill(plaza);
  ctx.save(); ctx.clip(plaza);
  const rowH = 43;
  for (let y = y0; y < y1; y += rowH) {
    for (let x = x0 - rand() * 50; x < x1;) {
      const w = 48 + rand() * 40;
      ctx.fillStyle = COURT.stones[Math.floor(rand() * 3)];
      ctx.fill(roundRect(x + 1.5, y + 1.5, w - 3, rowH - 3, 9));
      line(ctx, x + 9, y + 4.5, x + w * 0.6, y + 4.5, 2, LIGHT.soft);
      if (rand() < 0.18) circle(ctx, x + 8 + rand() * (w - 16), y + 10 + rand() * 22, 1.6, COURT.mortar);
      x += w;
    }
  }
  for (const [x, y] of COURT_PTS) {  // moss in the outer corners
    const inX = x + (MAP.base.x - x) * 0.05, inY = y + (MAP.base.y - y) * 0.05;
    for (let i = 0; i < 16; i++) circle(ctx, inX + rand() * 34 - 17, inY + rand() * 26 - 13, 1 + rand() * 2.6, COURT.moss);
  }
  ctx.translate(2, 3); strokePath(ctx, plaza, 4, COURT.rim);
  ctx.restore();
  ctx.globalAlpha = 0.25; strokePath(ctx, plaza, 1.5, INK); ctx.globalAlpha = 1;
}

export function createTerrain() {
  const canvas = document.createElement('canvas');
  let key = '';

  function bake(res) {
    const w = ARENA.w + MARGIN * 2, h = ARENA.h + MARGIN * 2;
    canvas.width = Math.ceil(w * res); canvas.height = Math.ceil(h * res);
    const ctx = canvas.getContext('2d'), rand = seeded(20261222);
    ctx.setTransform(res, 0, 0, res, MARGIN * res, MARGIN * res);
    sea(ctx, rand);
    cliff(ctx, rand);
    meadow(ctx, rand);
    lanes(ctx, rand);
    courtyard(ctx, rand);
    drawGroves(ctx, rand);
  }

  return {
    // `ctx` is already in world coordinates
    draw(ctx, view, t) {
      const k = `${view.W}x${view.H}@${view.dpr}`;
      if (k !== key) {
        key = k;
        const area = (ARENA.w + MARGIN * 2) * (ARENA.h + MARGIN * 2);
        bake(Math.min(view.dpr * Math.max(view.combatScale, BUILD_SCALE), Math.sqrt(MAX_PIXELS / area)));
      }
      ctx.drawImage(canvas, -MARGIN, -MARGIN, ARENA.w + MARGIN * 2, ARENA.h + MARGIN * 2);
      const wave = (t * 0.35) % 1;  // one soft ripple drifting out from the shore
      ctx.save();
      ctx.translate(ARENA.w / 2, ARENA.h / 2);
      ctx.scale(1 + wave * 0.018, 1 + wave * 0.03);
      ctx.translate(-ARENA.w / 2, -ARENA.h / 2);
      ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(${WATER.pulse},${0.4 * Math.sin(wave * TAU / 2)})`;
      if (wave > 0.3) ctx.stroke(SHORE_PATH);
      ctx.restore();
    },
  };
}
