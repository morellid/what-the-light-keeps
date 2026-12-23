// Music test: three ways to score a page, switched with the ♪ button or the M key.
//
//  'carillon' - reactive: Davide's Resonant Synth (vendor/resonant-synth), played by the game itself.
//     Every frame of the world is a beat, and every frame has its own note: the boy's line (a soft felt voice) climbing
//     and falling through the page's chord.
//     Inside a photograph the world goes quiet and the notes of the chosen frames ring together, held:
//     a long exposure, heard. When the photograph you are in opens the way to the goal (no other photo needed),
//     his father's bell voice answers with a consonant chord and the halo brightens; otherwise it stays veiled.
//     The father's voice (tintinnabuli: the nearest note of the tonic triad above the boy's) comes back page by page.
//  'chopin'  - recorded: public-domain Chopin nocturnes (Musopen, music/CREDITS.md), one per act. Inside a
//     photograph the music goes far away (low-pass, quieter); when the photograph opens the way it comes back near.
//  'off'
//
// The game calls LXAudio.watch(state) every animation frame; everything else is decided here.
(function () {
  'use strict';
  const MODES = ['carillon', 'chopin', 'off'];
  const LABEL = { carillon: '♪ Carillon', chopin: '♪ Chopin', off: '♪ Off' };
  // act 1 the familiar Op. 9 no. 2; act 2 dark (Op. 27 no. 1); act 3 Op. 37 no. 1, written 1838-39; home: Op. 32 no. 2, warm
  const TRACKS = ['music/nocturne-1.mp3', 'music/nocturne-2.mp3', 'music/nocturne-4.mp3', 'music/nocturne-3.mp3'];

  // Davide's patches from process-music (src/runtime/routing.ts): 'felt' sings the boy's line, 'chime' is the father.
  const FELT = { level: 3.3, hardness: 0.2, brightness: 0.42, velocity_tone: 0.5, contact: 0.45, decay: 5, damping: 0.85, inharmonic: 0.02, width: 0.5, release: 1.5, reverb_mix: 0.3, reverb_decay: 4, reverb_tone: 0.15, sympathetic: 0.4 };
  const CHIME = { level: -3.6, hardness: 0.45, brightness: 0.45, velocity_tone: 0.6, contact: 0.1, decay: 9, damping: 0.5, inharmonic: 0.06, width: 0.6, release: 3, reverb_mix: 0.38, reverb_decay: 5.5, reverb_tone: 0.3, sympathetic: 0 };

  // one key and mode per act: the hunt starts in minor and comes home in major
  const ACTS = [
    { root: 57, scale: [0, 2, 3, 5, 7, 8, 10] },   // A aeolian
    { root: 62, scale: [0, 2, 3, 5, 7, 9, 10] },   // D dorian
    { root: 52, scale: [0, 2, 3, 5, 7, 8, 10] },   // E aeolian, lower
    { root: 60, scale: [0, 2, 4, 5, 7, 9, 11] },   // C major: home
  ];
  const actOf = (i, n) => Math.min(3, Math.floor(i * 4 / n));

  const A = {
    mode: 'carillon', ctx: null, master: null, felt: null, chime: null, loading: null, unlocked: false,
    page: -1, n: 18, L: null, act: ACTS[0], line: [], progress: 0,
    last: { f: null, mode: null, plate: null, won: false },
    photo: null, restrike: 0,
    el: null, src: null, lp: null, rg: null, track: -1,
  };

  function setMode(m) {
    A.mode = m;
    try { localStorage.setItem('wtlk-music', m); } catch (e) {}
    const b = document.getElementById('musicBtn'); if (b) b.textContent = LABEL[m];
    if (!A.ctx) return;
    stopAll();
    if (m === 'chopin') startTrack();
    if (m === 'carillon') ensureSynths();
    A.last = { f: null, mode: null, plate: null, won: A.last.won };
  }
  function cycle() { setMode(MODES[(MODES.indexOf(A.mode) + 1) % MODES.length]); unlock(); }

  // browsers start audio only after a gesture: the first key or click opens it
  function unlock() {
    if (A.unlocked) { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); return; }
    A.unlocked = true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.gain.value = 0.8; A.master.connect(A.ctx.destination);
    setMode(A.mode);
  }

  function ensureSynths() {
    if (A.felt || A.loading || !A.ctx) return A.loading;
    if (!A.ctx.audioWorklet) return null;
    A.loading = import('./vendor/resonant-synth/resonant-synth.js').then(async (mod) => {
      const base = new URL('./vendor/resonant-synth/', document.baseURI);
      const opts = (params) => ({ wasmUrl: new URL('resonant.wasm', base), processorUrl: new URL('resonant-processor.js', base), maxVoices: 24, params });
      const [felt, chime] = await Promise.all([mod.createResonantSynth(A.ctx, opts(FELT)), mod.createResonantSynth(A.ctx, opts(CHIME))]);
      const fg = A.ctx.createGain(); fg.gain.value = 0.9; felt.connect(fg); fg.connect(A.master);
      const cg = A.ctx.createGain(); cg.gain.value = 0.8; chime.connect(cg); cg.connect(A.master);
      A.felt = felt; A.chime = chime;
    }).catch((e) => { console.warn('music: Resonant Synth did not load', e); A.loading = null; });
    return A.loading;
  }

  function stopAll() {
    if (A.felt) { A.felt.sustain(false); A.felt.allNotesOff(); A.felt.setParam('reverb_mix', FELT.reverb_mix); }
    if (A.chime) { A.chime.allNotesOff(); A.chime.setParam('brightness', CHIME.brightness); }
    if (A.el) { A.el.pause(); }
    A.photo = null;
  }

  // ---------------- the boy's line: one note per frame, a slow stepwise melody that loops with the page ----------------
  // The frames climb and fall through the page's chord (scale degrees 1-3-5-8-10-12...), so any run of
  // neighbouring frames, exposed together, sounds as a chord: a longer exposure is a fuller chord.
  function buildLine(L, idx) {
    const P = L.P, up = [0, 2, 4, 7, 9, 11, 14], line = [];
    const top = Math.max(1, Math.min(up.length - 1, Math.ceil(P / 2)));
    for (let f = 0; f < P; f++) { const k = f % (2 * top), i = k <= top ? k : 2 * top - k; line.push(up[i] + (idx % 3 === 2 ? -7 : 0)); }
    return line;
  }
  const noteOf = (deg) => { const sc = A.act.scale, o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7; return A.act.root + 12 * o + sc[i]; };
  // tintinnabuli: the nearest note of the tonic triad above the melody note (Pärt's "first position, superior")
  function tVoice(m) { const triad = [0, 4 === A.act.scale[2] ? 4 : 3, 7]; for (let n = m + 1; n < m + 13; n++) if (triad.includes(((n - A.act.root) % 12 + 12) % 12)) return n; return m + 12; }

  // ---------------- the page and the world ----------------
  function page(idx, L, n) {
    A.page = idx; A.L = L; A.n = n || A.n; A.act = ACTS[actOf(idx, A.n)]; A.line = buildLine(L, idx);
    A.progress = A.n > 1 ? idx / (A.n - 1) : 0;
    A.last = { f: null, mode: null, plate: null, won: false };
    if (!A.ctx) return;
    stopAll();
    if (A.mode === 'chopin') startTrack();
  }

  function beat(f) {
    if (!A.felt) return;
    const t = A.ctx.currentTime + 0.02, deg = A.line[f % A.line.length], m = noteOf(deg);
    A.felt.play(m, 0.3 + 0.08 * Math.sin(f), 0.5, t);
    if (f % A.line.length === 0) A.felt.play(A.act.root - 12, 0.22, 1.2, t);        // the page's tonic, low, once per loop
    // the father's voice: rare on the first page, a little more on every page
    const k = (f * 2654435761 % 1000) / 1000;
    if (A.chime && f % 2 === 0 && k < 0.08 + 0.6 * A.progress) A.chime.play(tVoice(m), 0.12 + 0.18 * A.progress, 1.5, t + 0.01);
  }

  function photo(frames, opens, fresh) {
    if (A.mode === 'carillon' && A.felt) {
      const t = A.ctx.currentTime + 0.03;
      if (fresh) { A.felt.setParam('reverb_mix', 0.75); A.felt.sustain(true, t); }
      const notes = [...new Set(frames.map(f => noteOf(A.line[f % A.line.length])))].sort((a, b) => a - b);
      A.felt.setParam('brightness', opens ? 0.55 : 0.25);
      notes.forEach((m, i) => A.felt.play(m, 0.32, 3, t + i * 0.035));            // the exposure, as one held chord
      if (opens && A.chime) {                                                      // his father answers: home chord, rising
        const r = A.act.root + 12, third = A.act.scale[2];
        [r, r + third, r + 7, r + 12].forEach((m, i) => A.chime.play(m, 0.32, 3.5, t + 0.35 + i * 0.18));
      }
    }
    if (A.mode === 'chopin') far(!opens);
    A.photo = { frames, opens }; A.restrike = performance.now();
  }
  function live() {
    if (A.felt) { A.felt.sustain(false); A.felt.setParam('reverb_mix', FELT.reverb_mix); A.felt.setParam('brightness', FELT.brightness); }
    if (A.mode === 'chopin') near();
    A.photo = null;
  }
  function found() {          // the father's motif: always the same five notes, the bell under each
    if (A.mode === 'chopin') { near(); return; }
    if (!A.felt) return;
    const t = A.ctx.currentTime + 0.4;
    [4, 3, 2, 1, 0].forEach((d, i) => { const m = noteOf(d); A.felt.play(m, 0.36, 1.2, t + i * 0.42); if (A.chime) A.chime.play(tVoice(m), 0.26, 2, t + i * 0.42 + 0.02); });
  }

  // ---------------- recorded music ----------------
  function startTrack() {
    if (!A.ctx) return;
    const i = actOf(Math.max(0, A.page), A.n);
    if (!A.el) {
      A.el = new Audio(); A.el.loop = true; A.el.preload = 'auto';
      A.src = A.ctx.createMediaElementSource(A.el);
      A.lp = A.ctx.createBiquadFilter(); A.lp.type = 'lowpass'; A.lp.frequency.value = 20000;
      A.rg = A.ctx.createGain(); A.rg.gain.value = 0.7;
      A.src.connect(A.lp); A.lp.connect(A.rg); A.rg.connect(A.master);
      A.el.addEventListener('error', () => console.warn('music: track missing', A.el.src));
    }
    if (A.track !== i) { A.track = i; A.el.src = TRACKS[i]; }
    near(); A.el.play().catch(() => {});
  }
  function far(veiled) { if (!A.lp) return; const t = A.ctx.currentTime; A.lp.frequency.setTargetAtTime(veiled ? 500 : 2500, t, 0.25); A.rg.gain.setTargetAtTime(veiled ? 0.35 : 0.6, t, 0.25); }
  function near() { if (!A.lp) return; const t = A.ctx.currentTime; A.lp.frequency.setTargetAtTime(20000, t, 0.4); A.rg.gain.setTargetAtTime(0.7, t, 0.4); }

  // ---------------- what the game reports every frame ----------------
  // st: { f, mode, plate (array of frames, or null), plateKey, won, opens() }
  function watch(st) {
    if (!A.ctx || A.mode === 'off') return;
    if (A.mode === 'carillon' && !A.felt) { ensureSynths(); return; }
    const last = A.last;
    if (st.won && !last.won) found();
    else if (st.mode === 'photo' && (last.mode !== 'photo' || last.plate !== st.plateKey)) photo(st.plate, st.opens(), last.mode !== 'photo');
    else if (st.mode !== 'photo' && last.mode === 'photo') live();
    else if (st.mode === 'live' && st.f !== last.f && last.f != null && A.mode === 'carillon') beat(st.f);
    else if (st.mode === 'photo' && A.photo && A.mode === 'carillon' && performance.now() - A.restrike > 5200) photo(A.photo.frames, A.photo.opens, false);   // keep the halo alive
    A.last = { f: st.f, mode: st.mode, plate: st.plateKey, won: st.won };
  }

  try { const m = localStorage.getItem('wtlk-music'); if (MODES.includes(m)) A.mode = m; } catch (e) {}
  addEventListener('keydown', unlock, true); addEventListener('pointerdown', unlock, true);
  window.LXAudio = { watch, page, cycle, setMode, get mode() { return A.mode; }, _A: A };
})();
