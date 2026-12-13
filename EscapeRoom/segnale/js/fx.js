/* Audio (WebAudio, tutto sintetizzato: nessun file), vibrazione, sensori. */
window.FX = (function () {
  let ac = null, noiseG = null, toneG = null, muted = localStorage.getItem('sg:mute') === '1';

  function ensure() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    ac = new AC();
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .5;
    noiseG = ac.createGain(); noiseG.gain.value = 0;
    src.connect(bp); bp.connect(noiseG); noiseG.connect(ac.destination); src.start();
    toneG = ac.createGain(); toneG.gain.value = 0; toneG.connect(ac.destination);
    [110, 113.4, 164.8].forEach(f => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(toneG); o.start(); });
  }
  const live = () => ac && !muted;
  function ramp(g, v) { if (ac && g) g.gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, .06); }
  function blip(freq, dur, vol, type) {
    if (!live()) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * .5), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .05);
  }
  return {
    ensure,
    get muted() { return muted; },
    setMuted(m) { muted = m; localStorage.setItem('sg:mute', m ? '1' : '0'); if (m) { ramp(noiseG, 0); ramp(toneG, 0); } },
    setNoise: v => ramp(noiseG, v),
    setTone: v => ramp(toneG, v),
    beat() { blip(70, .18, .5); setTimeout(() => blip(60, .2, .35), 180); },
    sting() { [233, 247, 370].forEach(f => blip(f, 1.4, .12, 'sawtooth')); },
    ring() { [0, .35].forEach(d => setTimeout(() => { blip(440, .3, .12, 'square'); blip(480, .3, .1, 'square'); }, d * 1000)); },
    ok() { blip(660, .25, .15, 'triangle'); },
    bad() { blip(140, .35, .25, 'square'); },
    vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} },
    speak(text) {
      if (muted || !('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text); u.lang = 'it-IT'; u.rate = .85; u.pitch = .45;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
  };
})();

window.Sensors = {
  granted: localStorage.getItem('sg:tilt') === '1' && typeof (window.DeviceOrientationEvent || {}).requestPermission !== 'function',
  async request() {
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === 'function') {          // iOS: serve un tap
      try { this.granted = (await DOE.requestPermission()) === 'granted'; } catch (e) { this.granted = false; }
    } else this.granted = !!DOE;
    if (this.granted) localStorage.setItem('sg:tilt', '1');
    return this.granted;
  }
};

/* Tiene lo schermo acceso durante la partita (iOS 16.4+, Android). */
window.Wake = {
  lock: null, want: false,
  async on() {
    this.want = true;
    try { if ('wakeLock' in navigator && !this.lock) { this.lock = await navigator.wakeLock.request('screen'); this.lock.addEventListener('release', () => { this.lock = null; }); } } catch (e) {}
  },
  off() { this.want = false; try { this.lock && this.lock.release(); } catch (e) {} this.lock = null; }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) Wake.on(); });
