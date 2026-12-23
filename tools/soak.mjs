// Headless balance soak (dev tool only, not part of the game).
//   node tools/soak.mjs [--seeds 60] [--extra] [--only lazy,casual] [--src ./path/to/src]
//   node tools/soak.mjs --items [--pairs]   win % when a player goes out of its way for one store item (or two)
//     --free gives the item at the start instead, to weigh it apart from its price
// Plays whole runs with scripted players and prints where they lose. --extra adds Rounds 6-7 from data.
// The players only approximate a person: human playtests are the reference (see MILESTONES.md).
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname, join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1]; };
const src = resolve(opt('src', join(dirname(fileURLToPath(import.meta.url)), '..', 'src')));
const load = path => import(pathToFileURL(join(src, path)));

const { createState } = await load('core/gameState.js');
const { startRound, tick } = await load('core/simulation.js');
const { buyOffer, itemDef, reroll, rerollCost } = await load('core/store.js');
const { heroSpeed, maxHp, owned } = await load('core/items.js');
const B = await load('core/buildings.js');
const { ROUNDS, EXTRA_ROUNDS = [] } = await load('data/rounds.js');
const { ENEMIES } = await load('data/enemies.js');
const { BLASTER, COURIER, FROST } = await load('data/powers.js');
const { MAP } = await load('data/maps.js');
const { ITEMS } = await load('data/shop.js');

const rounds = args.includes('--extra') ? [...ROUNDS, ...EXTRA_ROUNDS] : ROUNDS;
const DT = 1 / 30;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// react: seconds between decisions. dodge: share of bolts noticed. wobble: steering error (radians).
// goldReach: how far it will go for a coin. spend: how it shops between rounds.
export const POLICIES = {
  // Not trying: slow to react, rarely dodges, only picks up nearby Gold, buys whatever is affordable at random.
  lazy:    { react: 0.55, dodge: 0.25, wobble: 0.6, goldReach: 130, spend: 'random' },
  // Pays attention but plays loosely. Calibrated to the Phase 3 playtest (lost in Round 4).
  casual:  { react: 0.40, dodge: 0.55, wobble: 0.35, goldReach: 260, spend: 'simple' },
  // Dodges well, fetches Gold, builds towers first and repairs when hurt.
  careful: { react: 0.18, dodge: 0.90, wobble: 0.10, goldReach: 450, spend: 'smart' },
  // Plays as well as `careful` but never leaves the Base. It should not be able to win this way.
  camper:  { react: 0.18, dodge: 0.90, wobble: 0.10, goldReach: 220, spend: 'smart', post: true },
  // The hero sits out after round 1: towers and outposts alone. It should fall just short.
  towers:  { react: 0.18, dodge: 0, wobble: 0, goldReach: 0, spend: 'smart', idle: true },
};

// What the `smart` shopper takes first. Items past SETTLE are only taken rather than reroll.
const LIKES = ['twin', 'overcharge', 'arc', 'mark', 'ember', 'courier', 'heavy', 'frost', 'armour', 'dash', 'prospector', 'medic', 'wind', 'glass', 'foreman', 'tar'];
const SETTLE = 8;

