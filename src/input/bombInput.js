// Bomb Test controls: a floating stick on one half of the screen, drag-to-aim on the other.
// Desktop: WASD / arrows to fly, press and release the mouse to throw.
const STICK_R = 64, CANCEL_PX = 14, FULL_PX = 110;
const KEYS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };

export function createBombInput(canvas, { aimOnLeft, release }) {
  const keys = new Set();
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, aim = { id: null, mouse: false, ox: 0, oy: 0, x: 0, y: 0 };
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const grab = (p, e, x, y) => { Object.assign(p, { id: e.pointerId, ox: x, oy: y, x, y }); canvas.setPointerCapture?.(e.pointerId); };

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    const [x, y] = local(e), mouse = e.pointerType === 'mouse';
    const aiming = mouse || (x < canvas.clientWidth / 2) === aimOnLeft();
    if (aiming && aim.id === null) { grab(aim, e, x, y); aim.mouse = mouse; }
    else if (!aiming && stick.id === null) grab(stick, e, x, y);
  });
  canvas.addEventListener('pointermove', e => {
    for (const p of [stick, aim]) if (e.pointerId === p.id) [p.x, p.y] = local(e);
  });
  const end = (e, thrown) => {
    if (e.pointerId === stick.id) stick.id = null;
    if (e.pointerId === aim.id) {
      if (thrown) release(api.target());
      aim.id = null;
    }
  };
  canvas.addEventListener('pointerup', e => end(e, true));
  canvas.addEventListener('pointercancel', e => end(e, false));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => { if (KEYS[e.code]) { keys.add(KEYS[e.code]); e.preventDefault(); } });
  window.addEventListener('keyup', e => keys.delete(KEYS[e.code]));
  window.addEventListener('blur', () => api.reset());

  const api = {
    stick, stickR: STICK_R,
    aiming: () => aim.id !== null,
    // Mouse: the point under the cursor (screen px). Touch: a drag vector as a share of full range, or null to cancel.
    target() {
      if (aim.id === null) return null;
      if (aim.mouse) return { point: [aim.x, aim.y] };
      const dx = aim.x - aim.ox, dy = aim.y - aim.oy, m = Math.hypot(dx, dy);
      return m < CANCEL_PX ? null : { drag: [dx / Math.max(m, FULL_PX), dy / Math.max(m, FULL_PX)] };
    },
    read() {
      let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
      if (stick.id !== null) {
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, m = Math.hypot(dx, dy);
        if (m > 6) { const k = Math.min(1, m / STICK_R) / m; x += dx * k; y += dy * k; }
      }
      return { x, y };
    },
    reset() { keys.clear(); stick.id = null; aim.id = null; },
  };
  return api;
}
