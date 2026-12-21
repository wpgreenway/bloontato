// Arena props & effects: HQ core, portal, build pads, evolving turrets, mortar shells, ability FX.
import { OUT, body, circle } from './sprites.js?v=mxwswkkm';

export function drawCore(ctx, c, t) {
  ctx.save(); ctx.translate(c.x, c.y);
  ctx.beginPath(); ctx.rect(-36, -44, 72, 88); body(ctx, '#4a5568', 4);
  const glow = 0.6 + Math.sin(t * 4) * 0.2, f = c.hp / c.maxHp;
  ctx.globalAlpha = glow; circle(ctx, 0, 0, 26 * (0.4 + 0.6 * f), f > 0.3 ? '#39f5ff' : '#ff6b6b');
  ctx.restore();
}

export function drawPortal(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(0, 0, 34 - i * 8, 52 - i * 12, t * (i % 2 ? 1 : -1), 0, 7);
    body(ctx, ['#6a0dad', '#a64dff', '#e0b3ff'][i], 3);
  }
  ctx.restore();
}

// ---- Build pads, turrets & effects (Phase 2) ----
export function drawPad(ctx, p, r, t, open, selected) {
  ctx.save(); ctx.translate(p.x, p.y);
  if (open || selected) {
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 4);
    circle(ctx, 0, 0, r + 12, '#fff3a8'); ctx.globalAlpha = 1;
  }
  circle(ctx, 0, 0, r, selected ? '#fff3a8' : '#ffe27a');
  ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(0, 0, r - 7, 0, 7); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  if (open) {
    ctx.fillStyle = OUT; ctx.fillRect(-9, -3, 18, 6); ctx.fillRect(-3, -9, 6, 18);
  }
  ctx.restore();
}

// Turrets evolve: Lv1 small & plain -> Lv2 armored/extra parts -> Lv3 gold-trimmed, bigger, glowing
const RIM = ['#6b7280', '#c7ced6', '#ffd23f'];
export function drawTurret(ctx, x, y, tu, t) {
  const lv = tu.lv;
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 4, 21 + lv, RIM[lv - 1]);
  circle(ctx, 0, 4, 14 + lv, '#4b5563');
  if (lv === 3) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 5); circle(ctx, 0, 0, 36, '#fff3a8'); ctx.globalAlpha = 1; }
  if (tu.type === 'zap') {  // copper coil tower: 1 coil -> 2 coils + prongs -> 3 coils + arcing crown
    for (let k = 0; k < lv; k++) { ctx.beginPath(); ctx.ellipse(0, 4 - k * 10, 15 - k * 2, 6, 0, 0, 7); body(ctx, lv === 3 ? '#e8a24a' : '#d98b3a', 3); }
    if (lv >= 2) for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 12, 2); ctx.lineTo(d * 20, -14); ctx.lineTo(d * 14, -14); ctx.closePath(); body(ctx, '#9aa7b5', 2); }
    const f = 0.7 + 0.3 * Math.sin(t * 20), oy = -6 - lv * 10;
    circle(ctx, 0, oy, 5 + lv * 2 * f, '#fff27a');
    if (lv === 3) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(Math.cos(a) * 18, oy + Math.sin(a) * 18); ctx.stroke(); } }
  } else if (tu.type === 'frost') {  // ice: lone crystal -> cluster of 3 -> big crystal ringed by shards + sparkles
    const sp = lv === 1 ? [[0, 0.8]] : lv === 2 ? [[0, 1], [-12, 0.65], [12, 0.65]] : [[-17, 0.55], [17, 0.55], [-8, 0.8], [8, 0.8], [0, 1.25]];
    for (const [dx, k] of sp) {
      ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx - 9 * k, -4); ctx.lineTo(dx, -30 * k - 4); ctx.lineTo(dx + 9 * k, -4); ctx.closePath();
      body(ctx, lv === 3 ? '#b8f0ff' : '#8fe3ff', 3);
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-2, -14, 3, 8);
    if (lv === 3) { ctx.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; ctx.fillRect(Math.cos(a) * 28 - 2, Math.sin(a) * 18 - 14, 4, 4); } }
  } else {  // mortar: short barrel -> banded longer barrel -> twin barrels + star badge
    circle(ctx, 0, 2, 14 + lv, '#7a4a2b');
    ctx.rotate(tu.aim || 0);
    const L = 22 + lv * 6, off = lv === 3 ? [-8, 8] : [0];
    for (const o of off) {
      ctx.beginPath(); ctx.rect(0, o - 6 - lv, L, 12 + lv * 2 - (lv === 3 ? 3 : 0)); body(ctx, lv === 1 ? '#4b5563' : '#2f333c', 3);
      if (lv >= 2) { ctx.beginPath(); ctx.rect(L * 0.45, o - 8 - lv, 5, 16 + lv * 2 - (lv === 3 ? 3 : 0)); body(ctx, '#ffd23f', 2); }
      ctx.beginPath(); ctx.rect(L - 2, o - 8 - lv, 7, 16 + lv * 2 - (lv === 3 ? 3 : 0)); body(ctx, '#ff8a3d', 3);
    }
    ctx.rotate(-(tu.aim || 0));
    if (lv === 3) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, a = k * 0.628 - 1.57; ctx.lineTo(Math.cos(a) * r, 2 + Math.sin(a) * r); } ctx.closePath(); body(ctx, '#ffd23f', 2); }
  }
  for (let k = 0; k < lv; k++) circle(ctx, (k - (lv - 1) / 2) * 11, 26, 4, '#ffd23f');
  ctx.restore();
}

