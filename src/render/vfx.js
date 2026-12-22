// Cosmetic particles, floating numbers and shake, built from core events. Capped pools drop the oldest.
import { BASE, CAPS } from '../data/config.js?v=mxysbsau';
import { COLORS, circle } from './shapes.js?v=mxysbsau';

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

  const ring = (x, y, radius, color, t) => push(rings, CAPS.fx, { x, y, radius, color, t, max: t });

  const ON = {
    frost: e => ring(e.x, e.y, e.radius, '#9fd8ff', 0.4),
    ember_burst: e => { ring(e.x, e.y, e.radius, '#ff9f1c', 0.3); burst(e.x, e.y, '#ffb347', 8, 180); },
    arc: e => push(arcs, CAPS.fx, { points: e.points, t: 0.16 }),
    dash: e => burst(e.x, e.y, COLORS.hero, 12, 140),
    hit: e => burst(e.x, e.y, COLORS.shot, 3, 100),
    enemy_spawn: e => ring(e.x, e.y, e.kind === 'runner' ? 36 : 54, COLORS[e.kind], 0.5),
    bolt_fire: e => burst(e.x, e.y, COLORS.bolt, 4, 90),
    mortar_fire: e => burst(e.x, e.y, '#8fa3c8', 5, 80),
    base_low: () => { num(BASE.x, BASE.y - 70, 'BASE LOW!', COLORS.baseHurt, 34); ring(BASE.x, BASE.y, 110, COLORS.baseHurt, 0.6); shake = Math.max(shake, 10); },
    enemy_die: e => { burst(e.x, e.y, COLORS[e.kind], e.kind === 'runner' ? 8 : 20, e.kind === 'runner' ? 160 : 220); num(e.x, e.y - 14, `+${e.xp} XP`, '#c9a7ff', 18); },
    gold_pickup: e => { burst(e.x, e.y, COLORS.gold, 6); num(e.x, e.y - 10, `+${e.value}`, COLORS.gold, 26); },
    gold_despawn: e => { burst(e.x, e.y, '#7d8aa5', 4, 60); num(e.x, e.y, '✕', '#7d8aa5', 18); },
    hero_hit: e => { burst(e.x, e.y, COLORS.bolt, 10); num(e.x, e.y - 24, `-${e.amount}`, COLORS.bolt, 28); shake = 8; },
    hero_ko: e => { burst(e.x, e.y, COLORS.cape, 30, 260); num(e.x, e.y - 40, e.xpLost ? `KO! -${e.xpLost} XP` : 'KO!', COLORS.white, 34); shake = 14; },
    hero_revive: e => burst(e.x, e.y, COLORS.hero, 24, 220),
    tower_zap: e => push(arcs, CAPS.fx, { points: [{ x: e.x, y: e.y }, { x: e.tx, y: e.ty }], t: 0.1 }),
    mortar_hit: e => { ring(e.x, e.y, e.radius, '#ffffff', 0.3); burst(e.x, e.y, '#ffd9a0', 10, 200); },
    wall_hit: e => burst(e.x, e.y, '#c3a37a', 4, 100),
    wall_down: e => { burst(e.x, e.y, '#c3a37a', 24, 240); num(e.x, e.y - 20, 'WALL DOWN', '#c3a37a', 26); shake = Math.max(shake, 8); },
    pulse: e => { ring(e.x, e.y, e.radius, '#e8f1ff', 0.45); shake = Math.max(shake, 4); },
    base_hit: e => { burst(e.x, e.y, COLORS.baseHurt, 3, 90); shake = Math.max(shake, 3); },
  };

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
      for (const r of rings) {
        const k = r.t / r.max;
        ctx.globalAlpha = Math.max(0, k);
        circle(ctx, r.x, r.y, r.radius * (1 - k * 0.4), null, r.color, 6);
      }
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const a of arcs) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        a.points.forEach((p, i) => {
          if (!i) return ctx.moveTo(p.x, p.y);
          const q = a.points[i - 1];  // one jagged midpoint per jump
          ctx.lineTo((p.x + q.x) / 2 + (Math.random() - 0.5) * 24, (p.y + q.y) / 2 + (Math.random() - 0.5) * 24);
          ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = '#7b5cff'; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = COLORS.white; ctx.lineWidth = 3; ctx.stroke();
      }
      for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / p.max); circle(ctx, p.x, p.y, p.r, p.color); }
      ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = COLORS.ink;
      for (const n of nums) {
        ctx.globalAlpha = Math.min(1, n.t * 3);
        ctx.font = `900 ${n.size}px system-ui, sans-serif`;
        ctx.strokeText(n.text, n.x, n.y); ctx.fillStyle = n.color; ctx.fillText(n.text, n.x, n.y);
      }
      ctx.globalAlpha = 1;
    },
    offset: () => (shake ? [(Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake] : [0, 0]),
    reset() { parts.length = 0; nums.length = 0; rings.length = 0; arcs.length = 0; shake = 0; },
  };
}
