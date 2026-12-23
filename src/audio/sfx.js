// Procedural Web Audio synth. Nothing loads from the network. The context is created lazily on the first user gesture,
// and every call is a silent no-op if audio is blocked or unsupported.
import { isMuted, setMuted } from '../ui/storage.js?v=my032gd9';

const GAP = { pew: 0.07, hit: 0.05, die: 0.06, coin: 0.04, fizzle: 0.15, bolt: 0.12, hurt: 0.15, ko: 0.5, revive: 0.5, base: 0.2, clear: 0.6, horn: 0.6, win: 1, lose: 1, dash: 0.1, frost: 0.3, bank: 0.08, boom: 0.12, buy: 0.08, coil: 0.2, bigdie: 0.1, growl: 1, alarm: 2, thump: 0.2, knock: 0.2, crumble: 0.4, pulse: 0.5, splat: 0.2, zap: 0.15, shuffle: 0.1, heal: 0.3 };  // min seconds between repeats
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
    pew:    () => tone('square', 880, 300, 0.07, 0.05),
    hit:    () => noise(0.05, 0.16, 2400, 1.2),
    die:    () => tone('sawtooth', 300, 70, 0.14, 0.12),
    coin:   () => { tone('triangle', 988, 988, 0.07, 0.16); tone('triangle', 1319, 1319, 0.16, 0.16, 0.06); },
    fizzle: () => tone('sine', 330, 180, 0.12, 0.07),
    bolt:   () => tone('sine', 620, 240, 0.18, 0.18),
    hurt:   () => { noise(0.14, 0.45, 700, 0.8, 'lowpass'); tone('square', 200, 90, 0.14, 0.15); },
    ko:     () => { tone('sawtooth', 440, 55, 0.7, 0.3); noise(0.4, 0.4, 350, 0.7, 'lowpass'); },
    revive: () => [60, 67, 72].forEach((n, i) => tone('triangle', NOTE(n), NOTE(n), 0.2, 0.16, i * 0.07)),
    base:   () => tone('sine', 140, 48, 0.2, 0.4),
    dash:   () => noise(0.16, 0.3, 1400, 0.6),
    frost:  () => { tone('sine', 1800, 500, 0.3, 0.09); noise(0.25, 0.12, 4000, 2); },
    bank:   () => tone('triangle', 1175, 1175, 0.08, 0.07),
    boom:   () => { noise(0.2, 0.3, 420, 0.7, 'lowpass'); tone('triangle', 180, 60, 0.18, 0.18); },
    coil:    () => tone('square', 1200, 600, 0.05, 0.035),
    thump:   () => tone('sine', 220, 90, 0.14, 0.2),
    splat:   () => noise(0.18, 0.22, 240, 0.8, 'lowpass'),
    knock:   () => noise(0.08, 0.25, 500, 1.5),
    crumble: () => { noise(0.45, 0.45, 260, 0.6, 'lowpass'); tone('sawtooth', 120, 45, 0.4, 0.2); },
    pulse:   () => { tone('sine', 220, 660, 0.25, 0.2); noise(0.25, 0.2, 800, 0.6); },
    bigdie:  () => { noise(0.22, 0.3, 300, 0.7, 'lowpass'); tone('sawtooth', 190, 40, 0.28, 0.18); },
    growl:   () => { tone('sawtooth', 95, 140, 0.3, 0.16); tone('square', 71, 105, 0.3, 0.08); },
    alarm:   () => [0, 0.2, 0.4].forEach(at => tone('square', 740, 560, 0.14, 0.14, at)),
    zap:     () => tone('sawtooth', 1500, 180, 0.09, 0.09),
    shuffle: () => [0, 0.05, 0.1].forEach(at => tone('triangle', 500 + at * 4000, 500 + at * 4000, 0.05, 0.12, at)),
    heal:    () => tone('sine', 520, 780, 0.2, 0.14),
    buy:    () => { tone('triangle', 660, 660, 0.08, 0.18); tone('triangle', 990, 990, 0.18, 0.18, 0.07); },
    horn:   () => { tone('sawtooth', 110, 98, 0.6, 0.18); tone('sawtooth', 165, 147, 0.6, 0.12); },
    clear:  () => [60, 64, 67, 72].forEach((n, i) => tone('triangle', NOTE(n), NOTE(n), 0.35, 0.16, i * 0.09)),
    win:    () => [[60, 0], [64, 0.14], [67, 0.28], [72, 0.42], [67, 0.62], [72, 0.76], [76, 0.9]].forEach(([n, at]) => {
      tone('square', NOTE(n), NOTE(n), 0.3, 0.1, at); tone('triangle', NOTE(n - 12), NOTE(n - 12), 0.3, 0.14, at); }),
    lose:   () => [67, 63, 60, 55].forEach((n, i) => tone('sawtooth', NOTE(n), NOTE(n - 1), 0.4, 0.14, i * 0.22)),
  };

  // core event type -> voice
  const CUES = {
    shot: 'pew', hit: 'hit', enemy_die: 'die', gold_pickup: 'coin', gold_despawn: 'fizzle', bolt_fire: 'bolt',
    hero_hit: 'hurt', hero_ko: 'ko', hero_revive: 'revive', base_hit: 'base', round_start: 'horn',
    round_clear: 'clear', win: 'win', lose: 'lose', dash: 'dash', frost: 'frost', gold_bank: 'bank', buy: 'buy',
    arc: 'zap', ember_burst: 'boom', courier: 'zap', reroll: 'shuffle', base_heal: 'heal',
    tower_zap: 'coil', mortar_fire: 'thump', mortar_hit: 'boom', barricade_hit: 'knock', barricade_down: 'crumble', tar_fire: 'thump', tar_hit: 'splat', pulse: 'pulse', base_low: 'alarm',
  };
  // some events pick a voice by the enemy involved
  const cueFor = e => e.type === 'enemy_die' && e.kind !== 'runner' ? 'bigdie'
    : e.type === 'enemy_spawn' && e.kind === 'breaker' ? 'growl' : CUES[e.type];

  return {
    unlock,
    play(name) {
      if (muted || !ac || ac.state !== 'running' || !VOICES[name]) return;
      const now = ac.currentTime;
      if (now - (lastAt[name] ?? -9) < GAP[name]) return;
      lastAt[name] = now;
      try { VOICES[name](); } catch { /* never let audio crash the game */ }
    },
    // reads the frame's events; main.js owns clearing the list
    consume(events) { for (const e of events) this.play(cueFor(e)); },
    isMuted: () => muted,
    setMuted(m) {
      muted = !!m; setMuted(muted);
      try { if (master) master.gain.value = muted ? 0 : 0.55; } catch { /* ignore */ }
    },
    toggle() { this.setMuted(!muted); return muted; },
  };
}
