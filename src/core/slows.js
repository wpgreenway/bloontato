// Every ground slow (tar puddle, Frost Ring chill) and the tar damage bonus.

// Speed multiplier for e right now. Slows never stack: the strongest wins.
export function slowFactor(state, e) {
  let f = e.chillT > 0 ? e.chillMul : 1;
  for (const p of state.puddles) if (Math.hypot(e.x - p.x, e.y - p.y) - e.r <= p.r) f = Math.min(f, p.slow);
  return f;
}

// Damage multiplier for e standing in tar (only an upgraded Tar Pot's puddles raise it). Never stacks.
export function tarAmp(state, e) {
  let f = 1;
  for (const p of state.puddles) if (p.amp > f && Math.hypot(e.x - p.x, e.y - p.y) - e.r <= p.r) f = p.amp;
  return f;
}
