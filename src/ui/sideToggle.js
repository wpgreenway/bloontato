// Which side the action buttons (DASH) sit on. Changeable on any screen outside a round, and remembered.
import { actionSide, setActionSide } from './storage.js?v=mxzd4a5w';

export function createSideToggle() {
  const el = document.getElementById('side'), game = document.getElementById('game');
  const paint = () => {
    const side = actionSide();
    el.querySelector('b').textContent = side.toUpperCase();
    game.classList.toggle('actions-left', side === 'left');
  };
  el.addEventListener('click', () => { setActionSide(actionSide() === 'left' ? 'right' : 'left'); paint(); });
  paint();
  let shown = true;
  return {
    update(s) {
      const show = s.phase !== 'combat';
      if (show !== shown) { shown = show; el.hidden = !show; }
    },
  };
}
