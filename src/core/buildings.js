import { UNLOCKS } from '../data/unlocks.js?v=mxy3x24u';

// The one place unlock flags are read. Derived from data + round every time, never stored.
export const isUnlocked = (key, round) => round >= (UNLOCKS[key] ?? Infinity);
