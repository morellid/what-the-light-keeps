// Long exposure - pure game logic, shared by the browser game and the Node solver.
//
// The world is a side-view grid. Static stone never changes. Moving objects
// follow cyclic paths, one cell per frame. The player never sees "the world";
// they see a photograph of it, and the photograph is what is solid.
//
// A shot is a list of windows [t, E]: E consecutive frames starting at frame t
// (wrapping around the cycle). Two windows = a double exposure.
//
// Developing a shot:
//   - light objects (lanterns) burn onto the film: a cell is solid if a light
//     object was there in ANY exposed frame. Long exposure = trails = bridges.
//   - dark objects (people, rain) only register if they were there for MORE
//     THAN HALF of the exposed frames. Long exposure = movers vanish
//     (Daguerre, Boulevard du Temple, 1838).
(function (root) {
  'use strict';

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  // ---- path helpers used by level definitions ----
  // pingpong([x0,y0],[x1,y1]) walks a straight line there and back.
  function line(a, b) {
    const out = [];
    const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
    let x = a[0], y = a[1];
    out.push([x, y]);
    while (x !== b[0] || y !== b[1]) { x += dx; y += dy; out.push([x, y]); }
    return out;
  }
  function pingpong(a, b) {
    const fwd = line(a, b);
    return fwd.concat(fwd.slice(1, -1).reverse());
  }
  // stay(cell, n): n frames in one cell.
  function stay(cell, n) { return Array.from({ length: n }, () => cell.slice()); }
  // rotate a path so that frame 0 starts at index k (phase offset)
  function phase(path, k) {
    const n = path.length; k = ((k % n) + n) % n;
    return path.slice(k).concat(path.slice(0, k));
  }

  // ---- level compilation ----
  function compile(def) {
    const rows = def.map;
    const H = rows.length, W = Math.max(...rows.map(r => r.length));
    const stone = [];
    let start = null, goal = null;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = rows[y][x] || '.';
        stone.push(c === '#');
        if (c === 'S') start = [x, y];
        if (c === 'G') goal = [x, y];
      }
    }
    const objects = (def.objects || []).map(o => ({
      type: o.type,
      name: o.name || o.type,
      shape: o.shape || [[0, 0]],
      path: o.path,
    }));
    let P = 1;
    for (const o of objects) P = lcm(P, o.path.length);
    const allow = Object.assign({ minE: 1, maxE: P, double: false, fixedT: null }, def.allow || {});
    allow.maxE = Math.min(allow.maxE, P);
    return {
      id: def.id, name: def.name, assumption: def.assumption, text: def.text || '',
      W, H, stone, start, goal, objects, P, allow,
      initialShot: normShot(def.initialShot || [[0, 1]], P),
    };
  }

  function normShot(windows, P) {
    return windows.map(([t, E]) => [((t % P) + P) % P, E]);
  }
  function shotKey(shot) { return shot.map(w => w.join(':')).join('|'); }

  function frames(shot, P) {
    const out = [];
    for (const [t, E] of shot) for (let i = 0; i < E; i++) out.push((t + i) % P);
    return out;
  }

  function cellsAt(o, f) {
    const [px, py] = o.path[f % o.path.length];
    return o.shape.map(([dx, dy]) => [px + dx, py + dy]);
  }

  // Returns { solid: Uint8Array (0 air, 1 stone, 2 light, 3 dark), fr }
  function develop(L, shot) {
    const fr = frames(shot, L.P);
    const n = fr.length;
    const solid = new Uint8Array(L.W * L.H);
    for (let i = 0; i < solid.length; i++) solid[i] = L.stone[i] ? 1 : 0;
    const darkCount = new Uint16Array(L.W * L.H);
    for (const o of L.objects) {
      for (const f of fr) {
        for (const [x, y] of cellsAt(o, f)) {
          if (x < 0 || y < 0 || x >= L.W || y >= L.H) continue;
          const i = y * L.W + x;
          if (o.type === 'light') { if (!solid[i]) solid[i] = 2; }
          else darkCount[i]++;
        }
      }
    }
    for (let i = 0; i < solid.length; i++) {
      if (!solid[i] && darkCount[i] * 2 > n) solid[i] = 3;
    }
    return { solid, fr };
  }

  function isSolid(L, solid, x, y) {
    if (x < 0 || x >= L.W) return true;           // side edges are walls
    if (y < 0) return false;
    if (y >= L.H) return false;                    // below the map is the void
    return solid[y * L.W + x] !== 0;
  }

  // ---- state ----
  function initialState(L) {
    const s = { x: L.start[0], y: L.start[1], shot: L.initialShot, dead: false, won: false };
    const dev = develop(L, s.shot);
    s.solid = dev.solid;
    return settle(L, s);
  }

  function settle(L, s) {
    while (!isSolid(L, s.solid, s.x, s.y + 1)) {
      s.y++;
      if (s.y >= L.H) { s.dead = true; s.why = 'You fell out of the picture.'; return s; }
    }
    if (L.goal && s.x === L.goal[0] && s.y === L.goal[1]) s.won = true;
    return s;
  }

  function clone(s) { return Object.assign({}, s); }

  // dir = -1 or +1. Returns new state or null if the move does nothing.
  function walk(L, s, dir) {
    if (s.dead || s.won) return null;
    const nx = s.x + dir;
    const n = clone(s);
    if (!isSolid(L, s.solid, nx, s.y)) { n.x = nx; }
    else if (!isSolid(L, s.solid, s.x, s.y - 1) && !isSolid(L, s.solid, nx, s.y - 1)) {
      n.x = nx; n.y = s.y - 1;                     // climb one step
    } else return null;
    return settle(L, n);
  }

  function validShot(L, shot) {
    if (shot.length > (L.allow.double ? 2 : 1)) return 'This level allows only one exposure.';
    for (const [t, E] of shot) {
      if (L.allow.fixedT != null && t !== L.allow.fixedT) return `This camera's shutter is stuck at frame ${L.allow.fixedT}.`;
      if (E < Math.max(1, L.allow.minE)) return 'Exposure too short for this camera.';
      if (E > L.allow.maxE) return `This camera can expose at most ${L.allow.maxE} frame${L.allow.maxE > 1 ? 's' : ''}.`;
    }
    return null;
  }

  // Take a photograph. Returns { state } or { error }.
  function shoot(L, s, shot) {
    if (s.dead || s.won) return { error: 'Level over.' };
    shot = normShot(shot, L.P);
    const bad = validShot(L, shot);
    if (bad) return { error: bad };
    const dev = develop(L, shot);
    if (isSolid(L, dev.solid, s.x, s.y)) {
      const kind = dev.solid[s.y * L.W + s.x] === 2 ? 'a light trail' : 'something dark';
      return { error: `You would be standing inside ${kind}.` };
    }
    const n = clone(s);
    n.shot = shot; n.solid = dev.solid;
    return { state: settle(L, n) };
  }

  // Every distinct shot the level allows, deduplicated by developed image.
  function allShots(L) {
    const singles = [];
    for (let t = 0; t < L.P; t++) for (let E = Math.max(1, L.allow.minE); E <= L.allow.maxE; E++) {
      if (L.allow.fixedT != null && t !== L.allow.fixedT) continue;
      if (E === L.P && t > 0 && L.allow.fixedT == null) continue; // full-cycle exposures are all the same
      singles.push([[t, E]]);
    }
    let shots = singles.slice();
    if (L.allow.double) {
      for (let i = 0; i < singles.length; i++) for (let j = i; j < singles.length; j++) {
        shots.push([singles[i][0], singles[j][0]]);
      }
    }
    const seen = new Map();
    for (const sh of shots) {
      const dev = develop(L, sh);
      const k = dev.solid.join('');
      if (!seen.has(k)) seen.set(k, { shot: sh, solid: dev.solid });
    }
    return [...seen.values()];
  }

  // BFS. Cost: fewest actions (walk or shoot). Returns {steps, shots} or null.
  function solve(L, opts) {
    opts = opts || {};
    const L2 = Object.assign({}, L, { allow: Object.assign({}, L.allow, opts.allow || {}) });
    L2.allow.maxE = Math.min(L2.allow.maxE, L2.P);
    L2.allow.minE = Math.min(L2.allow.minE || 1, L2.P);
    const images = allShots(L2);
    const imgIndex = new Map(images.map((im, i) => [im.solid.join(''), i]));
    const s0 = initialState(L2);
    if (s0.won) return { steps: [], shots: 0 };
    const maxShots = opts.maxShots == null ? Infinity : opts.maxShots;
    const key = (s, img, k) => `${s.x},${s.y},${img}` + (maxShots === Infinity ? "" : `,${k}`);
    const startImg = imgIndex.has(s0.solid.join('')) ? imgIndex.get(s0.solid.join('')) : -1;
    const q = [[s0, startImg, [], 0]];
    const seen = new Set([key(s0, startImg, 0)]);
    while (q.length) {
      const [s, img, path, k] = q.shift();
      const next = [];
      for (const d of [-1, 1]) { const n = walk(L2, s, d); if (n) next.push([n, img, d < 0 ? 'L' : 'R']); }
      for (let i = 0; i < images.length && k < maxShots; i++) {
        if (i === img) continue;
        const r = shoot(L2, s, images[i].shot);
        if (r.state) next.push([r.state, i, 'shot ' + JSON.stringify(images[i].shot)]);
      }
      for (const [n, ni, act] of next) {
        if (n.dead) continue;
        const nk = k + (act.startsWith('shot') ? 1 : 0);
        const kk = key(n, ni, nk);
        if (seen.has(kk)) continue;
        seen.add(kk);
        const p = path.concat([act]);
        if (n.won) return { steps: p, shots: nk };
        q.push([n, ni, p, nk]);
      }
    }
    return null;
  }

  const api = { gcd, lcm, line, pingpong, stay, phase, compile, develop, frames, cellsAt,
    isSolid, initialState, walk, shoot, validShot, normShot, shotKey, allShots, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LX = api;
})(typeof window !== 'undefined' ? window : globalThis);
