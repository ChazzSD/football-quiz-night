/* Final Whistle: host screen + team phones. Host is the referee: phones send moves, host keeps the score. */
{
const Q = window.QD;
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/ß/g, 'ss').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const rid = n => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seeded = s => { s = (s % 2147483646) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const hash = str => { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; };
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const CAT = Object.fromEntries(Q.CATS.map(c => [c.id, c]));
const CAT_GROUPS = ['Clubs', 'Nations', 'Trophies', 'Played with', 'Other'];
const offerOf = x => (x.offer || Q.CATS.map(c => c.id)).map(id => CAT[id]).filter(Boolean);
const PBY = new Map(Q.P.map(p => [norm(p.name), p]));
const ROUNDS = {
  topten: { name: 'Top Ten', rule: 'Type answers on your phone. 1 point each. Three wrong answers and you are out.' },
  ladder: { name: 'The Ladder', rule: 'Three questions worth 1, 2 and 3. Get one wrong and your climb is over.' },
  career: { name: 'Career Path', rule: 'Clubs appear one at a time. Guess the player: 5 points on the first clue, down to 1. One guess per clue, keep going until you get it.' },
  jackpot: { name: 'Slot Machine', rule: 'Four reels, one player who fits them all. 5 points a spin.' },
  bingo: { name: 'Bingo', rule: 'Players flash up on your phone. Tap the square they fit or skip. 1 point a square, 3 bonus for a full card.' },
  ttt: { name: 'Noughts & Crosses', rule: 'Team v team. Pick the categories, then name players that fit both. 1 point a square, 3 bonus for a line.' },
  topten2: { name: 'Top Ten Final', rule: 'One last list. 1 point each, three wrong and you are out.' }
};

/* ---------- matching ---------- */
function matchList(list, v) {
  const nv = norm(v); if (!nv) return -1;
  const vars = list.map(a => a.split('/').map(norm));
  let i = vars.findIndex(vs => vs.includes(nv));
  if (i >= 0) return i;
  const hits = vars.map((vs, k) => vs.some(x => x.split(' ').pop() === nv || (nv.length > 3 && x.endsWith(' ' + nv))) ? k : -1).filter(k => k >= 0);
  return hits.length === 1 ? hits[0] : -1;
}
function findPlayer(v) {
  const nv = norm(v); if (!nv) return null;
  if (PBY.has(nv)) return PBY.get(nv);
  const hits = Q.P.filter(p => norm(p.name).split(' ').pop() === nv);
  return hits.length === 1 ? hits[0] : null;
}
function kindList(kind) { return kind === 'club' ? Q.CLUBS : kind === 'nation' ? Q.NATIONS : kind === 'manager' ? Q.MANAGERS : Q.NAMES; }
function suggest(src, v) {
  const nv = norm(v); if (nv.length < 2) return [];
  const out = [];
  for (const n of src) { const nn = norm(n); if (nn.startsWith(nv) || nn.includes(' ' + nv)) out.push(n); if (out.length >= 6) break; }
  if (out.length < 6) for (const n of src) { if (out.length >= 6) break; if (!out.includes(n) && norm(n).includes(nv)) out.push(n); }
  return out;
}

/* ---------- network: Firebase when configured, otherwise this browser only ---------- */
function makeNet(code) {
  const cfg = window.FW_FIREBASE;
  if (cfg && cfg.databaseURL && window.firebase) {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const ref = firebase.database().ref('rooms/' + code);
    return {
      live: true,
      /* stored as a JSON string: Firebase drops empty arrays and objects otherwise */
      setState: s => ref.child('state').set(JSON.stringify(s)),
      onState: fn => ref.child('state').on('value', x => { const v = x.val(); try { fn(typeof v === 'string' ? JSON.parse(v) : v); } catch (e) { console.error(e); } }),
      onInbox: fn => ref.child('inbox').on('child_added', x => { const m = x.val(); x.ref.remove(); fn(m); }),
      send: m => ref.child('inbox').push(m),
      register: t => ref.child('teams/' + t.id).set(t),
      onTeams: fn => ref.child('teams').on('value', x => fn(x.val() || {})),
      onConn: fn => firebase.database().ref('.info/connected').on('value', x => fn(!!x.val()))
    };
  }
  const bc = new BroadcastChannel('fw-' + code), key = 'fw_room_' + code;
  const subs = { state: [], inbox: [], teams: [] };
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  const write = o => { try { localStorage.setItem(key, JSON.stringify(o)); } catch { } };
  bc.onmessage = e => { const d = e.data; (subs[d.t] || []).forEach(f => f(d.v)); };
  return {
    live: false,
    setState: s => { const o = read(); o.state = s; write(o); bc.postMessage({ t: 'state', v: s }); },
    onState: fn => { subs.state.push(fn); const o = read(); if (o.state) setTimeout(() => fn(o.state)); },
    onInbox: fn => subs.inbox.push(fn),
    send: m => bc.postMessage({ t: 'inbox', v: m }),
    register: t => { const o = read(); o.teams = o.teams || {}; o.teams[t.id] = t; write(o); bc.postMessage({ t: 'teams', v: o.teams }); },
    onTeams: fn => { subs.teams.push(fn); const o = read(); setTimeout(() => fn(o.teams || {})); },
    onConn: fn => fn(true)
  };
}

/* ---------- shared bits ---------- */
function bindAuto(root, onSubmit) {
  root.querySelectorAll('[data-auto]').forEach(box => {
    const inp = box.querySelector('input'), list = box.querySelector('.sug'), src = kindList(box.dataset.auto);
    const show = () => { const s = suggest(src, inp.value); list.innerHTML = s.map(n => `<button type="button" class="opt">${esc(n)}</button>`).join(''); list.hidden = !s.length; };
    inp.addEventListener('input', show);
    list.addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; inp.value = b.textContent; list.hidden = true; inp.focus(); });
    box.closest('form').addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; onSubmit(v, box.closest('form')); inp.value = ''; list.hidden = true; });
  });
}
const autoField = (kind, ph, btn = 'Send') => `<form class="ans" autocomplete="off"><div class="auto" data-auto="${kind}"><input id="ans-${kind}" type="text" placeholder="${esc(ph)}" enterkeyhint="send" autocapitalize="words" spellcheck="false"><div class="sug" hidden></div></div><button class="btn go">${btn}</button></form>`;
function paint(el, html) {
  if (el._html === html) return false;
  const a = document.activeElement, id = a && a.id, val = a && a.value, sel = a && a.selectionStart;
  el.innerHTML = html; el._html = html;
  if (id) { const n = document.getElementById(id); if (n) { n.value = val; n.focus(); try { n.setSelectionRange(sel, sel); } catch { } } }
  return true;
}
const careerClues = c => c.clubs.concat(['Nationality: ' + c.nat, 'Position: ' + c.pos]);
const careerValue = shown => Math.max(1, 6 - shown);
function bingoBoard(seed, teamId) {
  const rnd = seeded(seed + hash(teamId));
  const cov = Q.CATS.filter(c => c.f && Q.P.filter(c.f).length >= 8);
  const pick = [], groups = { Clubs: 3, Nations: 2, Trophies: 2, Other: 2 };
  for (const [g, n] of Object.entries(groups)) pick.push(...shuffle(cov.filter(c => c.t === g), rnd).slice(0, n));
  return shuffle(pick, rnd).map(c => c.id);
}
const bingoStream = seed => shuffle(Q.P.map(p => p.name), seeded(seed));

