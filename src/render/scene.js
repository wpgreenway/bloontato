import { BOLT, GOLD } from '../data/config.js?v=my05ez10';
import { BLASTER, COURIER, OVERCHARGE } from '../data/powers.js?v=my05ez10';
import { owned, pickupRadius } from '../core/items.js?v=my05ez10';
import { sweepBlink } from '../core/pickups.js?v=my05ez10';
import { createViewport } from './viewport.js?v=my05ez10';
import { drawPreview } from './outposts.js?v=my05ez10';
import { outpostsOpen } from '../core/buildings.js?v=my05ez10';
import { createDefenseArt, drawShells } from './defenses.js?v=my05ez10';
import { drawIndicators } from './indicators.js?v=my05ez10';
import { createTerrain } from './terrain.js?v=my05ez10';
import { drawBase } from './base.js?v=my05ez10';
import { drawEnemy } from './enemies.js?v=my05ez10';
import { createHeroArt } from './hero.js?v=my05ez10';
import { drawBolt, drawDrop, drawShot } from './items.js?v=my05ez10';
import { circle, ring } from './shapes.js?v=my05ez10';
import { WATER } from './theme.js?v=my05ez10';

export function createScene(canvas, input, vfx) {
  const ctx = canvas.getContext('2d');
  const view = createViewport(canvas);

  const terrain = createTerrain();
  const drawDefenses = createDefenseArt();
  const drawHero = createHeroArt();

  function stick() {
    const k = input.stick;
    const dx = k.x - k.ox, dy = k.y - k.oy, m = Math.hypot(dx, dy);
    if (!k.active) return;
    const c = m ? Math.min(m, input.stickR) / m : 0;
    circle(ctx, k.ox, k.oy, input.stickR, 'rgba(255,246,228,.12)');
    ring(ctx, k.ox, k.oy, input.stickR, 'rgba(255,246,228,.6)', 3);
    circle(ctx, k.ox + dx * c, k.oy + dy * c, 24, 'rgba(255,246,228,.75)', 'rgba(31,52,64,.45)', 2);
  }

  return {
    toWorld: (x, y) => view.toWorld(x, y),
    draw(state, build) {
      const t = performance.now() / 1000;
      view.update(state.hero, build);
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      ctx.fillStyle = WATER.deep; ctx.fillRect(0, 0, view.W, view.H);
      const [jx, jy] = vfx.offset();
      ctx.save();
      ctx.translate(view.ox + jx, view.oy + jy);
      ctx.scale(view.scale, view.scale);
      terrain.draw(ctx, view, t);
      drawDefenses(ctx, state, build, t);
      drawBase(ctx, state.base, t);
      for (const e of state.enemies) drawEnemy(ctx, e, state.base, t);
      const blink = sweepBlink(state);
      for (const d of state.drops) drawDrop(ctx, d, GOLD.r, blink, t);  // above enemies: gold must stay visible
      for (const s of state.shots) drawShot(ctx, s);
      const grab = owned(state, 'prospector') ? pickupRadius(state) + GOLD.r : 0;
      if (!build) drawHero(ctx, state.hero, t, BLASTER.range, grab, OVERCHARGE[owned(state, 'overcharge')]?.radius);
      for (const b of state.bolts) drawBolt(ctx, b, BOLT.drawR);  // bolts on top: they must stay readable
      drawShells(ctx, state);
      vfx.draw(ctx);
      if (build && outpostsOpen(state)) drawPreview(ctx, state);
      ctx.restore();
      if (state.phase === 'combat') { drawIndicators(ctx, view, state, t); stick(); }
    },
  };
}
