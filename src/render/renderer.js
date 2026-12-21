import { ARENA, PADS, PAD } from '../data/config.js?v=mxxdf8wm';
import { ENEMIES } from '../data/enemies.js?v=mxxdf8wm';
import { TURRETS } from '../data/turrets.js?v=mxxdf8wm';
import { drawHero, drawEnemy, drawShot, drawPickup, sparkle } from './sprites.js?v=mxxdf8wm';
import { drawPlaza, drawCover, drawWarnings } from './plaza.js?v=mxxdf8wm';
import { drawCore, drawPad, drawTurret, drawShell, drawFx } from './props.js?v=mxxdf8wm';

// Portrait: zoom so ~640 logical px fit the width and follow the hero sideways (camera), instead of a tiny letterboxed arena.
const PORTRAIT_VIEW_W = 640;
const BLEED = '#3f9a52';  // matches the body background in styles.css

export function createRenderer(canvas, input) {
  const ctx = canvas.getContext('2d');
  let portrait = false, camX = -1, dpr = 1, W = 0, H = 0, scale = 1, ox = 0, oy = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    portrait = W < H * 0.9;
    scale = portrait ? W / PORTRAIT_VIEW_W : Math.min(W / ARENA.w, H / ARENA.h);
    ox = portrait ? 0 : (W - ARENA.w * scale) / 2; oy = (H - ARENA.h * scale) / 2;
    camX = -1;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  function arena(s, t, ui) {
    ctx.fillStyle = '#5ec26a'; ctx.fillRect(0, 0, ARENA.w, ARENA.h);
    ctx.fillStyle = '#52b15e';
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 337) % ARENA.w, (i * 211) % ARENA.h, 26, 8);
    drawPlaza(ctx, t);
    drawCore(ctx, s.core, t);
    PADS.forEach((p, i) => {
      const tu = s.pads[i];
      drawPad(ctx, p, PAD.r, t, s.phase === 'prep' && !tu, ui.sel === i);
      if (tu) drawTurret(ctx, p.x, p.y, tu, t);
    });
    drawCover(ctx);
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
    if (s.phase === 'prep' && !s.result) drawWarnings(ctx, s.warn, t);
    parts(s.vfx.parts);
    nums(s.vfx.nums);
  }

  function parts(list) {  // sparkles, bursts and confetti (pool is capped in core/fx.js)
    for (const p of list) {
      ctx.globalAlpha = Math.min(1, p.t / p.max * 1.6); ctx.fillStyle = p.c;
      if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'star') sparkle(ctx, p.x, p.y, p.r * 1.8);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  function nums(list) {  // floating damage numbers
    ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#111';
    for (const n of list) {
      const k = n.t / n.max;
      ctx.globalAlpha = Math.min(1, k * 2.5); ctx.font = `900 ${n.big ? 26 : 18}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.fillStyle = n.big ? '#ffd23f' : '#fff'; ctx.strokeText(n.text, n.x, n.y); ctx.fillText(n.text, n.x, n.y);
    }
    ctx.globalAlpha = 1;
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
      if (portrait) {  // smooth camera follow, clamped to the arena
        const want = Math.max(0, Math.min(ARENA.w - PORTRAIT_VIEW_W, s.hero.x - PORTRAIT_VIEW_W / 2));
        camX = camX < 0 ? want : camX + (want - camX) * 0.15;
        ox = -camX * scale;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = BLEED; ctx.fillRect(0, 0, W, H);  // full-bleed fill behind the letterboxed arena
      const sh = s.vfx.shake * scale, jx = sh ? (Math.random() - 0.5) * 2 * sh : 0, jy = sh ? (Math.random() - 0.5) * 2 * sh : 0;
      ctx.save(); ctx.translate(ox + jx, oy + jy); ctx.scale(scale, scale);
      ctx.beginPath(); ctx.rect(0, 0, ARENA.w, ARENA.h); ctx.clip();
      arena(s, t, ui);
      ctx.restore();
      stick();
    },
  };
}