/* =====================================================================
   HOST
   ===================================================================== */
function host() {
  document.body.classList.add('host');
  let S = null, net = null, saveT = 0, pubT = 0;
  const saved = (() => { try { return JSON.parse(localStorage.getItem('fw_host')); } catch { return null; } })();

  function fresh() {
    return {
      code: rid(4).toUpperCase(), title: 'Final Whistle Quiz Night', phase: 'lobby', ri: -1,
      plan: ['topten', 'ladder', 'career', 'jackpot', 'bingo', 'ttt', 'topten2'],
      opt: { ttSecs: 120, bingoSecs: 120, careers: 4, spins: 3 },
      teams: {}, order: [], fb: {}, review: [], r: null, log: []
    };
  }
  function boot(s) {
    S = s; net = makeNet(S.code);
    net.onTeams(ts => {
      let ch = false;
      for (const [id, t] of Object.entries(ts)) {
        if (!S.teams[id]) { if (S.kicked && S.kicked.includes(id)) continue; S.teams[id] = { name: String(t.name || 'Team').slice(0, 24), score: 0 }; S.order.push(id); ch = true; }
        else if (t.name && S.teams[id].name !== t.name) { S.teams[id].name = String(t.name).slice(0, 24); ch = true; }
      }
      if (ch) changed();
    });
    net.onInbox(m => { try { inbox(m); } catch (e) { console.error(e); } });
    net.onConn(ok => { const d = $('#conn'); if (d) d.textContent = net.live ? (ok ? 'Online' : 'Reconnecting…') : 'Local test mode'; });
    changed();
    setInterval(tick, 1000);
  }
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('fw_host', JSON.stringify(S)); } catch { } }, 200); }
  function publish() { clearTimeout(pubT); pubT = setTimeout(() => net.setState(pub()), 120); }
  function changed() { save(); publish(); render(); }
  function pub() { const { review, log, kicked, ...rest } = S; return rest; }
  const ids = () => S.order.filter(id => S.teams[id]);
  const tname = id => id === 'house' ? 'Quizmaster' : (S.teams[id] ? S.teams[id].name : '?');
  function award(id, pts, why) {
    if (!S.teams[id] || !pts) return;
    S.teams[id].score += pts; S.log.push({ id, pts, why, at: Date.now() });
    if (S.log.length > 300) S.log.shift();
  }
  function fb(id, ok, msg) { const n = ((S.fb[id] && S.fb[id].n) || 0) + 1; S.fb[id] = { ok, msg, n }; }

  /* ----- rounds ----- */
  function usedLists() { try { return JSON.parse(localStorage.getItem('fw_used')) || []; } catch { return []; } }
  function drawList(avoid) {
    const used = usedLists().concat(avoid);
    const pool = Q.TOPTEN.map((_, i) => i).filter(i => !used.includes(Q.TOPTEN[i].id));
    const i = shuffle(pool.length ? pool : Q.TOPTEN.map((_, i) => i))[0];
    try { localStorage.setItem('fw_used', JSON.stringify(usedLists().concat(Q.TOPTEN[i].id).slice(-10))); } catch { }
    return i;
  }
  function startRound(i) {
    S.ri = i; S.review = []; const type = S.plan[i];
    const base = { type, key: type + '-' + Date.now() };
    if (type === 'topten' || type === 'topten2') {
      const prev = S.r && S.r.li != null ? [Q.TOPTEN[S.r.li].id] : [];
      S.r = { ...base, type: 'topten', label: ROUNDS[type].name, li: drawList(prev), phase: 'ready', left: S.opt.ttSecs, per: {} };
    } else if (type === 'ladder') {
      S.r = { ...base, set: Math.floor(Math.random() * Q.LADDER.length), qi: 0, phase: 'ask', alive: ids(), picks: {} };
    } else if (type === 'career') {
      S.r = { ...base, list: shuffle(Q.CAREERS.map((_, i) => i)).slice(0, S.opt.careers), pi: 0, shown: 1, solved: {}, tries: {}, done: false };
    } else if (type === 'jackpot') {
      S.r = { ...base, list: shuffle(Q.JACKPOTS.map((_, i) => i)).slice(0, S.opt.spins), si: 0, phase: 'ready', subs: {} };
    } else if (type === 'bingo') {
      S.r = { ...base, seed: Math.floor(Math.random() * 1e9), phase: 'ready', left: S.opt.bingoSecs, prog: {} };
    } else if (type === 'ttt') {
      const t = shuffle(ids()); const matches = [];
      while (t.length) { const a = t.shift(), b = t.shift() || 'house'; matches.push({ a, b, offer: tttOffer(), picks: [], cells: Array(9).fill(null), turn: 'a', pend: null, passes: 0, lines: [], done: false }); }
      S.r = { ...base, matches };
    }
    S.phase = 'round'; changed();
  }
  function tttOffer() {
    const g = { Clubs: 7, Nations: 4, Trophies: 3, 'Played with': 3, Other: 3 };
    return Object.entries(g).flatMap(([t, n]) => shuffle(Q.CATS.filter(c => c.t === t)).slice(0, n).map(c => c.id));
  }
  function tick() {
    if (!S || !S.r || S.r.phase !== 'live') return;
    S.r.left = Math.max(0, S.r.left - 1);
    if (S.r.left <= 0) { if (S.r.type === 'topten') S.r.phase = 'closed'; if (S.r.type === 'bingo') endBingo(); changed(); }
    else { publish(); document.querySelectorAll('.left').forEach(e => e.textContent = fmt(S.r.left)); }
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function endBingo() {
    const r = S.r; if (r.phase === 'done') return; r.phase = 'done';
    for (const [id, p] of Object.entries(r.prog)) award(id, (p.n || 0) + (p.full ? 3 : 0), 'Bingo');
  }

  /* ----- moves from phones ----- */
  function inbox(m) {
    const id = m.id, r = S.r;
    if (!S.teams[id] || !r) return;
    if (m.k === 'tt' && r.type === 'topten') {
      if (r.phase !== 'live') return;
      const list = Q.TOPTEN[r.li], need = Math.min(10, list.a.length);
      const p = r.per[id] = r.per[id] || { got: [], wrong: [], lives: 3 };
      if (p.lives <= 0 || p.got.length >= need) return;
      const i = matchList(list.a, m.v);
      if (i >= 0) {
        if (p.got.some(g => g.i === i)) fb(id, null, 'You already have ' + list.a[i].split('/')[0]);
        else { p.got.push({ i, v: list.a[i].split('/')[0] }); award(id, 1, 'Top Ten'); fb(id, true, list.a[i].split('/')[0] + ' is on the list'); }
      } else {
        p.lives--; p.wrong.push(String(m.v).slice(0, 40));
        S.review.push({ k: 'tt', id, v: String(m.v).slice(0, 40) });
        fb(id, false, String(m.v).slice(0, 40) + ' is not on the list' + (p.lives ? '' : '. You are out'));
      }
    } else if (m.k === 'ld' && r.type === 'ladder') {
      if (r.phase === 'ask' && r.alive.includes(id)) r.picks[id] = +m.v;
    } else if (m.k === 'cp' && r.type === 'career') {
      if (r.done || r.solved[id] != null) return;
      if (r.tries[id] === r.shown) { fb(id, null, 'One guess per clue. Wait for the next one'); }
      else {
        r.tries[id] = r.shown; const c = Q.CAREERS[r.list[r.pi]], val = careerValue(r.shown);
        if (matchList([c.a], m.v) === 0) { r.solved[id] = val; award(id, val, 'Career Path'); fb(id, true, 'Correct! ' + val + ' points'); }
        else { S.review.push({ k: 'cp', id, v: String(m.v).slice(0, 40), val, pi: r.pi }); fb(id, false, 'Not ' + String(m.v).slice(0, 40) + '. Wait for the next clue'); }
      }
    } else if (m.k === 'jp' && r.type === 'jackpot') {
      if (r.phase !== 'open') return;
      const j = Q.JACKPOTS[r.list[r.si]], v = String(m.v).slice(0, 40);
      const ok = matchList(j.a, v) >= 0 ? true : null;
      r.subs[id] = { v, ok };
      fb(id, null, 'Locked in: ' + v);
    } else if (m.k === 'bg' && r.type === 'bingo') {
      if (r.phase !== 'live') return;
      r.prog[id] = { n: Math.min(9, +m.n || 0), full: !!m.full };
    } else if ((m.k === 'tp' || m.k === 'tc' || m.k === 'tx') && r.type === 'ttt') {
      const mi = r.matches.findIndex(x => !x.done && (x.a === id || x.b === id)); if (mi < 0) return;
      tttMove(mi, id === r.matches[mi].a ? 'a' : 'b', m);
    }
    changed();
  }
  function tttMove(mi, side, m) {
    const x = S.r.matches[mi];
    if (m.k === 'tp') {
      if (x.picks.length >= 6) return;
      const mine = x.picks.length % 2 === 0 ? 'a' : 'b';
      if (mine !== side || !CAT[m.v] || x.picks.includes(m.v) || (x.offer && !x.offer.includes(m.v))) return;
      x.picks.push(m.v); return;
    }
    if (x.picks.length < 6 || x.turn !== side || x.pend) return;
    const who = x[side];
    if (m.k === 'tx') { x.passes++; x.turn = side === 'a' ? 'b' : 'a'; if (x.passes >= 2) x.done = true; return; }
    const cell = +m.cell, v = String(m.v || '').slice(0, 40);
    if (!(cell >= 0 && cell < 9) || x.cells[cell] || !v) return;
    if (x.cells.some(c => c && norm(c.p) === norm(v))) { if (who !== 'house') fb(who, false, v + ' is already on the grid. Try another'); return; }
    const rc = CAT[x.picks[Math.floor(cell / 3) * 2]], cc = CAT[x.picks[(cell % 3) * 2 + 1]], p = findPlayer(v);
    if (who === 'house' || (p && rc.f && cc.f && rc.f(p) && cc.f(p))) return tttRule(mi, cell, v, side, true);
    x.pend = { cell, v, side, hint: p && rc.f && cc.f ? 'Our data says no' : 'Not in our data' };
    S.review.push({ k: 'ttt', mi });
  }
  function tttRule(mi, cell, v, side, ok) {
    const x = S.r.matches[mi], who = x[side];
    x.pend = null; S.review = S.review.filter(q => !(q.k === 'ttt' && q.mi === mi));
    if (ok) {
      x.cells[cell] = { o: side, p: v }; x.passes = 0;
      award(who, 1, 'Noughts & Crosses');
      LINES.forEach((l, li) => { if (!x.lines.includes(li) && l.every(c => x.cells[c] && x.cells[c].o === side)) { x.lines.push(li); award(who, 3, 'Noughts & Crosses line'); } });
      if (who !== 'house') fb(who, true, v + ' fits. 1 point');
    } else if (who !== 'house') fb(who, false, v + ' was ruled out');
    x.turn = side === 'a' ? 'b' : 'a';
    if (x.cells.every(Boolean)) x.done = true;
  }

  /* ----- host actions ----- */
  const act = {
    title: v => { S.title = v.slice(0, 60) || S.title; },
    toggleRound: t => { S.plan = S.plan.includes(t) ? S.plan.filter(x => x !== t) : Object.keys(ROUNDS).filter(k => S.plan.includes(k) || k === t); },
    opt: (k, v) => { S.opt[k] = Math.max(1, Math.min(600, +v || S.opt[k])); },
    kick: id => { delete S.teams[id]; S.order = S.order.filter(x => x !== id); S.kicked = (S.kicked || []).concat(id); },
    adj: (id, d) => award(id, d, 'Manual'),
    start: () => startRound(0),
    next: () => { if (S.ri + 1 < S.plan.length) startRound(S.ri + 1); else { S.phase = 'final'; S.r = null; } },
    ttOpen: () => { S.r.phase = 'live'; },
    ttClose: () => { S.r.phase = 'closed'; },
    ttReveal: () => { S.r.phase = 'reveal'; },
    ttAdd: s => { S.r.left += +s; },
    ldReveal: () => {
      const r = S.r, q = Q.LADDER[r.set][r.qi];
      r.phase = 'reveal'; r.alive.forEach(id => { if (r.picks[id] === q.c) award(id, r.qi + 1, 'Ladder'); });
      r.right = r.alive.filter(id => r.picks[id] === q.c);
    },
    ldNext: () => { const r = S.r; r.alive = r.right || []; r.qi++; r.phase = r.qi > 2 ? 'done' : 'ask'; r.picks = {}; r.right = null; },
    cpClue: () => { const r = S.r; if (r.shown < careerClues(Q.CAREERS[r.list[r.pi]]).length) r.shown++; },
    cpReveal: () => { S.r.done = true; },
    cpNext: () => { const r = S.r; r.pi++; r.shown = 1; r.solved = {}; r.tries = {}; r.done = false; S.review = []; },
    jpSpin: () => { S.r.phase = 'spin'; setTimeout(() => { if (S.r && S.r.type === 'jackpot' && S.r.phase === 'spin') { S.r.phase = 'open'; changed(); } }, 2600); },
    jpRule: (v, ok) => { ok = !!ok; for (const s of Object.values(S.r.subs)) if (norm(s.v) === v) { if (S.r.phase === 'reveal' && ok && s.ok !== true) award(idOfSub(s), 5, 'Slot Machine'); s.ok = ok; } },
    jpReveal: () => { const r = S.r; r.phase = 'reveal'; for (const [id, s] of Object.entries(r.subs)) if (s.ok === true) award(id, 5, 'Slot Machine'); },
    jpNext: () => { const r = S.r; r.si++; r.subs = {}; r.phase = r.si >= r.list.length ? 'done' : 'ready'; },
    bgStart: () => { S.r.phase = 'live'; },
    bgEnd: () => endBingo(),
    over: i => {
      const q = S.review[i]; if (!q) return; S.review.splice(i, 1);
      if (q.k === 'tt') { const p = S.r.per[q.id]; if (p) { p.lives = Math.min(3, p.lives + 1); p.wrong = p.wrong.filter(w => w !== q.v); p.got.push({ i: -1, v: q.v }); } award(q.id, 1, 'Top Ten (overruled)'); fb(q.id, true, q.v + ' accepted by the quizmaster'); }
      if (q.k === 'cp') { if (S.r.solved[q.id] == null && S.r.pi === q.pi) { S.r.solved[q.id] = q.val; award(q.id, q.val, 'Career Path (overruled)'); fb(q.id, true, q.v + ' accepted. ' + q.val + ' points'); } }
    },
    dismiss: i => { S.review.splice(i, 1); },
    tttRule: (mi, ok) => { const x = S.r.matches[mi]; if (x.pend) tttRule(mi, x.pend.cell, x.pend.v, x.pend.side, ok); },
    tttEnd: mi => { S.r.matches[mi].done = true; },
    tttEndAll: () => S.r.matches.forEach(x => x.done = true),
    house: (k, a, b) => { const mi = S.r.matches.findIndex(x => (x.a === 'house' || x.b === 'house') && !x.done); if (mi < 0) return; const side = S.r.matches[mi].a === 'house' ? 'a' : 'b'; tttMove(mi, side, k === 'tp' ? { k, v: a } : k === 'tc' ? { k, cell: a, v: b } : { k }); },
    newNight: () => { localStorage.removeItem('fw_host'); location.reload(); },
    finish: () => { S.phase = 'final'; S.r = null; }
  };
  const idOfSub = s => Object.keys(S.r.subs).find(k => S.r.subs[k] === s);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || !document.body.classList.contains('host')) return;
    const args = (b.dataset.arg || '').split('|').map(x => x === '' ? x : isNaN(x) ? x : +x);
    if (b.dataset.a === 'newNight' && !b.classList.contains('armed')) { b.classList.add('armed'); b.textContent = 'Tap again to wipe scores'; return; }
    if (b.dataset.a === 'house-cell') { houseCell = +args[0]; render(); const i = $('#ans-player'); if (i) i.focus(); return; }
    if (b.dataset.a === 'qr') { $('#qrdlg').hidden = !$('#qrdlg').hidden; return; }
    act[b.dataset.a](...args); changed();
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!document.body.classList.contains('host')) return;
    if (t.id === 'f-title') { act.title(t.value); changed(); }
    if (t.dataset.opt) { act.opt(t.dataset.opt, t.value); changed(); }
  });
  let houseCell = -1;

  /* ----- host rendering ----- */
  function joinUrl() { const u = new URL(location.href); u.search = '?room=' + S.code; u.hash = ''; return u.href; }
  function qr(el, size) { if (!el || !window.QRCode) return; el.innerHTML = ''; new QRCode(el, { text: joinUrl(), width: size, height: size, colorDark: '#0a2a1d', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); }
  function render() {
    const app = $('#app');
    const pills = S.plan.map((t, i) => `<li class="${i === S.ri ? 'on' : i < S.ri ? 'past' : ''}">${esc(ROUNDS[t].name)}</li>`).join('');
    const head = `<header class="top"><div class="brand"><span class="ball"></span><b>${esc(S.title)}</b></div>
      <ol class="pills">${S.phase === 'lobby' ? '' : pills}</ol>
      <div class="room"><button class="code" data-a="qr" title="Show join code">Room <b>${esc(S.code)}</b></button><span id="conn" class="conn">${net.live ? 'Online' : 'Local test mode'}</span></div></header>`;
    let stage = '';
    if (S.phase === 'lobby') stage = lobby();
    else if (S.phase === 'final') stage = finale();
    else stage = roundStage();
    const html = `${head}<div class="hostgrid"><main class="stage">${stage}</main><aside class="side">${review()}${board()}</aside></div>
      <div id="qrdlg" class="dlg" ${app._qr ? '' : 'hidden'}><div class="dlgcard"><div class="qrbig"></div><p>Join at <b>${esc(joinUrl())}</b></p><button class="btn" data-a="qr">Close</button></div></div>`;
    const dlgOpen = $('#qrdlg') && !$('#qrdlg').hidden;
    if (paint(app, html)) {
      if (dlgOpen) $('#qrdlg').hidden = false;
      qr($('.qrlobby'), 220); qr($('.qrbig'), 320);
      bindAuto(app, v => { if (houseCell >= 0) { act.house('tc', houseCell, v); houseCell = -1; changed(); } });
    }
    document.querySelectorAll('.left').forEach(e => e.textContent = S.r && S.r.left != null ? fmt(S.r.left) : '');
  }
  function board() {
    const list = ids().map(id => ({ id, ...S.teams[id] })).sort((a, b) => b.score - a.score);
    const top = list.length ? list[0].score : 0;
    return `<section class="card scores"><h2>Table <small>${list.length} team${list.length === 1 ? '' : 's'}</small></h2>
      ${list.length ? '' : '<p class="muted">Teams appear here as they join.</p>'}
      <ol>${list.map((t, i) => `<li><span class="pos">${i + 1}</span><span class="nm">${esc(t.name)}</span>
        <span class="bar"><i style="width:${top ? Math.round(t.score / top * 100) : 0}%"></i></span><b class="pts">${t.score}</b>
        <span class="adj"><button data-a="adj" data-arg="${t.id}|-1" aria-label="Take a point from ${esc(t.name)}">−</button><button data-a="adj" data-arg="${t.id}|1" aria-label="Give a point to ${esc(t.name)}">+</button>
        ${S.phase === 'lobby' ? `<button data-a="kick" data-arg="${t.id}" aria-label="Remove ${esc(t.name)}">×</button>` : ''}</span></li>`).join('')}</ol></section>`;
  }
  function review() {
    const r = S.r; if (!r) return '';
    let items = '';
    if (r.type === 'jackpot') {
      const groups = {};
      for (const [id, s] of Object.entries(r.subs)) { const k = norm(s.v); (groups[k] = groups[k] || { v: s.v, ok: s.ok, teams: [] }).teams.push(tname(id)); }
      const pend = Object.entries(groups).filter(([, g]) => g.ok === null);
      items += pend.map(([k, g]) => `<li><div><b>${esc(g.v)}</b><small>${esc(g.teams.join(', '))}</small></div><span class="yn"><button class="ok" data-a="jpRule" data-arg="${esc(k)}|1">Fits</button><button class="no" data-a="jpRule" data-arg="${esc(k)}|0">No</button></span></li>`).join('');
    }
    if (r.type === 'ttt') items += r.matches.map((x, mi) => x.pend ? `<li><div><b>${esc(x.pend.v)}</b><small>${esc(tname(x[x.pend.side]))}: ${esc(CAT[x.picks[Math.floor(x.pend.cell / 3) * 2]].label)} × ${esc(CAT[x.picks[(x.pend.cell % 3) * 2 + 1]].label)} · ${esc(x.pend.hint)}</small></div><span class="yn"><button class="ok" data-a="tttRule" data-arg="${mi}|1">Fits</button><button class="no" data-a="tttRule" data-arg="${mi}|0">No</button></span></li>` : '').join('');
    const over = S.review.map((q, i) => q.k === 'tt' || q.k === 'cp' ? `<li><div><b>${esc(q.v)}</b><small>${esc(tname(q.id))} · marked wrong</small></div><span class="yn"><button class="ok" data-a="over" data-arg="${i}">Allow</button><button class="no" data-a="dismiss" data-arg="${i}">OK</button></span></li>` : '').filter(Boolean).slice(-8).reverse().join('');
    if (!items && !over) return '';
    return `<section class="card review">${items ? `<h2>Needs your ruling</h2><ul>${items}</ul>` : ''}${over ? `<h2>Marked wrong <small>allow if you disagree</small></h2><ul>${over}</ul>` : ''}</section>`;
  }
  function lobby() {
    const n = ids().length;
    return `<section class="lobby">
      <div class="join"><div class="qrlobby"></div><div><p class="kick">Scan to join, one phone per team</p><p class="big">${esc(S.code)}</p><p class="url">${esc(joinUrl())}</p>
      ${net.live ? '' : '<p class="warn">Local test mode: phones can only join from other tabs of this browser until Firebase is connected.</p>'}</div></div>
      <div class="setup card"><h2>Tonight</h2>
        <label class="fld">Quiz name<input id="f-title" value="${esc(S.title)}" maxlength="60"></label>
        <p class="lbl">Rounds, in order</p><div class="chips">${Object.keys(ROUNDS).map(k => `<button class="chip ${S.plan.includes(k) ? 'on' : ''}" data-a="toggleRound" data-arg="${k}">${esc(ROUNDS[k].name)}</button>`).join('')}</div>
        <div class="opts"><label class="fld">Top Ten seconds<input type="number" min="30" max="600" data-opt="ttSecs" value="${S.opt.ttSecs}"></label>
        <label class="fld">Bingo seconds<input type="number" min="30" max="600" data-opt="bingoSecs" value="${S.opt.bingoSecs}"></label>
        <label class="fld">Career Path players<input type="number" min="1" max="10" data-opt="careers" value="${S.opt.careers}"></label>
        <label class="fld">Slot Machine spins<input type="number" min="1" max="10" data-opt="spins" value="${S.opt.spins}"></label></div>
        <div class="row"><button class="btn big go" data-a="start" ${n && S.plan.length ? '' : 'disabled'}>Kick off with ${n} team${n === 1 ? '' : 's'}</button>
        <button class="btn ghost" data-a="newNight">New night</button></div>
        <p class="muted">Top Ten lists are drawn at random and won't repeat the last few you used.</p></div></section>`;
  }
  function finale() {
    const list = ids().map(id => S.teams[id]).sort((a, b) => b.score - a.score);
    const pod = [list[1], list[0], list[2]];
    return `<section class="final"><h1>Full time</h1><div class="podium">${pod.map((t, i) => t ? `<div class="step s${[2, 1, 3][i]}"><b>${esc(t.name)}</b><span>${t.score}</span><i>${[2, 1, 3][i]}</i></div>` : '<div></div>').join('')}</div>
      <div class="row"><button class="btn ghost" data-a="newNight">New night</button></div></section>`;
  }
  function roundHead(extra = '') {
    const t = S.plan[S.ri];
    return `<div class="rhead"><div><p class="rn">Round ${S.ri + 1} of ${S.plan.length}</p><h1>${esc(ROUNDS[t].name)}</h1><p class="rule">${esc(ROUNDS[t].rule)}</p></div>${extra}</div>`;
  }
  const nextBtn = (label) => `<button class="btn go" data-a="next">${S.ri + 1 < S.plan.length ? esc(label || 'Next round: ' + ROUNDS[S.plan[S.ri + 1]].name) : 'Final scores'}</button>`;
  const answered = (set) => `<div class="tally">${ids().map(id => `<span class="${set(id) ? 'in' : ''}">${esc(S.teams[id].name)}</span>`).join('')}</div>`;
  function roundStage() {
    const r = S.r;
    if (r.type === 'topten') {
      const list = Q.TOPTEN[r.li], need = Math.min(10, list.a.length);
      const counts = list.a.map((_, i) => ids().filter(id => r.per[id] && r.per[id].got.some(g => g.i === i)).length);
      const teams = ids().map(id => { const p = r.per[id] || { got: [], wrong: [], lives: 3 }; return `<li class="${p.lives <= 0 ? 'out' : ''}"><span>${esc(S.teams[id].name)}</span><b>${p.got.length}</b><i>${'●'.repeat(p.lives)}${'○'.repeat(3 - p.lives)}</i></li>`; }).join('');
      const ctl = r.phase === 'ready' ? `<button class="btn go big" data-a="ttOpen">Start the clock</button>`
        : r.phase === 'live' ? `<button class="btn" data-a="ttAdd" data-arg="30">+30 s</button><button class="btn go" data-a="ttClose">Stop now</button>`
        : r.phase === 'closed' ? `<button class="btn go big" data-a="ttReveal">Reveal the list</button>` : nextBtn();
      const reveal = r.phase === 'reveal' ? `<ol class="tenboard">${list.a.map((a, i) => `<li><span>${esc(a.split('/')[0])}</span><b>${counts[i]}</b></li>`).join('')}</ol><p class="muted">Number = teams that found it.</p>` : '';
      return `${roundHead(`<div class="clock"><span class="left"></span><small>${r.phase === 'live' ? 'answers open' : r.phase === 'ready' ? 'ready' : 'time up'}</small></div>`)}
        <div class="qcard"><p class="q">${esc(list.q)}</p><p class="sub">Up to ${need} answers per team · ${list.a.length} valid answers</p></div>
        ${reveal}<ul class="ttteams">${teams}</ul><div class="row ctl">${ctl}</div>`;
    }
    if (r.type === 'ladder') {
      if (r.phase === 'done') return `${roundHead()}<div class="qcard"><p class="q">Ladder complete</p></div><div class="row ctl">${nextBtn()}</div>`;
      const q = Q.LADDER[r.set][r.qi], rev = r.phase === 'reveal';
      const counts = q.o.map((_, i) => r.alive.filter(id => r.picks[id] === i).length);
      return `${roundHead(`<div class="clock"><span>${r.qi + 1}</span><small>worth ${r.qi + 1} point${r.qi ? 's' : ''}</small></div>`)}
        <div class="rungs">${[1, 2, 3].map(n => `<i class="${n - 1 < r.qi ? 'done' : n - 1 === r.qi ? 'on' : ''}">${n}</i>`).join('')}</div>
        <div class="qcard"><p class="q">${esc(q.q)}</p></div>
        <div class="opts4">${q.o.map((o, i) => `<div class="o ${rev ? (i === q.c ? 'right' : 'dim') : ''}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span>${rev ? `<em>${counts[i]}</em>` : ''}</div>`).join('')}</div>
        <p class="sub">${r.alive.length} team${r.alive.length === 1 ? '' : 's'} still climbing · ${Object.keys(r.picks).length} answered</p>${answered(id => r.picks[id] != null)}
        <div class="row ctl">${rev ? `<button class="btn go big" data-a="ldNext">${r.qi < 2 ? 'Next rung' : 'Finish the ladder'}</button>` : `<button class="btn go big" data-a="ldReveal">Lock in and reveal</button>`}</div>`;
    }
    if (r.type === 'career') {
      if (r.pi >= r.list.length) return `${roundHead()}<div class="qcard"><p class="q">That's every career path</p></div><div class="row ctl">${nextBtn()}</div>`;
      const c = Q.CAREERS[r.list[r.pi]], clues = careerClues(c), val = careerValue(r.shown);
      const solved = Object.keys(r.solved).length;
      return `${roundHead(`<div class="clock"><span>${val}</span><small>points now</small></div>`)}
        <p class="sub">Player ${r.pi + 1} of ${r.list.length}</p>
        <ol class="path">${clues.map((cl, i) => `<li class="${i < r.shown ? 'on' : ''}"><i>${i + 1}</i><span>${i < r.shown ? esc(cl) : '?'}</span></li>`).join('')}</ol>
        ${r.done ? `<div class="qcard answer"><p class="q">${esc(c.a)}</p></div>` : ''}
        <p class="sub">${solved} of ${ids().length} teams have it</p>${answered(id => r.solved[id] != null)}
        <div class="row ctl">${r.done ? `<button class="btn go big" data-a="cpNext">${r.pi + 1 < r.list.length ? 'Next player' : 'Finish round'}</button>` : `${r.shown < clues.length ? `<button class="btn go big" data-a="cpClue">Next clue</button>` : ''}<button class="btn" data-a="cpReveal">Reveal the player</button>`}</div>`;
    }
    if (r.type === 'jackpot') {
      if (r.phase === 'done') return `${roundHead()}<div class="qcard"><p class="q">Machine's empty</p></div><div class="row ctl">${nextBtn()}</div>`;
      const j = Q.JACKPOTS[r.list[r.si]], spin = r.phase === 'spin', hidden = r.phase === 'ready';
      const subs = Object.keys(r.subs).length;
      const reelText = Q.JACKPOTS.map(x => x.r).flat();
      return `${roundHead(`<div class="clock"><span>${r.si + 1}/${r.list.length}</span><small>spin</small></div>`)}
        <div class="machine ${spin ? 'spinning' : ''}">${j.r.map((t, i) => `<div class="reel"><div class="strip" style="--d:${0.9 + i * 0.4}s">${hidden || spin ? shuffle(reelText).slice(0, 8).map(x => `<span>${esc(x)}</span>`).join('') : `<span class="land">${esc(t)}</span>`}</div></div>`).join('')}</div>
        ${r.phase === 'reveal' ? `<div class="qcard answer"><p class="q">${esc(j.a.join(' · '))}</p><p class="sub">Answers we know fit. Anything else you allowed also scored.</p></div>` : ''}
        <p class="sub">${subs} of ${ids().length} teams locked in</p>${answered(id => r.subs[id])}
        <div class="row ctl">${r.phase === 'ready' ? `<button class="btn go big" data-a="jpSpin">Spin</button>` : r.phase === 'open' ? `<button class="btn go big" data-a="jpReveal">Lock in and reveal</button>` : r.phase === 'reveal' ? `<button class="btn go big" data-a="jpNext">${r.si + 1 < r.list.length ? 'Next spin' : 'Finish round'}</button>` : ''}</div>`;
    }
    if (r.type === 'bingo') {
      const rows = ids().map(id => ({ id, p: r.prog[id] || { n: 0 } })).sort((a, b) => b.p.n - a.p.n);
      return `${roundHead(`<div class="clock"><span class="left"></span><small>${r.phase}</small></div>`)}
        <div class="qcard"><p class="q">${r.phase === 'ready' ? 'Every team gets its own card' : r.phase === 'live' ? 'Cards are live on the phones' : 'Full time on bingo'}</p><p class="sub">Same players for everyone, different squares. Tap the square or skip.</p></div>
        <ul class="bars">${rows.map(x => `<li><span>${esc(S.teams[x.id].name)}</span><i><em style="width:${x.p.n / 9 * 100}%"></em></i><b>${x.p.n}/9${x.p.full ? ' ★' : ''}</b></li>`).join('')}</ul>
        <div class="row ctl">${r.phase === 'ready' ? `<button class="btn go big" data-a="bgStart">Start bingo</button>` : r.phase === 'live' ? `<button class="btn" data-a="bgEnd">End early</button>` : nextBtn()}</div>`;
    }
    if (r.type === 'ttt') {
      const allDone = r.matches.every(x => x.done);
      const hm = r.matches.find(x => !x.done && (x.a === 'house' || x.b === 'house'));
      return `${roundHead(`<div class="clock"><span>${r.matches.filter(x => x.done).length}/${r.matches.length}</span><small>games done</small></div>`)}
        ${hm ? housePanel(hm) : ''}
        <div class="games">${r.matches.map((x, mi) => miniGrid(x, mi)).join('')}</div>
        <div class="row ctl">${allDone ? nextBtn() : `<button class="btn" data-a="tttEndAll">Blow the final whistle on all games</button>`}</div>`;
    }
    return '';
  }
  function miniGrid(x, mi) {
    const rows = [0, 2, 4].map(k => x.picks[k]), cols = [1, 3, 5].map(k => x.picks[k]);
    const lab = id => id ? esc(CAT[id].label) : '…';
    const status = x.done ? 'Finished' : x.picks.length < 6 ? `${esc(tname(x.picks.length % 2 ? x.b : x.a))} picking` : x.pend ? 'Waiting on your ruling' : `${esc(tname(x[x.turn]))} to play`;
    const sc = s => x.cells.filter(c => c && c.o === s).length + x.lines.filter(li => x.cells[LINES[li][0]].o === s).length * 3;
    return `<article class="game ${x.done ? 'done' : ''}"><header><span class="ta">${esc(tname(x.a))} <b>${sc('a')}</b></span><span class="tb"><b>${sc('b')}</b> ${esc(tname(x.b))}</span></header>
      <div class="grid"><i></i>${cols.map(c => `<i class="ch">${lab(c)}</i>`).join('')}${[0, 1, 2].map(rw => `<i class="ch">${lab(rows[rw])}</i>${[0, 1, 2].map(cl => { const c = x.cells[rw * 3 + cl]; return `<span class="cell ${c ? c.o : ''}">${c ? `<b>${c.o === 'a' ? '✕' : '○'}</b><small>${esc(c.p)}</small>` : ''}</span>`; }).join('')}`).join('')}</div>
      <footer>${status}${!x.done ? ` <button class="lnk" data-a="tttEnd" data-arg="${mi}">End</button>` : ''}</footer></article>`;
  }
  function housePanel(x) {
    const side = x.a === 'house' ? 'a' : 'b', opp = tname(x[side === 'a' ? 'b' : 'a']);
    let body = '';
    if (x.picks.length < 6) {
      const mine = (x.picks.length % 2 === 0 ? 'a' : 'b') === side;
      body = mine ? `<p>Your pick: ${x.picks.length % 2 === 0 ? 'a row' : 'a column'}</p>${catChips(x, 'tp')}` : `<p>${esc(opp)} is picking a category…</p>`;
    } else if (x.turn === side && !x.pend) {
      body = `<p>Your turn. Tap a square, then name a player. Or <button class="lnk" data-a="house" data-arg="tx">pass</button>.</p>
        <div class="grid pick">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button class="cell ${x.cells[i] ? x.cells[i].o : ''} ${houseCell === i ? 'sel' : ''}" data-a="house-cell" data-arg="${i}" ${x.cells[i] ? 'disabled' : ''}>${x.cells[i] ? esc(x.cells[i].p) : esc(CAT[x.picks[Math.floor(i / 3) * 2]].label) + ' × ' + esc(CAT[x.picks[(i % 3) * 2 + 1]].label)}</button>`).join('')}</div>
        ${houseCell >= 0 ? autoField('player', 'Player for that square', 'Play') : ''}`;
    } else body = `<p>Waiting for ${esc(opp)}…</p>`;
    return `<section class="card house"><h2>You're playing ${esc(opp)}</h2>${body}</section>`;
  }
  function catChips(x, k) {
    return CAT_GROUPS.map(g => { const cs = offerOf(x).filter(c => c.t === g && !x.picks.includes(c.id)); return cs.length ? `<p class="lbl">${g}</p><div class="chips">${cs.map(c => `<button class="chip" data-a="house" data-arg="${k}|${c.id}">${esc(c.label)}</button>`).join('')}</div>` : ''; }).join('');
  }

  const ui = document.createElement('div'); ui.id = 'app'; document.body.append(ui);
  if (saved && saved.code && saved.phase !== 'final') boot(saved); else boot(fresh());
  window.claude?.hot?.snapshot?.(() => S);
}

