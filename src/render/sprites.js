export const OUT = '#111';
export function body(ctx, fill, w = 3) { ctx.fillStyle = fill; ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.fill(); ctx.stroke(); }
export function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); body(ctx, fill); }

const sparkle = (ctx, x, y, r) => {  // 4-point twinkle
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.28, y - r * 0.28); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.28, y + r * 0.28);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.28, y + r * 0.28); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.28, y - r * 0.28); ctx.closePath(); ctx.fill();
};
export { sparkle };

export function drawHero(ctx, h, t) {
  const run = h.moving, bob = run ? Math.sin(t * 16) * 3 : Math.sin(t * 3) * 1.5;
  const sq = run ? 1 + Math.sin(t * 32) * 0.05 : 1 + Math.sin(t * 3) * 0.02;  // squash-stretch bounce
  ctx.save(); ctx.translate(h.x, h.y + bob + 18); ctx.scale(1 / sq, sq); ctx.translate(0, -18);
  if (h.koT > 0) { ctx.globalAlpha = 0.55 + Math.sin(t * 12) * 0.2; }
  else if (h.hurtT > 0 && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.45;
  ctx.scale(h.face, 1);  // art faces +x
  const sway = Math.sin(t * (run ? 14 : 4)) * 4, flap = Math.sin(t * (run ? 20 : 5) + 1) * 3;
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-20 - sway, 2, -28 - sway, 16 + flap);
  ctx.lineTo(-20 - sway * 0.6, 22); ctx.lineTo(-12, 18 - flap); ctx.lineTo(0, 14); ctx.closePath(); body(ctx, '#e63946');
  circle(ctx, 0, 0, 18, '#2a7de1');
  ctx.beginPath(); ctx.arc(0, 2, 7, 0, 7); body(ctx, '#ffd23f', 2);  // chest emblem
  ctx.fillStyle = '#e63946'; sparkle(ctx, 0, 2, 5);
  circle(ctx, 3, -14, 11, '#ffd9b3');
  ctx.beginPath(); ctx.moveTo(-8, -21); ctx.lineTo(14, -21); ctx.lineTo(15, -11); ctx.lineTo(-7, -11); ctx.closePath(); body(ctx, '#1d3557', 2);  // mask
  for (const x of [3, 10]) {  // big comic eyes that look where the hero faces
    ctx.beginPath(); ctx.ellipse(x, -16, 3.6, 4.2, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 1.3, -15.5, 1.9, 0, 7); ctx.fillStyle = OUT; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(7, -9, 3, 0.2, Math.PI - 0.2); ctx.lineWidth = 1.8; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
}

export function drawEnemy(ctx, e, def, t) {
  const hit = Math.min(1, e.flash / 0.1), idle = Math.sin(t * 14 + e.id) * 0.05;
  const sx = 1 + hit * 0.2 - idle, sy = 1 - hit * 0.2 + idle;  // squash on hit, gentle stretch-bounce while walking
  ctx.save(); ctx.translate(e.x, e.y);
  if (e.hx < 0) ctx.scale(-1, 1);  // art faces +x: flip when marching west
  if (!def.boss && e.type !== 'dragon') { ctx.translate(0, def.r); ctx.scale(sx, sy); ctx.translate(0, -def.r); }
  const wob = Math.sin(t * 14 + e.id) * 2;
  const fill = e.flash > 0 ? '#fff' : def.color;
  if (def.boss) { ctx.save(); drawBoss(ctx, e, def, t); ctx.restore(); }
  else if (e.type === 'dragon') drawDragon(ctx, e, def, t, fill);
  else if (e.type === 'bug') {  // beetle: 6 wiggling legs, antennae, spotted shell
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const d of [-1, 1]) for (const k of [-1, 0, 1]) {
      const w = Math.sin(t * 18 + e.id + k * 2 + d) * 3;
      ctx.beginPath(); ctx.moveTo(k * 6, d * 6); ctx.lineTo(k * 9 + w, d * 15); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(10, -3); ctx.quadraticCurveTo(18, -8, 20, -14); ctx.moveTo(10, 3); ctx.quadraticCurveTo(18, 8, 20, 14); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); body(ctx, fill);
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; for (const [x, y] of [[-6, -5], [-6, 5], [1, -5], [1, 5]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
    circle(ctx, 8, -5, 4, '#fff'); circle(ctx, 8, 5, 4, '#fff'); circle(ctx, 9.5, -5, 1.6, OUT); circle(ctx, 9.5, 5, 1.6, OUT);
  } else if (e.type === 'bot') {  // Tin Bot: chunky steel square, glowing visor, antenna, arms
    ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, -26); ctx.stroke(); circle(ctx, 0, -27, 4, Math.floor(t * 4) % 2 ? '#ff5252' : '#ff9e9e');
    ctx.beginPath(); ctx.rect(-14, 12, 9, 7 + wob * 0.5); body(ctx, '#5c6773', 2);
    ctx.beginPath(); ctx.rect(5, 12, 9, 7 - wob * 0.5); body(ctx, '#5c6773', 2);
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.rect(d > 0 ? 19 : -26, -8, 7, 16); body(ctx, '#5c6773', 2); }
    ctx.beginPath(); ctx.rect(-19, -17, 38, 32); body(ctx, fill, 4);
    ctx.beginPath(); ctx.rect(-14, -11, 28, 12); body(ctx, '#111', 2);
    ctx.fillStyle = '#39f5ff'; ctx.fillRect(-12 + (Math.sin(t * 3) + 1) * 6, -8, 12, 6);  // visor scanner sweep
    ctx.fillStyle = 'rgba(57,245,255,.35)'; ctx.fillRect(-12, -8, 24, 6);
    ctx.fillStyle = '#6b7785'; for (const x of [-15, 12]) ctx.fillRect(x, 6, 3, 3);
  } else {  // Scrap Goblin: big pointy ears, grin, coin sack
    const sw = Math.sin(t * 10 + e.id) * 2;
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-22, -4 + sw, -22, 10); ctx.quadraticCurveTo(-8, 18, -3, 12); ctx.closePath(); body(ctx, '#8d6e3f');  // sack
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-22, -6); ctx.lineTo(-13, -3); body(ctx, '#8d6e3f', 2);
    ctx.fillStyle = '#ffd23f'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$', -12, 11);
    ctx.beginPath(); ctx.ellipse(0, 7 + wob, 10, 9, 0, 0, 7); body(ctx, '#6d8f3a');
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 12, -5); ctx.lineTo(d * 27, -17); ctx.lineTo(d * 11, -13); ctx.closePath(); body(ctx, fill, 2);
      ctx.beginPath(); ctx.moveTo(d * 13, -8); ctx.lineTo(d * 21, -14); ctx.lineTo(d * 12, -11); ctx.closePath(); ctx.fillStyle = '#ff9e9e'; ctx.fill(); }
    circle(ctx, 0, -4, 14, fill);
    circle(ctx, -5, -7, 3.6, '#fff'); circle(ctx, 5, -7, 3.6, '#fff'); circle(ctx, -4, -6.5, 1.5, OUT); circle(ctx, 6, -6.5, 1.5, OUT);
    ctx.beginPath(); ctx.arc(0, -1, 7, 0.1, Math.PI - 0.1); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
  }
  if (e.slowT > 0) {  // chill tint + frost sparkles
    ctx.globalAlpha = 0.45; circle(ctx, 0, 0, def.r + 3, '#8fe3ff'); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; ctx.fillRect(Math.cos(a) * def.r - 2, Math.sin(a) * def.r - 2, 4, 4); }
  }
  if (e.flash > 0) {  // white hit-flash tint over the whole silhouette
    ctx.globalAlpha = 0.65 * hit; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, def.r + 2, def.r + 2, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Mini Drake: winged silhouette hovering over a ground shadow
function drawDragon(ctx, e, def, t, fill) {
  const hv = Math.sin(t * 3 + e.id);
  ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(10, 28, 19 - hv * 2, 6.5 - hv, 0, 0, 7); ctx.fillStyle = OUT; ctx.fill(); ctx.globalAlpha = 1;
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
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-40 - bob * 2, 30 + bob); ctx.lineTo(-12, 22 - bob); ctx.lineTo(0, 34 + bob); ctx.lineTo(12, 22 - bob); ctx.lineTo(40 + bob * 2, 30 + bob); ctx.lineTo(14, -10); ctx.closePath();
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
    if (Math.sin(t * 6 + p.x * 0.13 + p.y * 0.07) > 0.85) { ctx.fillStyle = '#fff'; sparkle(ctx, p.x + 7, p.y - 8, 6); }
  } else {
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 10); ctx.lineTo(p.x + 8, p.y); ctx.lineTo(p.x, p.y + 10); ctx.lineTo(p.x - 8, p.y); ctx.closePath();
    body(ctx, '#b983ff', 2);
    if (Math.sin(t * 5 + p.x * 0.1) > 0.85) { ctx.fillStyle = '#fff'; sparkle(ctx, p.x + 6, p.y - 8, 5); }
  }
}

