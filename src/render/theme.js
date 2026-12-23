// Storybook diorama art direction: every colour, outline rule, extrusion height and shadow alpha.
// Rules: sunlight from the upper left, no pure black, tinted outlines on units only.

export const INK = '#1e3542';        // tinted outline
export const TRACK = '#1f3440';      // bar tracks and floating-text stroke
export const CREAM = '#fff6e4';

export const STROKE = { unit: 1.8, soft: 1.2, text: 4.5 };
export const DEPTH = { runner: 6, crusher: 9, shooter: 7, breaker: 8, base: 11, plinth: 6, coin: 3, court: 10, cliff: 21 };

export const LIGHT = {
  rim: 'rgba(255,250,230,0.48)',
  soft: 'rgba(255,250,230,0.22)',
};
// cast down-right, cool slate blue
export const SHADOW = {
  fill: 'rgba(26,48,66,0.24)',
  soft: 'rgba(26,48,66,0.14)',
  dx: 6, dy: 9,
};

export const WATER = {
  deep: '#2c7fa0', mid: '#43a3c2', shallow: '#72cad9', foam: 'rgba(244,253,252,0.92)',
  pulse: '226,250,250',  // rgb, alpha is animated
};
export const LAND = {
  grass: '#5cad53', sun: 'rgba(114,192,92,0.55)', shade: 'rgba(78,153,75,0.5)',
  lip: '#7cc962', lipShade: '#3f8244', tuft: '#3f8a41', tuftLit: '#86cf69',
  grainDark: 'rgba(36,92,40,0.22)', grainLit: 'rgba(214,244,160,0.26)',
  flower: '#fffbea', flowerHeart: '#ffd24a',
};
export const PATH = {
  verge: 'rgba(63,130,68,0.55)', edge: '#a98a5c', dirt: '#cbab76', worn: 'rgba(226,202,152,0.55)',
  grit: 'rgba(116,88,52,0.45)', pebble: '#e6d6b0',
};
export const ROCK = { light: '#827868', mid: '#635a4e', dark: '#4e473e' };
export const COURT = {
  stones: ['#eae0cb', '#e4d9c2', '#ddd2ba'], mortar: '#c8ba9d', lip: '#b3a282', lipDark: '#958566',
  moss: 'rgba(92,150,72,0.6)', rim: 'rgba(255,250,230,0.7)',
};
export const NATURE = {
  pine: ['#2f7446', '#3a8a4f', '#48a05a'], pineShade: '#225a3b', pineLit: '#74c46c',
  trunk: '#7a5637', shrub: '#3f9150', shrubLit: '#7cc468', shrubShade: '#2b6b40',
};

// Stone building pieces
export const MASONRY = { top: '#d9ccb2', topAlt: '#cfc0a3', side: '#96866a', joint: '#a8977a', crack: '#4a3f36', moss: '#6da352' };
export const KEEP = {
  top: '#ece3d0', side: '#a5957a', inner: '#cfc2a8', roof: '#d06a45', roofShade: '#a54a31',
  hurtTop: '#e2795f', hurtSide: '#93382f', hurtInner: '#c4574a', hurtRoof: '#b0343a', hurtRoofShade: '#7e2230',
  socket: '#35566a', core: '#35c4ec', coreLit: '#bff3ff', coreHalo: '53,196,236',
  hurtCore: '#ff8a70', hurtCoreLit: '#ffe0d4', hurtHalo: '255,110,90',
};
export const TOWER = {
  plinth: '#d6cab2', plinthSide: '#998a70', step: '#e8dec8',
  copper: '#d98a4a', copperSide: '#9c5a2c', brass: '#f0bd62',
  orb: '#7fe9ff', orbLit: '#f4feff', orbGold: '#ffd86b', orbHalo: '127,233,255',
  timber: '#a9713f', timberSide: '#74492a', iron: '#66788a', ironSide: '#41505f', ironLit: '#9fb3c4', muzzle: '#27384a',
};
export const TAR = { edge: '#140f1c', body: '#2e2638', shine: '#8d7fa6' };
export const BARRIER = { wood: '#a9713f', woodSide: '#74492a', tip: '#e8cfa0', iron: '#66788a', spot: '#ffe29a', ground: 'rgba(92,64,38,0.28)' };

export const BUILD = {
  socket: '#b9ab8e', socketDeep: '#a5967a', brass: '#c9932f', brassLit: '#ffe29a',
  select: 'rgba(255,246,228,0.9)', selectSoft: 'rgba(255,246,228,0.45)',
  range: 'rgba(255,246,228,0.7)', zapRange: 'rgba(150,235,255,0.85)', pulse: '255,246,228',
  boost: 'rgba(255,226,120,0.95)', aura: 'rgba(255,214,90,0.45)',
};

export const HERO_ART = {
  tunic: '#2aa9df', tunicSide: '#1b72a6', helmet: '#3fc0ee', visor: '#dff8ff', gold: '#ffcb45',
  cape: '#fff3dc', capeShade: '#e3cfae', ko: '#d9e6ea', koEdge: '#9fb4c0',
  range: 'rgba(255,246,228,0.6)', rangeUnder: 'rgba(31,52,64,0.14)', grab: 'rgba(255,214,110,0.6)',
};

// role: top face, extruded side, detail
export const ROLE = {
  runner:  { top: '#f7733f', side: '#b7471f', detail: '#ffc08a' },
  crusher: { top: '#c23457', side: '#851d38', detail: '#e8798f' },
  shooter: { top: '#8f5fd6', side: '#5c3797', detail: '#c3a2f2' },
  breaker: { top: '#c08a35', side: '#83591c', detail: '#e8bc6a' },
};
export const RAM = { top: '#d9e2e8', side: '#8b9aa8' };

export const STATUS = {
  flash: '#fff3d6', chill: '150,220,255', chillEdge: '#d8f5ff',
  mark: '#ff4d3d', markLit: '#fff3d6',
  flame: '#ff8a2a', flameCore: '#ffe072',
};

export const BOLT_ART = { rim: '#4a1228', body: '#e62b66', dot: '#fff8ef', trail: 'rgba(230,43,102,0.45)', halo: '230,43,102' };
export const GOLD_ART = { face: '#ffc938', edge: '#c98212', rim: '#5e3a08', inner: '#ffe27a', glint: '#fffdf2', warn: '#ff7a2a' };
export const SHOT_ART = { edge: '#1d6e96', body: '#a8efff', core: '#ffffff', ember: '#ff8a2a', emberCore: '#ffe072' };

export const BAR = { good: '#55d67a', mid: '#ffc938', low: '#ec5a4f', empty: '#40596a', foe: '#ffd9c2' };

export const FX = {
  xp: '#e2ccff', gold: '#ffd659', hurt: '#ff8fb1', lost: '#cbd8de', wall: '#ffe3b0', ko: CREAM, alarm: '#ff8f78',
  dust: '#e4d5b4', splinter: '#c9b48d', frost: '#bfeaff', spark: '#ffd27a',
  spawn: '#ff6f52', spawnLit: '#ffc24a', blast: '#ffb45a', pulse: '#fff2cf', smoke: '#aebdc6',
  beam: '#4fc8ff', beamCore: '#f6feff', beamHalo: 'rgba(95,205,255,0.28)',
  ember: '#ff8a2a', arc: '#b78bff', arcHalo: 'rgba(183,139,255,0.3)', courier: '#ffe27a', heal: '#8ef0a8',
  land: '#ffa53d', landFill: 'rgba(255,165,61,0.14)',
};

export const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
