// Collapsible corner debug drawer. Actions are passed in as hooks so this file stays DOM-only.
export function createDevDrawer(hooks) {
  const root = document.getElementById('dev');
  const items = [['xp', '+XP'], ['gold', '+Gold'], ['skip', 'Skip Round'], ['kill', 'Kill Hero'], ['perf', 'FPS']];
  root.innerHTML = '<button class="dev-toggle" aria-label="Dev tools" aria-expanded="false">🔧</button><div class="dev-panel" hidden>' +
    items.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('') + '</div>';
  const toggle = root.querySelector('.dev-toggle'), panel = root.querySelector('.dev-panel');
  const setOpen = open => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? '✕' : '🔧';
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  panel.addEventListener('click', e => {
    const b = e.target.closest('button[data-k]');
    if (b) hooks[b.dataset.k]?.();
  });
}
