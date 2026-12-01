// The Frost King's Order — live party game server (VILPE USA Christmas edition). No dependencies.
// Players: GET /        DM big screen: GET /host?key=HOST_KEY
const http = require('http');
const fs = require('fs');
const path = require('path');
const G = require('./public/data.js');

const PORT = process.env.PORT || 3000;
const HOST_KEY = process.env.HOST_KEY || 'frost';
const PUB = path.join(__dirname, 'public');
// image version: changes whenever any image file changes, so browsers never show stale cached art
const IMGV = (() => { try { return ['img', 'audio'].flatMap(d => { try { return fs.readdirSync(path.join(__dirname, 'public', d)).map(f => { const st = fs.statSync(path.join(__dirname, 'public', d, f)); return d + f + st.size + st.mtimeMs; }); } catch (e) { return []; } }).join('').split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36); } catch (e) { return String(Date.now()); } })();
const STATIC = {
  '/': ['app.html', 'text/html; charset=utf-8'],
  '/host': ['app.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/data.js': ['data.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/qrcode.js': ['qrcode.js', 'text/javascript; charset=utf-8'],
};

// ---------------- game state ----------------
const rid = () => Math.random().toString(36).slice(2, 8);
// dice: tests (TEST_HOOKS=1 only) can queue exact results to check rules deterministically
const rigQ = [];
const d20 = () => (rigQ.length ? rigQ.shift() : G.d20());
const fresh = () => ({ runId: rid(), phase: 'lobby', scene: 0, winner: -1, hand: [0, 0, 0], tally: [0, 0, 0], tie: false,
  outcome: null, res: { g: 100, v: 0, m: 35 }, deadline: 0, guild: [], glory: {}, ending: null, awards: null, lastRolls: [], log: [], frost: null,
  eagle: 0, wish: 0, legs: [], feed: [], side: { rev: [], leg: [] }, bar: 0, barNext: 0, hire: [] });
let feedId = 0;
let H = fresh();
const players = new Map(); // pid -> {pid,n,c,vote:{k,v},roll:{k,r},conns,seen}
const clients = new Set(); // {res,pid,host}
const key = () => H.runId + '-' + H.scene;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// ---- hit points and Yule Luck (derived from the class, so a class change can't refill them) ----
// max hearts and Yule Luck come from the class plus subclass, feat and items
const fx = p => G.fxOf(p, H.eagle ? { all: 1 } : null);
const maxHp = p => G.maxHpOf(p);
const hpOf = p => Math.max(0, maxHp(p) - (p.dmg || 0));
const maxLuck = p => G.maxLuckOf(p);
const luckOf = p => Math.max(0, maxLuck(p) - (p.lu || 0));
const shieldOf = p => (p.shield ? 1 : 0) + (p.ward ? 1 : 0);
const LAST = G.SCENES.length - 1;
// this scene's difficulty: the scene's own DC plus the Frost King's bar (+1 after a legendary result, -1 after a failure)
const dcNow = () => G.SCENES[H.scene].dc + (H.bar || 0);
// ---- event feed for the TV (diamonds, revives, level-ups, purchases, legendary boosts) ----
function feed(t, o) { H.feed.push({ ...o, id: ++feedId, t, at: Date.now() }); if (H.feed.length > 40) H.feed.splice(0, H.feed.length - 40); }
// story extras (revives, legendary boosts) belong to the current scene's chapter
function side(kind, v) { const last = H.log[H.log.length - 1]; if (last && last.s === H.scene && H.phase !== 'intro') (last[kind] = last[kind] || []).push(v); else H.side[kind].push(v); }
// ---- XP and levels ----
let lvlBuf = null; // while set, level-up announcements are grouped (everyone levels at once after a scene)
function gainXp(p, n) {
  if (!n || !p || !p.n) return 0;
  const add = Math.round(n * (1 + (fx(p).xp || 0)));
  p.xp = (p.xp || 0) + add;
  if (p.xpk !== key()) { p.xpk = key(); p.xpn = 0; } p.xpn += add;
  while (G.levelOf(p.xp) > p.lvl) levelUp(p);
  return add;
}
function levelUp(p) {
  p.lvl++; const L = p.lvl;
  if ((L === 2 || L === 4 || L === 6) && !p.out) p.dmg = Math.max(0, (p.dmg || 0) - 1);
  if (L === 3) p.pend.push('sub');
  if (L === 5) p.pend.push('feat');
  const who = { n: p.n, c: p.c, a: p.a || 'm', id: p.pub };
  if (lvlBuf) (lvlBuf[L] = lvlBuf[L] || []).push(who); else feed('lvl', { L, who: [who] });
  if (L === 7) legendary(p);
}
function flushLvl() { const b = lvlBuf; lvlBuf = null; if (b) for (const L of Object.keys(b).sort()) feed('lvl', { L: +L, who: b[L] }); }
// level 7 before the final scene unleashes the class's legendary boost for the whole guild
function legendary(p) {
  const lg = G.LEGEND[p.c]; if (!lg) return;
  if (H.scene >= LAST) { feed('leg', { n: p.n, c: p.c, a: p.a || 'm', lid: lg.id, late: true }); return; }
  const all = [...players.values()].filter(q => q.n);
  switch (lg.id) {
    case 'oath': for (const q of all) { if (q.out) { q.out = false; q.dmg = maxHp(q) - 1; q.revd = (q.revd || 0) + 1; } else q.dmg = Math.max(0, (q.dmg || 0) - 1); } break;
    case 'forge': H.res.v += 1000; break;
    case 'eagle': H.eagle = 1; break;
    case 'heist': for (const q of all) { q.coins += 15; q.insp += 5; } break;
    case 'ballad': H.res.m = clamp(H.res.m + 20, 0, 100); break;
    case 'wish': H.wish++; break;
  }
  H.legs.push({ n: p.n, c: p.c, lid: lg.id, s: H.scene });
  side('leg', { n: p.n, lid: lg.id });
  feed('leg', { n: p.n, c: p.c, a: p.a || 'm', lid: lg.id });
}
const rollDone = (p, k) => !!(p.roll && p.roll.k === k && p.roll.done);

function online() {
  const now = Date.now();
  return [...players.values()].filter(p => p.n && (p.conns > 0 || now - p.seen < 90000));
}
// everyone shown on screens: online players, plus anyone who already rolled this scene (their roll still counts)
function listed() {
  const on = new Set(online()); const k = key();
  for (const p of players.values()) if (p.n && p.roll && p.roll.k === k) on.add(p);
  return [...on];
}
function liveTally() {
  const t = [...H.hand];
  for (const p of online()) if (p.vote && p.vote.k === key()) t[p.vote.v]++;
  return t;
}
function liveRolls() {
  const out = [];
  for (const p of players.values()) if (p.n && p.roll && p.roll.k === key()) out.push({ pid: p.pid, n: p.n, c: p.roll.c || p.c, r: p.roll.r, phone: true });
  for (const g of H.guild) out.push({ n: null, c: null, r: g, phone: false });
  for (const r of H.hire) out.push({ n: 'Hireling', c: null, r, phone: false, hire: true });
  return out;
}

// Auto-advance: once every online player has voted (or rolled), move on after a short pause
let autoTimer = null, autoKey = '';
const active = () => { const now = Date.now(); return online().filter(p => p.conns > 0 || now - p.seen < 15000); };
const standing = () => active().filter(p => !p.out);
// rescue gifts get dearer: 5, 7, 9 ... inspiration for the same hero within one rescue
const giftsOf = p => (H.rescue && H.rescue.givers[p.pub] && H.rescue.givers[p.pub].k) || 0;
const canGive = p => p.insp >= G.giveCost(giftsOf(p));
function allDone() {
  const ps = active(); if (!ps.length) return false; const k = key();
  if (H.phase === 'vote') return ps.every(p => p.vote && p.vote.k === k);
  if (H.phase === 'roll') { const st = standing(); return st.length > 0 && st.every(p => rollDone(p, k)); }
  if (H.phase === 'rescue') return ps.every(p => p.done === k || !canGive(p)) || rescueNeed() === 0;
  return false;
}
function checkAuto() {
  const tag = H.runId + '|' + H.scene + '|' + H.phase;
  if (!allDone()) { if (autoTimer && autoKey === tag) { clearTimeout(autoTimer); autoTimer = null; autoKey = ''; } return; }
  if (autoTimer && autoKey === tag) return;
  clearTimeout(autoTimer); autoKey = tag;
  autoTimer = setTimeout(() => {
    autoTimer = null; autoKey = '';
    if (H.runId + '|' + H.scene + '|' + H.phase === tag && allDone()) { advance(); broadcast(); }
  }, H.phase === 'roll' ? 4100 : H.phase === 'rescue' ? 2500 : 3500);
}
const VOTE_MS = 35000;
let voteTimer = null;
function advance() {
  switch (H.phase) {
    case 'lobby': H.phase = 'rules'; for (const p of players.values()) if (p.n) { p.lockC = p.c; p.lockRun = H.runId; } break;
    case 'rules': H.phase = 'intro'; H.scene = 0; break;
    case 'intro': {
      H.phase = 'vote'; H.hand = [0, 0, 0]; H.deadline = Date.now() + VOTE_MS;
      // when time runs out the vote closes by itself: most votes wins, ties (or no votes) are drawn at random
      const tag = H.runId + '|' + H.scene + '|vote';
      clearTimeout(voteTimer);
      voteTimer = setTimeout(() => { if (H.runId + '|' + H.scene + '|' + H.phase === tag) { advance(); broadcast(); } }, VOTE_MS + 300);
      break;
    }
    case 'vote': {
      const tl = liveTally(); H.tally = tl; const max = Math.max(...tl);
      const tops = [0, 1, 2].filter(i => tl[i] === max);
      H.tie = max > 0 && tops.length > 1; H.winner = tops[Math.floor(Math.random() * tops.length)];
      for (const p of online()) if (p.vote && p.vote.k === key() && p.vote.v !== H.winner) p.rebel = (p.rebel || 0) + 1;
      H.phase = 'roll'; H.guild = []; H.deadline = Date.now() + 30000;
      // small guilds get hireling dice so the guild always rolls at least HIRE_MIN dice
      H.hire = []; for (let i = standing().length; i < G.HIRE_MIN; i++) H.hire.push(d20());
      break;
    }
    case 'roll': computeRoll(); break;
    case 'rescue': finalizeRoll(); break;
    case 'result':
      if (H.frost && !H.frost.started && H.frost.list.length) startFrost();
      else nextScene();
      break;
    case 'frost':
      if (!frostAllDone()) resolveFrost(); // first click settles any missing saves on screen, the next one moves on
      else nextScene();
      break;
    case 'ending': H.phase = 'awards'; H.reveal = (H.awards || []).length * 1500 + 4000; H.deadline = Date.now() + H.reveal; break;
    case 'awards': H.phase = 'story'; H.storyAt = Date.now(); H.deadline = 0; break;
    case 'story': clearTimeout(frostTimer); H = fresh(); for (const p of players.values()) resetStash(p); break;
  }
}
const RESCUE_MS = 20000;
let rescueTimer = null;
function resetStash(p) { p.maxSt = 0; p.maxCold = 0; p.rebel = 0; p.coins = G.START_GOLD; p.insp = 0;
  p.xp = 0; p.lvl = 1; p.xpk = ''; p.xpn = 0; p.pend = []; p.sub = null; p.feat = null; p.inv = []; p.hero = 0; p.shield = 0; p.ward = 0; p.dia = 0; p.potK = ''; p.spent = 0; p.rev = 0; p.revd = 0; p.diaK = ''; p.buys = {}; p.streak = 0; p.cold = 0; p.given = 0; p.loot = null; p.vote = null; p.roll = null; p.done = null;
  p.dmg = 0; p.lu = 0; p.out = false; p.fell = -1; p.sv = 0; p.bit = 0; p.lucky = 0; p.lockC = null; p.lockRun = null; }
function nextScene() {
  clearTimeout(frostTimer); H.frost = null;
  // College of Hype: every standing hype bard gives each standing teammate +1 inspiration
  const st = [...players.values()].filter(p => p.n && !p.out && p.lockRun === H.runId);
  const hype = st.filter(p => fx(p).hype).length;
  if (hype) for (const p of st) p.insp += hype;
  if (H.scene < G.SCENES.length - 1) { H.scene++; H.bar = H.barNext || 0; H.barNext = 0; H.hire = []; H.phase = 'intro'; H.outcome = null; H.winner = -1; H.lastRolls = []; H.rescue = null; H.roll = null; }
  else { finishGame(); H.phase = 'ending'; }
}
// ---------------- frostbite saves ----------------
const FROST_MS = 30000;
let frostTimer = null;
function startFrost() {
  H.phase = 'frost'; H.frost.started = true; H.deadline = Date.now() + FROST_MS;
  const tag = H.runId + '|' + H.scene;
  clearTimeout(frostTimer);
  frostTimer = setTimeout(() => { if (H.phase === 'frost' && H.runId + '|' + H.scene === tag && !frostAllDone()) { resolveFrost(); broadcast(); } }, FROST_MS + 300);
}
const frostAllDone = () => !H.frost || H.frost.list.every(e => e.done);
// a failed save costs 1 heart (2 on a natural 1 or after a total collapse); a shield heart (cloak or ward) soaks one point
function frostHit(e, p) {
  e.done = true; e.wait = false; e.hit = true; e.at = Date.now();
  let d = G.frostDmg(H.frost.tier, e.r); e.dmg = d;
  if (p) {
    if (p.shield) { p.shield = 0; d--; e.blk = 'shield'; } else if (p.ward) { p.ward = 0; d--; e.blk = 'ward'; }
    e.lost = d;
    if (d > 0) { p.dmg = (p.dmg || 0) + d; p.bit = (p.bit || 0) + 1; if (hpOf(p) <= 0 && !p.out) { p.dmg = maxHp(p); p.out = true; p.fell = H.scene; e.fell = true; } }
  }
  frostLog();
}
function frostSaved(e, p) { e.done = true; e.wait = false; e.saved = true; e.at = Date.now(); if (p) { p.sv = (p.sv || 0) + 1; gainXp(p, G.XPV.save); } frostLog(); }
const frostOk = e => e.r === 20 || (e.r !== 1 && e.r >= e.need);
// Diviner: roll twice, keep the better
const frostDie = p => { let r = d20(); if (p && fx(p).adv) r = Math.max(r, d20()); return r; };
// settle a save after a roll: pass, wait for a Yule Luck decision, or take the frostbite
function frostSettle(e, p) {
  if (frostOk(e)) frostSaved(e, p);
  else if (p && luckOf(p) > 0 && !p.out) e.wait = true;
  else frostHit(e, p);
}
// deadline or DM click: roll for anyone who hasn't, and undecided players take the frostbite
function resolveFrost() {
  if (!H.frost) return;
  for (const e of H.frost.list) {
    if (e.done) continue;
    const p = players.get(e.pid);
    if (e.r == null) { e.r = frostDie(p); e.auto = true; }
    if (frostOk(e)) frostSaved(e, p); else frostHit(e, p);
  }
  clearTimeout(frostTimer); H.deadline = 0;
}
function frostLog() {
  const last = H.log[H.log.length - 1]; if (!last || !H.frost || last.s !== H.scene) return;
  last.bit = H.frost.list.filter(e => e.hit && e.lost > 0).map(e => e.n); last.fell = H.frost.list.filter(e => e.fell).map(e => e.n);
  if (frostAllDone()) H.deadline = 0;
}
// Step 1 (end of rolling): guild average, personal streaks and loot. May open a rescue window.
function computeRoll() {
  let rolls = liveRolls();
  // heroes who never rolled leave a gap: hirelings top the guild up to HIRE_MIN dice
  while (rolls.length < G.HIRE_MIN) { H.hire.push(d20()); rolls = liveRolls(); }
  const sc = { ...G.SCENES[H.scene], dc: dcNow() }, o = sc.o[H.winner], k = key();
  const totals = rolls.map(x => ({ ...x, ...totOf(x, o.tag) }));
  const sum = totals.reduce((s, x) => s + x.tot, 0), n = totals.length, avg = sum / n;
  const tier0 = G.tierOf(avg, sc.dc);
  for (const x of totals) {
    if (!x.phone) continue;
    const p = players.get(x.pid); if (!p) continue;
    if (x.tot >= sc.dc) { p.streak++; p.cold = 0; } else { p.cold++; p.streak = 0; }
    p.maxSt = Math.max(p.maxSt || 0, p.streak); p.maxCold = Math.max(p.maxCold || 0, p.cold);
    const base = tier0 === 'severe' ? { c: 0, i: 0 } : G.lootOf(x.r, x.c);
    const mult = G.streakMult(p.streak);
    const F = fx(p), c = Math.round(base.c * mult * (1 + (F.gold || 0))), i = Math.round(base.i * mult * (1 + (F.insp || 0)));
    p.coins += c; p.insp += i; p.loot = { k, c, i, mult, streak: p.streak, cold: p.cold };
  }
  H.roll = { sum, n, avg, tier0, dc: sc.dc, totals };
  const leaders = listed().filter(p => fx(p).lead);
  if ((tier0 === 'fail' || tier0 === 'partial') && (online().some(canGive) || leaders.length)) {
    const target = tier0 === 'fail' ? 'partial' : 'success';
    H.rescue = { pts: 0, target, thr: target === 'partial' ? sc.dc - 3 : sc.dc, givers: {}, until: Date.now() + RESCUE_MS };
    // Inspiring Leader: every rescue starts with free points
    for (const p of leaders) { const f = fx(p).lead; H.rescue.pts += f; H.rescue.givers[p.pub] = { id: p.pub, n: p.n, c: p.c, pts: f, free: true }; }
    for (const p of players.values()) p.done = null;
    H.phase = 'rescue'; H.deadline = H.rescue.until;
    const tag = H.runId + '|' + H.scene;
    clearTimeout(rescueTimer);
    rescueTimer = setTimeout(() => { if (H.phase === 'rescue' && H.runId + '|' + H.scene === tag) { finalizeRoll(); broadcast(); } }, RESCUE_MS + 300);
  } else { H.rescue = null; finalizeRoll(); }
}
// a phone roll's total with the hero's gear, subclass, feat, guild boosts and a Potion of Heroism
function totOf(x, tag) {
  if (x.hire) return { tot: x.r === 1 ? 0 : x.r + G.HIRE_MOD + (x.r === 20 ? 5 : 0), crit: x.r === 20 };
  if (!x.phone) return { tot: G.rollTotal(x.r, null, tag), crit: x.r === 20 };
  const p = players.get(x.pid); const F = p ? fx(p) : null, hb = p && p.roll ? p.roll.hb || 0 : 0;
  return { tot: G.taskTotal(x.r, x.c, tag, F, hb), crit: G.isCrit(x.r, F) };
}
const rescueNeed = () => H.rescue ? Math.max(0, Math.ceil(H.rescue.thr * H.roll.n - H.roll.sum - H.rescue.pts - 1e-9)) : 0;
// Step 2: apply the (possibly rescued) result
function finalizeRoll() {
  clearTimeout(rescueTimer);
  const R = H.roll, sc = { ...G.SCENES[H.scene], dc: R.dc }, o = sc.o[H.winner];
  const pts = H.rescue ? H.rescue.pts : 0;
  const avg = (R.sum + pts) / R.n;
  let tier = G.tierOf(avg, sc.dc);
  const maxIdx = G.TIERS.indexOf(R.tier0) + (H.rescue ? 1 : 0);
  if (G.TIERS.indexOf(tier) > maxIdx) tier = G.TIERS[maxIdx];
  // Wish (a Sensor Wizard's legendary boost): this result is one level better
  let wished = false;
  if (H.wish > 0 && tier !== 'legendary') { H.wish--; tier = G.TIERS[G.TIERS.indexOf(tier) + 1]; wished = true; }
  const mult = { legendary: 1.5, success: 1, partial: 0.75, fail: 1, severe: 1.5 }[tier];
  const base = (tier === 'fail' || tier === 'severe') ? o.lose : o.win;
  const d = { g: Math.round(base.g * mult / 10) * 10, v: Math.round(base.v * mult / 50) * 50, m: Math.round(base.m * mult) };
  H.res.v = Math.max(0, H.res.v + d.v); H.res.m = clamp(H.res.m + d.m, 0, 100);
  // story gold is shared out as coins to every player in the game
  const share = Math.round(d.g / 10);
  if (share) for (const p of listed()) p.coins = Math.max(0, p.coins + share);
  const totals = R.totals;
  const best = totals.filter(x => x.phone).sort((a, b) => b.tot - a.tot)[0];
  const rescued = G.TIERS.indexOf(tier) > G.TIERS.indexOf(R.tier0) && !(wished && G.TIERS.indexOf(tier) - G.TIERS.indexOf(R.tier0) === 1 && !pts);
  // XP: the guild's result for everyone (frozen spirits too), +2 for beating the difficulty, +2 and a diamond for a critical
  lvlBuf = {};
  const xpTier = G.XPV.tier[tier] || 0;
  for (const p of listed()) gainXp(p, xpTier);
  const dias = [];
  for (const x of totals) {
    if (!x.phone) continue; const p = players.get(x.pid); if (!p) continue;
    let e = 0; if (x.tot >= sc.dc) e += G.XPV.beat;
    if (x.crit) { e += G.XPV.nat20; p.dia = (p.dia || 0) + 1; p.diaK = key(); dias.push(p.n); feed('dia', { n: p.n, c: p.c, a: p.a || 'm', r: x.r }); }
    gainXp(p, e);
  }
  flushLvl();
  H.barNext = G.barAfter(tier);
  // Abjurer's Arcane Ward recharges after a successful scene
  if (tier === 'success' || tier === 'legendary') for (const p of listed()) if (!p.out && p.sub === 'abjurer') p.ward = 1;
  H.outcome = { avg: Math.round(avg * 10) / 10, avg0: Math.round(R.avg * 10) / 10, dc: sc.dc, tier, tier0: R.tier0, rescued, wished, pts, n: totals.length, delta: d, share, xp: xpTier, dias,
    crit: totals.filter(x => x.crit && x.phone).map(x => x.n).slice(0, 8),
    fum: totals.filter(x => x.r === 1 && x.phone).map(x => x.n).slice(0, 8),
    best: best ? { n: best.n, t: best.tot } : null };
  H.lastRolls = totals.map(x => ({ n: x.n, c: x.c, r: x.r, tot: x.tot }));
  const donor = H.rescue ? Object.values(H.rescue.givers).sort((a, b) => b.pts - a.pts)[0] : null;
  H.log.push({ s: H.scene, w: H.winner, tier, tier0: R.tier0, avg: Math.round(avg * 10) / 10, dc: sc.dc, tally: H.tally, tie: H.tie,
    hero: best ? { n: best.n, c: best.c, t: best.tot } : null,
    crit: totals.filter(x => x.crit && x.phone).map(x => x.n).slice(0, 6), fum: totals.filter(x => x.r === 1 && x.phone).map(x => x.n).slice(0, 6),
    rescued, wished, resc: !!H.rescue, pts, donor: donor ? donor.n : null, bit: [], fell: [], rev: H.side.rev, leg: H.side.leg });
  H.side = { rev: [], leg: [] };
  // who must resist the frost: heroes who missed the difficulty after anything short of legendary (harder target),
  // and, when the plan went partial or worse, also those who beat it (easier target)
  const needB = G.frostNeed(tier, true), needA = G.frostNeed(tier, false), need = needB;
  H.frost = null;
  if (needB > 0 || needA > 0) {
    // frost bonuses: gear, subclass and feat, plus the best Oath of Warmth aura among standing heroes
    const aura = Math.max(0, ...standing().map(q => fx(q).aura || 0));
    const list = totals.filter(x => x.phone && (x.tot < sc.dc ? needB : needA) > 0).map(x => ({ x, p: players.get(x.pid) })).filter(({ p }) => p && p.n && !p.out)
      .map(({ x, p }) => { const below = x.tot < sc.dc, base = below ? needB : needA, b = (fx(p).frost || 0) + aura;
        return { pid: p.pid, id: p.pub, n: p.n, c: p.c, a: p.a || 'm', r: null, done: false, wait: false, hit: false, saved: false, fell: false, lk: 0, below, base, b, need: Math.max(2, base - b), adv: !!fx(p).adv }; });
    if (list.length) H.frost = { k: key(), tier, need, needA, started: false, list };
  }
  // a legendary result warms the guild: everyone standing heals 1 heart
  if (tier === 'legendary') { let healed = 0; for (const p of listed()) if (!p.out && (p.dmg || 0) > 0) { p.dmg--; healed++; } H.outcome.celeb = healed; }
  for (const x of totals) {
    if (!x.phone) continue;
    const g = H.glory[x.pid] || (H.glory[x.pid] = { n: x.n, sum: 0, raw: 0, n20: 0, n1: 0, hi: 0, cnt: 0 });
    g.n = x.n; g.raw += x.r; g.sum += x.tot + (x.crit ? 10 : 0); g.cnt++; if (x.r === 20) g.n20++; if (x.r === 1) g.n1++; g.hi = Math.max(g.hi, x.r);
  }
  H.phase = 'result'; H.deadline = 0;
}
function finishGame() {
  const r = H.res;
  const full = r.v >= 10000;
  let id;
  if (r.v < 4000 || r.m < 20) id = 'disaster';
  else if (full && r.m >= 85) id = 'legendary';
  else if (full && r.m >= 40) id = 'success';
  else if (full) id = 'grumpy';
  else if (r.v >= 7500 && r.m >= 40) id = 'short';
  else id = 'messy';
  H.ending = { id, v: r.v, m: r.m, g: r.g };
  const ps = [...players.values()].filter(p => p.n && H.glory[p.pid]);
  const st = ps.map(p => { const g = H.glory[p.pid]; return { n: p.n, c: p.c, pts: g.sum, avg: Math.round(g.raw / g.cnt * 10) / 10, n20: g.n20, n1: g.n1, hi: g.hi,
    st: p.maxSt || 0, cd: p.maxCold || 0, rb: p.rebel || 0, co: p.coins, in: p.insp, gv: p.given, hp: hpOf(p), max: maxHp(p), sv: p.sv || 0, out: !!p.out,
    lvl: p.lvl || 1, xp: p.xp || 0, dia: p.dia || 0, sp: p.spent || 0, rv: p.rev || 0, rd: p.revd || 0 }; }).sort((a, b) => b.pts - a.pts);
  H.stats = st.slice(0, 24);
  const aw = [];
  const top = (f, ok) => { const c = st.filter(ok || (() => true)).sort(f)[0]; return c; };
  const add = (k, p, x) => { if (p) aw.push({ k, n: p.n, c: p.c, x }); };
  if (st.length) {
    if (st.length > 2) { const p = top((a, b) => a.pts - b.pts); add('snack', p, p.pts); }
    { const p = top((a, b) => (b.n1 - a.n1) || (a.avg - b.avg), p => p.n1 > 0); add('fumble', p, p && p.n1); }
    { const p = top((a, b) => b.cd - a.cd, p => p.cd >= 2); add('cold', p, p && p.cd); }
    { const p = top((a, b) => b.rb - a.rb, p => p.rb > 0); add('rebel', p, p && p.rb); }
    { const p = top((a, b) => b.gv - a.gv, p => p.gv > 0); add('gen', p, p && p.gv); }
    { const p = top((a, b) => b.sp - a.sp, p => p.sp > 0); add('shop', p, p && p.sp); }
    { const p = top((a, b) => b.rv - a.rv, p => p.rv > 0); add('angel', p, p && p.rv); }
    { const p = top((a, b) => b.rd - a.rd, p => p.rd > 0 && !p.out); add('phoenix', p, p && p.rd); }
    { const p = top((a, b) => (b.xp - a.xp), p => p.lvl >= 2); add('sage', p, p && p.lvl); }
    { const p = top((a, b) => b.st - a.st, p => p.st >= 2); add('streak', p, p && p.st); }
    { const p = top((a, b) => (b.sv - a.sv) || (b.hp - a.hp), p => p.sv >= 2 && !p.out); add('tough', p, p && p.sv); }
    { const p = top((a, b) => (b.n20 - a.n20) || (b.hi - a.hi)); add('luck', p, p.n20 ? p.n20 : p.hi); if (aw.length) aw[aw.length - 1].hi = !p.n20; }
    { const p = top((a, b) => b.pts - a.pts); add('mvp', p, p.pts); }
  }
  H.awards = aw;
}

// ---------------- broadcasting ----------------
function publicState() {
  const k = key();
  return {
    runId: H.runId, phase: H.phase, scene: H.scene, winner: H.winner, tie: H.tie,
    tally: H.phase === 'vote' ? liveTally() : H.tally, hand: H.hand, outcome: H.outcome,
    res: { ...H.res, g: [...players.values()].filter(p => p.n).reduce((s, p) => s + p.coins, 0), i: [...players.values()].filter(p => p.n).reduce((s, p) => s + p.insp, 0), x: [...players.values()].filter(p => p.n).reduce((s, p) => s + (p.xp || 0), 0) },
    feed: H.feed.slice(-20), eagle: H.eagle, wish: H.wish, legs: H.legs, dc: dcNow(), bar: H.bar || 0, hire: H.phase === 'roll' ? H.hire : [],
    roll: H.phase === 'rescue' && H.roll ? { sum: H.roll.sum, n: H.roll.n, avg: Math.round(H.roll.avg * 10) / 10, tier0: H.roll.tier0, dc: H.roll.dc } : null,
    rescue: H.phase === 'rescue' && H.rescue ? { pts: H.rescue.pts, target: H.rescue.target, thr: H.rescue.thr, need: rescueNeed(),
      givers: Object.values(H.rescue.givers).sort((a, b) => b.pts - a.pts).slice(0, 12) } : null,
    left: Math.max(0, H.deadline - Date.now()), ending: H.ending, awards: H.awards, stats: (H.phase === 'awards' || H.phase === 'story') ? H.stats : null, storyMs: H.phase === 'story' ? Date.now() - H.storyAt : 0, iv: IMGV, reveal: H.reveal || 0, guild: H.guild, lastRolls: H.lastRolls, log: H.log,
    players: listed().map(p => ({ id: p.pub, n: p.n, c: p.c, a: p.a || 'm', voted: !!(p.vote && p.vote.k === k), r: p.roll && p.roll.k === k ? p.roll.r : null, rd: rollDone(p, k), lk: p.roll && p.roll.k === k ? p.roll.lk || 0 : 0,
      t: p.roll && p.roll.k === k && H.winner >= 0 ? totOf({ phone: true, pid: p.pid, r: p.roll.r, c: p.c }, G.SCENES[H.scene].o[H.winner].tag).tot : null,
      st: p.streak, cd: p.cold, done: p.done === k, hp: hpOf(p), max: maxHp(p), sh: shieldOf(p), luck: luckOf(p), out: !!p.out, lvl: p.lvl || 1, xp: p.xp || 0, dia: p.dia || 0, sub: p.sub, feat: p.feat })),
    frost: H.frost && (H.phase === 'frost' || H.phase === 'result') ? { need: H.frost.need, needA: H.frost.needA, tier: H.frost.tier, started: H.frost.started, all: frostAllDone(),
      list: H.frost.list.map(e => { const p = players.get(e.pid); return { id: e.id, n: e.n, c: e.c, a: e.a || 'm', r: e.r, done: e.done, wait: e.wait, hit: e.hit, saved: e.saved, fell: e.fell, lk: e.lk, auto: !!e.auto, at: e.at || 0,
        need: e.need, below: e.below, b: e.b, adv: !!e.adv, lost: e.lost || 0, blk: e.blk || '', hp: p ? hpOf(p) : 0, max: p ? maxHp(p) : 0, sh: p ? shieldOf(p) : 0, out: p ? !!p.out : false }; }) } : null,
  };
}
function meOf(pid) {
  const p = players.get(pid); if (!p || !p.n) return null; const k = key();
  const fe = H.frost && H.frost.started ? H.frost.list.find(e => e.pid === pid) : null;
  const myRoll = p.roll && p.roll.k === k;
  const rt = myRoll && H.winner >= 0 ? totOf({ phone: true, pid: p.pid, r: p.roll.r, c: p.c }, G.SCENES[H.scene].o[H.winner].tag) : null;
  return { n: p.n, c: p.c, a: p.a || 'm', v: p.vote && p.vote.k === k ? p.vote.v : -1, r: myRoll ? p.roll.r : null, rd: rollDone(p, k), rlk: myRoll ? p.roll.lk || 0 : 0,
    rt: rt ? rt.tot : null, rcrit: rt ? rt.crit : false, rhb: myRoll ? p.roll.hb || 0 : 0,
    coins: p.coins, insp: p.insp, st: p.streak, cd: p.cold, given: p.given, loot: p.loot && p.loot.k === k ? p.loot : null, done: p.done === k,
    hp: hpOf(p), max: maxHp(p), luck: luckOf(p), maxLuck: maxLuck(p), out: !!p.out, fell: p.fell,
    xp: p.xp || 0, lvl: p.lvl || 1, xpn: p.xpk === k ? p.xpn : 0, dia: p.dia || 0, dnew: p.diaK === k, inv: p.inv, sub: p.sub, feat: p.feat, pend: p.pend, hero: p.hero || 0, shield: p.shield || 0, ward: p.ward || 0,
    potOk: p.potK !== k, spent: p.spent || 0, buys: p.buys, rev: p.rev || 0, eagle: H.eagle,
    fz: [...players.values()].filter(q => q.n && q.out && q !== p && q.lockRun === H.runId).map(q => ({ id: q.pub, n: q.n, c: q.c, a: q.a || 'm' })),
    giveCost: H.phase === 'rescue' ? G.giveCost(giftsOf(p)) : G.RESCUE_COST,
    frost: H.phase === 'frost' && H.frost ? (fe ? { need: fe.need, base: fe.base, below: fe.below, b: fe.b, adv: fe.adv, tier: H.frost.tier, r: fe.r, done: fe.done, wait: fe.wait, hit: fe.hit, saved: fe.saved, fell: fe.fell, lk: fe.lk, lost: fe.lost || 0, blk: fe.blk || '' } : { safe: true, need: H.frost.need }) : null };
}
function send(cl, st) {
  const payload = cl.host ? st : { ...st, players: undefined, me: meOf(cl.pid), count: st.players.length };
  try { cl.res.write('data: ' + JSON.stringify(payload) + '\n\n'); } catch (e) {}
}
let pending = null;
function broadcast() {
  if (pending) return;
  pending = setTimeout(() => { pending = null; const st = publicState(); for (const cl of clients) send(cl, st); }, 80);
}
setInterval(() => { for (const cl of clients) { try { cl.res.write(': ping\n\n'); } catch (e) {} } }, 20000);
setInterval(() => { broadcast(); checkAuto(); }, 5000); // keeps timers and the online list fresh; re-checks auto-advance as players drop offline

// ---------------- http ----------------
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function body(req) {
  return new Promise(resolve => {
    let d = ''; req.on('data', c => { d += c; if (d.length > 4000) req.destroy(); });
    req.on('end', () => { try { const o = JSON.parse(d || '{}'); resolve(o && typeof o === 'object' && !Array.isArray(o) ? o : {}); } catch (e) { resolve({}); } });
  });
}
// why a hero can't buy an item right now ('' = can buy)
function cantBuy(p, it) {
  // what you already have comes first, so an owned ring reads "owned" even when you're short of gold
  if (it.use === 'hp') { if (p.out) return 'frozen'; if (hpOf(p) >= maxHp(p)) return 'full'; if (p.potK === key()) return 'once'; }
  else if (it.use === 'luck') { if (luckOf(p) >= maxLuck(p)) return maxLuck(p) ? 'full' : 'noluck'; }
  else if (it.use === 'hero') { if (p.hero) return 'have'; }
  else if (it.use === 'shield') { if (p.shield) return 'have'; }
  else if (p.inv.includes(it.id)) return 'owned';
  return p.coins < G.priceOf(it, fx(p), p.buys[it.id]) ? 'gold' : '';
}
const okPid = p => typeof p === 'string' && /^[a-z0-9]{8,32}$/.test(p);
function getP(pid) {
  let p = players.get(pid);
  if (!p) { if (players.size > 300) return null; p = { pid, pub: Math.random().toString(36).slice(2, 10), n: '', c: '', conns: 0, seen: Date.now() }; resetStash(p); players.set(pid, p); }
  p.seen = Date.now(); return p;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const route = url.pathname;

  if (req.method === 'GET' && STATIC[route]) {
    const [f, type] = STATIC[route];
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    return fs.createReadStream(path.join(PUB, f)).pipe(res);
  }
  if (req.method === 'GET' && route === '/healthz') return json(res, 200, { ok: true });
  const au = req.method === 'GET' && /^\/audio\/([a-z0-9-]+)\.mp3$/.exec(route);
  if (au) {
    const f = path.join(PUB, 'audio', au[1] + '.mp3');
    return fs.stat(f, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (m) {
        let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : st.size - 1; if (!m[1] && m[2]) { a = st.size - +m[2]; b = st.size - 1; }
        if (a >= st.size || a > b) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
        res.writeHead(206, { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1, 'Cache-Control': 'public, max-age=3600' });
        return fs.createReadStream(f, { start: a, end: b }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': st.size, 'Cache-Control': 'public, max-age=3600' });
      fs.createReadStream(f).pipe(res);
    });
  }
  const im = req.method === 'GET' && /^\/img\/([a-z0-9-]+)\.(jpg|png|webp|gif)$/.exec(route);
  if (im) {
    const f = path.join(PUB, 'img', im[1] + '.' + im[2]);
    return fs.stat(f, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }[im[2]], 'Cache-Control': 'public, max-age=3600', 'Content-Length': st.size });
      fs.createReadStream(f).pipe(res);
    });
  }

  if (req.method === 'GET' && route === '/events') {
    const host = url.searchParams.get('key') === HOST_KEY;
    const pid = url.searchParams.get('pid');
    if (url.searchParams.has('key') && !host) return json(res, 403, { error: 'bad_key' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    const cl = { res, pid: okPid(pid) ? pid : null, host };
    const p = cl.pid ? getP(cl.pid) : null; if (p) p.conns++;
    clients.add(cl); send(cl, publicState()); broadcast();
    req.on('close', () => { clients.delete(cl); if (p) { p.conns = Math.max(0, p.conns - 1); p.seen = Date.now(); } broadcast(); });
    return;
  }

  if (req.method === 'POST' && route.startsWith('/api/')) {
    const b = await body(req);
    if (route === '/api/host') {
      if (b.key !== HOST_KEY) return json(res, 403, { error: 'bad_key' });
      if (b.action === 'next') { if (!b.from || b.from === H.runId + '|' + H.scene + '|' + H.phase) advance(); }
      else if (b.action === 'reset') { clearTimeout(rescueTimer); clearTimeout(frostTimer); clearTimeout(voteTimer); H = fresh(); for (const p of players.values()) resetStash(p); }
      else if (b.action === 'guild' && H.phase === 'roll' && H.guild.length < 40) H.guild.push(d20());
      else if (process.env.TEST_HOOKS === '1' && b.action === 'rig' && Array.isArray(b.d)) { rigQ.length = 0; rigQ.push(...b.d.map(x => clamp(+x || 1, 1, 20))); } // local testing only
      else if (process.env.TEST_HOOKS === '1' && b.action === 'set' && typeof b.n === 'string') { for (const p of players.values()) if (p.n === b.n) { for (const k of ['sub', 'feat', 'inv', 'shield', 'ward', 'coins', 'insp', 'dia', 'dmg', 'lu', 'hero']) if (k in b) p[k] = b[k]; } } // local testing only
      else if (process.env.TEST_HOOKS === '1' && b.action === 'xp' && typeof b.n === 'string') { for (const p of players.values()) if (p.n === b.n) { gainXp(p, +b.x || 0); if (b.g) p.coins += +b.g; if (b.i) p.insp += +b.i; if (b.dia) p.dia += +b.dia; } } // local testing only
      else if (process.env.TEST_HOOKS === '1' && b.action === 'dmg' && typeof b.n === 'string') { for (const p of players.values()) if (p.n === b.n) { p.dmg = Math.max(0, +b.d || 0); if (hpOf(p) <= 0) { p.dmg = maxHp(p); p.out = true; p.fell = H.scene; } } } // local testing only
      else if (b.action === 'kick' && typeof b.n === 'string') { for (const p of players.values()) if (p.n === b.n) { p.n = ''; p.c = ''; }  checkAuto(); }
      broadcast(); return json(res, 200, { ok: true });
    }
    if (!okPid(b.pid)) return json(res, 400, { error: 'bad_pid' });
    const p = getP(b.pid); if (!p) return json(res, 503, { error: 'full' });
    if (route === '/api/join') {
      const n = String(b.n || '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮]/g, '').trim().replace(/\s+/g, ' ');
      let n2 = Array.from(n).slice(0, 18).join('').trim();
      if (!n2 || !G.cls(b.c)) return json(res, 400, { error: 'bad_input' });
      // once the adventure has started, a hero keeps their class (and so their hit points and Yule Luck)
      if (H.phase !== 'lobby' && p.lockRun === H.runId && p.lockC) b.c = p.lockC;
      if (H.phase !== 'lobby' && p.lockRun !== H.runId) { p.lockC = b.c; p.lockRun = H.runId; }
      p.a = b.a === 'f' ? 'f' : 'm'; // which of the class's two portraits the hero picked
      const taken = x => [...players.values()].some(q => q !== p && q.n && q.n.toLowerCase() === x.toLowerCase());
      if (taken(n2)) { const base = Array.from(n2).slice(0, 15).join('').trim(); let i = 2; while (taken(base + ' ' + i)) i++; n2 = base + ' ' + i; }
      p.n = n2; p.c = b.c; broadcast(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/leave') { p.n = ''; p.c = ''; broadcast(); checkAuto(); return json(res, 200, { ok: true }); }
    if (!p.n) return json(res, 409, { error: 'not_joined' });
    if (route === '/api/vote') {
      if (H.phase !== 'vote' || ![0, 1, 2].includes(b.v)) return json(res, 409, { error: 'not_voting' });
      p.vote = { k: key(), v: b.v }; broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/roll') {
      if (H.phase !== 'roll') return json(res, 409, { error: 'not_rolling' });
      if (p.out) return json(res, 409, { error: 'frozen', me: meOf(p.pid) });
      if (!(p.roll && p.roll.k === key())) {
        const sc = { dc: dcNow() }, o = G.SCENES[H.scene].o[H.winner], r = d20();
        const hb = p.hero ? 3 : 0; p.hero = 0; // a Potion of Heroism is used up on this roll
        // nothing to decide when the roll already beats the difficulty or there is no Yule Luck left
        p.roll = { k: key(), r, c: p.c, lk: 0, hb, done: G.taskTotal(r, p.c, o.tag, fx(p), hb) >= sc.dc || luckOf(p) === 0 };
      }
      broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/save') {
      if (H.phase !== 'frost' || !H.frost) return json(res, 409, { error: 'not_frost' });
      const e = H.frost.list.find(x => x.pid === p.pid); if (!e) return json(res, 409, { error: 'safe', me: meOf(p.pid) });
      if (e.r == null && !e.done) { e.r = frostDie(p); frostSettle(e, p); }
      broadcast(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/luck') {
      if (p.out || luckOf(p) <= 0) return json(res, 409, { error: 'no_luck', me: meOf(p.pid) });
      if (H.phase === 'roll') {
        const k = key(); if (!(p.roll && p.roll.k === k) || p.roll.done) return json(res, 409, { error: 'not_now', me: meOf(p.pid) });
        const sc = { dc: dcNow() }, o = G.SCENES[H.scene].o[H.winner], r2 = d20(), F = fx(p), hb = p.roll.hb || 0;
        p.lu++; p.lucky = (p.lucky || 0) + 1; p.roll.lk++;
        if (G.taskTotal(r2, p.c, o.tag, F, hb) > G.taskTotal(p.roll.r, p.c, o.tag, F, hb)) p.roll.r = r2;
        p.roll.done = G.taskTotal(p.roll.r, p.c, o.tag, F, hb) >= sc.dc || luckOf(p) === 0;
        broadcast(); checkAuto(); return json(res, 200, { ok: true, r2, me: meOf(p.pid) });
      }
      if (H.phase === 'frost' && H.frost) {
        const e = H.frost.list.find(x => x.pid === p.pid); if (!e || e.done || e.r == null) return json(res, 409, { error: 'not_now', me: meOf(p.pid) });
        const r2 = frostDie(p); p.lu++; p.lucky = (p.lucky || 0) + 1; e.lk++; e.r = Math.max(e.r, r2); frostSettle(e, p);
        broadcast(); return json(res, 200, { ok: true, r2, me: meOf(p.pid) });
      }
      return json(res, 409, { error: 'not_now', me: meOf(p.pid) });
    }
    if (route === '/api/keep') {
      if (H.phase === 'roll') { const k = key(); if (p.roll && p.roll.k === k) p.roll.done = true; broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) }); }
      if (H.phase === 'frost' && H.frost) { const e = H.frost.list.find(x => x.pid === p.pid); if (e && !e.done && e.r != null) frostHit(e, p); broadcast(); return json(res, 200, { ok: true, me: meOf(p.pid) }); }
      return json(res, 409, { error: 'not_now', me: meOf(p.pid) });
    }
    if (route === '/api/give') {
      if (H.phase !== 'rescue' || !H.rescue) return json(res, 409, { error: 'not_rescue' });
      if (rescueNeed() === 0) return json(res, 409, { error: 'rescued', me: meOf(p.pid) });
      const cost = G.giveCost(giftsOf(p));
      if (p.insp < cost) return json(res, 409, { error: 'broke', me: meOf(p.pid) });
      p.insp -= cost; const pts = fx(p).valor ? 2 : 1; // College of Valor: each point counts double
      H.rescue.pts += pts; p.given += pts; gainXp(p, G.XPV.give);
      const gv = H.rescue.givers[p.pub] || (H.rescue.givers[p.pub] = { id: p.pub, n: p.n, c: p.c, pts: 0 }); gv.pts += pts; gv.k = (gv.k || 0) + 1;
      broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/buy') {
      // the Yule Market is open on the phones while the DM narrates the scene
      if (H.phase !== 'intro') return json(res, 409, { error: 'closed', me: meOf(p.pid) });
      const it = G.itemOf(b.item); if (!it) return json(res, 400, { error: 'bad_item' });
      const why = cantBuy(p, it); if (why) return json(res, 409, { error: why, me: meOf(p.pid) });
      const pr = G.priceOf(it, fx(p), p.buys[it.id]); p.coins -= pr; p.spent = (p.spent || 0) + pr; p.buys[it.id] = (p.buys[it.id] || 0) + 1;
      if (it.use === 'hp') { p.dmg = Math.max(0, (p.dmg || 0) - 1); p.potK = key(); }
      else if (it.use === 'luck') p.lu = Math.max(0, (p.lu || 0) - 1);
      else if (it.use === 'hero') p.hero = 1;
      else if (it.use === 'shield') p.shield = 1;
      else p.inv.push(it.id);
      feed('buy', { n: p.n, c: p.c, a: p.a || 'm', item: it.id });
      broadcast(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/revive') {
      // a diamond thaws a frozen teammate
      if (!['intro', 'vote', 'roll', 'rescue', 'result', 'frost'].includes(H.phase)) return json(res, 409, { error: 'not_now', me: meOf(p.pid) });
      if (!(p.dia > 0)) return json(res, 409, { error: 'no_diamond', me: meOf(p.pid) });
      const q = [...players.values()].find(x => x.pub === b.id && x.n && x !== p);
      if (!q || !q.out) return json(res, 409, { error: 'not_frozen', me: meOf(p.pid) });
      p.dia--; p.rev = (p.rev || 0) + 1; q.out = false; q.revd = (q.revd || 0) + 1;
      q.dmg = maxHp(q) - Math.min(G.REVIVE_HP, maxHp(q));
      gainXp(p, G.XPV.revive);
      side('rev', { a: p.n, b: q.n });
      feed('rev', { n: p.n, c: p.c, a: p.a || 'm', m: q.n, mc: q.c, ma: q.a || 'm' });
      broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/choose') {
      // level 3 subclass or level 5 feat
      const kind = b.kind === 'feat' ? 'feat' : 'sub';
      if (!p.pend.includes(kind)) return json(res, 409, { error: 'no_choice', me: meOf(p.pid) });
      const opt = kind === 'sub' ? G.subOf(p.c, b.id) : G.featOf(b.id);
      if (!opt) return json(res, 400, { error: 'bad_choice', me: meOf(p.pid) });
      p.pend = p.pend.filter(x => x !== kind);
      if (kind === 'sub') { p.sub = opt.id; if (opt.gold) p.coins += opt.gold; if (opt.fx && opt.fx.ward) p.ward = 1; }
      else p.feat = opt.id;
      feed(kind, { n: p.n, c: p.c, a: p.a || 'm', sid: opt.id });
      broadcast(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    if (route === '/api/done') {
      if (H.phase !== 'rescue') return json(res, 409, { error: 'not_rescue' });
      p.done = key(); broadcast(); checkAuto(); return json(res, 200, { ok: true, me: meOf(p.pid) });
    }
    return json(res, 404, { error: 'not_found' });
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
});
server.keepAliveTimeout = 65000;
server.listen(PORT, () => console.log('The Frost King\'s Order listening on ' + PORT));
