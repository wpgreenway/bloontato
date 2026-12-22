const STICK_R = 64;
const KEYS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
const DASH_KEYS = new Set(['Space', 'ShiftLeft', 'ShiftRight']);

// `inCombat` keeps Space from pressing a focused button mid-round.
export function createInput(canvas, inCombat = () => false) {
  const keys = new Set();
  const stick = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const api = { onTap: null };
  let down = null, dash = false;
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  canvas.addEventListener('pointerdown', e => {
    if (stick.active) return;
    const [x, y] = local(e);
    Object.assign(stick, { active: true, id: e.pointerId, ox: x, oy: y, x, y });
    down = { id: e.pointerId, x, y, t: performance.now(), moved: false };
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!stick.active || e.pointerId !== stick.id) return;
    [stick.x, stick.y] = local(e);
    if (down && Math.hypot(stick.x - down.x, stick.y - down.y) > 12) down.moved = true;
    e.preventDefault();
  });
  const end = e => { if (e.pointerId === stick.id) { stick.active = false; stick.id = null; down = null; } };
  // a quick, barely-moving press counts as a tap (pad hit testing) as well as a stick touch
  canvas.addEventListener('pointerup', e => {
    if (down && e.pointerId === down.id && !down.moved && performance.now() - down.t < 450) api.onTap?.(down.x, down.y);
    end(e);
  });
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if (KEYS[e.code]) { keys.add(KEYS[e.code]); e.preventDefault(); }
    if (DASH_KEYS.has(e.code) && inCombat()) { if (!e.repeat) dash = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', e => keys.delete(KEYS[e.code]));
  window.addEventListener('blur', () => { keys.clear(); stick.active = false; });

  return Object.assign(api, {
    stick, stickR: STICK_R,
    read() {
      let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
      let y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
      if (stick.active) {
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, m = Math.hypot(dx, dy);
        if (m > 6) { const k = Math.min(1, m / STICK_R) / m; x += dx * k; y += dy * k; }
      }
      const pressed = dash;
      dash = false;
      return { x, y, dash: pressed };
    },
    pressDash() { dash = true; },
    reset() { keys.clear(); stick.active = false; down = null; dash = false; },
  });
}
