const OUT = '#111';
function body(ctx, fill, w = 3) { ctx.fillStyle = fill; ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.fill(); ctx.stroke(); }
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); body(ctx, fill); }

export function drawHero(ctx, h, t) {
  const bob = h.moving ? Math.sin(t * 16) * 3 : Math.sin(t * 3) * 1.5;
  ctx.save(); ctx.translate(h.x, h.y + bob);
  if (h.koT > 0) { ctx.globalAlpha = 0.55 + Math.sin(t * 12) * 0.2; }
  else if (h.hurtT > 0 && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.45;
  ctx.scale(-h.face, 1);
  const sway = Math.sin(t * (h.moving ? 14 : 4)) * 4;
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-26 - sway, 14); ctx.lineTo(-22 - sway, 20); ctx.lineTo(0, 12); ctx.closePath();
  body(ctx, '#e63946');
  circle(ctx, 0, 0, 18, '#2a7de1');
  circle(ctx, 3, -14, 11, '#ffd9b3');
  ctx.beginPath(); ctx.rect(-8, -20, 22, 8); body(ctx, '#1d3557', 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(2, -18, 5, 4); ctx.fillRect(9, -18, 5, 4);
  ctx.beginPath(); ctx.arc(0, 2, 6, 0, 7); body(ctx, '#ffd23f', 2);
  ctx.restore();
}

export function drawEnemy(ctx, e, def, t) {
  ctx.save(); ctx.translate(e.x, e.y);
  const wob = Math.sin(t * 14 + e.id) * 2;
  const fill = e.flash > 0 ? '#fff' : def.color;
  if (def.boss) { ctx.save(); drawBoss(ctx, e, def, t); ctx.restore(); }
  else if (e.type === 'dragon') drawDragon(ctx, e, def, t, fill);
  else if (e.type === 'bug') {
    ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 7, 4); ctx.lineTo(s * 13, 12 + wob * s); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); body(ctx, fill);
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
    circle(ctx, 8, -6, 4, '#fff'); circle(ctx, 9, -6, 1.5, OUT);
  } else if (e.type === 'bot') {  // Tin Bot: chunky steel square, glowing visor, antenna
    ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, -26); ctx.stroke(); circle(ctx, 0, -27, 4, '#ff5252');
    ctx.beginPath(); ctx.rect(-14, 12, 9, 7 + wob * 0.5); body(ctx, '#5c6773', 2);
    ctx.beginPath(); ctx.rect(5, 12, 9, 7 - wob * 0.5); body(ctx, '#5c6773', 2);
    ctx.beginPath(); ctx.rect(-19, -17, 38, 32); body(ctx, fill, 4);
    ctx.beginPath(); ctx.rect(-12, -9, 24, 9); body(ctx, '#111', 2);
    ctx.fillStyle = '#39f5ff'; ctx.fillRect(-9 + Math.sin(t * 3) * 2, -7, 18, 5);
    ctx.fillStyle = '#6b7785'; for (const x of [-14, 12]) ctx.fillRect(x, 6, 3, 3);
  } else {
    ctx.beginPath(); ctx.ellipse(0, 6 + wob, 12, 11, 0, 0, 7); body(ctx, '#8d6e3f');
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-24, -14); ctx.lineTo(-10, -12); ctx.closePath(); body(ctx, fill, 2);
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(24, -14); ctx.lineTo(10, -12); ctx.closePath(); body(ctx, fill, 2);
    circle(ctx, 0, -4, 14, fill);
    circle(ctx, -5, -6, 3, '#fff'); circle(ctx, 5, -6, 3, '#fff');
    ctx.beginPath(); ctx.arc(0, -1, 6, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  if (e.slowT > 0) {  // chill tint + frost sparkles
    ctx.globalAlpha = 0.45; circle(ctx, 0, 0, def.r + 3, '#8fe3ff'); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; ctx.fillRect(Math.cos(a) * def.r - 2, Math.sin(a) * def.r - 2, 4, 4); }
  }
  ctx.restore();
}

// Mini Drake: winged silhouette hovering over a ground shadow
function drawDragon(ctx, e, def, t, fill) {
  ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(0, 20, 17, 6, 0, 0, 7); ctx.fillStyle = OUT; ctx.fill(); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(0, -14 + Math.sin(t * 3 + e.id) * 3);
  const fl = Math.sin(t * 11 + e.id);
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(d * 6, -4); ctx.lineTo(d * 36, -20 - fl * 11); ctx.lineTo(d * 27, -2 - fl * 5);
    ctx.lineTo(d * 31, 8 - fl * 4); ctx.lineTo(d * 8, 8); ctx.closePath(); body(ctx, e.flash > 0 ? '#fff' : '#ff8a80', 3);
  }
  ctx.beginPath(); ctx.moveTo(-5, 10); ctx.lineTo(0, 26); ctx.lineTo(5, 10); ctx.closePath(); body(ctx, fill, 2);
  ctx.beginPath(); ctx.ellipse(0, 2, 14, 15, 0, 0, 7); body(ctx, fill);
  ctx.beginPath(); ctx.ellipse(0, 8, 8, 8, 0, 0, 7); body(ctx, '#ffcc80', 2);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 8, -12); ctx.lineTo(d * 13, -22); ctx.lineTo(d * 3, -14); ctx.closePath(); body(ctx, '#fff3c4', 2); }
  circle(ctx, -5, -6, 3.5, '#fff'); circle(ctx, 5, -6, 3.5, '#fff'); circle(ctx, -5, -6, 1.4, OUT); circle(ctx, 5, -6, 1.4, OUT);
  ctx.restore();
}

