import { ARENA, BOLT, GOLD } from '../data/config.js?v=mxysbsau';
import { BLASTER } from '../data/powers.js?v=mxysbsau';
import { PICKUP_R } from '../data/traits.js?v=mxysbsau';
import { isBlinking } from '../core/pickups.js?v=mxysbsau';
import { createViewport } from './viewport.js?v=mxysbsau';
import { drawDefenses, drawShells } from './defenses.js?v=mxysbsau';
import { drawIndicators } from './indicators.js?v=mxysbsau';
import { COLORS, circle, drawBase, drawBolt, drawDrop, drawEnemy, drawHero, drawShot } from './shapes.js?v=mxysbsau';

export function createScene(canvas, input, vfx) {
  const ctx = canvas.getContext('2d');
  const view = createViewport(canvas);

  function arena() {
    ctx.fillStyle = COLORS.arena; ctx.fillRect(0, 0, ARENA.w, ARENA.h);
    ctx.strokeStyle = COLORS.grid; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 100; x < ARENA.w; x += 100) { ctx.moveTo(x, 0); ctx.lineTo(x, ARENA.h); }
    for (let y = 50; y < ARENA.h; y += 100) { ctx.moveTo(0, y); ctx.lineTo(ARENA.w, y); }
    ctx.stroke();
    ctx.strokeStyle = COLORS.edge; ctx.lineWidth = 8; ctx.strokeRect(4, 4, ARENA.w - 8, ARENA.h - 8);
  }

  function stick() {
    const k = input.stick;
    const dx = k.x - k.ox, dy = k.y - k.oy, m = Math.hypot(dx, dy);
    if (!k.active) return;
    const c = m ? Math.min(m, input.stickR) / m : 0;
    circle(ctx, k.ox, k.oy, input.stickR, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.45)', 3);
    circle(ctx, k.ox + dx * c, k.oy + dy * c, 24, 'rgba(255,255,255,.55)');
  }

  return {
    toWorld: (x, y) => view.toWorld(x, y),
    draw(state, build) {
      const t = performance.now() / 1000;
      view.update(state.hero, build);
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, view.W, view.H);
      const [jx, jy] = vfx.offset();
      ctx.save();
      ctx.translate(view.ox + jx, view.oy + jy);
      ctx.scale(view.scale, view.scale);
      ctx.beginPath(); ctx.rect(0, 0, ARENA.w, ARENA.h); ctx.clip();
      arena();
      drawDefenses(ctx, state, build);
      drawBase(ctx, state.base);
      for (const e of state.enemies) drawEnemy(ctx, e, state.base, t);
      for (const d of state.drops) drawDrop(ctx, d, GOLD.r, isBlinking(d), t);  // above enemies: gold must stay visible
      for (const s of state.shots) drawShot(ctx, s);
      const magnet = state.ranks.magnet;
      if (!build) drawHero(ctx, state.hero, t, BLASTER[state.ranks.blaster].range, magnet ? PICKUP_R[magnet] + GOLD.r : 0);
      for (const b of state.bolts) drawBolt(ctx, b, BOLT.drawR);  // bolts on top: they must stay readable
      drawShells(ctx, state);
      vfx.draw(ctx);
      ctx.restore();
      if (state.phase === 'combat') { drawIndicators(ctx, view, state, t); stick(); }
    },
  };
}
