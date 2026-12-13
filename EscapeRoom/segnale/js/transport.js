/* Rete: stessa API per modalità locale (BroadcastChannel) e Firebase.
   Lo stato di una partita è un unico oggetto JSON in rooms/{CODICE}.
   update() accetta percorsi "a/b/c" come chiavi (come Firebase). */
window.Net = (function () {
  const cfg = window.FIREBASE_CONFIG || {};
  const online = !!(cfg.apiKey && cfg.databaseURL);
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let db = null, offset = 0;

  function loadScript(src) {
    return new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Impossibile caricare ' + src));
      document.head.appendChild(s);
    });
  }
  async function init() {
    if (!online) return;
    await loadScript(FB + 'firebase-app-compat.js');
    await loadScript(FB + 'firebase-database-compat.js');
    firebase.initializeApp(cfg);
    db = firebase.database();
    db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
  }

  /* ---------- modalità locale ---------- */
  const KEY = c => 'segnale:room:' + c;
  const subs = {};
  const ch = ('BroadcastChannel' in window) ? new BroadcastChannel('segnale-local') : null;
  const read = c => { try { return JSON.parse(localStorage.getItem(KEY(c))); } catch (e) { return null; } };
  const write = (c, s) => {
    if (s === null) localStorage.removeItem(KEY(c)); else localStorage.setItem(KEY(c), JSON.stringify(s));
  };
  function fire(c) { (subs[c] || []).forEach(cb => cb(read(c))); }
  function notify(c) { fire(c); if (ch) ch.postMessage(c); }
  if (ch) ch.onmessage = e => fire(e.data);
  else window.addEventListener('storage', e => { if (e.key && e.key.startsWith('segnale:room:')) fire(e.key.slice(13)); });

  function setPath(obj, path, val) {
    const parts = path.split('/');
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {};
      o = o[parts[i]];
    }
    const k = parts[parts.length - 1];
    if (val === null || val === undefined) delete o[k];
    else o[k] = JSON.parse(JSON.stringify(val));
  }

  /* ---------- API ---------- */
  return {
    online, init,
    now: () => Date.now() + offset,
    subscribe(code, cb) {
      if (online) {
        const ref = db.ref('rooms/' + code);
        const h = s => cb(s.val());
        ref.on('value', h);
        return () => ref.off('value', h);
      }
      (subs[code] = subs[code] || []).push(cb);
      setTimeout(() => cb(read(code)), 0);
      return () => { subs[code] = (subs[code] || []).filter(x => x !== cb); };
    },
    get(code) {
      if (online) return db.ref('rooms/' + code).get().then(s => s.val());
      return Promise.resolve(read(code));
    },
    create(code, state) {
      if (online) return db.ref('rooms/' + code).set(state);
      write(code, state); notify(code); return Promise.resolve();
    },
    update(code, updates) {
      if (online) return db.ref('rooms/' + code).update(updates);
      const s = read(code) || {};
      for (const k in updates) setPath(s, k, updates[k]);
      write(code, s); notify(code); return Promise.resolve();
    }
  };
})();
