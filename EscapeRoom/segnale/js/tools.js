/* Gli strumenti: ognuno è un "pezzo" del reparto che vede un solo giocatore.
   Interfaccia: create(ctx) -> { root, update(state), show(), hide() } */
window.Tools = (function () {
  const R = window.ROOM;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const GL = '▓▒░█#%&¿';
  function garble(text, clarity) {
    let out = '';
    for (const ch of text) {
      if (ch === ' ' || ch === '\n') { out += ch; continue; }
      out += Math.random() < clarity ? ch : GL[(Math.random() * GL.length) | 0];
    }
    return out;
  }
  const head = (icon, name, sub) => `<header class="tool-head"><h2>${icon} ${name}</h2><p class="muted">${sub}</p></header>`;

  /* ================= 🔦 TORCIA UV ================= */
  function torcia(ctx) {
    const root = el(`<section class="tool">
      ${head('🔦', 'Torcia UV', 'Stanza 0417. Inclina il telefono o trascina il dito sul muro. Muovi la luce piano.')}
      <div class="cv-wrap"><canvas class="wall"></canvas></div>
      <div class="row"><button class="btn ghost small js-tilt">📐 Usa l’inclinazione</button><span class="muted small js-tst"></span></div>
    </section>`);
    const cv = root.querySelector('canvas'), g = cv.getContext('2d');
    const off = { dark: document.createElement('canvas'), lit: document.createElement('canvas'), hid: document.createElement('canvas'), tmp: document.createElement('canvas') };
    let w = 0, h = 0, scene = -1, visible = false, raf = 0, useTilt = Sensors.granted;
    let lx = .5, ly = .35, tx = .5, ty = .35, lastTouch = 0;
    const tst = root.querySelector('.js-tst');
    tst.textContent = useTilt ? 'inclinazione attiva' : '';

    function size() {
      const cw = cv.clientWidth; if (!cw) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nw = Math.round(cw * dpr), nh = Math.round(cw * 1.2 * dpr);
      if (nw === w && nh === h) return true;
      w = nw; h = nh; cv.width = w; cv.height = h;
      for (const k in off) { off[k].width = w; off[k].height = h; }
      buildWall(); scene = -1; return true;
    }
    function buildWall() {
      const r = rng(417), c = off.lit.getContext('2d'), u = w / 400;
      c.fillStyle = '#3b332b'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) {
        const v = (r() * 70) | 0; c.fillStyle = `rgba(${v},${(v * .9) | 0},${(v * .8) | 0},${.05 + r() * .14})`;
        const s = (1 + r() * 6) * u; c.fillRect(r() * w, r() * h, s, s);
      }
      for (let i = 0; i < 10; i++) {
        const x = r() * w, y = r() * h, rad = (30 + r() * 130) * u, gr = c.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, 'rgba(18,12,6,.5)'); gr.addColorStop(1, 'rgba(18,12,6,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }
      c.strokeStyle = 'rgba(8,6,4,.7)'; c.lineWidth = Math.max(1, 1.4 * u);
      for (let i = 0; i < 8; i++) {
        let x = r() * w, y = r() * h * .6; c.beginPath(); c.moveTo(x, y);
        for (let j = 0; j < 9; j++) { x += (r() - .5) * w * .12; y += r() * h * .06; c.lineTo(x, y); } c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, h * .84, w, h * .16);
      c.strokeStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < w; x += 40 * u) { c.beginPath(); c.moveTo(x, h * .84); c.lineTo(x, h); c.stroke(); }
      const d = off.dark.getContext('2d'); d.drawImage(off.lit, 0, 0); d.fillStyle = 'rgba(0,0,0,.92)'; d.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(110,50,230,.3)'; c.fillRect(0, 0, w, h);
    }
    function buildHidden(sc) {
      const c = off.hid.getContext('2d'); c.clearRect(0, 0, w, h);
      for (const m of R.torcia.scenes[sc]) {
        c.save(); c.translate(m.x * w, m.y * h); c.rotate((m.rot || 0) * Math.PI / 180);
        if (m.mirror) c.scale(-1, 1);
        c.font = `${m.bold ? 'bold ' : ''}${Math.round(m.size * w)}px "Special Elite", "Courier New", monospace`;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.globalAlpha = m.alpha ?? 1; c.shadowColor = m.color || '#cfa8ff'; c.shadowBlur = w * .03;
        c.fillStyle = m.color || '#efe4ff'; c.fillText(m.text, 0, 0); c.restore();
      }
    }
    function frame(t) {
      raf = 0; if (!visible) return;
      if (!size()) { raf = requestAnimationFrame(frame); return; }
      const sc = ctx.solved('p2') ? 1 : 0;
      if (sc !== scene) { scene = sc; buildHidden(sc); }
      lx += (tx - lx) * .16; ly += (ty - ly) * .16;
      const x = lx * w, y = ly * h, rad = w * (.2 + .012 * Math.sin(t / 110)) * (Math.random() < .015 ? .55 : 1);
      g.drawImage(off.dark, 0, 0);
      const k = off.tmp.getContext('2d');
      k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h);
      k.drawImage(off.lit, 0, 0); k.drawImage(off.hid, 0, 0);
      k.globalCompositeOperation = 'destination-in';
      const gr = k.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      k.fillStyle = gr; k.fillRect(0, 0, w, h); k.globalCompositeOperation = 'source-over';
      g.drawImage(off.tmp, 0, 0);
      raf = requestAnimationFrame(frame);
    }
    function point(e) {
      const r = cv.getBoundingClientRect();
      tx = clamp((e.clientX - r.left) / r.width, 0, 1);
      ty = clamp((e.clientY - r.top) / r.height - (e.pointerType === 'touch' ? .1 : 0), 0, 1);
      lastTouch = performance.now();
    }
    cv.addEventListener('pointerdown', point);
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) point(e); });
    window.addEventListener('deviceorientation', e => {
      if (!useTilt || e.gamma == null || performance.now() - lastTouch < 1500) return;
      tx = clamp(.5 + e.gamma / 45, 0, 1); ty = clamp((e.beta - 20) / 50, 0, 1);
    });
    root.querySelector('.js-tilt').onclick = async () => {
      useTilt = await Sensors.request();
      tst.textContent = useTilt ? 'inclinazione attiva' : 'sensori non disponibili: usa il dito';
    };
    if (document.fonts) document.fonts.ready.then(() => { scene = -1; });
    return {
      root, update() {},
      show() { visible = true; if (!raf) raf = requestAnimationFrame(frame); },
      hide() { visible = false; }
    };
  }

  /* ================= 📻 RADIO ================= */
  function radio(ctx) {
    const root = el(`<section class="tool">
      ${head('📻', 'Radio', 'La radio del Primario. Gira la manopola e fermati dove si sente meglio.')}
      <div class="radio-box">
        <div class="freq"><span class="js-f">88.0</span><small> MHz</small></div>
        <div class="meter"><i class="js-m"></i></div>
        <input class="dial js-dial" type="range" min="875" max="1080" step="1" value="880" aria-label="Frequenza">
        <div class="row center"><button class="btn ghost js-dn">− 0.1</button><button class="btn ghost js-up">+ 0.1</button></div>
        <pre class="transcript js-t"></pre>
        <div class="lock"><i class="js-l"></i></div>
      </div></section>`);
    const $ = s => root.querySelector(s);
    const dial = $('.js-dial'), fEl = $('.js-f'), mEl = $('.js-m'), tEl = $('.js-t'), lEl = $('.js-l');
    let timer = 0, lockStart = 0, visible = false;
    const nudge = d => { dial.value = clamp(+dial.value + d, 875, 1080); tick(); };
    $('.js-dn').onclick = () => nudge(-1); $('.js-up').onclick = () => nudge(1);
    dial.oninput = tick;
    function tick() {
      const v = +dial.value, f = v / 10;
      let s = null, bd = 1e9;
      for (const st of R.stations) { const d = Math.abs(st.f - f); if (d < bd) { bd = d; s = st; } }
      const clarity = Math.max(0, 1 - bd / .6), exact = Math.round(s.f * 10) === v;
      const open = !s.requires || ctx.solved(s.requires);
      const text = open ? s.text : s.lockedText;
      fEl.textContent = f.toFixed(1);
      mEl.style.width = (clarity * 100) + '%';
      tEl.textContent = clarity < .05 ? garble('…………………………………………………………', 0) : garble(text, Math.pow(clarity, 1.6));
      tEl.classList.toggle('clear', exact);
      if (s.solves && exact && open && !ctx.solved(s.solves)) {
        if (!lockStart) lockStart = performance.now();
        const p = Math.min(1, (performance.now() - lockStart) / R.radioLockMs);
        lEl.style.width = (p * 100) + '%';
        if (p >= 1) { lockStart = 0; ctx.solveAuto(s.solves); }
      } else { lockStart = 0; lEl.style.width = '0'; }
      if (visible) { FX.setNoise((1 - clarity) * .12 + .01); FX.setTone(exact ? .03 : clarity * .012); }
    }
    return {
      root, update: tick,
      show() { visible = true; clearInterval(timer); timer = setInterval(tick, 130); tick(); },
      hide() { visible = false; clearInterval(timer); FX.setNoise(0); FX.setTone(0); }
    };
  }

  /* ================= 📁 ARCHIVIO ================= */
  function archivio(ctx) {
    const root = el(`<section class="tool">${head('📁', 'Archivio', 'Fascicoli recuperati dal Reparto 9. Leggili ad alta voce… o forse no.')}<div class="docs"></div></section>`);
    const list = root.querySelector('.docs'), open = new Set();
    let sig = '';
    function update() {
      const docs = R.docs.filter(d => !d.requires || ctx.solved(d.requires));
      const s = docs.map(d => d.id).join(',');
      if (s === sig) return; sig = s;
      list.innerHTML = docs.map(d => `<details class="doc" data-id="${d.id}" ${open.has(d.id) ? 'open' : ''}><summary>${esc(d.title)}</summary><div class="doc-body">${d.html}</div></details>`).join('');
      list.querySelectorAll('details').forEach(x => x.addEventListener('toggle', () => { x.open ? open.add(x.dataset.id) : open.delete(x.dataset.id); }));
    }
    return { root, update, show() {}, hide() {} };
  }

  /* ================= 🗺️ MAPPA ================= */
  function mappa(ctx) {
    const root = el(`<section class="tool">${head('🗺️', 'Mappa', 'Pianta del Reparto 9, 1987. Tocca una stanza per i dettagli.')}<div class="map-wrap"></div><div class="map-info muted">Tocca una stanza.</div></section>`);
    const wrap = root.querySelector('.map-wrap'), info = root.querySelector('.map-info');
    let sig = '', sel = null;
    function update() {
      const s = [ctx.solved('p1'), ctx.solved('p3'), sel].join();
      if (s === sig) return; sig = s;
      const rooms = R.map.map(m => {
        const x = m.side === 'L' ? 12 : 182, y = 12 + m.row * 132, on = sel === m.n;
        const locked = m.n === 106 && !ctx.solved('p3');
        return `<g class="room ${on ? 'sel' : ''}" data-n="${m.n}">
          <rect x="${x}" y="${y}" width="106" height="126" rx="3"/>
          <text x="${x + 53}" y="${y + 46}" class="rn">${m.n}</text>
          <text x="${x + 53}" y="${y + 74}" class="ri">${m.icon}${locked ? '🔒' : ''}</text>
          <text x="${x + 53}" y="${y + 104}" class="rl">${esc(m.name)}</text></g>`;
      }).join('');
      const gate = ctx.solved('p1');
      wrap.innerHTML = `<svg viewBox="0 0 300 445" class="map">
        <rect x="6" y="6" width="288" height="406" class="outer"/>
        <rect x="124" y="6" width="52" height="406" class="corr"/>
        <text x="150" y="210" class="cl" transform="rotate(-90 150 210)">CORRIDOIO</text>
        ${rooms}
        <line x1="124" y1="412" x2="176" y2="412" class="gate ${gate ? 'open' : ''}"/>
        <text x="150" y="434" class="gl">CANCELLO ${gate ? '— APERTO' : '— CHIUSO'}</text></svg>`;
      wrap.querySelectorAll('.room').forEach(gEl => gEl.addEventListener('click', () => {
        sel = +gEl.dataset.n; const m = R.map.find(x => x.n === sel);
        info.innerHTML = `<b>Stanza ${m.n} — ${esc(m.name)}</b><br>${esc(m.n === 106 && ctx.solved('p3') ? m.descOpen : m.desc)}`;
        update();
      }));
    }
    return { root, update, show() {}, hide() {} };
  }

  /* ================= 📼 REGISTRATORE ================= */
  function registratore(ctx) {
    const root = el(`<section class="tool">${head('📼', 'Registratore', 'Nastri a cassetta trovati nel reparto.')}<div class="tapes"></div></section>`);
    const list = root.querySelector('.tapes');
    let sig = '', typing = 0;
    function update() {
      const tapes = R.tapes.filter(t => !t.requires || ctx.solved(t.requires));
      const s = tapes.map(t => t.id).join(',') || 'none';
      if (s === sig) return; sig = s;
      if (!tapes.length) { list.innerHTML = `<p class="locked">🔒 Il registratore è chiuso in un cassetto, oltre il cancello del reparto. Aprite il cancello.</p>`; return; }
      list.innerHTML = tapes.map(t => `<div class="tape" data-id="${t.id}"><div class="tape-top"><span>📼 ${esc(t.title)}</span><button class="btn small js-play">▶ Play</button></div><p class="tape-text"></p></div>`).join('');
      list.querySelectorAll('.tape').forEach(div => {
        const t = R.tapes.find(x => x.id === div.dataset.id), out = div.querySelector('.tape-text');
        div.querySelector('.js-play').onclick = () => {
          clearInterval(typing); out.textContent = ''; let i = 0;
          FX.speak(t.text);
          typing = setInterval(() => { out.textContent = t.text.slice(0, ++i); if (i >= t.text.length) clearInterval(typing); }, 38);
        };
      });
    }
    return { root, update, show() {}, hide() {} };
  }

  /* ================= 🖥️ TERMINALE ================= */
  function terminale(ctx) {
    const root = el(`<section class="tool">${head('🖥️', 'Terminale', 'Il vecchio terminale di sicurezza della clinica. Qui si inseriscono i codici.')}<div class="term"></div></section>`);
    const term = root.querySelector('.term');
    let stage = '';
    function shake() { term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake'); }
    function update() {
      const s = !ctx.solved('p1') ? 'p1' : !ctx.solved('p2') ? 'wait' : !ctx.solved('p3') ? 'p3' : 'done';
      if (s === stage) return; stage = s;
      if (s === 'p1') {
        let code = '';
        term.innerHTML = `<p>&gt; CANCELLO REPARTO 9<br>&gt; INSERIRE CODICE (4 CIFRE)</p>
          <div class="slots">${'<span></span>'.repeat(4)}</div>
          <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div>`;
        const slots = term.querySelectorAll('.slots span');
        const draw = () => slots.forEach((sp, i) => sp.textContent = code[i] || '');
        term.querySelectorAll('.key').forEach(b => b.onclick = async () => {
          const k = b.dataset.k;
          if (k === '⌫') code = code.slice(0, -1);
          else if (k === 'OK') { if (code.length === 4) { const ok = await ctx.submit('p1', code); if (!ok) { shake(); code = ''; } } }
          else if (code.length < 4) code += k;
          draw();
        });
      } else if (s === 'wait') {
        term.innerHTML = `<p>&gt; CANCELLO APERTO.<br>&gt; RICERCA SEGNALE IN CORSO<span class="blink">▒</span></p><p class="muted">Qualcuno deve trovare la frequenza giusta.</p>`;
      } else if (s === 'p3') {
        term.innerHTML = `<p>&gt; SEGNALE AGGANCIATO.<br>&gt; STUDIO DEL PRIMARIO — PORTA BLINDATA<br>&gt; IDENTIFICARE IL PROPRIETARIO: COGNOME</p>
          <form class="tform"><input class="tin" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _"><button class="btn">IDENTIFICA</button></form>`;
        const f = term.querySelector('form'), inp = term.querySelector('input');
        f.onsubmit = async e => { e.preventDefault(); if (!inp.value.trim()) return; const ok = await ctx.submit('p3', inp.value); if (!ok) { shake(); inp.value = ''; } };
      } else {
        term.innerHTML = `<p>&gt; PORTA APERTA.<br>&gt; ATTENZIONE: PRESENZA RILEVATA NELLO STUDIO<span class="blink">▒</span></p>`;
      }
    }
    return { root, update, show() {}, hide() {} };
  }

  const defs = {
    torcia: { name: 'Torcia', icon: '🔦', create: torcia },
    radio: { name: 'Radio', icon: '📻', create: radio },
    archivio: { name: 'Archivio', icon: '📁', create: archivio },
    mappa: { name: 'Mappa', icon: '🗺️', create: mappa },
    registratore: { name: 'Nastri', icon: '📼', create: registratore },
    terminale: { name: 'Terminale', icon: '🖥️', create: terminale }
  };
  return defs;
})();
