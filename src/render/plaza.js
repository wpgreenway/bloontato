// Phase 5 plaza visuals: lanes + courtyard, comic cover props with drop shadows, and Prep Phase warning arrows.
import { LANES, LANE_KEYS, ROAD_WIDTH, PLAZA, CORE, COVER, ARENA } from '../data/config.js?v=mxxdf8wm';
import { OUT, body, circle } from './sprites.js?v=mxxdf8wm';
import { drawPortal } from './props.js?v=mxxdf8wm';

export function drawPlaza(ctx, t) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const k of LANE_KEYS) { ctx.moveTo(LANES[k][0].x, LANES[k][0].y); ctx.lineTo(CORE.x, CORE.y); }
  ctx.strokeStyle = OUT; ctx.lineWidth = ROAD_WIDTH + 10; ctx.stroke();
  ctx.strokeStyle = '#8c8f9a'; ctx.lineWidth = ROAD_WIDTH; ctx.stroke();
  ctx.setLineDash([22, 22]); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
  // bright courtyard disc: outlined rim, paving ring, inner dashed ring
  ctx.beginPath(); ctx.arc(CORE.x, CORE.y, PLAZA.r, 0, 7); body(ctx, '#e9dfc4', 5);
  ctx.beginPath(); ctx.arc(CORE.x, CORE.y, PLAZA.r - 22, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#cdbf9c'; ctx.stroke();
  ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.arc(CORE.x, CORE.y, 96, 0, 7); ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#d6c9a6';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.PI / 12; ctx.fillRect(CORE.x + Math.cos(a) * (PLAZA.r - 11) - 5, CORE.y + Math.sin(a) * (PLAZA.r - 11) - 5, 10, 10); }
  for (const k of LANE_KEYS) {  // lane portals at the arena edge
    ctx.save(); ctx.translate(LANES[k][0].x, LANES[k][0].y); ctx.scale(0.7, 0.7); drawPortal(ctx, 0, 0, t); ctx.restore();
  }
}

export function drawCover(ctx) {
  for (const p of COVER) {
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.globalAlpha = 0.28; ctx.fillStyle = OUT; ctx.beginPath();  // drop shadow
    if (p.w) ctx.rect(-p.w / 2 + 6, -p.h / 2 + 9, p.w, p.h); else ctx.ellipse(6, p.r * 0.55 + 4, p.r * 1.05, p.r * 0.6, 0, 0, 7);
    ctx.fill(); ctx.globalAlpha = 1;
    if (p.kind === 'planter') {  // brown tub with a leafy bush
      circle(ctx, 0, 0, p.r, '#b5651d'); circle(ctx, 0, 0, p.r - 6, '#7a4a2b');
      for (const [x, y, r] of [[-8, 4, 12], [8, 4, 12], [0, -7, 13]]) circle(ctx, x, y, r, '#3fae4c');
      circle(ctx, 4, -9, 3, '#ff6b9a'); circle(ctx, -9, 2, 3, '#ffd23f');
    } else if (p.kind === 'bollard') {  // steel post, yellow band, shiny cap
      circle(ctx, 0, 0, p.r, '#9aa7b5'); circle(ctx, 0, 0, p.r * 0.6, '#ffd23f'); circle(ctx, -3, -3, p.r * 0.22, '#fff');
    } else {  // barrier: red & white striped jersey block
      ctx.beginPath(); ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h); body(ctx, '#fff', 4);
      ctx.save(); ctx.clip(); ctx.fillStyle = '#e63946';
      for (let x = -p.w / 2 - 10; x < p.w / 2; x += 28) { ctx.beginPath(); ctx.moveTo(x, p.h / 2); ctx.lineTo(x + 14, p.h / 2); ctx.lineTo(x + 24, -p.h / 2); ctx.lineTo(x + 10, -p.h / 2); ctx.fill(); }
      ctx.restore(); ctx.beginPath(); ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    }
    ctx.restore();
  }
}

// Gentle pulsing arrows pointing inward from the sides the next wave spawns on; 'edge' adds small corner arrows.
const ARROWS = { N: [600, 118, 0, 1], E: [1148, 350, -1, 0], S: [600, 640, 0, -1], W: [52, 350, 1, 0] };
function arrow(ctx, x, y, dx, dy, k, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(4, -12); ctx.lineTo(4, -22); ctx.lineTo(24, 0); ctx.lineTo(4, 22); ctx.lineTo(4, 12); ctx.lineTo(-14, 12);
  ctx.closePath(); body(ctx, fill, 4); ctx.restore();
}
export function drawWarnings(ctx, warn, t) {
  if (!warn) return;
  const pulse = 1 + Math.sin(t * 5) * 0.12, nudge = Math.sin(t * 5) * 6;
  ctx.globalAlpha = 0.85 + Math.sin(t * 5) * 0.1;
  for (const k of LANE_KEYS) if (warn[k]) { const [x, y, dx, dy] = ARROWS[k]; arrow(ctx, x + dx * nudge, y + dy * nudge, dx, dy, 1.2 * pulse, '#ff5a3c'); }
  if (warn.edge) {
    const m = 70, w = ARENA.w, h = ARENA.h;
    for (const [x, y, dx, dy] of [[m, m + 40, 1, 1], [w - m, m + 40, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]])
      arrow(ctx, x + dx * nudge * 0.7, y + dy * nudge * 0.7, dx, dy, 0.8 * pulse, '#ffb02e');
  }
  ctx.globalAlpha = 1;
}
