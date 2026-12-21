import { ARENA, PATH, ROAD_WIDTH, PADS, PAD } from '../data/config.js?v=mxwnycod';
import { ENEMIES } from '../data/enemies.js?v=mxwnycod';
import { TURRETS } from '../data/turrets.js?v=mxwnycod';
import { drawHero, drawEnemy, drawShot, drawPickup, drawCore, drawPortal, drawPad, drawTurret, drawShell, drawFx } from './sprites.js?v=mxwnycod';

export function createRenderer(canvas, input) {
  const ctx = canvas.getContext('2d');
  let dpr = 1, W = 0, H = 0, scale = 1, ox = 0, oy = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    scale = Math.min(W / ARENA.w, H / ARENA.h);
    ox = (W - ARENA.w * scale) / 2; oy = (H - ARENA.h * scale) / 2;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  function road() {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); PATH.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = '#111'; ctx.lineWidth = ROAD_WIDTH + 10; ctx.stroke();
    ctx.strokeStyle = '#8c8f9a'; ctx.lineWidth = ROAD_WIDTH; ctx.stroke();
    ctx.setLineDash([22, 22]); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
  }

  function arena(s, t, ui) {
    ctx.fillStyle = '#5ec26a'; ctx.fillRect(0, 0, ARENA.w, ARENA.h);
    ctx.fillStyle = '#52b15e';
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 337) % ARENA.w, (i * 211) % ARENA.h, 26, 8);
    road();
    drawPortal(ctx, PATH[0].x, PATH[0].y, t);
    drawCore(ctx, s.core, t);
    PADS.forEach((p, i) => {
      const tu = s.pads[i];
      drawPad(ctx, p, PAD.r, t, s.phase === 'prep' && !tu, ui.sel === i);
      if (tu) drawTurret(ctx, p.x, p.y, tu, t);
    });
    const sel = s.pads[ui.sel];
    if (sel) {  // subtle range ring while inspecting a turret
      const rg = TURRETS[sel.type].levels[sel.lv - 1].range * s.tech.range, p = PADS[ui.sel];
      ctx.beginPath(); ctx.arc(p.x, p.y, rg, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fill();
      ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.stroke(); ctx.setLineDash([]);
    }
    for (const p of s.pickups) drawPickup(ctx, p, t);
    for (const e of s.enemies) drawEnemy(ctx, e, ENEMIES[e.type], t);
    for (const p of s.shots) drawShot(ctx, p);
    for (const f of s.fx) drawFx(ctx, f);
    for (const sh of s.shells) drawShell(ctx, sh);
    drawHero(ctx, s.hero, t);
  }

  function stick() {
    const k = input.stick;
    if (!k.active || Math.hypot(k.x - k.ox, k.y - k.oy) < 10) return;
    const dx = k.x - k.ox, dy = k.y - k.oy, m = Math.hypot(dx, dy) || 1, c = Math.min(m, input.stickR) / m;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.beginPath(); ctx.arc(k.ox, k.oy, input.stickR, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.arc(k.ox + dx * c, k.oy + dy * c, 26, 0, 7); ctx.fill(); ctx.stroke();
  }

  return {
    resize,
    toLogical: (cx, cy) => [(cx - ox) / scale, (cy - oy) / scale],
    toClient: (x, y) => [ox + x * scale, oy + y * scale, scale],
    draw(s, ui = {}) {
      const t = performance.now() / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#1b2a41'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
      ctx.beginPath(); ctx.rect(0, 0, ARENA.w, ARENA.h); ctx.clip();
      arena(s, t, ui);
      ctx.restore();
      stick();
    },
  };
}
