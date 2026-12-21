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
  if (e.type === 'bug') {
    ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 7, 4); ctx.lineTo(s * 13, 12 + wob * s); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); body(ctx, fill);
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
    circle(ctx, 8, -6, 4, '#fff'); circle(ctx, 9, -6, 1.5, OUT);
  } else {
    ctx.beginPath(); ctx.ellipse(0, 6 + wob, 12, 11, 0, 0, 7); body(ctx, '#8d6e3f');
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-24, -14); ctx.lineTo(-10, -12); ctx.closePath(); body(ctx, fill, 2);
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(24, -14); ctx.lineTo(10, -12); ctx.closePath(); body(ctx, fill, 2);
    circle(ctx, 0, -4, 14, fill);
    circle(ctx, -5, -6, 3, '#fff'); circle(ctx, 5, -6, 3, '#fff');
    ctx.beginPath(); ctx.arc(0, -1, 6, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.restore();
}

export function drawShot(ctx, p) {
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
