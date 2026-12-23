// First round each feature is available for. The between-round screen before that round is where it first shows.
// Nothing here has UI or behaviour until its phase is built; read it through isUnlocked() in core/buildings.js.
export const UNLOCKS = {
  xpShop: 2,
  goldSpending: 2,
  towerPads: 2,       // the two pads by the Base
  zapTower: 2,
  lanePads: 2,        // pads out along the lanes
  outposts: 2,        // one per lane: holds enemies and pays Gold
  mortarTower: 3,
  baseUpgrades: 3,    // repair, max HP, Defensive Pulse
  towerUpgrades: 3,
  tarTower: 4,
  wallBreakers: 4,
};
