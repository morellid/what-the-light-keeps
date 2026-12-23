// Music test: three ways to score a page, switched with the ♪ button or the M key.
//
//  'carillon' - reactive: Davide's Resonant Synth (vendor/resonant-synth), played by the game itself.
//     Every page is its own piece, drawn from its number: key and mode (minor modes early, major at home), a chord
//     cycle, metre (3 or 4), arpeggio rhythms and texture, bass pattern, and four instruments (lead, arpeggio, bass,
//     the father's bell) from ten patches. Layers enter in 16-beat sections, breathe, and come back varied.
//     Every frame of the world is a beat, and every frame has its own lead note, so a photograph of several frames
//     rings as their chord, held. When the photograph you are in opens the way to the goal (no other photo needed),
//     the father's bell answers with a cadence home; otherwise the chord stays veiled.
//     The father's voice (tintinnabuli: the nearest tonic-triad note above the boy's) comes back page by page.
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

  // Davide's patches from process-music (src/runtime/routing.ts), plus a few voiced here for the period:
  // music box, celesta, a dry wooden mallet, a church bell.
  const PATCH = {
    voice: { level: 2.2, hardness: 0.18, brightness: 0.5, velocity_tone: 0.4, contact: 0.03, decay: 12, damping: 0.25, inharmonic: 0, width: 0.4, release: 3, reverb_mix: 0.3, reverb_decay: 5, reverb_tone: 0.25, sympathetic: 0 },
    piano: { level: 0, hardness: 0.3, brightness: 0.42, velocity_tone: 0.7, contact: 0.3, decay: 6, damping: 0.7, inharmonic: 0.04, width: 0.5, release: 2.5, reverb_mix: 0.32, reverb_decay: 4.5, reverb_tone: 0.2, sympathetic: 0.55 },
    felt: { level: 3.3, hardness: 0.2, brightness: 0.42, velocity_tone: 0.5, contact: 0.45, decay: 5, damping: 0.85, inharmonic: 0.02, width: 0.5, release: 1.5, reverb_mix: 0.3, reverb_decay: 4, reverb_tone: 0.15, sympathetic: 0.4 },
    chime: { level: -3.6, hardness: 0.45, brightness: 0.45, velocity_tone: 0.6, contact: 0.1, decay: 9, damping: 0.5, inharmonic: 0.06, width: 0.6, release: 3, reverb_mix: 0.38, reverb_decay: 5.5, reverb_tone: 0.3, sympathetic: 0 },
    glass: { level: -3.6, hardness: 0.6, brightness: 0.55, velocity_tone: 0.5, contact: 0.04, decay: 6, damping: 0.3, inharmonic: 0.02, width: 0.8, release: 2.5, reverb_mix: 0.4, reverb_decay: 6, reverb_tone: 0.4, sympathetic: 0 },
    harp: { level: -0.7, hardness: 0.5, brightness: 0.45, velocity_tone: 0.7, contact: 0.15, decay: 3, damping: 0.6, inharmonic: 0.03, width: 0.6, release: 1, reverb_mix: 0.3, reverb_decay: 4, reverb_tone: 0.25, sympathetic: 0 },
    musicbox: { level: -2, hardness: 0.75, brightness: 0.55, velocity_tone: 0.4, contact: 0.02, decay: 2.6, damping: 0.35, inharmonic: 0.05, width: 0.7, release: 1.2, reverb_mix: 0.35, reverb_decay: 3.5, reverb_tone: 0.35, sympathetic: 0 },
    celesta: { level: -1.5, hardness: 0.55, brightness: 0.5, velocity_tone: 0.5, contact: 0.06, decay: 3.5, damping: 0.45, inharmonic: 0.01, width: 0.6, release: 1.5, reverb_mix: 0.4, reverb_decay: 4.5, reverb_tone: 0.3, sympathetic: 0 },
    wood: { level: 4, hardness: 0.5, brightness: 0.35, velocity_tone: 0.6, contact: 0.5, decay: 1.4, damping: 0.95, inharmonic: 0.03, width: 0.4, release: 0.4, reverb_mix: 0.22, reverb_decay: 2.5, reverb_tone: 0.15, sympathetic: 0 },
    bell: { level: -4.5, hardness: 0.4, brightness: 0.45, velocity_tone: 0.6, contact: 0.08, decay: 14, damping: 0.4, inharmonic: 0.06, width: 0.7, release: 4, reverb_mix: 0.45, reverb_decay: 7, reverb_tone: 0.3, sympathetic: 0 },
  };
  const actOf = (i, n) => Math.min(3, Math.floor(i * 4 / n));
  const MODESET = {
    aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11],
    ionian: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
  };
  const ACT_MODES = [['aeolian', 'dorian', 'phrygian'], ['dorian', 'harmonic', 'aeolian', 'mixolydian'], ['phrygian', 'harmonic', 'aeolian', 'lydian'], ['ionian', 'lydian', 'mixolydian']];
  const ROOTS = [57, 62, 55, 60, 64, 59, 65, 53, 58];
  const PROGS = [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 6], [0, 2, 5, 4], [0, 4, 5, 3], [0, 1, 0, 6], [0, 3, 0, 4], [5, 3, 0, 4], [0, 0, 3, 3], [0, 5, 3, 4]];
  const ARP_RHYTHMS = [[0], [0, 0.5], [0, 1 / 3, 2 / 3], [0, 0.75], [0, 0.25, 0.5, 0.75], [0, 0.5, 0.75], [0.5], [0, 2 / 3], [0.25, 0.75]];
  const TEXTURES = ['up', 'down', 'updown', 'random', 'block', 'alberti'];
  const LEADS = ['felt', 'piano', 'musicbox', 'voice', 'celesta', 'harp'];
  const ARPS = ['harp', 'glass', 'celesta', 'musicbox', 'wood', 'piano'];
  const BASSES = ['piano', 'felt', 'wood', 'voice'];
  const BELLS = ['chime', 'bell', 'glass'];
  const BASS_PAT = ['down', 'every', 'fifth', 'syncop', 'pedal'];
  // a page's piece, drawn from its number: key, mode, chord cycle, metre, rhythms, texture and its four instruments.
  // Neighbouring pages never share their lead and arpeggio instruments, mode or metre.
  function makeScore(idx, n) {
    let seed = (idx + 1) * 0x9E3779B9 >>> 0; const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32
    const pick = (arr, not) => { for (let i = 0; i < 9; i++) { const v = arr[Math.floor(rnd() * arr.length)]; if (v !== not) return v; } return arr[0]; };
    const prev = idx > 0 ? makeScore(idx - 1, n) : {};
    const act = actOf(idx, n), mode = pick(ACT_MODES[act], prev.modeName);
    const sc = {
      act, modeName: mode, scale: MODESET[mode], root: ROOTS[idx % ROOTS.length], prog: pick(PROGS, prev.prog),
      chordLen: rnd() < 0.5 ? 2 : 4, meter: prev.meter === 3 ? 4 : rnd() < 0.4 ? 3 : 4,
      arpA: pick(ARP_RHYTHMS), arpB: pick(ARP_RHYTHMS), texture: pick(TEXTURES, prev.texture), bassPat: pick(BASS_PAT),
      lead: pick(LEADS, prev.lead), arp: pick(ARPS, prev.arp), bass: pick(BASSES), bell: BELLS[idx % 3],
      leadOct: rnd() < 0.3 ? 12 : 0, swing: rnd() < 0.3 ? 0.06 : 0,
    };
    if (sc.arp === sc.lead) sc.arp = 'glass';
    return sc;
  }

  const A = {
    mode: 'carillon', ctx: null, master: null, inst: null, loading: null, unlocked: false, sc: null, beatN: 0,
    page: -1, n: 18, L: null, line: [], progress: 0,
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

  // four Resonant Synth players: lead (the frames' notes), arpeggio, bass, and the father's bell
  const ROLES = ['lead', 'arp', 'bass', 'bell'];
  const GAIN = { lead: 0.85, arp: 0.5, bass: 0.6, bell: 0.7 };
  function ensureSynths() {
    if (A.inst || A.loading || !A.ctx) return A.loading;
    if (!A.ctx.audioWorklet) return null;
    A.loading = import('./vendor/resonant-synth/resonant-synth.js').then(async (mod) => {
      const base = new URL('./vendor/resonant-synth/', document.baseURI);
      const opts = (params) => ({ wasmUrl: new URL('resonant.wasm', base), processorUrl: new URL('resonant-processor.js', base), maxVoices: 14, params });
      const synths = await Promise.all(ROLES.map(r => mod.createResonantSynth(A.ctx, opts(PATCH.felt))));
      const inst = {};
      ROLES.forEach((r, i) => { const g = A.ctx.createGain(); g.gain.value = GAIN[r]; synths[i].connect(g); g.connect(A.master); inst[r] = synths[i]; inst[r]._g = g; });
      A.inst = inst; voicePage();
    }).catch((e) => { console.warn('music: Resonant Synth did not load', e); A.loading = null; });
    return A.loading;
  }
  // give each player the page's patch (the synth glides parameter changes)
  function voicePage() {
    if (!A.inst || !A.sc) return;
    const set = (r, name) => { const pt = PATCH[name]; for (const k in pt) A.inst[r].setParam(k, pt[k]); A.inst[r]._patch = pt; };
    set('lead', A.sc.lead); set('arp', A.sc.arp); set('bass', A.sc.bass); set('bell', A.sc.bell);
  }

  function stopAll() {
    if (A.inst) for (const r of ROLES) { const x = A.inst[r]; x.sustain(false); x.cancelScheduled(); x.allNotesOff(); if (x._patch) { x.setParam('reverb_mix', x._patch.reverb_mix); x.setParam('brightness', x._patch.brightness); } x._g.gain.value = GAIN[r]; }
    if (A.el) { A.el.pause(); }
    A.photo = null;
  }

  // ---------------- harmony ----------------
  const deg2note = (deg, base) => { const sc = A.sc.scale, o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7; return (base == null ? A.sc.root : base) + 12 * o + sc[i]; };
  // The frames' line moves stepwise on a pentatonic drawn from the page's mode (1 2 3 5 6), so it sits on any chord
  // of the cycle, and frames exposed together make a soft cluster rather than a clash.
  const PENTA = [0, 1, 2, 4, 5];
  function buildLine(L, idx) {
    const P = L.P, line = []; let seed = 77 + idx * 131; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let k = 2;
    for (let f = 0; f < P; f++) { line.push(k); k += rnd() < 0.55 ? 1 : -1; if (k > 7) k = 6; if (k < 0) k = 1; if (f >= P - 2) k += Math.sign(2 - k); }
    return line;
  }
  const leadNote = (f) => { const k = A.line[((f % A.line.length) + A.line.length) % A.line.length]; return deg2note(PENTA[k % 5] + 7 * Math.floor(k / 5)) + A.sc.leadOct; };
  const chordAt = (n) => A.sc.prog[Math.floor(n / A.sc.chordLen) % A.sc.prog.length];       // scale degree of the chord root
  const chordTones = (d) => [d, d + 2, d + 4, d + 6].map(x => deg2note(x));                // a seventh chord on that degree
  // tintinnabuli: the nearest note of the tonic triad above the melody note (Pärt's "first position, superior")
  function tVoice(m) { const triad = [0, A.sc.scale[2], 7]; for (let x = m + 1; x < m + 13; x++) if (triad.includes(((x - A.sc.root) % 12 + 12) % 12)) return x; return m + 12; }

  // ---------------- form: which layers play in this stretch of the page ----------------
  // 16-beat sections: the lead alone, + bass, + arpeggio, everything with the father's counter-line, then a breath
  // (arpeggio and bell only); then again, with the second arpeggio rhythm and the chord cycle rotated.
  const SECTIONS = [['lead'], ['lead', 'bass'], ['lead', 'bass', 'arp'], ['lead', 'bass', 'arp', 'counter'], ['arp', 'bell']];
  function layers(n) { const sec = Math.floor(n / 16); return { set: SECTIONS[sec % SECTIONS.length], round: Math.floor(sec / SECTIONS.length) }; }

  // ---------------- the page and the world ----------------
  function page(idx, L, n) {
    A.page = idx; A.L = L; A.n = n || A.n; A.sc = makeScore(idx, A.n); A.line = buildLine(L, idx); A.beatN = 0;
    A.progress = A.n > 1 ? idx / (A.n - 1) : 0;
    A.last = { f: null, mode: null, plate: null, won: false };
    if (!A.ctx) return;
    stopAll(); voicePage();
    if (A.mode === 'chopin') startTrack();
  }

  function beat(f) {
    if (!A.inst) return;
    const I = A.inst, sc = A.sc, B = 0.56, n = A.beatN++, t0 = A.ctx.currentTime + 0.03;
    const { set, round } = layers(n), has = (x) => set.includes(x);
    const inBar = n % sc.meter, accent = inBar === 0 ? 1 : inBar === 2 && sc.meter === 4 ? 0.8 : 0.65;
    const chordDeg = chordAt(n + round * sc.chordLen), tones = chordTones(chordDeg), m = leadNote(f);
    const sw = (x) => x + (x % 0.5 > 0.001 ? sc.swing : 0);
    if (has('lead')) I.lead.play(m, 0.26 + 0.12 * accent, sc.lead === 'voice' ? 1.2 : 0.6, t0);
    if (has('bass')) {
      const root = deg2note(chordDeg, sc.root - 24), fifth = deg2note(chordDeg + 4, sc.root - 24), first = n % sc.chordLen === 0;
      const p = sc.bassPat;
      if (p === 'every') I.bass.play(root, 0.25 + 0.1 * accent, 0.5, t0);
      else if (p === 'down' && first) I.bass.play(root, 0.36, B * sc.chordLen, t0);
      else if (p === 'fifth') I.bass.play(inBar % 2 ? fifth : root, 0.28, 0.5, t0);
      else if (p === 'syncop') { if (inBar === 0) I.bass.play(root, 0.32, 0.4, t0); if (inBar === 1) I.bass.play(fifth, 0.25, 0.3, t0 + B * 0.5); }
      else if (p === 'pedal' && inBar === 0) I.bass.play(sc.root - 24, 0.3, B * sc.meter, t0);
    }
    if (has('arp')) {
      const rh = round % 2 ? sc.arpB : sc.arpA, up = tones.map(x => x + 12);
      rh.forEach((on, i) => {
        let note;
        const j = n * rh.length + i;
        if (sc.texture === 'up') note = up[j % 4]; else if (sc.texture === 'down') note = up[3 - (j % 4)];
        else if (sc.texture === 'updown') { const k = j % 6; note = up[k < 4 ? k : 6 - k]; }
        else if (sc.texture === 'random') note = up[Math.floor(((j * 2654435761) >>> 0) % 4)];
        else if (sc.texture === 'alberti') note = up[[0, 2, 1, 2][j % 4]];
        else { if (i === 0) up.slice(0, 3).forEach((x, q) => I.arp.play(x, 0.16, 0.4, t0 + sw(on) * B + q * 0.012)); return; }
        I.arp.play(note, 0.15 + 0.08 * (i === 0 ? accent : 0.5), 0.35, t0 + sw(on) * B);
      });
    }
    // the father's voice: the tintinnabuli bell over the boy's note, rare at first, more on every page
    const k = (((n * 2654435761) >>> 0) % 1000) / 1000;
    if ((has('counter') || has('bell')) && n % 2 === 0 && k < 0.15 + 0.7 * A.progress) I.bell.play(tVoice(m), 0.12 + 0.2 * A.progress, 2, t0 + 0.01);
    if (has('counter') && n % sc.chordLen === 0) I.bell.play(tones[1] + 12, 0.1 + 0.1 * A.progress, B * sc.chordLen, t0);
  }

  function photo(frames, opens, fresh) {
    if (A.mode === 'carillon' && A.inst) {
      const I = A.inst, t = A.ctx.currentTime + 0.03;
      if (fresh) { I.lead.setParam('reverb_mix', 0.75); I.lead.sustain(true, t); I.arp.cancelScheduled(); I.bass.cancelScheduled(); }
      const notes = [...new Set(frames.map(leadNote))].sort((a, b) => a - b);
      I.lead.setParam('brightness', opens ? 0.55 : 0.22);
      notes.forEach((m, i) => I.lead.play(m, 0.3, 3, t + i * 0.035));            // the exposure, as one held chord
      I.bass.play(A.sc.root - 24, opens ? 0.3 : 0.18, 4, t);
      if (opens) {                                                              // his father answers: a cadence home
        const r = A.sc.root + 12, five = deg2note(4, r), seq = [five, deg2note(6, r), r + 12, deg2note(2, r + 12)];
        seq.forEach((m, i) => I.bell.play(m, 0.3, 3.5, t + 0.35 + i * 0.2));
        [r, deg2note(2, r), deg2note(4, r)].forEach((m, i) => I.arp.play(m + 12, 0.18, 2.5, t + 1.2 + i * 0.09));
      }
    }
    if (A.mode === 'chopin') far(!opens);
    A.photo = { frames, opens }; A.restrike = performance.now();
  }
  function live() {
    if (A.inst) { const I = A.inst; I.lead.sustain(false); I.lead.setParam('reverb_mix', I.lead._patch.reverb_mix); I.lead.setParam('brightness', I.lead._patch.brightness); }
    if (A.mode === 'chopin') near();
    A.photo = null;
  }
  function found() {          // the father's motif: always the same descending five notes, the bell under each
    if (A.mode === 'chopin') { near(); return; }
    if (!A.inst) return;
    const I = A.inst, t = A.ctx.currentTime + 0.4;
    [7, 5, 4, 2, 0].forEach((d, i) => { const m = deg2note(d, A.sc.root + 12); I.lead.play(m, 0.34, 1.2, t + i * 0.42); I.bell.play(tVoice(m), 0.26, 2.2, t + i * 0.42 + 0.02); });
    I.bass.play(A.sc.root - 24, 0.32, 3, t + 4 * 0.42);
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
    if (A.mode === 'carillon' && !A.inst) { ensureSynths(); return; }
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
  window.LXAudio = { watch, page, cycle, setMode, get mode() { return A.mode; }, _A: A, _score: makeScore };
})();
