// Cosmetic particles, floating numbers and shake, built from core events. Capped pools drop the oldest.
import { BASE, CAPS } from '../data/config.js?v=my03fgfb';
import { BOLT_ART, FONT, FX, GOLD_ART, HERO_ART, ROLE, SHOT_ART, STROKE, TAR, TRACK } from './theme.js?v=my03fgfb';
import { circle, ring as drawRing } from './shapes.js?v=my03fgfb';

export function createVfx() {
  const parts = [], nums = [], rings = [], arcs = [];
  let shake = 0;

  function push(list, cap, item) { if (list.length >= cap) list.shift(); list.push(item); }
  function burst(x, y, color, n, speed = 160) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.6);
      push(parts, CAPS.particles, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.4, max: 0.4, r: 2 + Math.random() * 3, color });
    }
  }
  const num = (x, y, text, color, size = 20) => push(nums, CAPS.numbers, { x, y, text, color, size, t: 0.8 });

  const ring = (x, y, radius, color, t, dash) => push(rings, CAPS.fx, { x, y, radius, color, t, max: t, dash });
  // arrival marker: pulsing ring plus a chevron pointing inland, toward the Base
  const spawn = e => push(rings, CAPS.fx, {
    x: e.x, y: e.y, radius: e.kind === 'runner' ? 30 : 44, color: FX.spawn, t: 0.7, max: 0.7,
    face: Math.atan2(BASE.y - e.y, BASE.x - e.x),
  });

  const ON = {
    frost: e => ring(e.x, e.y, e.radius, FX.frost, 0.4),
    ember_burst: e => { ring(e.x, e.y, e.radius, FX.ember, 0.3); burst(e.x, e.y, SHOT_ART.emberCore, 8, 180); },
    arc: e => push(arcs, CAPS.fx, { points: e.points, t: 0.16, color: FX.arc, halo: FX.arcHalo }),
    courier: e => { ring(e.x, e.y, e.radius, FX.courier, 0.35); num(e.x, e.y - 44, 'BURST!', FX.courier, 22); },
    base_heal: e => num(BASE.x, BASE.y - 60, `+${e.amount}`, FX.heal, 24),
    dash: e => burst(e.x, e.y, HERO_ART.cape, 12, 140),
    hit: e => burst(e.x, e.y, SHOT_ART.body, 3, 100),
    enemy_spawn: spawn,
    bolt_fire: e => burst(e.x, e.y, BOLT_ART.body, 4, 90),
    mortar_fire: e => burst(e.x, e.y, FX.smoke, 5, 80),
    base_low: () => { num(BASE.x, BASE.y - 70, 'BASE LOW!', FX.alarm, 34); ring(BASE.x, BASE.y, 110, FX.spawn, 0.6); shake = Math.max(shake, 10); },
    enemy_die: e => { burst(e.x, e.y, ROLE[e.kind].top, e.kind === 'runner' ? 8 : 20, e.kind === 'runner' ? 160 : 220); num(e.x, e.y - 14, `+${e.xp} XP`, FX.xp, 19); },
    gold_pickup: e => { burst(e.x, e.y, GOLD_ART.face, 6); num(e.x, e.y - 10, `+${e.value}`, FX.gold, 27); },
    gold_bank: e => num(e.x, e.y - 36, `+${e.value}g`, FX.gold, 21),
    gold_despawn: e => { burst(e.x, e.y, FX.smoke, 4, 60); num(e.x, e.y, '✕', FX.lost, 18); },
    hero_hit: e => { burst(e.x, e.y, BOLT_ART.body, 10); num(e.x, e.y - 24, `-${e.amount}`, FX.hurt, 29); shake = 8; },
    hero_ko: e => { burst(e.x, e.y, HERO_ART.cape, 30, 260); num(e.x, e.y - 40, e.xpLost ? `KO! -${e.xpLost} XP` : 'KO!', FX.ko, 34); shake = 14; },
    hero_revive: e => burst(e.x, e.y, HERO_ART.helmet, 24, 220),
    tower_zap: e => push(arcs, CAPS.fx, { points: [{ x: e.x, y: e.y - 24 }, { x: e.tx, y: e.ty }], t: 0.1 }),
    mortar_hit: e => { ring(e.x, e.y, e.radius, FX.blast, 0.3); burst(e.x, e.y, FX.spark, 10, 200); },
    barricade_hit: e => burst(e.x, e.y, FX.splinter, 4, 100),
    barricade_down: e => { burst(e.x, e.y, FX.splinter, 24, 240); num(e.x, e.y - 20, 'BARRICADE DOWN', FX.wall, 27); shake = Math.max(shake, 8); },
    tar_fire: e => burst(e.x, e.y, FX.smoke, 4, 70),
    tar_hit: e => burst(e.x, e.y, TAR.body, 10, 150),
    pulse: e => { ring(e.x, e.y, e.radius, FX.pulse, 0.45); shake = Math.max(shake, 4); },
    base_hit: e => { burst(e.x, e.y, FX.dust, 3, 90); shake = Math.max(shake, 3); },
  };

  function drawRings(ctx) {
    for (const r of rings) {
      const k = r.t / r.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.4));
      if (r.face === undefined) {
        const radius = r.radius * (1 - k * 0.4);
        drawRing(ctx, r.x, r.y, radius, r.color, 10 * k + 2);
        drawRing(ctx, r.x, r.y, radius * 0.86, r.color, 2);
        continue;
      }
      const pulse = Math.sin((r.max - r.t) * 16);
      drawRing(ctx, r.x, r.y, r.radius + pulse * 4, r.color, 4, [14, 9]);
      const c = Math.cos(r.face), s = Math.sin(r.face), d = r.radius + 10 + pulse * 4;
      const at = (u, v) => [r.x + c * u - s * v, r.y + s * u + c * v];
      ctx.beginPath();
      ctx.moveTo(...at(d, -10)); ctx.lineTo(...at(d + 11, 0)); ctx.lineTo(...at(d, 10));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 8; ctx.strokeStyle = TRACK; ctx.stroke();
      ctx.lineWidth = 4.5; ctx.strokeStyle = FX.spawnLit; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  return {
    consume(events) { for (const e of events) ON[e.type]?.(e); },
    update(dt) {
      shake = Math.max(0, shake - 40 * dt);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92;
        if (p.t <= 0) parts.splice(i, 1);
      }
      for (const list of [rings, arcs])
        for (let i = list.length - 1; i >= 0; i--) if ((list[i].t -= dt) <= 0) list.splice(i, 1);
      for (let i = nums.length - 1; i >= 0; i--) {
        const n = nums[i];
        n.t -= dt; n.y -= 34 * dt;
        if (n.t <= 0) nums.splice(i, 1);
      }
    },
    draw(ctx) {
      drawRings(ctx);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const a of arcs) {
        ctx.beginPath();
        a.points.forEach((p, i) => {
          if (!i) return ctx.moveTo(p.x, p.y);
          const q = a.points[i - 1];  // one jagged midpoint per jump
          ctx.lineTo((p.x + q.x) / 2 + (Math.random() - 0.5) * 24, (p.y + q.y) / 2 + (Math.random() - 0.5) * 24);
          ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = a.halo ?? FX.beamHalo; ctx.lineWidth = 15; ctx.stroke();
        ctx.strokeStyle = TRACK; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = a.color ?? FX.beam; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = FX.beamCore; ctx.lineWidth = 2.5; ctx.stroke();
      }
      for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / p.max); circle(ctx, p.x, p.y, p.r, p.color); }
      ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = STROKE.text; ctx.strokeStyle = TRACK;
      for (const n of nums) {
        ctx.globalAlpha = Math.min(1, n.t * 3);
        ctx.font = `900 ${n.size}px ${FONT}`;
        ctx.strokeText(n.text, n.x, n.y); ctx.fillStyle = n.color; ctx.fillText(n.text, n.x, n.y);
      }
      ctx.globalAlpha = 1;
    },
    offset: () => (shake ? [(Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake] : [0, 0]),
    reset() { parts.length = 0; nums.length = 0; rings.length = 0; arcs.length = 0; shake = 0; },
  };
}
