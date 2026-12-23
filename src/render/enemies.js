// Four miniature silhouettes plus their status looks. All stay close to the enemy's hit radius.
import { ENEMIES } from '../data/enemies.js?v=my03fgfb';
import { TRACK, BAR, BOLT_ART, DEPTH, INK, LIGHT, RAM, ROLE, STATUS } from './theme.js?v=my03fgfb';
import { ring, bar, castShadow, circle, ellipse, glow, line, local, ngon, rimLight, roundPoly, solid, TAU } from './shapes.js?v=my03fgfb';

// Outlines in units of the radius, facing +x.
const BODY = {
  runner: [[1.3, 0], [0.45, 0.72], [-0.6, 0.9], [-1.05, 0.55], [-0.75, 0], [-1.05, -0.55], [-0.6, -0.9], [0.45, -0.72]],
  crusher: [[-1, -0.75], [-0.45, -1.02], [0.6, -0.95], [1.1, -0.5], [1.1, 0.5], [0.6, 0.95], [-0.45, 1.02], [-1, 0.75]],
  shooter: ngon(0, 0, 1, 10, 0),
  breaker: [[-1.05, -0.6], [-0.6, -0.95], [0.55, -0.85], [0.95, -0.5], [0.95, 0.5], [0.55, 0.85], [-0.6, 0.95], [-1.05, 0.6]],
};
const CORNER = { runner: 0.22, crusher: 0.3, shooter: 0.6, breaker: 0.28 };

const bodyPath = (type, x, y, r, face) => roundPoly(local(x, y, r, face, BODY[type]), r * CORNER[type]);

// Details on the top face. `flash` paints the whole model warm cream.
const DETAIL = {
  runner(ctx, x, y, r, face, c) {
    const [a, b, e1, e2] = local(x, y, r, face, [[0.95, 0], [-0.55, 0], [0.55, 0.32], [0.55, -0.32]]);
    line(ctx, a[0], a[1], b[0], b[1], r * 0.26, c.detail);
    circle(ctx, e1[0], e1[1], r * 0.14, INK);
    circle(ctx, e2[0], e2[1], r * 0.14, INK);
  },
  crusher(ctx, x, y, r, face, c) {
    for (const v of [-0.78, 0.78]) {  // stubby shoulder shields
      const pts = local(x, y, r, face, [[-0.55, v - 0.28], [0.45, v - 0.28], [0.45, v + 0.28], [-0.55, v + 0.28]]);
      solid(ctx, roundPoly(pts, r * 0.22), c.detail, c.side, 3);
    }
    const crest = local(x, y, r, face, [[0.75, 0], [0, 0.34], [-0.75, 0], [0, -0.34]]);
    solid(ctx, roundPoly(crest, r * 0.14), c.side, c.side, 0);
    const [v1, v2] = local(x, y, r, face, [[0.82, -0.26], [0.82, 0.26]]);
    line(ctx, v1[0], v1[1], v2[0], v2[1], r * 0.13, INK);
  },
  shooter(ctx, x, y, r, face, c) {
    const hood = local(x, y, r, face, [[0.6, 0], [0, 0.75], [-0.95, 0], [0, -0.75]]);
    solid(ctx, roundPoly(hood, r * 0.45), c.detail, c.side, 4);
    const [f] = local(x, y, r, face, [[0.28, 0]]);
    circle(ctx, f[0], f[1], r * 0.3, INK);
    circle(ctx, f[0], f[1], r * 0.12, BOLT_ART.dot);
  },
  breaker(ctx, x, y, r, face, c) {
    for (const u of [-0.55, 0.05]) {  // riveted iron bands
      const [a, b] = local(x, y, r, face, [[u, -0.68], [u, 0.68]]);
      line(ctx, a[0], a[1], b[0], b[1], r * 0.2, c.side);
      line(ctx, a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, r * 0.07, c.detail);
    }
    const plate = local(x, y, r, face, [[0.72, -1.05], [1.2, -0.85], [1.2, 0.85], [0.72, 1.05]]);
    solid(ctx, roundPoly(plate, r * 0.2), RAM.top, RAM.side, 5);
    for (const v of [-0.55, 0, 0.55]) {
      const [p] = local(x, y, r, face, [[0.96, v]]);
      circle(ctx, p[0], p[1], r * 0.09, RAM.side);
    }
  },
};

// Body only, shared with the off-screen markers so they always match.
export function enemyShape(ctx, type, x, y, r, face, depth = 2) {
  const c = ROLE[type];
  solid(ctx, bodyPath(type, x, y, r, face), c.top, c.side, depth);
  DETAIL[type](ctx, x, y, r, face, c);
}

// Bodies are pre-rendered per type and facing: one blit per enemy instead of a dozen paths and strokes.
const ANGLES = 48, sprites = new Map();
let spriteRes = 0;

function sprite(type, r, step, res) {
  if (Math.abs(res - spriteRes) > 0.01) { sprites.clear(); spriteRes = res; }
  const key = `${type}:${r}:${step}`;
  let s = sprites.get(key);
  if (s) return s;
  const half = Math.ceil(r * 1.65) + 3, canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.ceil(half * 2 * res);
  const ctx = canvas.getContext('2d'), face = step * TAU / ANGLES;
  ctx.setTransform(res, 0, 0, res, half * res, half * res);
  enemyShape(ctx, type, 0, 0, r, face, DEPTH[type]);
  rimLight(ctx, 0, 0, r * 0.66, Math.max(2.5, r * 0.13));
  sprites.set(key, s = { canvas, half, size: canvas.width / res });
  return s;
}

