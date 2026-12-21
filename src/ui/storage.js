// Best wave / fastest win / mute, saved in localStorage. Every access is try/catch'd (Safari private mode, blocked storage);
// when storage is unavailable the values simply live in memory for the session.
const K = { best: 'capewatch.bestWave', fast: 'capewatch.fastestWin', mute: 'capewatch.mute' };
const mem = { best: 0, fast: 0, mute: 0 };
let loaded = false;

const read = k => { try { return globalThis.localStorage?.getItem(K[k]) ?? null; } catch { return null; } };
const write = (k, v) => { try { globalThis.localStorage?.setItem(K[k], String(v)); } catch { /* storage blocked: keep memory copy */ } };
const drop = k => { try { globalThis.localStorage?.removeItem(K[k]); } catch { /* ignore */ } };
const num = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };

function load() {
  if (loaded) return;
  loaded = true;
  mem.best = num(read('best')); mem.fast = num(read('fast')); mem.mute = read('mute') === '1' ? 1 : 0;
}

export const records = () => { load(); return { best: mem.best, fast: mem.fast }; };
export const isMuted = () => { load(); return !!mem.mute; };
export function setMuted(m) { load(); mem.mute = m ? 1 : 0; write('mute', mem.mute); }

// Call when a run ends. Returns which records were beaten.
export function recordRun(wave, won, seconds) {
  load();
  const out = { best: false, fast: false };
  if (wave > mem.best) { mem.best = wave; write('best', wave); out.best = true; }
  if (won && Number.isFinite(seconds) && seconds > 0 && (!mem.fast || seconds < mem.fast)) { mem.fast = seconds; write('fast', seconds); out.fast = true; }
  return out;
}

export function resetRecords() { load(); mem.best = 0; mem.fast = 0; drop('best'); drop('fast'); }
