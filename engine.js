// Long exposure - pure game logic, shared by the browser game and the Node solver.
//
// The world is a side-view grid. Stone never changes. Moving things follow
// cyclic paths, one cell per frame, and the clock runs by default: at first it
// plays like an ordinary platformer (lanterns carry you, people push you).
//
// Then you get a camera that never stops rolling: it remembers the last few
// frames. Pick one frame, a run of frames, or two runs, and step inside the
// photograph they make; time stops and the photo IS the world.
//   - light things (lanterns) are solid wherever they were in ANY chosen frame.
//     Several frames = trails = bridges (and walls).
//   - dark things (people, rain) are solid only where they were in MORE THAN
//     HALF of the chosen frames. Several frames = whoever moves vanishes
//     (Daguerre, Boulevard du Temple, 1838). Rain is not solid in the live world.
// Stepping back out returns you to the moving world at the moment you left it.
// Score = frames of film used; the solver finds par.
(function (root) {
  'use strict';

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  const mod = (a, n) => ((a % n) + n) % n;

  // ---- path helpers used by level definitions ----
  function line(a, b) {
    const out = [];
    const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
    let x = a[0], y = a[1];
    out.push([x, y]);
    while (x !== b[0] || y !== b[1]) { x += dx; y += dy; out.push([x, y]); }
    return out;
  }
  function pingpong(a, b) { const f = line(a, b); return f.concat(f.slice(1, -1).reverse()); }
  function stay(cell, n) { return Array.from({ length: n }, () => cell.slice()); }
  function phase(path, k) { const n = path.length; k = mod(k, n); return path.slice(k).concat(path.slice(0, k)); }

  // ---- level compilation ----
  function compile(def) {
    const rows = def.map;
    const H = rows.length, W = Math.max(...rows.map(r => r.length));
    const stone = [];
    let start = null, goal = null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = rows[y][x] || '.';
      stone.push(c === '#');
      if (c === 'S') start = [x, y];
      if (c === 'G') goal = [x, y];
    }
    const objects = (def.objects || []).map(o => ({
      type: o.type, kind: o.kind || (o.type === 'light' ? 'lantern' : 'walker'),
      shape: o.shape || [[0, 0]], path: o.path,
    }));
    let P = 1;
    for (const o of objects) P = lcm(P, o.path.length);
    const allow = Object.assign({ camera: true, minE: 1, maxE: P, double: false, memory: 8 }, def.allow || {});
    allow.memory = Math.min(allow.memory, P);   // the camera only remembers the last few frames
    allow.maxE = Math.min(allow.maxE, allow.memory);
    return {
      id: def.id, name: def.name, assumption: def.assumption, text: def.text || '', hint: def.hint || '',
      W, H, stone, start, goal, objects, P, allow, startF: mod(def.startF || 0, P),
      mirror: !!def.mirror, negative: !!def.negative, self: !!def.self,
      _live: new Map(),
    };
  }

  function frames(plate, P) {
    const out = [];
    for (const [t, E] of plate) for (let i = 0; i < E; i++) out.push(mod(t + i, P));
    return out;
  }
  function pos(o, f) { return o.path[mod(f, o.path.length)]; }
  // A path entry [x, y, 'back'] means the thing has stepped back off the walkway (e.g. into a sentry box): visible, not solid.
  function cellsAt(o, f) { const [px, py, back] = pos(o, f); return back ? [] : o.shape.map(([dx, dy]) => [px + dx, py + dy]); }
  function plateKey(plate) { return plate.map(w => w.join(':')).join('|'); }

  // solid: Uint8Array, 0 air, 1 stone, 2 light, 3 dark, 4 negative (was empty), 5 the boy himself.
  // dark: share of frames per cell (for drawing ghosts); me: share of frames the boy was in each cell.
  // Lenses (per level): self = the boy is in the scene and is kept like anyone else; mirror = a
  // daguerreotype is reversed left to right; negative = a paper negative swaps solid and empty
  // (the boy's own silhouette stays open: that is where he is).
  function develop(L, plate, s) {
    const fr = frames(plate, L.P), n = fr.length, N = L.W * L.H;
    let solid = new Uint8Array(N), dark = new Float32Array(N), me = new Float32Array(N);
    for (let i = 0; i < N; i++) solid[i] = L.stone[i] ? 1 : 0;
    for (const o of L.objects) if (o.type !== 'decor') for (const f of fr) for (const [x, y] of cellsAt(o, f)) {
      if (x < 0 || y < 0 || x >= L.W || y >= L.H) continue;
      const i = y * L.W + x;
      if (o.type === 'light') { if (!solid[i]) solid[i] = 2; } else dark[i] += 1;
    }
    if (L.self && s && s.rec) for (const f of fr) { const r = s.rec[f]; if (r) me[r[1] * L.W + r[0]] += 1; }
    for (let i = 0; i < N; i++) {
      dark[i] /= n; me[i] /= n;
      if (!solid[i] && dark[i] > 0.5) solid[i] = 3;
      if (!solid[i] && me[i] > 0.5) solid[i] = 5;
    }
    if (L.negative) {
      const at = s ? s.y * L.W + (L.mirror ? L.W - 1 - s.x : s.x) : -1, door = L.goal ? L.goal[1] * L.W + L.goal[0] : -1;
      for (let i = 0; i < N; i++) solid[i] = i === at || i === door ? 0 : solid[i] ? 0 : 4;   // the door stays a door
    }
    if (L.mirror) {
      const flip = a => { const b = new a.constructor(N); for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) b[y * L.W + x] = a[y * L.W + L.W - 1 - x]; return b; };
      solid = flip(solid); dark = flip(dark); me = flip(me);
    }
    return { solid, dark, me, fr };
  }
  // where the door is: a mirrored photograph shows it on the other side
  function goalOf(L, s) { return L.goal && s.mode === 'photo' && L.mirror ? [L.W - 1 - L.goal[0], L.goal[1]] : L.goal; }
  // The moving world: what is there right now. Rain is just rain until a photo freezes it,
  // and what the plate keeps (kind 'kept') is only a reflection outside a photograph.
  const NOT_LIVE = new Set(['rain', 'kept']);
  function liveSolid(L, f) {
    f = mod(f, L.P);
    if (!L._live.has(f)) {
      const solid = new Uint8Array(L.W * L.H);
      for (let i = 0; i < solid.length; i++) solid[i] = L.stone[i] ? 1 : 0;
      for (const o of L.objects) if (!NOT_LIVE.has(o.kind) && o.type !== 'decor') for (const [x, y] of cellsAt(o, f)) {
        if (x >= 0 && y >= 0 && x < L.W && y < L.H && !solid[y * L.W + x]) solid[y * L.W + x] = o.type === 'light' ? 2 : 3;
      }
      L._live.set(f, solid);
    }
    return L._live.get(f);
  }
  function isSolid(L, solid, x, y) {
    if (x < 0 || x >= L.W) return true;
    if (y < 0 || y >= L.H) return false;
    return solid[y * L.W + x] !== 0;
  }
  function objectAt(L, f, x, y) {
    for (const o of L.objects) if (!NOT_LIVE.has(o.kind) && o.type !== 'decor') for (const [cx, cy] of cellsAt(o, f)) if (cx === x && cy === y) return o;
    return null;
  }

  // ---- state ----
  // live:  { mode:'live', x, y, f }
  // photo: { mode:'photo', x, y, f (= moment you return to), plate, solid }
  function currentSolid(L, s) { return s.mode === 'photo' ? s.solid : liveSolid(L, s.f); }

  function settle(L, s) {
    const solid = currentSolid(L, s);
    while (!isSolid(L, solid, s.x, s.y + 1)) {
      s.y++;
      if (s.y >= L.H) { s.dead = true; s.why = 'You fell out of the picture.'; return s; }
    }
    const g = goalOf(L, s);
    if (g && s.x === g[0] && s.y === g[1]) s.won = true;
    if (L.self && s.mode === 'live' && !s.dead) { s.rec = s.rec.slice(); s.rec[s.f] = [s.x, s.y]; }   // the camera sees the boy too
    return s;
  }
  function initialState(L) { return settle(L, { mode: 'live', x: L.start[0], y: L.start[1], f: L.startF, rec: L.self ? new Array(L.P).fill(null) : null }); }
  const clone = s => Object.assign({}, s);

  function walk(L, s, dir) {
    if (s.dead || s.won) return null;
    const solid = currentSolid(L, s), nx = s.x + dir, n = clone(s);
    if (!isSolid(L, solid, nx, s.y)) n.x = nx;
    else if (!isSolid(L, solid, s.x, s.y - 1) && !isSolid(L, solid, nx, s.y - 1)) { n.x = nx; n.y = s.y - 1; }
    else return null;
    n.event = null;
    return settle(L, n);
  }

  // One frame of time in the moving world (dir +1 forward, -1 rewind).
  // Lanterns and people carry what stands on them and push what they walk into.
  function tick(L, s, dir) {
    if (s.mode !== 'live' || s.dead || s.won) return null;
    const f0 = s.f, f1 = mod(s.f + dir, L.P);
    const s1 = liveSolid(L, f1);
    const n = clone(s); n.f = f1; n.event = null;
    // carried by what you stand on
    const under = s.y + 1 < L.H && !L.stone[(s.y + 1) * L.W + s.x] ? objectAt(L, f0, s.x, s.y + 1) : null;
    if (under) {
      const a = pos(under, f0), b = pos(under, f1);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      if ((dx || dy) && Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && !isSolid(L, s1, s.x + dx, s.y + dy)) {
        n.x += dx; n.y += dy; n.event = 'carried';
      }
    }
    // pushed by what moves into you
    if (isSolid(L, s1, n.x, n.y)) {
      const o = objectAt(L, f1, n.x, n.y);
      let dx = 0, dy = 0;
      if (o) { const a = pos(o, f0), b = pos(o, f1); dx = Math.sign(b[0] - a[0]); dy = Math.sign(b[1] - a[1]); }
      if (dx === 0 && dy >= 0) { n.dead = true; n.why = 'Crushed.'; return n; }
      const tx = n.x + dx, ty = n.y + (dx ? 0 : dy);
      if (isSolid(L, s1, tx, ty)) { n.dead = true; n.why = 'Crushed.'; return n; }
      n.x = tx; n.y = ty; n.event = 'pushed';
    }
    return settle(L, n);
  }

  function checkWindow(L, E) {
    if (!L.allow.camera) return 'No camera yet.';
    if (E < L.allow.minE) return 'Exposure too short for this camera.';
    if (E > L.allow.maxE) return `This camera exposes at most ${L.allow.maxE} frame${L.allow.maxE > 1 ? 's' : ''}.`;
    return null;
  }

  // Develop a plate around the player. Returns {state} or {error}.
  function enterPhoto(L, s, plate) {
    const dev = develop(L, plate, s), n = clone(s);
    if (isSolid(L, dev.solid, s.x, s.y)) {
      const what = dev.solid[s.y * L.W + s.x];
      // you were kept where you stand: you come out of the photo standing on yourself
      if (what === 5 && !isSolid(L, dev.solid, s.x, s.y - 1)) n.y = s.y - 1;
      else return { error: `The photo would put you inside ${what === 2 ? 'a light trail' : what === 4 ? 'the dark of the negative' : what === 1 ? 'stone' : 'something dark'}.` };
    }
    n.mode = 'photo'; n.plate = plate; n.solid = dev.solid; n.event = null;
    return { state: settle(L, n) };
  }

  // Which plates the camera allows: one run of frames (two from the double-exposure levels).
  function plateOk(L, plate) {
    if (!L.allow.camera) return 'No camera yet.';
    if (plate.length < 1 || plate.length > (L.allow.double ? 2 : 1)) return L.allow.double ? 'Pick one or two runs of frames.' : 'Pick one run of frames.';
    for (const [, E] of plate) {
      if (E < L.allow.minE) return 'Too few frames for this camera.';
      if (E > L.allow.maxE) return `This camera holds at most ${L.allow.maxE} frame${L.allow.maxE > 1 ? 's' : ''} per run.`;
    }
    return null;
  }
  const film = plate => plate.reduce((a, [, E]) => a + E, 0);
  // The strip only remembers the last `memory` frames up to now (frame f).
  function inMemory(L, plate, f) {
    for (const [t, E] of plate) {
      if (mod(f - t, L.P) < E - 1) return false;            // a run cannot pass 'now' (the strip runs oldest to newest)
      for (let i = 0; i < E; i++) if (mod(f - (t + i), L.P) >= L.allow.memory) return false;
    }
    return true;
  }

  // Step into a photograph made of recorded frames. The camera has been rolling,
  // so any frame of the cycle can be used. Works from the moving world or from
  // inside another photo; the moment you return to stays the one you left.
  function develop2(L, s, plate) {
    if (s.dead || s.won) return { error: 'Not now.' };
    plate = plate.map(([t, E]) => [mod(t, L.P), E]);
    const bad = plateOk(L, plate); if (bad) return { error: bad };
    if (!inMemory(L, plate, s.f)) return { error: 'The strip no longer holds those frames.' };
    return enterPhoto(L, s, plate);
  }

  // Step back into the moving world at the moment you left it.
  function resume(L, s) {
    if (s.mode !== 'photo') return { error: 'Not in a photograph.' };
    if (isSolid(L, liveSolid(L, s.f), s.x, s.y)) return { error: 'Something in the moving world is standing where you are.' };
    const n = clone(s); n.mode = 'live'; delete n.plate; delete n.solid; n.event = null;
    return { state: settle(L, n) };
  }

  function allPlates(L) {
    const runs = [];
    for (let t = 0; t < L.P; t++) for (let E = L.allow.minE; E <= L.allow.maxE; E++) {
      if (E === L.P && t > 0) continue;
      runs.push([t, E]);
    }
    const plates = runs.map(r => [r]);
    if (L.allow.double) for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) plates.push([runs[i], runs[j]]);
    // dedupe by developed image and frame set (keep the cheapest)
    const best = new Map();
    for (const pl of plates) {
      const k = (L.self || L.negative ? '' : develop(L, pl).solid.join('')) + film(pl) + '|' + [...new Set(frames(pl, L.P))].sort().join(',');
      const prev = best.get(k);
      if (!prev || film(pl) < film(prev)) best.set(k, pl);
    }
    return [...best.values()].sort((a, b) => film(a) - film(b));
  }

  // ---- solver: fewest frames of film (par), then fewest actions. ----
  // opts.allow overrides the camera; opts.maxPhotos caps photos.
  function solve(L, opts) {
    opts = opts || {};
    const L2 = Object.assign({}, L, { allow: Object.assign({}, L.allow, opts.allow || {}), _live: new Map() });
    for (const lens of ['mirror', 'negative', 'self']) if (opts[lens] === false) L2[lens] = false;
    L2.allow.memory = Math.min(L2.allow.memory || L2.P, L2.P); L2.allow.maxE = Math.min(L2.allow.maxE, L2.allow.memory); L2.allow.minE = Math.min(L2.allow.minE, L2.allow.maxE);
    const maxPhotos = opts.maxPhotos == null ? Infinity : opts.maxPhotos;
    const plates = L2.allow.camera ? allPlates(L2) : [];
    const s0 = initialState(L2);
    const key = (s, k) => (s.mode === 'live' ? `L${s.x},${s.y},${s.f}` : `P${s.x},${s.y},${s.f},${s.solid.join('')}`) + (s.rec ? '@' + Array.from({ length: L2.allow.memory }, (_, i) => { const r = s.rec[mod(s.f - i, L2.P)]; return r ? r.join(',') : '-'; }).join(';') : '') + (maxPhotos === Infinity ? '' : '#' + k);
    const buckets = [[[s0, [], 0]]]; const done = new Set();
    for (let cost = 0; cost < buckets.length; cost++) {
      const q = buckets[cost] || [];
      for (let qi = 0; qi < q.length; qi++) {
        const [s, path, k] = q[qi];
        const kk = key(s, k); if (done.has(kk)) continue; done.add(kk);
        if (s.won) return { steps: path, film: cost, photos: k };
        const next = [];
        for (const d of [-1, 1]) { const n = walk(L2, s, d); if (n) next.push([n, d < 0 ? 'L' : 'R', 0, 0]); }
        if (s.mode === 'live') { const n = tick(L2, s, 1); if (n) next.push([n, 'wait', 0, 0]); }
        else { const r = resume(L2, s); if (r.state) next.push([r.state, 'out', 0, 0]); }
        if (k < maxPhotos) for (const pl of plates) {
          if (!inMemory(L2, pl, s.f)) continue;
          const r = develop2(L2, s, pl);
          if (r.state) next.push([r.state, 'photo ' + JSON.stringify(pl), film(pl), 1]);
        }
        for (const [n, act, c, dk] of next) {
          if (n.dead) continue;
          if (done.has(key(n, k + dk))) continue;
          (buckets[cost + c] = buckets[cost + c] || []).push([n, path.concat([act]), k + dk]);
        }
      }
    }
    return null;
  }

  const api = { gcd, lcm, mod, line, pingpong, stay, phase, compile, develop, liveSolid, frames, pos, cellsAt,
    plateKey, isSolid, objectAt, currentSolid, initialState, goalOf, walk, tick, develop2, plateOk, film, inMemory, enterPhoto, resume, checkWindow, allPlates, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LX = api;
})(typeof window !== 'undefined' ? window : globalThis);