function flame(ctx, x, y, size, t) {
  const sway = Math.sin(t * 14) * size * 0.2;
  const shape = s => {
    const p = new Path2D();
    p.moveTo(x + sway, y - size * 1.5 * s);
    p.quadraticCurveTo(x + size * s, y - size * 0.3 * s, x, y + size * 0.6 * s);
    p.quadraticCurveTo(x - size * s, y - size * 0.3 * s, x + sway, y - size * 1.5 * s);
    return p;
  };
  solid(ctx, shape(1), STATUS.flame, STATUS.flame, 0);
  ctx.fillStyle = STATUS.flameCore; ctx.fill(shape(0.52));
}

// Target Mark: a reticle over the head.
function mark(ctx, x, y) {
  for (const [w, c] of [[5, TRACK], [2.5, STATUS.mark]]) {
    ring(ctx, x, y, 8, c, w);
    line(ctx, x - 12, y, x - 5, y, w, c); line(ctx, x + 5, y, x + 12, y, w, c);
    line(ctx, x, y - 12, x, y - 5, w, c); line(ctx, x, y + 5, x, y + 12, w, c);
  }
  circle(ctx, x, y, 2.2, STATUS.markLit);
}

export function drawEnemy(ctx, e, base, t) {
  const r = e.r, type = e.type;
  // walkers look where they are going; attackers and Shooters look at the Base
  const ahead = !e.attacking && type !== 'shooter';
  const step = (Math.round(Math.atan2(ahead ? e.hy : base.y - e.y, ahead ? e.hx : base.x - e.x) * ANGLES / TAU) + ANGLES) % ANGLES;
  const face = step * TAU / ANGLES;
  // step animation: quick bob for runners, slow heavy stomp for the big ones
  const speed = e.chillT > 0 ? e.chillMul : 1;
  const phase = t * speed * (type === 'runner' ? 13 : type === 'crusher' ? 5 : 7) + e.id;
  const lift = e.attacking ? 0 : type === 'crusher' ? Math.abs(Math.sin(phase)) ** 3 * 3 : Math.abs(Math.sin(phase)) * (type === 'runner' ? 3.5 : 2);
  const depth = DEPTH[type], x = e.x, y = e.y - depth / 2 - lift;

  castShadow(ctx, e.x - 1, e.y - 1, r * 1.05, r * 0.82);
  const s = sprite(type, r, step, ctx.getTransform().a);
  ctx.drawImage(s.canvas, x - s.half, y - s.half, s.size, s.size);

  if (type === 'shooter') {  // the orb floats ahead and swells as a shot charges
    const def = ENEMIES.shooter, charging = e.cooldown > 0 && e.cooldown < 0.6, fired = e.cooldown > def.interval - 0.2;
    const [o] = local(x, y - 3, r, face, [[1.08, 0]]);
    const size = charging ? 7.5 - e.cooldown * 4 : fired ? 7.5 : 4.5;
    glow(ctx, o[0], o[1], size * 1.5, BOLT_ART.halo, charging || fired ? 1.8 : 1);
    circle(ctx, o[0], o[1], size, BOLT_ART.body, BOLT_ART.rim, 1.2);
    circle(ctx, o[0] - size * 0.25, o[1] - size * 0.25, size * 0.35, BOLT_ART.dot);
  }

  if (e.flashT > 0) {
    ctx.globalAlpha = 0.72; ctx.fillStyle = STATUS.flash; ctx.fill(bodyPath(type, x, y, r, face)); ctx.globalAlpha = 1;
  }
  if (e.chillT > 0) {
    circle(ctx, x, y + 1, r + 5, `rgba(${STATUS.chill},0.28)`, STATUS.chillEdge, 2.2);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + 0.6;
      circle(ctx, x + Math.cos(a) * (r + 5), y + 1 + Math.sin(a) * (r + 5), 2.6, STATUS.chillEdge);
    }
  }
  if (e.hp < e.maxHp) {
    const frac = Math.max(0, e.hp / e.maxHp);
    if (frac < 0.6) {  // scuffs
      const [a, b, c2, d] = local(x, y, r, face, [[-0.5, -0.45], [-0.1, -0.2], [0.05, 0.35], [-0.35, 0.55]]);
      line(ctx, a[0], a[1], b[0], b[1], 1.8, INK);
      line(ctx, c2[0], c2[1], d[0], d[1], 1.8, INK);
      line(ctx, a[0] + 1, a[1] + 2, b[0] + 1, b[1] + 2, 1.2, LIGHT.rim);
    }
    bar(ctx, x - r * 0.8, y - r - 9, r * 1.6, 4, frac, BAR.foe);
  }
  if (e.burnT > 0) {  // beside the Mark reticle, not under it
    const fx = x + (e.markT > 0 ? 20 : 0), fy = y - r - (e.hp < e.maxHp ? 20 : 6);
    ellipse(ctx, fx, fy - 1, 9.5, 10.5, 'rgba(31,52,64,0.55)');
    flame(ctx, fx, fy, 7.5, t + e.id);
  }
  if (e.markT > 0) mark(ctx, x, y - r - (e.hp < e.maxHp ? 23 : 12));
}
