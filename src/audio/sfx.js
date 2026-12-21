// Procedural Web Audio synth. Nothing loads from the network. The context is created lazily on the first user gesture,
// and every call is a silent no-op if audio is blocked or unsupported.
import { isMuted, setMuted } from '../ui/storage.js?v=mxwswkkm';

const GAP = { pew: 0.07, zap: 0.06, frost: 0.15, boom: 0.12, coin: 0.04, level: 0.3, horn: 0.6, win: 1 };  // min seconds between repeats
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);

export function createSfx() {
  let ac = null, master = null, noiseBuf = null, muted = isMuted();
  const lastAt = {};

  function unlock() {
    try {
      // iPhone: play through the "media" channel so the Silent switch doesn't mute the game
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* unsupported */ }
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  for (const ev of ['pointerdown', 'touchend', 'keydown'])
    window.addEventListener(ev, unlock, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume().catch(() => {}); });

  // one enveloped oscillator; f1 -> f2 is a pitch slide
  function tone(type, f1, f2, dur, vol, at = 0) {
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, freq, q, type = 'bandpass') {
    const t0 = ac.currentTime, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t0); src.stop(t0 + dur + 0.05);
  }

  const VOICES = {
    pew:   () => tone('square', 980, 280, 0.09, 0.12),
    zap:   () => { noise(0.1, 0.35, 3200, 1.5); tone('sawtooth', 220, 90, 0.08, 0.1); },
    frost: () => [1568, 2093, 2637].forEach((f, i) => tone('sine', f, f * 1.02, 0.35, 0.08, i * 0.05)),
    boom:  () => { tone('sine', 150, 38, 0.32, 0.5); noise(0.25, 0.5, 400, 0.7, 'lowpass'); },
    coin:  () => { tone('triangle', 988, 988, 0.07, 0.14); tone('triangle', 1319, 1319, 0.16, 0.14, 0.06); },
    level: () => [60, 64, 67, 72].forEach((n, i) => tone('triangle', NOTE(n), NOTE(n), 0.35, 0.16, i * 0.09)),
    horn:  () => { tone('sawtooth', 110, 98, 0.8, 0.22); tone('sawtooth', 165, 147, 0.8, 0.14); },
    win:   () => [[60, 0], [64, 0.14], [67, 0.28], [72, 0.42], [67, 0.62], [72, 0.76], [76, 0.9]].forEach(([n, at]) => {
      tone('square', NOTE(n), NOTE(n), 0.3, 0.1, at); tone('triangle', NOTE(n - 12), NOTE(n - 12), 0.3, 0.14, at); }),
  };

  return {
    unlock,
    play(name) {
      if (muted || !ac || ac.state !== 'running' || !VOICES[name]) return;
      const now = ac.currentTime;
      if (now - (lastAt[name] ?? -9) < GAP[name]) return;
      lastAt[name] = now;
      try { VOICES[name](); } catch { /* never let audio crash the game */ }
    },
    // drain the sim's queued cues; muted/locked audio just discards them
    flush(events) { for (const e of events) this.play(e); events.length = 0; },
    isMuted: () => muted,
    setMuted(m) {
      muted = !!m; setMuted(muted);
      try { if (master) master.gain.value = muted ? 0 : 0.55; } catch { /* ignore */ }
    },
    toggle() { this.setMuted(!muted); return muted; },
  };
}
