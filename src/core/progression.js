import { KO, DEV } from '../data/config.js?v=mxy3x24u';

export const addXp = (state, n) => { state.xp += n; };
export const addGold = (state, n) => { state.gold += n; };

// Returns the XP actually lost. Gold is never touched.
export function loseXpOnKo(state) {
  const lost = Math.floor(state.xp * KO.xpLossFrac);
  state.xp -= lost;
  return lost;
}

export const devAddXp = state => addXp(state, DEV.xp);
export const devAddGold = state => addGold(state, DEV.gold);
