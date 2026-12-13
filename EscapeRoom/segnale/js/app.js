/* SEGNALE — logica dell'app: home, lobby, partita, finale. */
(function () {
  const R = window.ROOM;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const app = $('#app'), layer = $('#layer');
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  const S = {
    pid: sessionStorage.getItem('sg:pid'), code: sessionStorage.getItem('sg:code'),
    state: null, unsub: null, game: null, seen: new Set(), lastEvent: null,
    ending: false, nextWhisper: 0, holding: false, lastBeat: 0
  };
  if (!S.pid) { S.pid = rid(10); sessionStorage.setItem('sg:pid', S.pid); }

  const me = () => S.state?.players?.[S.pid];
  const isHost = () => S.state?.hostId === S.pid;
  const solved = id => !!S.state?.solved?.[id];
  const remaining = st => R.durationMs - (Net.now() - st.startedAt) - (st.penaltyMs || 0);
  const current = () => R.puzzles.find(p => !solved(p.id));
  const upd = u => Net.update(S.code, u);
  function feed(msg) { upd({ ['feed/' + Net.now().toString(36) + rid(3)]: { t: Net.now(), msg } }); }

  /* ---------------- HOME ---------------- */
  function home(err) {
    teardownGame();
    const params = new URLSearchParams(location.search);
    const pre = (params.get('r') || '').toUpperCase();
    const last = JSON.parse(localStorage.getItem('sg:last') || 'null');
    app.innerHTML = `<div class="screen home">
      <div class="logo"><h1 class="glitch" data-t="SEGNALE">SEGNALE</h1><p class="muted">escape room horror cooperativa · 2–6 giocatori</p></div>
      ${Net.online ? '' : '<p class="banner">Modalità test locale: apri più schede di questo browser per simulare più giocatori. Per giocare da telefoni diversi configura Firebase (README).</p>'}
      ${err ? `<p class="err">${esc(err)}</p>` : ''}
      <label class="lbl">Il tuo nome<input class="in js-name" maxlength="14" value="${esc(localStorage.getItem('sg:name') || '')}" placeholder="es. Giulia"></label>
      <button class="btn big js-create">Crea partita</button>
      <div class="or">oppure entra con un codice</div>
      <div class="row"><input class="in code js-code" maxlength="4" value="${esc(pre)}" placeholder="ABCD" autocapitalize="characters"><button class="btn js-join">Entra</button></div>
      ${last && last.code ? `<button class="btn ghost small js-rejoin">↩ Rientra nella partita ${esc(last.code)}</button>` : ''}
      <p class="muted small foot">Consiglio: giocate con il volume basso o con un auricolare, e non guardate lo schermo degli altri.</p>
    </div>`;
    const name = () => { const n = $('.js-name').value.trim(); if (!n) { $('.js-name').focus(); $('.js-name').classList.add('bad'); return null; } localStorage.setItem('sg:name', n); return n; };
    $('.js-create').onclick = () => { FX.ensure(); const n = name(); if (n) createGame(n); };
    $('.js-join').onclick = () => { FX.ensure(); const n = name(); const c = $('.js-code').value.trim().toUpperCase(); if (n && c.length === 4) joinGame(c, n); };
    const rj = $('.js-rejoin');
    if (rj) rj.onclick = () => { S.pid = last.pid; sessionStorage.setItem('sg:pid', S.pid); connect(last.code); };
  }

  async function createGame(name) {
    let code;
    for (let i = 0; i < 10; i++) {
      code = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => LETTERS[b % LETTERS.length]).join('');
      if (!(await Net.get(code))) break;
    }
    await Net.create(code, { code, room: R.id, hostId: S.pid, status: 'lobby', createdAt: Net.now(), players: { [S.pid]: { name, joinedAt: Net.now() } } });
    connect(code);
  }
  async function joinGame(code, name) {
    const st = await Net.get(code);
    if (!st) return home('Partita ' + code + ' non trovata.');
    if (!st.players?.[S.pid]) {
      if (st.status !== 'lobby') return home('La partita è già iniziata.');
      if (Object.keys(st.players || {}).length >= 6) return home('La partita è piena (max 6).');
      await Net.update(code, { ['players/' + S.pid]: { name, joinedAt: Net.now() } });
    }
    connect(code);
  }
  function connect(code) {
    if (S.unsub) S.unsub();
    S.code = code; sessionStorage.setItem('sg:code', code);
    localStorage.setItem('sg:last', JSON.stringify({ code, pid: S.pid }));
    history.replaceState(null, '', location.pathname + '?r=' + code);
    S.unsub = Net.subscribe(code, onState);
  }
  function leave() {
    if (S.state && S.state.status === 'lobby') {
      const u = { ['players/' + S.pid]: null };
      if (isHost()) { const next = Object.entries(S.state.players).filter(([id]) => id !== S.pid).sort((a, b) => a[1].joinedAt - b[1].joinedAt)[0]; if (next) u.hostId = next[0]; }
      Net.update(S.code, u);
    }
    if (S.unsub) S.unsub(); S.unsub = null; S.state = null; S.code = null;
    sessionStorage.removeItem('sg:code'); localStorage.removeItem('sg:last');
    history.replaceState(null, '', location.pathname);
    home();
  }

  /* ---------------- STATO ---------------- */
  function onState(st) {
    S.state = st;
    if (!st) return home('Questa partita non esiste più.');
    if (!st.players?.[S.pid]) { if (S.unsub) S.unsub(); S.unsub = null; return home(); }
    if (st.status === 'lobby') { teardownGame(); S.pro = null; lobby(st); }
    else if (st.status === 'intro') { teardownGame(); prologue(st); }
    else if (st.status === 'playing') { S.pro = null; if (!S.game) mountGame(st); updateGame(st); }
    else { teardownGame(); Wake.off(); end(st); }
  }

  /* ---------------- LOBBY ---------------- */
  function lobby(st) {
    const ps = Object.entries(st.players).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
    const link = location.origin + location.pathname + '?r=' + st.code;
    app.innerHTML = `<div class="screen lobby">
      <p class="muted">Codice partita</p><div class="bigcode">${esc(st.code)}</div>
      <div class="row center"><button class="btn ghost small js-share">🔗 Invita</button></div>
      <h3>Giocatori (${ps.length}/6)</h3>
      <ul class="players">${ps.map(([id, p]) => `<li>${id === st.hostId ? '👑 ' : ''}${esc(p.name)}${id === S.pid ? ' <span class="muted">(tu)</span>' : ''}</li>`).join('')}</ul>
      <button class="btn ghost js-fx">🎧 Attiva audio e sensori</button>
      ${isHost() ? `<button class="btn big js-start" ${ps.length < 2 ? 'disabled' : ''}>${ps.length < 2 ? 'Servono almeno 2 giocatori' : 'Inizia la partita'}</button>`
        : '<p class="muted center">In attesa che l’host inizi…</p>'}
      <button class="btn ghost small js-leave">Esci</button>
    </div>`;
    $('.js-share').onclick = async () => {
      try { if (navigator.share) await navigator.share({ title: 'Segnale', text: 'Entra nella partita ' + st.code, url: link }); else { await navigator.clipboard.writeText(link); $('.js-share').textContent = '✓ Link copiato'; } } catch (e) {}
    };
    $('.js-fx').onclick = async () => { FX.ensure(); FX.ok(); const ok = await Sensors.request(); $('.js-fx').textContent = '✓ Audio attivo' + (ok ? ' · sensori attivi' : ''); };
    $('.js-leave').onclick = leave;
    const sb = $('.js-start'); if (sb) sb.onclick = () => startGame(st);
  }
  function startGame(st) {
    const ids = Object.entries(st.players).sort((a, b) => a[1].joinedAt - b[1].joinedAt).map(x => x[0]);
    const dist = R.distribution[ids.length]; if (!dist) return;
    const roles = {}; ids.forEach((id, i) => roles[id] = dist[i]);
    FX.ensure();
    const t = Net.now();
    Net.update(st.code, {
      status: 'intro', introId: rid(6), roles, ready: null, startedAt: null, penaltyMs: 0, errors: 0,
      solved: null, hints: null, holds: null, event: null, endedAt: null, quadro: null, feed: null
    });
  }

  /* ---------------- PARTITA ---------------- */
  const ctx = {
    solved,
    state: () => S.state,
    async submit(id, answer) {
      const p = R.puzzles.find(x => x.id === id), st = S.state;
      if (solved(id) || (p.requires && !solved(p.requires))) return false;
      const norm = s => String(s).toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '');
      if (norm(answer) === norm(p.answer)) { solve(p); return true; }
      FX.bad(); FX.vibrate(200);
      const pen = p.wrongPenaltyMs || R.wrongPenaltyMs;
      upd({ errors: (st.errors || 0) + 1, penaltyMs: (st.penaltyMs || 0) + pen });
      feed(`❌ ${me().name}: ${p.wrongMsg} (−${pen / 1000} s)`);
      return false;
    },
    localT: t => t - (Net.now() - Date.now()),
    mySwitches() {
      const st = S.state, ids = Object.keys(st.roles || {}).sort((a, b) => st.players[a].joinedAt - st.players[b].joinedAt);
      const i = ids.indexOf(S.pid), deal = ['✦', '☿', '☾', '⌘', '♁', '☥'];
      return deal.filter((_, k) => k % ids.length === i);
    },
    pressSwitch(sym) {
      const st = S.state; if (solved('p2') || !solved('p1')) return;
      let q = st.quadro || {}, n = q.n || 0;
      if (q.t0 && Net.now() - q.t0 > R.quadroWindowMs) n = 0;
      if (sym === R.quadroOrder[n]) {
        FX.ok(); FX.vibrate(40);
        if (n + 1 === R.quadroOrder.length) { upd({ quadro: null }); solve(R.puzzles.find(x => x.id === 'p2')); }
        else upd({ quadro: { n: n + 1, t0: n === 0 ? Net.now() : q.t0 } });
      } else {
        FX.bad(); FX.vibrate([200, 50, 200]);
        upd({ quadro: null }); feed(`⚡ Scintille! ${me().name} ha sbagliato interruttore: il quadro si resetta.`);
      }
    },
    solveAuto(id) { const p = R.puzzles.find(x => x.id === id); if (!solved(id) && (!p.requires || solved(p.requires))) solve(p); }
  };
  function solve(p) { upd({ ['solved/' + p.id]: Net.now() }); feed(p.solvedMsg); }

  function mountGame(st) {
    const mine = st.roles?.[S.pid] || [];
    app.innerHTML = `<div class="game">
      <header class="topbar">
        <div class="timer js-timer">40:00</div>
        <div class="obj js-obj"></div>
        <button class="btn ghost small js-hint" aria-label="Indizi">💡</button>
        <button class="btn ghost small js-menu" aria-label="Menu">☰</button>
      </header>
      <div class="feed js-feed"></div>
      <main class="tools js-tools"></main>
      <nav class="tabbar">${mine.concat('quadro').map(t => `<button class="tab" data-t="${t}"><span>${Tools[t].icon}</span>${Tools[t].name}</button>`).join('')}</nav>
      <div class="toasts js-toasts"></div>
    </div>`;
    const box = $('.js-tools');
    const tools = {};
    mine.concat('quadro').forEach(t => { tools[t] = Tools[t].create(ctx); tools[t].root.hidden = true; box.appendChild(tools[t].root); });
    S.game = { tools, active: null, ticker: setInterval(tick, 250) };
    Object.keys(st.feed || {}).forEach(k => S.seen.add(k));
    S.lastEvent = st.event?.id || null;
    document.querySelectorAll('.tab').forEach(b => b.onclick = () => showTool(b.dataset.t));
    $('.js-hint').onclick = hintModal;
    $('.js-menu').onclick = menuModal;
    S.game.mine = mine;
    showTool(mine[0]);

  }
  function showTool(t) {
    const g = S.game; if (!g || !g.tools[t]) return;
    if (g.active) { g.tools[g.active].hide(); g.tools[g.active].root.hidden = true; }
    g.active = t; g.tools[t].root.hidden = false; g.tools[t].update(S.state); g.tools[t].show();
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  }
  function teardownGame() {
    if (!S.game) return;
    clearInterval(S.game.ticker);
    Object.values(S.game.tools).forEach(t => t.hide());
    S.game = null; S.holding = false; layer.innerHTML = '';
  }

  function updateGame(st) {
    const g = S.game;
    Object.values(g.tools).forEach(t => t.update(st));
    const c = current();
    $('.js-obj').textContent = c ? c.title : '';
    // scheda Quadro visibile solo durante il blackout
    const qOn = solved('p1') && !solved('p2');
    const qt = $('.tab[data-t="quadro"]'); if (qt) qt.hidden = !qOn;
    $('.tabbar').hidden = g.mine.length + (qOn ? 1 : 0) < 2;
    document.body.classList.toggle('blackout', qOn);
    if (!qOn && g.active === 'quadro') showTool(g.mine[0]);
    // feed + toast
    const entries = Object.entries(st.feed || {}).sort((a, b) => a[1].t - b[1].t);
    $('.js-feed').innerHTML = entries.slice(-2).map(([, e]) => `<div>${esc(e.msg)}</div>`).join('');
    entries.forEach(([k, e]) => { if (!S.seen.has(k)) { S.seen.add(k); toast(e.msg); } });
    // sussurro privato
    if (st.event && st.event.id !== S.lastEvent) {
      S.lastEvent = st.event.id;
      if (st.event.target === S.pid) whisper(st.event.text);
    }
    // finale
    if (solved('p4')) finale(st); else $('.finale', layer)?.remove();
  }

  function tick() {
    const st = S.state; if (!st || st.status !== 'playing') return;
    countdown(st);
    const left = Math.min(R.durationMs, remaining(st)), tEl = $('.js-timer');
    if (tEl) { tEl.textContent = fmt(left); tEl.classList.toggle('low', left < 5 * 60e3); }
    if (left < 3 * 60e3 && Date.now() - S.lastBeat > (left < 60e3 ? 600 : 1100)) { S.lastBeat = Date.now(); FX.beat(); }
    if (solved('p4')) finaleProgress(st);
    if (isHost()) hostTick(st, left);
  }

  /* Il telefono dell'host fa da "arbitro": tempo scaduto, finale, sussurri. */
  function hostTick(st, left) {
    if (S.ending) return;
    const end = status => { S.ending = true; upd({ status, endedAt: Net.now(), ...(status === 'won' ? { 'solved/p5': Net.now() } : {}) }).then(() => { S.ending = false; }); };
    if (left <= 0) return end('lost');
    const q = st.quadro;
    if (q && q.t0 && Net.now() - q.t0 > R.quadroWindowMs) { upd({ quadro: null }); feed('⚡ Il generatore si è spento: troppo lenti. Il quadro si resetta.'); }
    if (solved('p4')) {
      const ids = Object.keys(st.roles || {}), h = st.holds || {};
      if (ids.length && ids.every(id => h[id])) {
        const latest = Math.max(...ids.map(id => h[id]));
        if (Net.now() - latest >= R.holdMs) return end('won');
      }
      return;
    }
    const W = R.whispers, rnd = ([a, b]) => a + Math.random() * (b - a);
    if (!S.nextWhisper) S.nextWhisper = Date.now() + rnd(W.firstDelayMs);
    if (Date.now() >= S.nextWhisper) {
      S.nextWhisper = Date.now() + rnd(W.everyMs);
      const ids = Object.keys(st.roles || {});
      upd({ event: { id: rid(6), target: ids[(Math.random() * ids.length) | 0], text: W.texts[(Math.random() * W.texts.length) | 0] } });
    }
  }

  /* ---------------- PROLOGO: telefonata + briefing + pronti ---------------- */
  function goPlaying(st) {
    const t = Net.now() + 4000;
    upd({ status: 'playing', startedAt: t, ready: null,
      feed: { [t.toString(36) + 'a']: { t, msg: '📡 Siete dentro. ' + Math.round(R.durationMs / 60000) + ' minuti.' } } });
  }
  function prologue(st) {
    const P = R.prologue, ids = Object.keys(st.roles || {}), ready = st.ready || {};
    const nReady = ids.filter(id => ready[id]).length;
    if (isHost() && ids.length && nReady === ids.length && !S.starting) { S.starting = true; setTimeout(() => S.starting = false, 3000); goPlaying(st); return; }
    if (S.state !== st) return;
    if (S.pro && S.pro.id === st.introId) {               // già in corso: aggiorno solo il contatore
      const w = $('.js-wait'); if (w) w.textContent = `${nReady}/${ids.length} pronti`;
      const f = $('.js-force'); if (f) f.hidden = !isHost();
      return;
    }
    S.pro = { id: st.introId };
    const mine = st.roles[S.pid] || [];
    const steps = [];
    // 1 — il telefono squilla
    steps.push(() => {
      app.innerHTML = `<div class="screen call ringing">
        <p class="muted center small">03:33</p>
        <div class="caller"><div class="avatar">?</div><h2>${esc(P.caller)}</h2><p class="muted">${esc(P.callerSub)}</p></div>
        <p class="center muted pulse-t">chiamata in arrivo…</p>
        <div class="call-btns"><button class="cbtn red js-no">✕</button><button class="cbtn green js-yes">📞</button></div>
        <p class="muted center small">Rispondete tutti insieme. Volume basso o un auricolare.</p></div>`;
      let ringing = setInterval(() => { FX.ring(); FX.vibrate([400, 200, 400]); }, 2200);
      FX.vibrate([400, 200, 400]);
      $('.js-no').onclick = () => { $('.js-no').textContent = '…'; $('.pulse-t').textContent = 'Non puoi rifiutare.'; FX.ensure(); FX.sting(); };
      $('.js-yes').onclick = () => { clearInterval(ringing); FX.ensure(); Wake.on(); next(); };
    });
    // 2 — la telefonata
    steps.push(() => {
      app.innerHTML = `<div class="screen call">
        <div class="caller small-c"><div class="avatar">A</div><div><b>Agnese</b><p class="muted small js-ct">00:00</p></div></div>
        <div class="transcript call-t js-lines"></div>
        <div class="call-btns"><button class="btn ghost small js-skip">Salta ▸▸</button></div></div>`;
      const box = $('.js-lines'), t0 = Date.now();
      const clock = setInterval(() => { const s2 = Math.floor((Date.now() - t0) / 1000); const c = $('.js-ct'); if (c) c.textContent = '00:' + String(s2).padStart(2, '0'); }, 500);
      let i = 0, timer = 0, done = false;
      const finish = () => { if (done) return; done = true; clearTimeout(timer); clearInterval(clock); if ('speechSynthesis' in window) speechSynthesis.cancel(); FX.sting(); FX.vibrate(500); app.innerHTML = '<div class="screen call cut"><p class="glitch big-cut" data-t="CHIAMATA INTERROTTA">CHIAMATA INTERROTTA</p></div>'; setTimeout(next, 1800); };
      const line = () => {
        if (i >= P.lines.length) return finish();
        const p = document.createElement('p'); p.className = 'line'; box.appendChild(p);
        const txt = P.lines[i++]; let j = 0;
        FX.speak(txt);
        const type = setInterval(() => { p.textContent = txt.slice(0, ++j); box.scrollTop = box.scrollHeight; if (j >= txt.length) { clearInterval(type); timer = setTimeout(line, 900 + txt.length * 25); } }, 32);
      };
      line();
      $('.js-skip').onclick = () => { box.innerHTML = P.lines.map(l => `<p class="line">${esc(l)}</p>`).join(''); i = P.lines.length; setTimeout(finish, 2500); $('.js-skip').hidden = true; };
    });
    // 3 — briefing del game master + primo indizio
    steps.push(() => {
      app.innerHTML = `<div class="screen brief">
        <p class="muted small">BRIEFING</p><h2>Prima di entrare</h2>
        <div class="card clue"><p class="muted small">🗝️ PRIMO INDIZIO</p><p>${esc(P.clue)}</p></div>
        <div class="card"><p class="muted small">🎯 OBIETTIVO</p><p>${esc(P.objective)}</p></div>
        <div class="card"><p class="muted small">🧰 I TUOI STRUMENTI</p><p class="tools-list">${mine.map(t => Tools[t].icon + ' ' + Tools[t].name).join(' · ')}</p></div>
        <div class="card"><p class="muted small">📜 REGOLE</p><ul>${R.rules.map(r => `<li>${esc(r)}</li>`).join('')}<li>Avete ${Math.round(R.durationMs / 60000)} minuti. Il tempo parte quando siete tutti pronti.</li></ul></div>
        <button class="btn big js-ready">Sono pronto/a</button>
        <p class="center muted js-wait"></p>
        <button class="btn ghost small js-force" hidden>Inizia senza aspettare gli altri</button>
      </div>`;
      $('.js-ready').onclick = e => { FX.ensure(); Wake.on(); Sensors.request(); e.target.disabled = true; e.target.textContent = 'In attesa degli altri…'; upd({ ['ready/' + S.pid]: true }); };
      $('.js-force').onclick = () => goPlaying(S.state);
      prologue(S.state);
    });
    let k = 0; const next = () => { const f = steps[k++]; if (f) f(); };
    if (ready[S.pid]) { k = 2; next(); $('.js-ready').disabled = true; $('.js-ready').textContent = 'In attesa degli altri…'; } else next();
  }
  function countdown(st) {
    const left = st.startedAt - Net.now();
    let c = $('.countdown', layer);
    if (left > 0) {
      if (!c) { c = document.createElement('div'); c.className = 'countdown'; layer.appendChild(c); }
      const n = Math.ceil(left / 1000), txt = n > 3 ? '…' : n;
      if (c.dataset.n !== String(txt)) { c.dataset.n = txt; c.innerHTML = `<b>${txt}</b><p>Entrate nel reparto</p>`; if (n <= 3) FX.beat(); }
    } else if (c) { c.remove(); FX.sting(); }
  }

  /* ---------------- OVERLAY ---------------- */
  function modal(html, cls = '') {
    const m = document.createElement('div');
    m.className = 'modal ' + cls;
    m.innerHTML = `<div class="sheet">${html}<button class="btn ghost js-close">Chiudi</button></div>`;
    m.addEventListener('click', e => { if (e.target === m || e.target.classList.contains('js-close')) m.remove(); });
    layer.appendChild(m); return m;
  }
  function intro(mine) {
    const m = modal(`<h2 class="glitch" data-t="03:33">03:33</h2>${R.intro.map(p => `<p>${esc(p)}</p>`).join('')}
      <h3>Regole</h3><ul>${R.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      <h3>I tuoi strumenti</h3><p class="tools-list">${mine.map(t => Tools[t].icon + ' ' + Tools[t].name).join(' · ')}</p>`, 'intro');
    m.querySelector('.js-close').textContent = 'Entra nel reparto';
    m.querySelector('.js-close').addEventListener('click', () => { FX.ensure(); FX.sting(); });
  }
  function hintModal() {
    const st = S.state, used = st.hints || {};
    const revealed = [];
    R.puzzles.forEach(p => { for (let i = 0; i < (used[p.id] || 0); i++) revealed.push(`<li><b>${esc(p.title)}:</b> ${esc(p.hints[i])}</li>`); });
    const c = current(), n = c ? (used[c.id] || 0) : 0, more = c && n < c.hints.length;
    const m = modal(`<h2>💡 Indizi</h2>${revealed.length ? `<ul class="hints">${revealed.join('')}</ul>` : '<p class="muted">Nessun indizio usato. Bravi.</p>'}
      ${more ? `<button class="btn js-ask">Nuovo indizio per «${esc(c.title)}» (−2 min)</button>` : '<p class="muted">Non ci sono altri indizi per questo enigma.</p>'}`);
    const ask = m.querySelector('.js-ask');
    if (ask) ask.onclick = () => {
      if (!ask.dataset.sure) { ask.dataset.sure = '1'; ask.textContent = 'Sicuri? Tocca ancora per confermare (−2 min)'; return; }
      upd({ ['hints/' + c.id]: n + 1, penaltyMs: (S.state.penaltyMs || 0) + R.hintPenaltyMs });
      feed(`💡 ${me().name} ha chiesto un indizio: ${c.hints[n]}`);
      m.remove();
    };
  }
  function menuModal() {
    const m = modal(`<h2>Menu</h2><p>Partita <b>${esc(S.code)}</b></p>
      <button class="btn ghost js-mute">${FX.muted ? '🔇 Audio disattivato' : '🔊 Audio attivo'}</button>
      <button class="btn ghost js-rules">📜 Storia e regole</button>
      <button class="btn ghost js-quit">🚪 Esci dalla partita</button>`);
    m.querySelector('.js-mute').onclick = e => { FX.ensure(); FX.setMuted(!FX.muted); e.target.textContent = FX.muted ? '🔇 Audio disattivato' : '🔊 Audio attivo'; };
    m.querySelector('.js-rules').onclick = () => { m.remove(); intro(S.state.roles[S.pid]); };
    m.querySelector('.js-quit').onclick = () => { m.remove(); leave(); };
  }
  function toast(msg) {
    const box = $('.js-toasts'); if (!box) return;
    const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; box.appendChild(d);
    FX.vibrate(60);
    setTimeout(() => d.classList.add('out'), 3800); setTimeout(() => d.remove(), 4400);
  }
  function whisper(text) {
    const d = document.createElement('div'); d.className = 'whisper';
    d.innerHTML = `<p class="muted small">solo per te</p><p class="wtext">${esc(text)}</p>`;
    layer.appendChild(d); FX.sting(); FX.vibrate([80, 60, 80, 60, 300]);
    setTimeout(() => d.remove(), 3200);
  }
  function finale(st) {
    if ($('.finale', layer)) return;
    const d = document.createElement('div'); d.className = 'finale';
    d.innerHTML = `<h2 class="glitch" data-t="È QUI">È QUI</h2><p>Il Primario è nella stanza. Per spegnere il segnale dovete tenere premuto <b>tutti insieme</b> per ${R.holdMs / 1000} secondi. Se qualcuno lascia, si ricomincia. Lui proverà a convincervi a lasciare.</p>
      <button class="hold js-hold"><span>TIENI<br>PREMUTO</span></button>
      <p class="hstat js-hstat"></p><div class="hbar"><i class="js-hbar"></i></div><p class="trick js-trick"></p>`;
    layer.appendChild(d); FX.sting(); FX.vibrate(400);
    const b = d.querySelector('.js-hold');
    const down = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (S.holding) return; S.holding = true; b.classList.add('on'); upd({ ['holds/' + S.pid]: Net.now() }); FX.vibrate(30); };
    const up = () => { if (!S.holding) return; S.holding = false; b.classList.remove('on'); upd({ ['holds/' + S.pid]: null }); };
    b.addEventListener('pointerdown', down);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, up));
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  function finaleProgress(st) {
    const hs = $('.js-hstat'); if (!hs) return;
    const ids = Object.keys(st.roles || {}), h = st.holds || {};
    const n = ids.filter(id => h[id]).length;
    let p = 0;
    if (n === ids.length) p = Math.min(1, (Net.now() - Math.max(...ids.map(id => h[id]))) / R.holdMs);
    hs.textContent = n === ids.length ? 'Tutti insieme… non lasciate!' : `${n}/${ids.length} stanno tenendo premuto`;
    $('.js-hbar').style.width = (p * 100) + '%';
    const tr = $('.js-trick');
    if (S.holding && n === ids.length && Date.now() - (S.lastTrick || 0) > 1800 && Math.random() < .5) {
      S.lastTrick = Date.now(); tr.textContent = R.holdTricks[(Math.random() * R.holdTricks.length) | 0]; FX.vibrate([30, 30, 30]);
    } else if (!S.holding) tr.textContent = '';
  }

  /* ---------------- FINE ---------------- */
  function end(st) {
    const won = st.status === 'won';
    const used = (st.endedAt - st.startedAt) + (st.penaltyMs || 0);
    const hints = Object.values(st.hints || {}).reduce((a, b) => a + b, 0);
    const names = Object.entries(st.players).sort((a, b) => a[1].joinedAt - b[1].joinedAt).map(([, p]) => esc(p.name)).join(', ');
    app.innerHTML = `<div class="screen end ${won ? 'won' : 'lost'}">
      <h1 class="glitch" data-t="${won ? 'LIBERI' : 'TROVATI'}">${won ? 'LIBERI' : 'TROVATI'}</h1>
      <p>${esc(won ? R.endings.won : R.endings.lost)}</p>
      <div class="stats">
        <div><b>${fmt(Math.min(used, R.durationMs))}</b><span>tempo (con penalità)</span></div>
        <div><b>${hints}</b><span>indizi</span></div>
        <div><b>${st.errors || 0}</b><span>errori</span></div>
      </div>
      <p class="muted">${names}</p>
      ${isHost() ? '<button class="btn big js-again">Gioca di nuovo</button>' : '<p class="muted">L’host può far ripartire la partita.</p>'}
      <button class="btn ghost small js-leave">Esci</button>
    </div>`;
    const a = $('.js-again'); if (a) a.onclick = () => upd({ status: 'lobby', roles: null, solved: null, hints: null, holds: null, event: null, feed: null, quadro: null });
    $('.js-leave').onclick = leave;
  }

  /* ---------------- AVVIO ---------------- */
  Net.init().then(() => { if (S.code) connect(S.code); else home(); })
    .catch(e => { app.innerHTML = `<div class="screen"><p class="err">Errore di connessione: ${esc(e.message)}</p></div>`; });
})();
