// Flat placeholder geometry. Every role differs by shape AND colour.
export const COLORS = {
  bg: '#101826', arena: '#1b2740', grid: '#24334f', edge: '#3b4f76',
  base: '#e8f1ff', baseHurt: '#ff4d4d',
  hero: '#35e0ff', cape: '#ff3d5a',
  shot: '#bff6ff',
  runner: '#ff9f1c', crusher: '#e5383b', shooter: '#a66bff', breaker: '#b8e62e',
  bolt: '#ff2fb3', gold: '#ffd60a', ink: '#05080f', white: '#ffffff',
};

export function circle(ctx, x, y, r, fill, stroke, lw = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function polygon(ctx, x, y, r, sides, rot, fill, stroke = COLORS.ink, lw = 3) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + i * Math.PI * 2 / sides;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}

export function drawBase(ctx, b) {
  const hurt = b.hitT > 0.75;
  circle(ctx, b.x, b.y, b.r + 8, null, COLORS.edge, 4);
  polygon(ctx, b.x, b.y, b.r, 6, 0, hurt ? COLORS.baseHurt : COLORS.base, COLORS.ink, 5);
  polygon(ctx, b.x, b.y, b.r * 0.45, 6, 0, hurt ? COLORS.white : COLORS.hero, null);
  const w = 96, frac = Math.max(0, b.hp / b.maxHp);
  ctx.fillStyle = COLORS.ink; ctx.fillRect(b.x - w / 2 - 2, b.y + b.r + 12, w + 4, 12);
  ctx.fillStyle = frac > 0.5 ? '#3ddc84' : frac > 0.25 ? COLORS.gold : COLORS.baseHurt;
  ctx.fillRect(b.x - w / 2, b.y + b.r + 14, w * frac, 8);
}

// Outlines in units of the enemy radius, facing +x. Runner: barbed dart. Crusher: horned block.
const OUTLINE = {
  runner: [[1.55, 0], [-1, 1.05], [-0.35, 0], [-1, -1.05]],
  crusher: [[-1, -1], [0.55, -1], [1.35, -0.8], [0.75, -0.35], [0.75, 0.35], [1.35, 0.8], [0.55, 1], [-1, 1]],
};

// The silhouette of each role, shared with the off-screen markers so they always match.
export function enemyShape(ctx, type, x, y, r, face, fill, lw = 3) {
  if (type === 'breaker') return polygon(ctx, x, y, r * 1.2, 5, face, fill, COLORS.ink, lw);
  const c = Math.cos(face), s = Math.sin(face);
  const trace = pts => {
    ctx.beginPath();
    pts.forEach(([u, v], i) => ctx[i ? 'lineTo' : 'moveTo'](x + (u * c - v * s) * r, y + (u * s + v * c) * r));
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = lw; ctx.strokeStyle = COLORS.ink; ctx.lineJoin = 'round'; ctx.stroke();
  };
  if (type === 'shooter') {  // round body with a long barrel
    trace([[0, -0.38], [1.7, -0.38], [1.7, 0.38], [0, 0.38]]);
    circle(ctx, x, y, r, fill, COLORS.ink, lw);
  } else trace(OUTLINE[type]);
}

