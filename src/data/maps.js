// Map layouts in logical px. A map may be larger than the 1200x700 view; the camera follows the hero.
// Add a map here; core, render and UI read it through MAP.
const p = (x, y) => ({ x, y });
const lane = (id, ...pts) => ({ id, points: pts.map(([x, y]) => p(x, y)) });

export const BASTION = {
  id: 'bastion',
  size: { w: 2000, h: 1500 },
  base: p(1770, 750),
  heroSpawn: p(1580, 750),  // also the revive point
  // Ground enemies enter at the first point of a lane and never leave it (or the court round the Base).
  laneHalf: 62,
  court: 145,
  // Far apart and zigzagging from separate entrances, joining only close to the Base.
  lanes: [
    lane('T', [420, 0], [440, 250], [760, 370], [1040, 140], [1390, 190], [1510, 490], [1770, 750]),
    lane('M', [0, 750], [300, 890], [620, 720], [930, 900], [1250, 750], [1770, 750]),
    lane('B', [420, 1500], [320, 1300], [690, 1180], [960, 1390], [1360, 1320], [1510, 1010], [1770, 750]),
  ],
  // The two `join` pads cover two lanes each, but only just outside the court. The rest cover one lane, earlier.
  pads: [
    { id: 'joinN', x: 1500, y: 650, join: true, unlock: 'towerPads' }, { id: 'joinS', x: 1500, y: 850, join: true, unlock: 'towerPads' },
    { id: 'T2', x: 1330, y: 310, unlock: 'lanePads' }, { id: 'B2', x: 1320, y: 1190, unlock: 'lanePads' }, { id: 'M2', x: 930, y: 775, unlock: 'lanePads' },
    { id: 'T1', x: 750, y: 230, unlock: 'lanePads' }, { id: 'B1', x: 690, y: 1310, unlock: 'lanePads' }, { id: 'M1', x: 320, y: 760, unlock: 'lanePads' },
  ],
  // One barricade spot per lane, about halfway, on a straight stretch of the centre line.
  barricades: [
    { id: 'barT', lane: 'T', x: 1250, y: 170 }, { id: 'barM', lane: 'M', x: 775, y: 810 }, { id: 'barB', lane: 'B', x: 1240, y: 1341 },
  ],
  // Where the Base tab first looks.
  buildFocus: p(1450, 750),
};

export const MAP = BASTION;