/* =====================================================================
   TEAM PHONE
   ===================================================================== */
function team(code) {
  document.body.classList.add('team');
  const net = makeNet(code), key = 'fw_team_' + code;
  let me = (() => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } })();
  let S = null, lastFb = 0, sel = -1, bingo = null;
  const app = document.createElement('div'); app.id = 'app'; document.body.append(app);
  const send = m => net.send({ ...m, id: me.id, at: Date.now() });

  net.onState(s => { S = s; render(); });
  if (me) net.register({ id: me.id, name: me.name });
  render();

  function toast(fb) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
    t.className = fb.ok === true ? 'ok' : fb.ok === false ? 'no' : 'meh'; t.textContent = fb.msg; t.hidden = false;
    clearTimeout(t._t); t._t = setTimeout(() => t.hidden = true, 3200);
  }
  function render() {
    if (!me) {
      paint(app, `<section class="joinme"><span class="ball big"></span><h1>Join the quiz</h1><p>Room <b>${esc(code)}</b></p>
        <form id="jf"><label class="fld">Team name<input id="tn" maxlength="24" required placeholder="e.g. The Back Four" autocomplete="off"></label><button class="btn go big">Join</button></form>
        <p class="muted">One phone per team. Keep this page open all night.</p></section>`);
      $('#jf').onsubmit = e => { e.preventDefault(); const n = $('#tn').value.trim(); if (!n) return; me = { id: rid(10), name: n.slice(0, 24) }; localStorage.setItem(key, JSON.stringify(me)); net.register(me); render(); };
      return;
    }
    if (!S) { paint(app, `<section class="wait"><span class="ball big"></span><p>Connecting to room ${esc(code)}…</p></section>`); return; }
    const t = S.teams && S.teams[me.id];
    const rank = t ? Object.values(S.teams).filter(x => x.score > t.score).length + 1 : '-';
    const fbk = S.fb && S.fb[me.id]; if (fbk && fbk.n !== lastFb) { if (lastFb) toast(fbk); lastFb = fbk.n; }
    const head = `<header class="phead"><b>${esc(me.name)}</b><span>${t ? `${t.score} pts · ${ordinal(rank)}` : 'Joining…'}</span></header>`;
    let body = '';
    if (!t) body = `<section class="wait"><p>Waiting for the quizmaster to let you in…</p></section>`;
    else if (S.phase === 'lobby') body = `<section class="wait"><span class="ball big"></span><h1>You're in</h1><p>${Object.keys(S.teams).length} teams so far. Kick-off soon.</p></section>`;
    else if (S.phase === 'final') body = `<section class="wait"><h1>Full time</h1><p class="huge">${ordinal(rank)}</p><p>${t.score} points. Thanks for playing!</p></section>`;
    else body = phoneRound(S.r);
    const changed = paint(app, head + `<main class="pbody">${body}</main>`);
    document.querySelectorAll('.left').forEach(e => e.textContent = S.r && S.r.left != null ? Math.floor(S.r.left / 60) + ':' + String(S.r.left % 60).padStart(2, '0') : '');
    if (changed) wire();
  }
  const ordinal = n => typeof n !== 'number' ? n : n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const waitMsg = m => `<section class="wait"><p>${m}</p></section>`;
  function phoneRound(r) {
    if (!r) return waitMsg('Next round coming up…');
    const id = me.id;
    if (r.type === 'topten') {
      const list = Q.TOPTEN[r.li], need = Math.min(10, list.a.length), p = (r.per && r.per[id]) || { got: [], wrong: [], lives: 3 };
      const can = r.phase === 'live' && p.lives > 0 && p.got.length < need;
      return `<section class="pr"><p class="rn">${esc(r.label)} <span class="left"></span></p><h2>${esc(list.q)}</h2>
        <p class="lives">${'●'.repeat(p.lives)}${'○'.repeat(3 - p.lives)} <span>${p.got.length}/${need}</span></p>
        ${can ? autoField(list.kind, list.kind === 'club' ? 'Start typing a club' : list.kind === 'nation' ? 'Start typing a country' : 'Start typing a name') : `<p class="note">${r.phase === 'ready' ? 'Get ready, the clock starts soon.' : p.lives <= 0 ? 'Three strikes. You keep your points.' : p.got.length >= need ? 'Full list. Brilliant.' : 'Time is up.'}</p>`}
        <ul class="mine">${p.got.map(g => `<li class="ok">${esc(g.v)}</li>`).join('')}${p.wrong.map(w => `<li class="no">${esc(w)}</li>`).join('')}</ul></section>`;
    }
    if (r.type === 'ladder') {
      if (r.phase === 'done') return waitMsg('Ladder finished.');
      const q = Q.LADDER[r.set][r.qi];
      if (!r.alive.includes(id)) return waitMsg('Your climb is over this round. Hang tight.');
      const pick = r.picks ? r.picks[id] : undefined, rev = r.phase === 'reveal';
      return `<section class="pr"><p class="rn">The Ladder · rung ${r.qi + 1} for ${r.qi + 1} point${r.qi ? 's' : ''}</p><h2>${esc(q.q)}</h2>
        <div class="abcd">${q.o.map((o, i) => `<button class="${pick === i ? 'sel' : ''} ${rev && i === q.c ? 'right' : ''}" data-ld="${i}" ${rev ? 'disabled' : ''}><b>${'ABCD'[i]}</b>${esc(o)}</button>`).join('')}</div>
        <p class="note">${rev ? (pick === q.c ? 'Correct! Climbing on.' : 'Not this time.') : pick != null ? 'Locked in. You can change until the reveal.' : 'Tap your answer.'}</p></section>`;
    }
    if (r.type === 'career') {
      if (r.pi >= r.list.length) return waitMsg('Career Path finished.');
      const c = Q.CAREERS[r.list[r.pi]], clues = careerClues(c).slice(0, r.shown), solved = r.solved && r.solved[id];
      const tried = r.tries && r.tries[id] === r.shown;
      return `<section class="pr"><p class="rn">Career Path · worth ${careerValue(r.shown)} now</p>
        <ol class="path small">${clues.map((cl, i) => `<li class="on"><i>${i + 1}</i><span>${esc(cl)}</span></li>`).join('')}</ol>
        ${r.done ? `<p class="note">It was <b>${esc(c.a)}</b>.</p>` : solved != null ? `<p class="note ok">Got it for ${solved} points.</p>` : tried ? `<p class="note">Guess in. Wait for the next clue.</p>` : autoField('player', 'Who is it?', 'Guess')}</section>`;
    }
    if (r.type === 'jackpot') {
      if (r.phase === 'done') return waitMsg('Slot Machine finished.');
      const j = Q.JACKPOTS[r.list[r.si]], s = r.subs && r.subs[id];
      if (r.phase === 'ready' || r.phase === 'spin') return waitMsg(r.phase === 'spin' ? 'Spinning…' : 'Watch the big screen for the spin.');
      return `<section class="pr"><p class="rn">Slot Machine · 5 points</p><ul class="reels">${j.r.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        ${r.phase === 'open' ? `${s ? `<p class="note">Locked in: <b>${esc(s.v)}</b>. You can change it.</p>` : ''}${autoField('player', 'One player who fits all four', s ? 'Change' : 'Lock in')}` : `<p class="note ${s && s.ok ? 'ok' : ''}">${s ? (s.ok ? 'Jackpot! 5 points.' : 'No points this spin.') : 'No answer this spin.'}</p>`}</section>`;
    }
    if (r.type === 'bingo') return phoneBingo(r);
    if (r.type === 'ttt') return phoneTTT(r);
    return waitMsg('Watch the big screen.');
  }
  function phoneBingo(r) {
    if (!bingo || bingo.key !== r.key) {
      let saved = null; try { saved = JSON.parse(localStorage.getItem('fw_bg_' + r.key + me.id)); } catch { }
      bingo = saved || { key: r.key, cats: bingoBoard(r.seed, me.id), filled: {}, i: 0, flash: '' };
      bingo.stream = bingoStream(r.seed);
    }
    const n = Object.keys(bingo.filled).length, full = n === 9;
    if (r.phase === 'ready') return waitMsg('Bingo starts on the quizmaster\'s whistle.');
    const cur = bingo.stream[bingo.i % bingo.stream.length], live = r.phase === 'live' && !full;
    return `<section class="pr bingo"><p class="rn">Bingo <span class="left"></span> · ${n}/9</p>
      ${live ? `<div class="now ${bingo.flash}"><small>Where does this player go?</small><b>${esc(cur)}</b><button class="btn ghost" data-skip>Skip</button></div>` : `<p class="note ${full ? 'ok' : ''}">${full ? 'Full card! +3 bonus' : 'Time! ' + n + ' squares.'}</p>`}
      <div class="bcard">${bingo.cats.map(c => `<button data-sq="${esc(c)}" class="${bingo.filled[c] ? 'f' : ''}" ${live && !bingo.filled[c] ? '' : 'disabled'}><span>${esc(CAT[c].label)}</span>${bingo.filled[c] ? `<small>${esc(bingo.filled[c])}</small>` : ''}</button>`).join('')}</div></section>`;
  }
  function phoneTTT(r) {
    const x = r.matches.find(m => m.a === me.id || m.b === me.id);
    if (!x) return waitMsg('You sit this one out. Watch the big screen.');
    const side = x.a === me.id ? 'a' : 'b', opp = x[side === 'a' ? 'b' : 'a'], oppName = opp === 'house' ? 'the Quizmaster' : (S.teams[opp] ? S.teams[opp].name : 'your opponents');
    const sym = side === 'a' ? '✕' : '○';
    if (x.picks.length < 6) {
      const mine = (x.picks.length % 2 === 0 ? 'a' : 'b') === side;
      return `<section class="pr"><p class="rn">Noughts & Crosses v ${esc(oppName)} · you are ${sym}</p>
        <p class="note">${x.picks.map(p => esc(CAT[p].label)).join(' · ') || 'No categories yet'}</p>
        ${mine ? `<h2>Pick ${x.picks.length % 2 === 0 ? 'a row' : 'a column'} category</h2>${CAT_GROUPS.map(g => { const cs = offerOf(x).filter(c => c.t === g && !x.picks.includes(c.id)); return cs.length ? `<p class="lbl">${g}</p><div class="chips">${cs.map(c => `<button class="chip" data-tp="${c.id}">${esc(c.label)}</button>`).join('')}</div>` : ''; }).join('')}` : `<p class="note">${esc(oppName)} is picking…</p>`}</section>`;
    }
    const my = x.turn === side && !x.pend && !x.done;
    const sc = s => x.cells.filter(c => c && c.o === s).length + x.lines.filter(li => x.cells[LINES[li][0]].o === s).length * 3;
    return `<section class="pr"><p class="rn">v ${esc(oppName)} · you ${sc(side)} – ${sc(side === 'a' ? 'b' : 'a')} · you are ${sym}</p>
      <div class="grid phone"><i></i>${[1, 3, 5].map(k => `<i class="ch">${esc(CAT[x.picks[k]].label)}</i>`).join('')}${[0, 1, 2].map(rw => `<i class="ch">${esc(CAT[x.picks[rw * 2]].label)}</i>${[0, 1, 2].map(cl => { const i = rw * 3 + cl, c = x.cells[i]; return `<button class="cell ${c ? c.o : ''} ${sel === i ? 'sel' : ''}" data-cell="${i}" ${c || !my ? 'disabled' : ''}>${c ? `<b>${c.o === 'a' ? '✕' : '○'}</b><small>${esc(c.p)}</small>` : ''}</button>`; }).join('')}`).join('')}</div>
      ${x.done ? `<p class="note">Game over.</p>` : x.pend ? `<p class="note">${x.pend.side === side ? 'The quizmaster is checking your answer…' : 'The quizmaster is checking their answer…'}</p>` : my ? (sel >= 0 ? `<p class="note">${esc(CAT[x.picks[Math.floor(sel / 3) * 2]].label)} × ${esc(CAT[x.picks[(sel % 3) * 2 + 1]].label)}</p>${autoField('player', 'Name a player for that square', 'Play')}` : `<p class="note">Your turn: tap a square. Stuck? <button class="lnk" data-tx>Pass</button></p>`) : `<p class="note">${esc(oppName)} to play…</p>`}</section>`;
  }
  function wire() {
    const r = S && S.r;
    bindAuto(app, v => {
      if (!r) return;
      if (r.type === 'topten') send({ k: 'tt', v });
      if (r.type === 'career') send({ k: 'cp', v });
      if (r.type === 'jackpot') send({ k: 'jp', v });
      if (r.type === 'ttt' && sel >= 0) { send({ k: 'tc', cell: sel, v }); sel = -1; }
    });
    app.querySelectorAll('[data-ld]').forEach(b => b.onclick = () => { send({ k: 'ld', v: +b.dataset.ld }); r.picks = { ...(r.picks || {}), [me.id]: +b.dataset.ld }; render(); });
    app.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { b.disabled = true; send({ k: 'tp', v: b.dataset.tp }); });
    app.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => { sel = +b.dataset.cell; render(); const i = $('#ans-player'); if (i) i.focus(); });
    const tx = app.querySelector('[data-tx]'); if (tx) tx.onclick = () => send({ k: 'tx' });
    const sk = app.querySelector('[data-skip]'); if (sk) sk.onclick = () => bingoStep(null);
    app.querySelectorAll('[data-sq]').forEach(b => b.onclick = () => bingoStep(b.dataset.sq));
  }
  function bingoStep(sq) {
    const r = S.r; if (!bingo || r.phase !== 'live') return;
    const name = bingo.stream[bingo.i % bingo.stream.length];
    bingo.flash = '';
    if (sq) {
      const p = PBY.get(norm(name)), c = CAT[sq];
      if (p && c.f(p) && !bingo.filled[sq]) { bingo.filled[sq] = name; bingo.flash = 'yes'; }
      else bingo.flash = 'nope';
    }
    bingo.i++;
    const n = Object.keys(bingo.filled).length;
    try { const { stream, ...keep } = bingo; localStorage.setItem('fw_bg_' + r.key + me.id, JSON.stringify(keep)); } catch { }
    send({ k: 'bg', n, full: n === 9 });
    render();
  }
}

/* ---------- boot ---------- */
const params = new URLSearchParams(location.search);
const room = (params.get('room') || (location.hash.match(/^#room-(\w+)/) || [])[1] || '').toUpperCase();
if (room) team(room); else host();
}
