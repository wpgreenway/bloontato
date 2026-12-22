// Canvas sizing: DPR fit, safe areas, landscape letterbox, portrait follow camera.
import { ARENA } from '../data/config.js?v=mxypn8s5';

const PORTRAIT_MIN_VIEW = 480, PORTRAIT_MAX_VIEW = 560, PORTRAIT_HEIGHT_FRAC = 0.7;

export function createViewport(canvas) {
  const probe = document.createElement('div');
  probe.id = 'safe-probe';
  document.body.appendChild(probe);
  const v = {
    W: 0, H: 0, dpr: 1, scale: 1, ox: 0, oy: 0, portrait: false,
    safe: { t: 0, r: 0, b: 0, l: 0 },
    cam: { x: -1, y: -1 },
  };

  function resize() {
    v.dpr = Math.min(window.devicePixelRatio || 1, 2);
    v.W = canvas.clientWidth; v.H = canvas.clientHeight;
    canvas.width = Math.round(v.W * v.dpr); canvas.height = Math.round(v.H * v.dpr);
    const s = getComputedStyle(probe);
    v.safe = { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
    v.portrait = v.H > v.W;
    v.scale = v.portrait
      ? Math.min(Math.max(v.W / PORTRAIT_MAX_VIEW, v.H * PORTRAIT_HEIGHT_FRAC / ARENA.h), v.W / PORTRAIT_MIN_VIEW)
      : Math.min(v.W / ARENA.w, v.H / ARENA.h);
    v.cam.x = -1;
  }

  // Centre the axis if the arena fits, otherwise follow `focus` clamped to the arena edges.
  const axis = (screen, size, focus, padLo, padHi) => {
    if (size * v.scale <= screen) return (screen - size * v.scale) / 2;
    const lo = screen - padHi - size * v.scale, hi = padLo;
    return Math.min(hi, Math.max(lo, screen / 2 - focus * v.scale));
  };

  // Called every frame: iOS can report the new size late after rotation, so compare instead of trusting events.
  v.update = (focus) => {
    if (canvas.clientWidth !== v.W || canvas.clientHeight !== v.H) resize();
    if (v.portrait) {
      const c = v.cam;
      if (c.x < 0) { c.x = focus.x; c.y = focus.y; }
      else { c.x += (focus.x - c.x) * 0.15; c.y += (focus.y - c.y) * 0.15; }
      v.ox = axis(v.W, ARENA.w, c.x, 0, 0);
      v.oy = axis(v.H, ARENA.h, c.y, v.safe.t + 90, v.safe.b);  // room to scroll clear of the HUD
    } else {
      v.ox = (v.W - ARENA.w * v.scale) / 2;
      v.oy = (v.H - ARENA.h * v.scale) / 2;
    }
  };
  resize();
  return v;
}
