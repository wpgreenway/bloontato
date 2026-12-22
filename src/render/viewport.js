// Canvas sizing: DPR fit, safe areas, landscape letterbox, portrait follow camera.
import { ARENA } from '../data/config.js?v=mxzb2s3y';
import { MAP } from '../data/maps.js?v=mxzb2s3y';

// Base tab: how far landscape may zoom in on the map's buildView.
const BUILD_MAX_SCALE = 0.85;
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
    v.scale = v.combatScale = v.portrait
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
  // `build` = { rect, cam } while the Base tab shows the map inside `rect`.
  function fitBuild({ rect, cam }) {
    if (v.portrait) {
      v.scale = v.combatScale;
      const within = (lo, size, world, at) => (world * v.scale <= size ? lo + (size - world * v.scale) / 2
        : Math.min(lo, Math.max(lo + size - world * v.scale, lo + size / 2 - at * v.scale)));
      v.ox = within(rect.l, rect.w, ARENA.w, cam.x);
      v.oy = within(rect.t, rect.h, ARENA.h, cam.y);
      // hand the clamped position back so a drag past the edge doesn't pile up
      cam.x = (rect.l + rect.w / 2 - v.ox) / v.scale;
      cam.y = (rect.t + rect.h / 2 - v.oy) / v.scale;
    } else {
      const whole = Math.min(rect.w / ARENA.w, rect.h / ARENA.h);
      const f = MAP.buildView;
      v.scale = Math.max(whole, Math.min(BUILD_MAX_SCALE, rect.w / f.w, rect.h / f.h));
      // centre on the pads, without scrolling past an edge of the arena
      const along = (lo, size, world, at) => (world * v.scale <= size ? lo + (size - world * v.scale) / 2
        : Math.min(lo, Math.max(lo + size - world * v.scale, lo + size / 2 - at * v.scale)));
      v.ox = along(rect.l, rect.w, ARENA.w, f.x);
      v.oy = along(rect.t, rect.h, ARENA.h, f.y);
    }
  }

  v.toWorld = (x, y) => ({ x: (x - v.ox) / v.scale, y: (y - v.oy) / v.scale, scale: v.scale });

  v.update = (focus, build) => {
    if (canvas.clientWidth !== v.W || canvas.clientHeight !== v.H || Math.min(window.devicePixelRatio || 1, 2) !== v.dpr) resize();
    v.scale = v.combatScale;
    if (build?.rect.w > 0 && build.rect.h > 0) { v.cam.x = -1; fitBuild(build); return; }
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
