// Collapsible corner debug drawer. The wrench toggles a small panel; actions are passed in (hooks) so this file stays DOM-only.
// hooks: { coins(), skip(), heal(), boss(), reset() }
export function createDevDrawer(hooks) {
  const root = document.getElementById('dev');
  const items = [['coins', '🪙 +100 Coins'], ['skip', '⏭️ Skip Wave'], ['heal', '💚 Heal Core/Hero'], ['boss', '⚡ Spawn Mini-Boss'], ['reset', '🏆 Reset High Score']];
  root.innerHTML = '<button class="dev-toggle" aria-label="Dev tools" aria-expanded="false">🔧</button><div class="dev-panel" hidden>' +
    items.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('') + '<div class="dev-msg"></div></div>';
  const toggle = root.querySelector('.dev-toggle'), panel = root.querySelector('.dev-panel'), msg = root.querySelector('.dev-msg');
  let open = false, timer = 0;
  const setOpen = o => { open = o; panel.hidden = !o; toggle.setAttribute('aria-expanded', o); toggle.textContent = o ? '✕' : '🔧'; };
  toggle.addEventListener('click', () => setOpen(!open));
  panel.addEventListener('click', e => {
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    hooks[b.dataset.k]?.();
    msg.textContent = '✓ ' + b.textContent.replace(/^\S+\s/, '');
    clearTimeout(timer); timer = setTimeout(() => { msg.textContent = ''; }, 1200);
  });
  return { close: () => setOpen(false) };
}
