import { UNLOCKS } from '../data/unlocks.js?v=mxypn8s5';

// The one place unlock flags are read. Derived from data + round every time, never stored.
export const isUnlocked = (key, round) => round >= (UNLOCKS[key] ?? Infinity);
