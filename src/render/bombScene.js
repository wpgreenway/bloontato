// Draws the Bomb Test: a one-screen island, fitted whole. Reuses the game's hero, enemy, tower and coin art.
import { BOMB, ENEMIES, MAP, TOWERS } from '../data/bombTest.js?v=my07w11l';
import { clampThrow } from '../core/bombSim.js?v=my07w11l';
import { drawBase } from './base.js?v=my07w11l';
import { drawEnemy } from './enemies.js?v=my07w11l';
import { createHeroArt } from './hero.js?v=my07w11l';
import { drawBolt } from './items.js?v=my07w11l';
import { emptyPad, mortarTower, tarTower } from './defenses.js?v=my07w11l';
import { circle, ellipse, line, ring, TAU } from './shapes.js?v=my07w11l';
import { BAR, BUILD, CREAM, FX, INK, LAND, PATH, SHADOW, TAR, TOWER, TRACK, WATER } from './theme.js?v=my07w11l';

export function createBombScene(canvas) {
  const ctx = canvas.getContext('2d'), drawHero = createHeroArt();
  const view = { scale: 1, ox: 0, oy: 0 };

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    view.scale = Math.min(W / MAP.w, H / MAP.h);
    view.ox = (W - MAP.w * view.scale) / 2; view.oy = (H - MAP.h * view.scale) / 2;
    return { dpr, W, H };
  }

  function ground() {
    ctx.fillStyle = LAND.grass; ctx.fillRect(0, 0, MAP.w, MAP.h);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [extra, color] of [[10, PATH.edge], [0, PATH.dirt], [-50, PATH.worn]])
      for (const pts of MAP.lanes) {
        ctx.beginPath();
        pts.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineWidth = MAP.laneHalf * 2 + extra; ctx.strokeStyle = color; ctx.stroke();
      }
  }

  function lob(s, size, top, side) {
    const k = Math.min(1, s.t / s.dur), arc = Math.sin(k * Math.PI);
    const x = s.x0 + (s.x - s.x0) * k, y = s.y0 + (s.y - s.y0) * k;
    ellipse(ctx, x + SHADOW.dx * arc, y + SHADOW.dy * arc, size - arc * 5, size * 0.7 - arc * 3, SHADOW.fill);
    circle(ctx, x, y - arc * 80 + 2, size + arc * 4, side, INK);
    circle(ctx, x, y - arc * 80, size + arc * 4, top, INK);
  }

  function aimGuide(state, aim) {
    const h = state.hero, ready = state.charges > 0, color = ready ? CREAM : BAR.low;
    ring(ctx, h.x, h.y, BOMB.range, BUILD.selectSoft, 3, [14, 10]);
    for (let i = 1; i < 14; i++) {  // the arc the bomb will take
      const k = i / 14;
      circle(ctx, h.x + (aim.x - h.x) * k, h.y + (aim.y - h.y) * k - Math.sin(k * Math.PI) * 80, 4, color, TRACK, 1.5);
    }
    circle(ctx, aim.x, aim.y, BOMB.radius, FX.landFill);
    ring(ctx, aim.x, aim.y, BOMB.radius, color, 4);
    circle(ctx, aim.x, aim.y, BOMB.core, 'rgba(255,246,228,0.3)');
    ring(ctx, aim.x, aim.y, BOMB.core, color, 2.5);
  }

  // Charge pips under the hero: the next one fills as it recharges.
  function charges(state) {
    const h = state.hero;
    if (h.koT > 0 || state.phase !== 'wave') return;
    for (let i = 0; i < BOMB.charges; i++) {
      const x = h.x + (i - (BOMB.charges - 1) / 2) * 17, y = h.y + h.r + 30;
      circle(ctx, x, y, 7, TRACK);
      if (i < state.charges) circle(ctx, x, y, 5, FX.ember);
      else if (i === state.charges) {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.arc(x, y, 5, -Math.PI / 2, -Math.PI / 2 + TAU * state.rechargeT / BOMB.recharge);
        ctx.fillStyle = BUILD.selectSoft; ctx.fill();
      }
    }
  }

  return {
    // screen px -> where a throw would land, from a mouse point or a drag share of full range
    aimPoint(state, target) {
      if (!target) return null;
      const h = state.hero;
      const to = target.point ? [(target.point[0] - view.ox) / view.scale, (target.point[1] - view.oy) / view.scale]
        : [h.x + target.drag[0] * BOMB.range, h.y + target.drag[1] * BOMB.range];
      return clampThrow(h, ...to);
    },
    draw(state, { aim, input, vfx, pick }) {
      const t = performance.now() / 1000, { dpr, W, H } = fit();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = WATER.deep; ctx.fillRect(0, 0, W, H);
      const [jx, jy] = vfx.offset();
      ctx.save();
      ctx.translate(view.ox + jx, view.oy + jy);
      ctx.scale(view.scale, view.scale);
      ctx.beginPath(); ctx.rect(0, 0, MAP.w, MAP.h); ctx.clip();
      ground();
      for (const p of state.puddles) {
        ellipse(ctx, p.x, p.y, p.r, p.r * 0.86, TAR.body, TAR.edge, 3);
        if (p.fire > 0) for (let i = 0; i < 9; i++) {
          const a = i * 2.4, k = 0.2 + (i % 3) * 0.3;
          circle(ctx, p.x + Math.cos(a) * p.r * k, p.y + Math.sin(a) * p.r * k, 9 + Math.sin(t * 12 + i) * 4, i % 2 ? FX.ember : FX.spark);
        }
      }
      MAP.pads.forEach((p, i) => {
        const tw = state.towers[i];
        if (!tw) { emptyPad(ctx, p); if (pick) ring(ctx, p.x, p.y, 38, CREAM, 4, [9, 7]); return; }
        if (tw.type === 'tar') tarTower(ctx, p, tw, t);
        else mortarTower(ctx, p, { x: -1, y: 0 }, tw.cd > TOWERS.mortar.interval - 0.2 ? 1 : 0);
        if (state.phase === 'build') ring(ctx, p.x, p.y, TOWERS[tw.type].range, BUILD.selectSoft, 2, [10, 10]);
      });
      drawBase(ctx, state.base, t);
      for (const e of state.enemies) drawEnemy(ctx, { ...e, type: ENEMIES[e.type].look, chillT: 0, burnT: 0, markT: 0 }, state.base, t);
      if (state.phase === 'wave') drawHero(ctx, state.hero, t, BOMB.range);
      charges(state);
      for (const b of state.bolts) drawBolt(ctx, b);
      for (const s of state.shells) lob(s, 8, s.kind === 'tar' ? TAR.body : TOWER.iron, s.kind === 'tar' ? TAR.edge : TOWER.ironSide);
      for (const s of state.bombs) {
        ring(ctx, s.x, s.y, BOMB.radius, FX.land, 3, [12, 9]);
        lob(s, 11, FX.ember, TOWER.ironSide);
      }
      if (aim && state.hero.koT <= 0) aimGuide(state, aim);
      vfx.draw(ctx);
      ctx.restore();
      const k = input.stick;
      if (k.id !== null) {
        const dx = k.x - k.ox, dy = k.y - k.oy, m = Math.hypot(dx, dy), c = m ? Math.min(m, input.stickR) / m : 0;
        ring(ctx, k.ox, k.oy, input.stickR, 'rgba(255,246,228,.6)', 3);
        circle(ctx, k.ox + dx * c, k.oy + dy * c, 24, 'rgba(255,246,228,.75)');
        line(ctx, k.ox, k.oy, k.ox + dx * c, k.oy + dy * c, 3, 'rgba(255,246,228,.4)');
      }
    },
    toWorld: (x, y) => ({ x: (x - view.ox) / view.scale, y: (y - view.oy) / view.scale }),
  };
}
