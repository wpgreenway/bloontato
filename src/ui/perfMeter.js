// Dev readout, off until toggled from the dev drawer. Frame rate and the worst frame over the last half second,
// plus how much of that time this game's own update and drawing took.
export function createPerfMeter() {
  const el = document.createElement('div');
  el.id = 'perf';
  el.hidden = true;
  document.getElementById('game').appendChild(el);
  let frames = 0, total = 0, worst = 0, work = 0;

  return {
    toggle() { el.hidden = !el.hidden; frames = total = worst = work = 0; },
    // `ms`: time since the last frame. `busy`: time spent in this frame's update and draw.
    frame(ms, busy, state) {
      if (el.hidden || !(ms > 0)) return;
      frames++;
      total += ms;
      worst = Math.max(worst, ms);
      work = Math.max(work, busy);
      if (total < 500) return;
      el.textContent = `${Math.round(1000 * frames / total)} fps · worst ${Math.round(worst)}ms · work ${work.toFixed(1)}ms · ${state.enemies.length} foes`;
      frames = total = worst = work = 0;
    },
  };
}