// Super Villains: oversized cape + crown/helm; telegraph ring + "!" before a speed surge, speed lines during it
function drawBoss(ctx, e, def, t) {
  const k = def.r / 34, volt = e.type === 'volt';
  if (e.sg === 1) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 24); circle(ctx, 0, 0, def.r + 14, '#ff3b30'); ctx.globalAlpha = 1;
    ctx.translate(Math.sin(t * 50) * 2, 0);
  }
  ctx.scale(k, k);
  if (e.sg === 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-40, i * 18); ctx.lineTo(-62 - (i & 1) * 10, i * 18); ctx.stroke(); } }
  const fill = e.flash > 0 ? '#fff' : def.color, bob = Math.sin(t * 5 + e.id) * 2;
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-40, 30 + bob); ctx.lineTo(-12, 22); ctx.lineTo(0, 34); ctx.lineTo(12, 22); ctx.lineTo(40, 30 + bob); ctx.lineTo(14, -10); ctx.closePath();
  body(ctx, volt ? '#2a7de1' : '#b3123f', 4);
  circle(ctx, 0, 4, 28, fill);
  if (volt) { ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(-8, 6); ctx.lineTo(0, 6); ctx.lineTo(-5, 20); ctx.lineTo(10, 2); ctx.lineTo(2, 2); ctx.closePath(); body(ctx, '#fff', 2); }
  else { ctx.beginPath(); ctx.rect(-14, 6, 28, 12); body(ctx, '#2d1b4e', 3); ctx.fillStyle = '#ff5252'; for (const x of [-9, -2, 5]) ctx.fillRect(x, 9, 4, 6); }
  circle(ctx, 0, -20, 15, volt ? '#ffd9b3' : '#9ad1a0');
  ctx.beginPath(); ctx.rect(-12, -24, 24, 7); body(ctx, '#111', 2);
  ctx.fillStyle = e.sg === 1 ? '#ff3b30' : '#fff'; ctx.fillRect(-9, -23, 7, 4); ctx.fillRect(2, -23, 7, 4);
  ctx.beginPath();  // crown / spiked helm
  ctx.moveTo(-14, -32); ctx.lineTo(-14, -46); ctx.lineTo(-7, -38); ctx.lineTo(0, -50); ctx.lineTo(7, -38); ctx.lineTo(14, -46); ctx.lineTo(14, -32); ctx.closePath();
  body(ctx, volt ? '#ffd23f' : '#c0c7d1', 3);
  if (e.sg === 1) { ctx.fillStyle = '#ff3b30'; ctx.font = '900 34px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeText('!', 0, -56); ctx.fillText('!', 0, -56); }
}

export function drawShot(ctx, p) {
  if (p.kind === 'shield') {  // spinning comic shield disc
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.x * 0.06 + p.y * 0.06);
    circle(ctx, 0, 0, p.r, '#e63946'); circle(ctx, 0, 0, p.r * 0.62, '#fff'); circle(ctx, 0, 0, p.r * 0.34, '#2a7de1');
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); body(ctx, '#7df9ff', 2);
}

export function drawPickup(ctx, p, t) {
  if (p.kind === 'coin') {
    const w = Math.abs(Math.cos(t * 5 + p.x)) * 8 + 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, w, 9, 0, 0, 7); body(ctx, '#ffd23f', 2);
  } else {
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 10); ctx.lineTo(p.x + 8, p.y); ctx.lineTo(p.x, p.y + 10); ctx.lineTo(p.x - 8, p.y); ctx.closePath();
    body(ctx, '#b983ff', 2);
  }
}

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

export function drawTurret(ctx, x, y, tu, t) {
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 4, 22, '#6b7280');
  const lv = tu.lv;
  if (tu.type === 'zap') {  // stacked copper coil + sparking orb
    for (let k = 0; k < lv; k++) { ctx.beginPath(); ctx.ellipse(0, 4 - k * 9, 14 - k, 6, 0, 0, 7); body(ctx, '#d98b3a', 3); }
    const f = 0.7 + 0.3 * Math.sin(t * 20);
    circle(ctx, 0, -8 - lv * 9, 7 * f + 3, '#fff27a');
  } else if (tu.type === 'frost') {  // ice crystal cluster
    const spikes = [[0, 1.0], [-11, 0.65], [11, 0.65]].slice(0, lv);
    for (const [dx, k] of spikes) {
      ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx - 9 * k, -4); ctx.lineTo(dx, -30 * k - 4); ctx.lineTo(dx + 9 * k, -4); ctx.closePath();
      body(ctx, '#8fe3ff', 3);
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-2, -14, 3, 8);
  } else {  // mortar: dark barrel that tracks its target
    circle(ctx, 0, 2, 15, '#7a4a2b');
    ctx.rotate(tu.aim || 0);
    ctx.beginPath(); ctx.rect(0, -7 - lv, 28 + lv * 3, 14 + lv * 2); body(ctx, '#3b3f4a', 3);
    ctx.beginPath(); ctx.rect(26 + lv * 3, -9 - lv, 7, 18 + lv * 2); body(ctx, '#ff8a3d', 3);
    ctx.rotate(-(tu.aim || 0));
  }
  for (let k = 0; k < lv; k++) circle(ctx, (k - (lv - 1) / 2) * 11, 24, 4, '#ffd23f');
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