export function drawEnemy(ctx, e, base, t) {
  const face = Math.atan2(base.y - e.y, base.x - e.x);
  const fill = e.flashT > 0 ? COLORS.white : COLORS[e.type];
  enemyShape(ctx, e.type, e.x, e.y, e.r, face, fill, e.r > 20 ? 4 : 3);
  if (e.type === 'breaker') {  // ram bar across the front
    ctx.lineCap = 'round';
    const fx = Math.cos(face), fy = Math.sin(face), bx = e.x + fx * e.r, by = e.y + fy * e.r;
    for (const [w, c] of [[11, COLORS.ink], [6, COLORS.white]]) {
      ctx.lineWidth = w; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.moveTo(bx - fy * e.r, by + fx * e.r); ctx.lineTo(bx + fy * e.r, by - fx * e.r); ctx.stroke();
    }
  } else if (e.type === 'crusher') {
    polygon(ctx, e.x - Math.cos(face) * 4, e.y - Math.sin(face) * 4, e.r * 0.5, 4, face + Math.PI / 4, COLORS.ink, null);
  } else if (e.type === 'shooter') circle(ctx, e.x, e.y, 7, COLORS.bolt, COLORS.white, 2);
  if (e.chillT > 0) circle(ctx, e.x, e.y, e.r + 6, 'rgba(159,216,255,0.28)', '#9fd8ff', 3);
  if (e.burnT > 0) polygon(ctx, e.x, e.y - e.r * 0.4, 7 + Math.sin(t * 18 + e.id) * 2, 3, -Math.PI / 2, '#ffb347', COLORS.ink, 2);
  if (e.hp < e.maxHp) {
    ctx.fillStyle = COLORS.ink; ctx.fillRect(e.x - e.r, e.y - e.r - 11, e.r * 2, 6);
    ctx.fillStyle = COLORS.white; ctx.fillRect(e.x - e.r + 1, e.y - e.r - 10, (e.r * 2 - 2) * Math.max(0, e.hp / e.maxHp), 4);
  }
}

export function drawHero(ctx, h, t, range, grab) {
  if (h.koT > 0) {
    ctx.globalAlpha = 0.5;
    circle(ctx, h.x, h.y, h.r, '#56657f', COLORS.ink);
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.white; ctx.font = '900 24px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`KO ${Math.ceil(h.koT)}`, h.x, h.y - h.r - 10);
    return;
  }
  circle(ctx, h.x, h.y, range, null, 'rgba(53,224,255,0.16)', 2);
  if (grab) circle(ctx, h.x, h.y, grab, null, 'rgba(255,214,10,0.3)', 2);
  if (h.invulnT > 0 && Math.floor(t * 12) % 2) ctx.globalAlpha = 0.35;
  const back = h.face + Math.PI;
  ctx.beginPath();
  ctx.moveTo(h.x + Math.cos(h.face + Math.PI / 2) * h.r * 0.8, h.y + Math.sin(h.face + Math.PI / 2) * h.r * 0.8);
  ctx.lineTo(h.x + Math.cos(back) * h.r * 2.1, h.y + Math.sin(back) * h.r * 2.1);
  ctx.lineTo(h.x + Math.cos(h.face - Math.PI / 2) * h.r * 0.8, h.y + Math.sin(h.face - Math.PI / 2) * h.r * 0.8);
  ctx.closePath(); ctx.fillStyle = COLORS.cape; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = COLORS.ink; ctx.stroke();
  circle(ctx, h.x, h.y, h.r, COLORS.hero, COLORS.white, 4);
  ctx.globalAlpha = 1;
  // hero HP pips travel with the hero so it can be read while dodging
  const gap = 2, w = Math.min(8, 130 / h.maxHp - gap), total = h.maxHp * (w + gap) - gap;
  for (let i = 0; i < h.maxHp; i++) {
    ctx.fillStyle = i < h.hp ? '#3ddc84' : COLORS.ink;
    ctx.fillRect(h.x - total / 2 + i * (w + gap), h.y + h.r + 9, w, 6);
  }
}

export function drawDrop(ctx, d, r, blinking, t) {
  if (blinking && Math.floor(t * 8) % 2) ctx.globalAlpha = 0.25;
  circle(ctx, d.x, d.y, r, COLORS.gold, COLORS.ink, 3);
  ctx.fillStyle = '#8a6d00'; ctx.fillRect(d.x - 2, d.y - 5, 4, 10);
  ctx.globalAlpha = 1;
}

export function drawBolt(ctx, b, r) {
  circle(ctx, b.x, b.y, r + 4, 'rgba(255,47,179,0.35)');
  circle(ctx, b.x, b.y, r, COLORS.bolt, COLORS.ink, 2);
  circle(ctx, b.x, b.y, r * 0.45, COLORS.white);
}

export function drawShot(ctx, s) {
  if (s.kind === 'ember') {
    circle(ctx, s.x, s.y, s.r, '#ff9f1c', COLORS.ink, 2);
    circle(ctx, s.x, s.y, s.r * 0.45, COLORS.gold);
    return;
  }
  ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = COLORS.shot;
  ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022); ctx.stroke();
}
