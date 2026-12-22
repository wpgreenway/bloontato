// Mute flag, action-button side and best round. Every localStorage access is try/catch'd (Safari private mode, blocked storage);
// when storage is unavailable the values live in memory for the session.
const K = { mute: 'capewatch.mute', side: 'capewatch.actionSide', best: 'capewatch.poc.bestRound' };
const mem = { mute: 0, side: 'right', best: 0 };
let loaded = false;

const read = k => { try { return globalThis.localStorage?.getItem(K[k]) ?? null; } catch { return null; } };
const write = (k, v) => { try { globalThis.localStorage?.setItem(K[k], String(v)); } catch { /* blocked: keep memory copy */ } };

function load() {
  if (loaded) return;
  loaded = true;
  mem.mute = read('mute') === '1' ? 1 : 0;
  mem.side = read('side') === 'left' ? 'left' : 'right';
  const best = Number(read('best'));
  mem.best = Number.isFinite(best) && best > 0 ? best : 0;
}

export const isMuted = () => { load(); return !!mem.mute; };
export function setMuted(m) { load(); mem.mute = m ? 1 : 0; write('mute', mem.mute); }
export const actionSide = () => { load(); return mem.side; };
export function setActionSide(side) { load(); mem.side = side; write('side', side); }
export const bestRound = () => { load(); return mem.best; };
export function recordRound(n) { load(); if (n > mem.best) { mem.best = n; write('best', n); } }
