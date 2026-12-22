// Map layouts in logical 1200x700 coordinates. Add a map here; core, render and UI read it through MAP.
const p = (x, y) => ({ x, y });

export const BASTION = {
  id: 'bastion',
  base: p(1100, 350),
  heroSpawn: p(930, 350),  // also the revive point
  // Ground enemies enter at the first point of a lane and never leave it (or the court round the Base).
  laneHalf: 62,
  court: 145,
  lanes: [
    { id: 'T', points: [p(0, 100), p(820, 100), p(1000, 175), p(1100, 350)] },
    { id: 'M', points: [p(0, 350), p(1100, 350)] },
    { id: 'B', points: [p(0, 600), p(820, 600), p(1000, 525), p(1100, 350)] },
  ],
  // Listed strongest first: the two at the meeting point cover the most path.
  pads: [
    { id: 'meetN', x: 920, y: 232 }, { id: 'meetS', x: 920, y: 468 },
    { id: 'midN', x: 710, y: 225 }, { id: 'midS', x: 710, y: 475 },
    { id: 'outN', x: 470, y: 225 }, { id: 'outS', x: 470, y: 475 },
    { id: 'far', x: 250, y: 475 },
  ],
  // What the Base tab frames: every pad and the Base.
  buildView: { x: 690, y: 350, w: 960, h: 420 },
};

export const MAP = BASTION;
