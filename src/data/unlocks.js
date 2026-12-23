// First round each feature is available for. The between-round screen before that round is where it first shows.
// Nothing here has UI or behaviour until its phase is built; read it through isUnlocked() in core/buildings.js.
export const UNLOCKS = {
  xpShop: 2,
  goldSpending: 2,
  towerPads: 2,       // the two pads by the Base
  zapTower: 2,
  lanePads: 3,        // pads out along the lanes
  mortarTower: 3,
  baseUpgrades: 3,    // repair, max HP, Defensive Pulse
  barricades: 3,
  towerUpgrades: 3,
  tarTower: 4,
  wallBreakers: 4,
};
