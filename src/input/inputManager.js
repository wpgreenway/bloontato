const STICK_R = 64;
const KEYS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };

export function createInput(canvas) {
  const keys = new Set();
  const stick = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  canvas.addEventListener('pointerdown', e => {
    if (stick.active) return;
    const [x, y] = local(e);
    Object.assign(stick, { active: true, id: e.pointerId, ox: x, oy: y, x, y });
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!stick.active || e.pointerId !== stick.id) return;
    [stick.x, stick.y] = local(e);
    e.preventDefault();
  });
  const end = e => { if (e.pointerId === stick.id) { stick.active = false; stick.id = null; } };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => { if (KEYS[e.code]) { keys.add(KEYS[e.code]); e.preventDefault(); } });
  window.addEventListener('keyup', e => keys.delete(KEYS[e.code]));
  window.addEventListener('blur', () => { keys.clear(); stick.active = false; });

  return {
    stick, stickR: STICK_R,
    read() {
      let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
      let y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
      if (stick.active) {
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, m = Math.hypot(dx, dy);
        if (m > 6) { const k = Math.min(1, m / STICK_R) / m; x += dx * k; y += dy * k; }
      }
      return { x, y };
    },
    reset() { keys.clear(); stick.active = false; },
  };
}
