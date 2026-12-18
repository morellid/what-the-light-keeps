// Long exposure - pure game logic, shared by the browser game and the Node solver.
//
// The world is a side-view grid. Stone never changes. Moving things follow
// cyclic paths, one cell per frame, and the clock runs by default: at first it
// plays like an ordinary platformer (lanterns carry you, people push you).
//
// Then you get a camera. Holding the shutter exposes a run of frames; when you
// let go, the photograph REPLACES the world and you walk inside it, time stopped.
//   - light things (lanterns) burn onto the plate: solid wherever they were in
//     ANY exposed frame. Long exposure = trails = bridges (and walls).
//   - dark things (people, rain) register only where they stayed MORE THAN HALF
//     of the exposed frames. Long exposure = whoever moves vanishes
//     (Daguerre, Boulevard du Temple, 1838).
// Stepping back into the moving world returns you to the moment the photo
// ended. With a double exposure you add a second run of frames to the plate,
// taken from any moment of the cycle.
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
    const allow = Object.assign({ camera: true, minE: 1, maxE: P, double: false }, def.allow || {});
    allow.maxE = Math.min(allow.maxE, P);
    return {
      id: def.id, name: def.name, assumption: def.assumption, text: def.text || '', hint: def.hint || '',
      W, H, stone, start, goal, objects, P, allow, startF: mod(def.startF || 0, P),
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

  // solid: Uint8Array, 0 air, 1 stone, 2 light, 3 dark.  dark: share of frames per cell (for drawing ghosts)
  function develop(L, plate) {
    const fr = frames(plate, L.P), n = fr.length;
    const solid = new Uint8Array(L.W * L.H), dark = new Float32Array(L.W * L.H);
    for (let i = 0; i < solid.length; i++) solid[i] = L.stone[i] ? 1 : 0;
    for (const o of L.objects) for (const f of fr) for (const [x, y] of cellsAt(o, f)) {
      if (x < 0 || y < 0 || x >= L.W || y >= L.H) continue;
      const i = y * L.W + x;
      if (o.type === 'light') { if (!solid[i]) solid[i] = 2; } else dark[i] += 1;
    }
    for (let i = 0; i < solid.length; i++) { dark[i] /= n; if (!solid[i] && dark[i] > 0.5) solid[i] = 3; }
    return { solid, dark, fr };
  }
  // The moving world: what is there right now. Rain is just rain until a photo freezes it.
  function liveSolid(L, f) {
    f = mod(f, L.P);
    if (!L._live.has(f)) {
      const solid = new Uint8Array(L.W * L.H);
      for (let i = 0; i < solid.length; i++) solid[i] = L.stone[i] ? 1 : 0;
      for (const o of L.objects) if (o.kind !== 'rain') for (const [x, y] of cellsAt(o, f)) {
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
    for (const o of L.objects) if (o.kind !== 'rain') for (const [cx, cy] of cellsAt(o, f)) if (cx === x && cy === y) return o;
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
    if (L.goal && s.x === L.goal[0] && s.y === L.goal[1]) s.won = true;
    return s;
  }
  function initialState(L) { return settle(L, { mode: 'live', x: L.start[0], y: L.start[1], f: L.startF }); }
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
    const dev = develop(L, plate);
    if (isSolid(L, dev.solid, s.x, s.y)) {
      return { error: `The photo would put you inside ${dev.solid[s.y * L.W + s.x] === 2 ? 'a light trail' : 'something dark'}.` };
    }
    const n = clone(s); n.mode = 'photo'; n.plate = plate; n.solid = dev.solid; n.event = null;
    return { state: settle(L, n) };
  }

  // Exposure from the moving world: the clock runs E-1 frames while the shutter is open.
  function expose(L, s, E) {
    if (s.mode !== 'live' || s.dead || s.won) return { error: 'Not now.' };
    const bad = checkWindow(L, E); if (bad) return { error: bad };
    let cur = s; const t = s.f;
    for (let i = 1; i < E; i++) { cur = tick(L, cur, 1); if (cur.dead) return { state: cur }; }
    const r = enterPhoto(L, cur, [[t, E]]);
    return r.error ? { error: r.error, state: cur } : r;
  }

  // Double exposure: add a second run of frames to the plate you stand in.
  function addExposure(L, s, t, E) {
    if (s.mode !== 'photo' || !L.allow.double) return { error: 'This camera has no double exposure.' };
    if (s.plate.length > 1) return { error: 'The plate already holds two exposures.' };
    const bad = checkWindow(L, E); if (bad) return { error: bad };
    return enterPhoto(L, s, s.plate.concat([[mod(t, L.P), E]]));
  }

  // Step back into the moving world at the moment the photo ended.
  function resume(L, s) {
    if (s.mode !== 'photo') return { error: 'Not in a photograph.' };
    if (isSolid(L, liveSolid(L, s.f), s.x, s.y)) return { error: 'Something in the moving world is standing where you are.' };
    const n = clone(s); n.mode = 'live'; delete n.plate; delete n.solid; n.event = null;
    return { state: settle(L, n) };
  }

  // ---- solver: BFS over every action. opts.allow overrides the camera; opts.maxPhotos caps photos. ----
  function solve(L, opts) {
    opts = opts || {};
    const L2 = Object.assign({}, L, { allow: Object.assign({}, L.allow, opts.allow || {}), _live: new Map() });
    L2.allow.maxE = Math.min(L2.allow.maxE, L2.P);
    const maxPhotos = opts.maxPhotos == null ? Infinity : opts.maxPhotos;
    const noRewind = !!opts.noRewind;
    const s0 = initialState(L2);
    const key = (s, k) => (s.mode === 'live' ? `L${s.x},${s.y},${s.f}` : `P${s.x},${s.y},${s.f},${plateKey(s.plate)}`) + (maxPhotos === Infinity ? '' : '#' + k);
    const q = [[s0, [], 0]]; const seen = new Set([key(s0, 0)]);
    const windows = [];
    for (let t = 0; t < L2.P; t++) for (let E = L2.allow.minE; E <= L2.allow.maxE; E++) windows.push([t, E]);
    while (q.length) {
      const [s, path, k] = q.shift();
      const next = [];
      for (const d of [-1, 1]) { const n = walk(L2, s, d); if (n) next.push([n, d < 0 ? 'L' : 'R', 0]); }
      if (s.mode === 'live') {
        for (const d of noRewind ? [1] : [1, -1]) { const n = tick(L2, s, d); if (n) next.push([n, d > 0 ? 'wait' : 'rewind', 0]); }
        if (L2.allow.camera && k < maxPhotos) for (let E = L2.allow.minE; E <= L2.allow.maxE; E++) {
          const r = expose(L2, s, E); if (r.state && r.state.mode === 'photo') next.push([r.state, `photo ${E}`, 1]);
        }
      } else {
        const r = resume(L2, s); if (r.state) next.push([r.state, 'back', 0]);
        if (L2.allow.double && s.plate.length === 1 && k < maxPhotos) for (const [t, E] of windows) {
          const a = addExposure(L2, s, t, E); if (a.state) next.push([a.state, `add ${t}+${E}`, 1]);
        }
      }
      for (const [n, act, dk] of next) {
        if (n.dead) continue;
        const nk = k + dk, kk = key(n, nk);
        if (seen.has(kk)) continue; seen.add(kk);
        const p = path.concat([act]);
        if (n.won) return { steps: p, photos: nk };
        q.push([n, p, nk]);
      }
    }
    return null;
  }

  const api = { gcd, lcm, mod, line, pingpong, stay, phase, compile, develop, liveSolid, frames, pos, cellsAt,
    plateKey, isSolid, objectAt, currentSolid, initialState, walk, tick, expose, addExposure, enterPhoto, resume, checkWindow, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LX = api;
})(typeof window !== 'undefined' ? window : globalThis);