// Buy from the random store. `favour` items are bought first whenever offered, and rerolled for.
function shopXp(state, policy, rng, favour) {
  const offers = () => state.store.offers.map((o, slot) => ({ ...o, slot }));
  const buy = list => list.forEach(o => buyOffer(state, o.slot));
  const shuffled = () => offers().map(o => [rng(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const wanted = () => favour.filter(id => !owned(state, id) && (!itemDef(id).requires || owned(state, itemDef(id).requires)));
  for (let turn = 0; turn < 3; turn++) {
    buy(offers().filter(o => favour.includes(o.id)));
    // hold XP for a favourite that is on offer but not yet affordable
    if (offers().some(o => !o.sold && wanted().includes(o.id))) return;
    if (turn === 2 || !wanted().length || state.xp < rerollCost(state) + 45) break;
    reroll(state);
  }
  if (policy.spend === 'smart') {
    for (let turn = 0; turn < 3; turn++) {
      buy(offers().filter(o => LIKES.indexOf(o.id) < SETTLE).sort((a, b) => LIKES.indexOf(a.id) - LIKES.indexOf(b.id)));
      if (state.xp < rerollCost(state) + 45 || !reroll(state)) break;
    }
    buy(offers().sort((a, b) => LIKES.indexOf(a.id) - LIKES.indexOf(b.id)));
  } else {
    buy(shuffled());
    if (policy.spend === 'simple' && state.xp >= 60 && rng() < 0.5 && reroll(state)) buy(shuffled());
  }
}

function shop(state, policy, rng, favour) {
  const pick = list => list[Math.floor(rng() * list.length)];
  if (!policy.idle) shopXp(state, policy, rng, favour);
  // Gold
  const pads = () => MAP.pads.filter(p => !state.towers[p.id] && B.padOpen(state, p));
  // `lazy` picks any pad; the others take a pad by the Base first (Zap only there), then work out along the lanes.
  const tower = type => {
    const free = pads().filter(p => B.towerTypes(state, p).includes(type));
    if (!free.length) return false;
    const pad = policy.spend === 'random' ? pick(free) : free.find(p => !p.join || count() === 0) || free[0];
    return B.buildTower(state, pad.id, type);
  };
  // --no-rebuild / --no-tar / --no-up leave that defence or the upgrades out, to compare
  const rebuild = () => !args.includes('--no-rebuild') && MAP.outposts.forEach(o => B.buyOutpost(state, o.id));
  const upgrade = () => !args.includes('--no-up') && Object.keys(state.towers).some(id => B.upgradeTower(state, id));
  const types = args.includes('--no-tar') ? ['zap', 'mortar'] : ['zap', 'mortar', 'tar'];
  const hurt = () => state.base.hp / state.base.maxHp;
  const count = () => Object.keys(state.towers).length;
  if (policy.spend === 'random') {
    const offers = [
      () => B.repairBase(state), () => B.upgradeBaseHp(state), () => B.upgradePulse(state),
      () => tower(pick(types)), () => B.buyOutpost(state, pick(MAP.outposts).id), upgrade,
    ];
    for (let n = 0; n < 30; n++) pick(offers)();
    return;
  }
  if (hurt() < (policy.spend === 'smart' ? 0.6 : 0.4)) while (hurt() < 0.75 && B.repairBase(state));
  if (policy.spend === 'smart') {
    // towers first, upgrading as it goes; outposts and the Pulse with what is left
    const order = ['zap', 'zap', 'mortar', 'tar', 'mortar', 'zap', 'mortar', 'zap'];
    const want = () => { const t = order[count()] ?? 'zap'; return types.includes(t) && B.towerTypes(state).includes(t) ? t : 'zap'; };
    if (count() >= 2) rebuild();
    for (let n = 0; n < 20; n++) {
      if (count() >= 3 && upgrade()) continue;
      if (count() < 8 && tower(want())) continue;
      break;
    }
    if (count() >= 4) B.upgradePulse(state);
  } else {
    if (count() < 2) tower(pick(['zap', 'mortar']));
    for (let n = 0; n < 2 && count() >= 1; n++) {
      const r = rng();
      if (r < 0.2) B.upgradePulse(state); else if (r < 0.55) tower(pick(types)); else if (r < 0.75) upgrade(); else rebuild();
    }
  }
}

// Steering: returns the stick input the player holds until its next decision.
function decide(state, policy, memory, rng) {
  const h = state.hero, base = state.base, speed = heroSpeed(state);
  const toward = (p, stop = 0) => {
    const d = dist(h, p);
    if (d <= stop) return { x: 0, y: 0 };
    return { x: (p.x - h.x) / d, y: (p.y - h.y) / d };
  };
  let dir = null, dash = false;
  for (const b of state.bolts) {
    if (b.aimedAt !== 'hero') continue;
    if (!memory.has(b)) memory.set(b, rng() < policy.dodge);
    if (!memory.get(b)) continue;
    const v2 = b.vx * b.vx + b.vy * b.vy;
    const t = ((h.x - b.x) * b.vx + (h.y - b.y) * b.vy) / v2;
    if (t < 0 || t > 0.9) continue;
    const cx = b.x + b.vx * t - h.x, cy = b.y + b.vy * t - h.y;
    if (Math.hypot(cx, cy) > 45) continue;
    const s = b.vx * cy - b.vy * cx > 0 ? 1 : -1;  // step to the side the bolt will not pass
    const m = Math.sqrt(v2);
    dir = { x: s * b.vy / m, y: -s * b.vx / m };
    dash = t < 0.35;
    break;
  }
  if (!dir) {
    // most urgent enemy: shortest time to reach the Base, heavy hitters first
    let threat = null, best = Infinity;
    for (const e of state.enemies) {
      const def = ENEMIES[e.type];
      const eta = Math.max(0, dist(e, base) - (def.ranged ? def.ranged.standoff : base.r)) / def.speed;
      const score = eta - (def.damage ?? def.ranged.baseDamage) / 8 + dist(h, e) / speed * 0.5;  // shooters have no melee damage
      if (score < best) { best = score; threat = e; }
    }
    // With Overcharge and nothing pressing, hover by the tower that has the most to shoot.
    let post = null, busy = 0;
    // With Courier, swing past a tower that is ready to burst.
    if (owned(state, 'courier') && !policy.post && best > 2) {
      let near = 500;
      for (const pad of MAP.pads) {
        const tw = state.towers[pad.id], gap = dist(h, pad);
        if (tw && tw.burstCd <= 0 && !tw.near && gap < near && state.enemies.some(e => dist(pad, e) <= B.towerSpec(tw).range)) { near = gap; post = pad; }
      }
    }
    if (!post && owned(state, 'overcharge') && !policy.post && best > 2) {
      for (const pad of MAP.pads) {
        const tw = state.towers[pad.id];
        if (!tw) continue;
        const range = B.towerSpec(tw).range;
        const n = state.enemies.filter(e => dist(pad, e) <= range).length;
        if (n > busy) { busy = n; post = pad; }
      }
    }
    let coin = null, near = policy.goldReach;
    for (const d of state.drops) {
      const gap = dist(h, d);
      if (state.sweepT ? gap / speed < state.sweepT : gap < near) { if (!coin || gap < dist(h, coin)) { near = gap; coin = d; } }
    }
    if (coin && (state.sweepT || best > 1 || near < 90)) dir = toward(coin);
    else if (post) dir = toward(post, owned(state, 'courier') ? COURIER[1].radius * 0.8 : 130);
    else if (threat && !policy.post) dir = toward(threat, owned(state, 'frost') ? FROST[owned(state, 'frost')].radius * 0.8 : BLASTER.range * 0.75);
    else dir = toward(MAP.heroSpawn, 20);
  }
  const a = (rng() - 0.5) * 2 * policy.wobble, c = Math.cos(a), s = Math.sin(a);
  return { x: dir.x * c - dir.y * s, y: dir.x * s + dir.y * c, dash };
}

export function playRun(policy, seed, favour = [], free = []) {
  let x = seed * 2654435761 >>> 0;
  const rng = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const state = createState(seed, rounds);
  const log = [], memory = new Map();
  for (const id of free) state.items[id] = 1;
  state.hero.hp = state.hero.maxHp = maxHp(state);
  startRound(state);
  let began = 0;
  while (state.phase === 'combat') {
    let input = { x: 0, y: 0 }, wait = 0, t = 0;
    while (state.phase === 'combat') {
      if ((wait -= DT) <= 0) { input = decide(state, policy, memory, rng); wait = policy.react; }
      if (policy.idle && state.round > 1) state.hero.koT = 1e6;
      tick(state, input, DT);
      input.dash = false;
      state.events.length = 0;
      if ((t += DT) > 600) throw new Error(`seed ${seed}: round ${state.round} never ended`);
      if (!Number.isFinite(state.base.hp + state.hero.x + state.hero.y + state.xp + state.gold)) throw new Error('NaN');
    }
    log.push({ round: state.round, share: state.dealt.tower / (state.dealt.tower + state.dealt.hero + state.dealt.base || 1), secs: state.time - began, xp: state.xp, base: state.base.hp, gold: state.gold, towers: Object.keys(state.towers).length });
    if (state.phase !== 'between') break;
    shop(state, policy, rng, favour);
    log.at(-1).towersAfter = Object.keys(state.towers).length;
    began = state.time;
    startRound(state);
  }
  return { state, log };
}

const seeds = Number(opt('seeds', 60)), only = opt('only', '')?.split(',').filter(Boolean);
const winRate = (policy, favour) => Math.round(100 * Array.from({ length: seeds }, (_, i) => playRun(policy, i + 1, ...(args.includes('--free') ? [[], favour] : [favour]))).filter(x => x.state.phase === 'won').length / seeds);

if (args.includes('--items')) {
  const names = Object.keys(POLICIES).filter(n => (only.length ? only : ['lazy', 'casual', 'camper']).includes(n));
  const groups = ITEMS.flatMap((a, i) => args.includes('--pairs') ? ITEMS.slice(i + 1).map(b => [a.id, b.id]) : [[a.id]]);
  console.log(`win % over ${seeds} seeds when the player goes for: ${names.join(' / ')}`);
  console.log(`${'(nothing)'.padEnd(24)} ${names.map(n => winRate(POLICIES[n], [])).join(' / ')}`);
  const rows = groups.map(g => ({ g, wins: names.map(n => winRate(POLICIES[n], g)) }));
  const sum = r => r.wins.reduce((a, b) => a + b, 0);
  for (const r of rows.sort((a, b) => sum(b) - sum(a))) console.log(`${r.g.join(' + ').padEnd(24)} ${r.wins.join(' / ')}`);
} else {
  console.log(`${rounds.length} rounds, ${seeds} seeds. Columns: share of runs that survive each round; win %; typical towers by the last round.`);
  for (const [name, policy] of Object.entries(POLICIES)) {
    if (only.length && !only.includes(name)) continue;
    const runs = Array.from({ length: seeds }, (_, i) => playRun(policy, i + 1));
    const survive = rounds.map((_, r) => Math.round(100 * runs.filter(x => x.state.round > r + 1 || x.state.phase === 'won').length / seeds));
    const hpAfter = rounds.map((_, r) => {
      const v = runs.map(x => x.log[r]).filter(l => l && l.base > 0).map(l => l.base).sort((a, b) => a - b);
      return v.length ? v[v.length >> 1] : '-';
    });
    const towers = runs.map(x => Object.keys(x.state.towers).length).sort((a, b) => a - b)[seeds >> 1];
    const bought = runs.map(x => Object.values(x.state.items).reduce((a, b) => a + b, 0)).sort((a, b) => a - b)[seeds >> 1];
    const full = runs.filter(x => x.log.length === rounds.length).map(x => Object.values(x.state.items).reduce((a, b) => a + b, 0)).sort((a, b) => a - b);
    console.log(`         items bought per run: median ${bought}, in runs that reached the last round ${full[full.length >> 1] ?? '-'}`);
    const median = (r, key) => {
      const v = runs.map(x => x.log[r]?.[key]).filter(n => n !== undefined).sort((a, b) => a - b);
      return v.length ? Math.round(v[v.length >> 1]) : '-';
    };
    console.log(`         round secs ${rounds.map((_, r) => median(r, 'secs')).join(' ')} | unspent Gold at round end ${rounds.map((_, r) => median(r, 'gold')).join(' ')}`);
    console.log(`         tower share of damage % ${rounds.map((_, r) => { const v = runs.map(x => x.log[r]?.share).filter(n => n !== undefined).sort((a, b) => a - b); return v.length ? Math.round(100 * v[v.length >> 1]) : '-'; }).join(' ')}`);
    console.log(`${name.padEnd(8)} survive ${survive.join(' ')} | win ${survive.at(-1)}% | median Base HP ${hpAfter.join(' ')} | towers ${towers}`);
  }
}
