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
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const encode = (t, k) => t.replace(/[A-Z]/g, c => ABC[(ABC.indexOf(c) + k) % 26]);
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
      const sc = R.torcia.sceneFor(ctx.solved);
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

  /* ================= 📻 RADIO (+ antenna direzionale con bussola) ================= */
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const dirName = h => DIRS[Math.round(((h % 360) + 360) % 360 / 45) % 8];
  function radio(ctx) {
    const root = el(`<section class="tool">
      ${head('📻', 'Radio', 'La radio del Primario. Gira la manopola e fermati dove si sente meglio.')}
      <div class="radio-box">
        <div class="freq"><span class="js-f">88.0</span><small> MHz</small></div>
        <div class="meter"><i class="js-m"></i></div>
        <input class="dial js-dial" type="range" min="875" max="1080" step="1" value="880" aria-label="Frequenza">
        <div class="row center"><button class="btn ghost js-dn">− 0.1</button><button class="btn ghost js-up">+ 0.1</button></div>
        <div class="antenna js-ant" hidden>
          <div class="ant-row"><div class="compass"><i class="needle js-needle"></i><b>N</b></div>
            <div><div class="ant-h"><span class="js-hd">—</span></div><div class="muted small js-amode">Antenna: gira su te stesso col telefono in mano</div></div></div>
          <div class="row center"><button class="btn ghost small js-al">⟲ 15°</button><button class="btn ghost small js-bus">🧭 Bussola</button><button class="btn ghost small js-ar">15° ⟳</button></div>
        </div>
        <pre class="transcript js-t"></pre>
        <div class="lock"><i class="js-l"></i></div>
      </div></section>`);
    const $ = q => root.querySelector(q);
    const dial = $('.js-dial'), fEl = $('.js-f'), mEl = $('.js-m'), tEl = $('.js-t'), lEl = $('.js-l');
    let timer = 0, lockStart = 0, visible = false, heading = 0, manual = 0, compass = false;
    const nudge = d => { dial.value = clamp(+dial.value + d, 875, 1080); tick(); };
    $('.js-dn').onclick = () => nudge(-1); $('.js-up').onclick = () => nudge(1);
    $('.js-al').onclick = () => { heading = (heading + 345) % 360; manual = performance.now(); tick(); };
    $('.js-ar').onclick = () => { heading = (heading + 15) % 360; manual = performance.now(); tick(); };
    $('.js-bus').onclick = async () => { compass = await Sensors.request(); $('.js-amode').textContent = compass ? 'Bussola attiva: punta il telefono come un’antenna' : 'Bussola non disponibile: usa le frecce'; };
    function onOri(e) {
      let h = null;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;          // iPhone
      else if (e.absolute && e.alpha != null) h = 360 - e.alpha;                           // Android
      if (h == null || performance.now() - manual < 4000) return;
      compass = true; heading = Math.round(h);
    }
    window.addEventListener('deviceorientationabsolute', onOri);
    window.addEventListener('deviceorientation', onOri);
    dial.oninput = tick;
    function antennaOk() {
      const A = R.antenna, d = Math.abs(((heading - A.heading) % 360 + 540) % 360 - 180);
      return d <= A.tolerance;
    }
    function tick() {
      const v = +dial.value, f = v / 10, antOn = ctx.solved('p2');
      $('.js-ant').hidden = !antOn;
      if (antOn) { $('.js-needle').style.transform = `rotate(${heading}deg)`; $('.js-hd').textContent = `${heading}° ${dirName(heading)}`; }
      let s = null, bd = 1e9;
      for (const st of R.stations) { const d = Math.abs(st.f - f); if (d < bd) { bd = d; s = st; } }
      let clarity = Math.max(0, 1 - bd / .6);
      const exact = Math.round(s.f * 10) === v, open = !s.requires || ctx.solved(s.requires);
      const aimed = !s.antenna || !open || antennaOk();
      if (!aimed) clarity *= .45;
      const text = open ? s.text : s.lockedText;
      fEl.textContent = f.toFixed(1);
      mEl.style.width = (clarity * 100) + '%';
      tEl.textContent = clarity < .05 ? garble('…………………………………………………………', 0)
        : garble(text, Math.pow(clarity, 1.6)) + (exact && !aimed ? '\n\n[segnale debole: l’antenna non punta verso di lei]' : '');
      tEl.classList.toggle('clear', exact && aimed);
      if (s.solves && exact && open && aimed && !ctx.solved(s.solves)) {
        if (!lockStart) lockStart = performance.now();
        const p = Math.min(1, (performance.now() - lockStart) / R.radioLockMs);
        lEl.style.width = (p * 100) + '%';
        if (p >= 1) { lockStart = 0; ctx.solveAuto(s.solves); }
      } else { lockStart = 0; lEl.style.width = '0'; }
      if (visible) { FX.setNoise((1 - clarity) * .12 + .01); FX.setTone(exact && aimed ? .03 : clarity * .012); }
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
      list.innerHTML = docs.map(d => `<details class="doc" data-id="${d.id}" ${open.has(d.id) ? 'open' : ''}><summary>${esc(d.title)}</summary><div class="doc-body">${d.html}${d.cipher ? `<p class="ciphertext">${esc(encode(R.cipher.plain, R.cipher.shift))}</p>` : ''}</div></details>`).join('');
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
      const s = [ctx.solved('p1'), ctx.solved('p4'), sel].join();
      if (s === sig) return; sig = s;
      const rooms = R.map.map(m => {
        const x = m.side === 'L' ? 12 : 182, y = 12 + m.row * 132, on = sel === m.n;
        const locked = m.n === 106 && !ctx.solved('p4');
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
        info.innerHTML = `<b>Stanza ${m.n} — ${esc(m.name)}</b><br>${esc(m.n === 106 && ctx.solved('p4') ? m.descOpen : m.desc)}`;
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

  /* ================= 🖥️ TERMINALE (+ disco cifrario) ================= */
  function terminale(ctx) {
    const root = el(`<section class="tool">${head('🖥️', 'Terminale', 'Il vecchio terminale di sicurezza della clinica. Qui si inseriscono i codici.')}<div class="term"></div><div class="disc-box" hidden></div></section>`);
    const term = root.querySelector('.term'), discBox = root.querySelector('.disc-box');
    let stage = '', discMade = false;
    function shake() { term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake'); }
    function makeDisc() {
      discMade = true; let k = 0;
      discBox.innerHTML = `<h3>Disco cifrario del Primario</h3>
        <p class="muted small">Anello esterno = lettera scritta nella lettera. Anello interno = lettera vera. Gira l’anello interno.</p>
        <svg viewBox="-110 -110 220 220" class="disc"><g class="outer"></g><g class="inner"></g><circle r="38" class="hub"/><text class="kval" y="6">0</text></svg>
        <div class="row center"><button class="btn ghost js-kl">◀</button><span class="muted small">chiave</span><button class="btn ghost js-kr">▶</button></div>`;
      const ring = (r, fs, cls) => ABC.split('').map((c, i) => { const a = (i * 360 / 26 - 90) * Math.PI / 180; return `<text x="${(Math.cos(a) * r).toFixed(1)}" y="${(Math.sin(a) * r + fs * .35).toFixed(1)}" class="${cls}" style="font-size:${fs}px">${c}</text>`; }).join('');
      discBox.querySelector('.outer').innerHTML = `<circle r="100" class="ro"/>` + ring(88, 13, 'lo');
      const inner = discBox.querySelector('.inner');
      inner.innerHTML = `<circle r="74" class="ri2"/>` + ring(62, 12, 'li');
      const kv = discBox.querySelector('.kval');
      const set = n => { k = (n + 26) % 26; inner.setAttribute('transform', `rotate(${k * 360 / 26})`); kv.textContent = k; };
      discBox.querySelector('.js-kl').onclick = () => set(k - 1);
      discBox.querySelector('.js-kr').onclick = () => set(k + 1);
      const svg = discBox.querySelector('svg'); let drag = null;
      const ang = e => { const r = svg.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
      svg.addEventListener('pointerdown', e => { drag = { a: ang(e), k }; svg.setPointerCapture(e.pointerId); });
      svg.addEventListener('pointermove', e => { if (drag) set(drag.k + Math.round((ang(e) - drag.a) / (360 / 26))); });
      svg.addEventListener('pointerup', () => { drag = null; });
    }
    function update() {
      const s = !ctx.solved('p1') ? 'p1' : !ctx.solved('p2') ? 'dark' : !ctx.solved('p3') ? 'wait' : !ctx.solved('p4') ? 'p4' : 'done';
      discBox.hidden = !ctx.solved('p2');
      if (ctx.solved('p2') && !discMade) makeDisc();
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
      } else if (s === 'dark') {
        term.innerHTML = `<p class="dim">&gt; ERRORE: CORRENTE ASSENTE<br>&gt; RIATTIVARE IL QUADRO ELETTRICO<span class="blink">▒</span></p>`;
      } else if (s === 'wait') {
        term.innerHTML = `<p>&gt; CORRENTE RIPRISTINATA.<br>&gt; SEGNALE NON AGGANCIATO<span class="blink">▒</span></p><p class="muted">Sotto c’è un disco cifrario. Qualcuno ha una lettera da decifrare?</p>`;
      } else if (s === 'p4') {
        term.innerHTML = `<p>&gt; SEGNALE AGGANCIATO.<br>&gt; STUDIO DEL PRIMARIO — PORTA BLINDATA<br>&gt; IDENTIFICARE IL PROPRIETARIO: COGNOME<br>&gt; ATTENZIONE: ERRORE = −60 s</p>
          <form class="tform"><input class="tin" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _"><button class="btn">IDENTIFICA</button></form>`;
        const f = term.querySelector('form'), inp = term.querySelector('input');
        f.onsubmit = async e => { e.preventDefault(); if (!inp.value.trim()) return; const ok = await ctx.submit('p4', inp.value); if (!ok) { shake(); inp.value = ''; } };
      } else {
        term.innerHTML = `<p>&gt; PORTA APERTA.<br>&gt; ATTENZIONE: PRESENZA RILEVATA NELLO STUDIO<span class="blink">▒</span></p>`;
      }
    }
    return { root, update, show() {}, hide() {} };
  }

  /* ================= ⚡ QUADRO ELETTRICO (condiviso, interruttori divisi tra i giocatori) ================= */
  function quadro(ctx) {
    const root = el(`<section class="tool quadro-tool">${head('⚡', 'Quadro elettrico', 'Blackout. Gli interruttori sono divisi tra tutti voi: vanno accesi nell’ordine giusto, entro 12 secondi dal primo. Un errore e salta tutto.')}
      <div class="gen"><span class="muted small">Generatore</span><div class="hbar"><i class="js-gen"></i></div><div class="js-gst muted small"></div></div>
      <div class="switches"></div></section>`);
    const box = root.querySelector('.switches'); let sig = '', timer = 0;
    function update(st) {
      const mine = ctx.mySwitches(), q = (st && st.quadro) || {}, n = q.n || 0, on = R.quadroOrder.slice(0, n);
      const s = mine.join() + '|' + n;
      if (s !== sig) {
        sig = s;
        box.innerHTML = mine.map(sym => `<button class="sw ${on.includes(sym) ? 'on' : ''}" data-s="${sym}"><span class="lever"></span><b>${sym}</b></button>`).join('');
        box.querySelectorAll('.sw').forEach(b => b.onpointerdown = e => { e.preventDefault(); if (!b.classList.contains('on')) ctx.pressSwitch(b.dataset.s); });
      }
      root.querySelector('.js-gst').textContent = `${n}/${R.quadroOrder.length} interruttori accesi`;
    }
    function tickGen() {
      const q = (ctx.state() || {}).quadro, bar = root.querySelector('.js-gen');
      const p = q && q.t0 ? Math.max(0, 1 - (Date.now() - ctx.localT(q.t0)) / R.quadroWindowMs) : 0;
      bar.style.width = (p * 100) + '%';
    }
    return { root, update, show() { clearInterval(timer); timer = setInterval(tickGen, 100); }, hide() { clearInterval(timer); } };
  }

  const defs = {
    torcia: { name: 'Torcia', icon: '🔦', create: torcia },
    radio: { name: 'Radio', icon: '📻', create: radio },
    archivio: { name: 'Archivio', icon: '📁', create: archivio },
    mappa: { name: 'Mappa', icon: '🗺️', create: mappa },
    registratore: { name: 'Nastri', icon: '📼', create: registratore },
    terminale: { name: 'Terminale', icon: '🖥️', create: terminale },
    quadro: { name: 'Quadro', icon: '⚡', create: quadro }
  };
  return defs;
})();