export function drawShell(ctx, sh) {
  const k = Math.min(1, sh.t / sh.dur), x = sh.sx + (sh.tx - sh.sx) * k, y = sh.sy + (sh.ty - sh.sy) * k;
  ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(x, y, 8, 4, 0, 0, 7); ctx.fillStyle = OUT; ctx.fill(); ctx.globalAlpha = 1;
  circle(ctx, x, y - Math.sin(Math.PI * k) * 80, 8, '#2d2f36');
}

export function drawFx(ctx, f) {
  const a = Math.max(0, f.t / f.max), prog = 1 - a;
  ctx.save();
  if (f.kind === 'zap') {
    ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(f.x, f.y);
    const n = 4, nx = -(f.y2 - f.y), ny = f.x2 - f.x, nl = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < n; i++) {
      const u = i / n, j = ((i * 37 + Math.floor(f.t * 100)) % 11 - 5) * 1.6;
      ctx.lineTo(f.x + (f.x2 - f.x) * u + nx / nl * j, f.y + (f.y2 - f.y) * u + ny / nl * j);
    }
    ctx.lineTo(f.x2, f.y2); ctx.stroke();
  } else if (f.kind === 'frost') {
    ctx.globalAlpha = a * 0.5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * prog, 0, 7);
    ctx.fillStyle = '#bff0ff'; ctx.fill();
    ctx.globalAlpha = a; ctx.lineWidth = 5; ctx.strokeStyle = '#4fc3f7'; ctx.stroke();
  } else if (f.kind === 'beam') {  // Freeze Beam ray
    ctx.lineCap = 'round'; ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2);
    ctx.strokeStyle = '#111'; ctx.lineWidth = f.w * 2 + 6; ctx.stroke();
    ctx.strokeStyle = '#7fdcff'; ctx.lineWidth = f.w * 2; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = f.w * 0.7; ctx.stroke();
  } else if (f.kind === 'sonic') {  // Sonic Boom expanding ring
    const r = f.r * (0.2 + 0.8 * prog);
    ctx.globalAlpha = a * 0.2; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
  } else {  // Boom Mortar AoE blast ring
    const r = f.r * (0.35 + 0.65 * prog);
    ctx.globalAlpha = a * 0.55; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.fillStyle = '#ffb347'; ctx.fill();
    ctx.globalAlpha = a; ctx.lineWidth = 6; ctx.strokeStyle = '#ff5722'; ctx.stroke();
  }
  ctx.restore();
}
