// Paris, 1839, as your father sketched it: one landmark behind each page of the notebook.
//
// Each landmark is a small 3D model (metres: x right, y up, z away from the viewer) seen in
// two-point perspective from street level, the way an architect sketches: verticals stay vertical,
// the sides recede. It is drawn with the notebook's pencil strokes (sLine, hatchIn), lit from the
// upper left: lit faces stay paper, faces turned away get a graphite wash and hatching, openings are
// deep cross-hatch. Facets of round things (towers, drums, domes) shade one by one, so they turn in
// the light. Every variant of the page redraws it with new strokes, so it boils like the rest.
//
// Only what stood in spring 1839: Notre-Dame without its spire (gone 1786, rebuilt 1859), Saint-Sulpice
// with its south tower unfinished, the Luxor obelisk and the Arc de Triomphe (both 1836).
(function (root) {
  const PI = Math.PI;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const avg = ps => mul(ps.reduce(add, [0, 0, 0]), 1 / ps.length);
  const LIGHT = norm([-0.55, 0.6, -0.6]);

  // ---------------- the model ----------------
  // A prim is a convex solid: its faces hide each other only by back-face culling. Prims paint far to
  // near. A smooth prim (drum, cone, dome) inks only its silhouette and rims, not its facet edges.
  function Model() { this.prims = []; }
  Model.prototype = {
    prim(faces, smooth = false, extra = {}) {
      const c = avg(faces.flatMap(f => f.pts));
      for (const f of faces) {
        const p = f.pts; f.n = norm(cross(sub(p[1], p[0]), sub(p[p.length - 1], p[0])));
        if (dot(f.n, sub(avg(p), c)) < 0) f.n = mul(f.n, -1);
      }
      const P = Object.assign({ faces, smooth, c }, extra); this.prims.push(P); return P;
    },
    // a block from 4 bottom and 4 top corners: front-left, front-right, back-right, back-left
    block(b, t, dec = {}, o = {}) {
      const F = (pts, name) => ({ pts, dec: dec[name], tone: o.tone });
      const faces = [F([b[0], b[1], t[1], t[0]], 'front'), F([b[1], b[2], t[2], t[1]], 'right'), F([b[2], b[3], t[3], t[2]], 'back'), F([b[3], b[0], t[0], t[3]], 'left')];
      if (!o.noTop) faces.push(F([t[0], t[1], t[2], t[3]], 'top'));
      return this.prim(faces, false, o);
    },
    box(x0, x1, y0, y1, z0, z1, dec, o) {
      return this.block([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], dec, o);
    },
    frustum(cx, cz, w0, d0, w1, d1, y0, y1, dec, o) {
      const r = (w, d, y) => [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]];
      return this.block(r(w0, d0, y0), r(w1, d1, y1), dec, o);
    },
    roofX(x0, x1, y, h, z0, z1, o = {}) {        // ridge along x; hip > 0 slopes the ends
      const zm = (z0 + z1) / 2, a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1], hp = o.hip || 0, r0 = [x0 + hp, y + h, zm], r1 = [x1 - hp, y + h, zm];
      return this.prim([{ pts: [a, b, r1, r0], dec: o.front }, { pts: [b, c, r1] }, { pts: [c, d, r0, r1] }, { pts: [d, a, r0], dec: o.left }], false, Object.assign({ roof: true }, o));
    },
    roofZ(x0, x1, y, h, z0, z1, o = {}) {        // ridge along z: gable end to the front
      const xm = (x0 + x1) / 2, a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1], hp = o.hip || 0, r0 = [xm, y + h, z0 + hp], r1 = [xm, y + h, z1 - hp];
      return this.prim([{ pts: [a, b, r0], dec: o.front }, { pts: [b, c, r1, r0], dec: o.right }, { pts: [c, d, r1] }, { pts: [d, a, r0, r1] }], false, Object.assign({ roof: true }, o));
    },
    pyramid(x0, x1, z0, z1, y, h, o = {}) { const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ap = [xm, y + h, zm], a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1];
      return this.prim([{ pts: [a, b, ap], dec: o.front }, { pts: [b, c, ap] }, { pts: [c, d, ap] }, { pts: [d, a, ap] }], false, Object.assign({ roof: true }, o)); },
    cyl(cx, cz, r, y0, y1, n = 14, o = {}) {
      const faces = [], ang = i => (i / n) * 2 * PI + (o.rot || 0), p = (a, y) => [cx + Math.sin(a) * r, y, cz - Math.cos(a) * r];
      for (let i = 0; i < n; i++) faces.push({ pts: [p(ang(i), y0), p(ang(i + 1), y0), p(ang(i + 1), y1), p(ang(i), y1)], ring: [i, n], kind: 'drum', dec: o.dec, fi: i });
      if (o.top !== false) faces.push({ pts: Array.from({ length: n }, (_, i) => p(ang(i), y1)), cap: true });
      return this.prim(faces, true, o);
    },
    cone(cx, cz, r, y0, h, n = 14, o = {}) {
      const faces = [], ap = [cx, y0 + h, cz], p = a => [cx + Math.sin(a) * r, y0, cz - Math.cos(a) * r];
      for (let i = 0; i < n; i++) faces.push({ pts: [p(i / n * 2 * PI), p((i + 1) / n * 2 * PI), ap], ring: [i, n], kind: 'cone' });
      return this.prim(faces, true, Object.assign({ roof: true }, o));
    },
    dome(cx, cz, r, y0, hy = 1, o = {}) {
      const faces = [], nl = o.nlon || 18, nt = o.nlat || 6;
      const p = (lo, la) => { const a = lo / nl * 2 * PI, b = la / nt * PI / 2; return [cx + Math.sin(a) * Math.cos(b) * r, y0 + Math.sin(b) * r * hy, cz - Math.cos(a) * Math.cos(b) * r]; };
      for (let j = 0; j < nt; j++) for (let i = 0; i < nl; i++)
        faces.push({ pts: j === nt - 1 ? [p(i, j), p(i + 1, j), p(i, nt)] : [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], ring: [i, nl], lat: j, nlat: nt, kind: 'dome', rib: o.ribs && i % o.ribs === 0 });
      return this.prim(faces, true, o);
    },
    column(x, z, r, y0, y1, o = {}) {      // shaft with a square base and abacus
      this.box(x - r * 1.25, x + r * 1.25, y0, y0 + r * 0.6, z - r * 1.25, z + r * 1.25);
      this.cyl(x, z, r, y0 + r * 0.6, y1 - r * 0.7, o.n || 8, { top: false, fluted: true });
      this.box(x - r * 1.35, x + r * 1.35, y1 - r * 0.7, y1, z - r * 1.35, z + r * 1.35);
    },
    extrude(xz, y0, y1, o = {}) {   // a convex footprint (x,z pairs, clockwise seen from above) raised from y0 to y1
      const n = xz.length, faces = [];
      for (let i = 0; i < n; i++) { const [ax, az] = xz[i], [bx, bz] = xz[(i + 1) % n]; faces.push({ pts: [[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], dec: o.dec, tone: o.tone }); }
      if (o.top !== false) faces.push({ pts: xz.map(([x, z]) => [x, y1, z]) });
      return this.prim(faces, !!o.smooth, o);
    },
    // something drawn flat in screen space at a 3D point (trees, statues, a horse, sails)
    sprite(at, draw, size = [4, 4], o = {}) { this.prims.push(Object.assign({ sprite: { at, draw, size }, c: at, faces: [] }, o)); },
  };

  // watercolour: Paris limestone warm in the sun, shadows glazed violet-blue, roofs slate and zinc
  const STONE = '222,196,150', SHADOW = '82,84,132', ROOF = '88,104,138', OPEN = '44,40,70';
  const STUCCO = ['232,206,160', '226,182,150', '214,200,170', '236,214,176', '205,196,186'];
  function houseAt(M, x0, x1, h, z0, z1, R) {
    const fl = Math.max(3, Math.round(h / 3.4)), nx = Math.max(2, Math.round((x1 - x0) / 3.2)), shop = R() < 0.6;
    const col = STUCCO[Math.floor(R() * STUCCO.length)];
    M.box(x0, x1, 0, h, z0, z1, { front: (D, w) => { D.wins(0.4, w - 0.4, 4.2, h - 0.4, nx, fl - 1, { pediment: R() < 0.3 }); D.band(4, 0.4, 0.2);
      if (shop) for (let a = 0.6; a < w - 1.5; a += 3.2) D.dark([[a, 0], [a + 2.2, 0], [a + 2.2, 3], [a, 3]], 0.65); else D.arch(w / 2 - 1.2, w / 2 + 1.2, 0, 3.6, { tone: 0.8 }); },
      right: (D, w) => { D.wins(0.4, w - 0.4, 4.2, h - 0.4, Math.max(2, Math.round(w / 3.4)), fl - 1); }, left: (D, w) => { D.wins(0.4, w - 0.4, 4.2, h - 0.4, Math.max(2, Math.round(w / 3.4)), fl - 1); } }, { bias: 4, col });
    M.roofX(x0 - 0.3, x1 + 0.3, h, 3 + R() * 2, z0 - 0.3, z1 + 0.3, { hip: 1.5, bias: 4, front: (D, w) => { for (let a = 2; a < w - 2; a += 4.5) D.dark([[a, 0.6], [a + 1.2, 0.6], [a + 1.2, 1.9], [a, 1.9]], 0.6); } });
    const cx = x0 + (x1 - x0) * (0.2 + R() * 0.6); M.box(cx, cx + 1, h + 1, h + 6, (z0 + z1) / 2, (z0 + z1) / 2 + 1, {}, { bias: 3 });
  }

  // ---------------- the drawing ----------------
  function paintLandmark(g, k, spec, W, H, C, tools) {
    const { sLine, hatchIn, pathPts, lineW, PAPER } = tools;
    const def = LANDMARKS[spec.id]; if (!def) return;
    const M = new Model(); def.build(M);
    const cam = Object.assign({ yaw: 0.42, eye: 1.7, dist: 2.4 }, def.cam || {});
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const P of M.prims) for (const f of P.faces) for (const p of f.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const mx = cam.cx != null ? cam.cx : (lo[0] + hi[0]) / 2, mz = cam.cz != null ? cam.cz : lo[2];
    const size = Math.max(hi[0] - lo[0], hi[1] - lo[1]), Dc = cam.dist * size, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
    const rot = p => { const x = p[0] - mx, z = p[2] - mz; return [x * cs + z * sn, p[1] - cam.eye, -x * sn + z * cs + Dc]; };
    const proj = p => { const r = rot(p); return [r[0] * Dc / r[2], r[1] * Dc / r[2] + cam.eye, r[2]]; };
    const rotN = n => [n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    const grow = q => { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); };
    for (const P of M.prims) { for (const f of P.faces) for (const p of f.pts) grow(proj(p));
      if (P.sprite) { const q = proj(P.sprite.at), sc = Dc / q[2]; grow([q[0] - P.sprite.size[0] * sc / 2, q[1]]); grow([q[0] + P.sprite.size[0] * sc / 2, q[1] + P.sprite.size[1] * sc]); } }
    const pw = u1 - u0, ph = v1 - v0;
    const seed = [...spec.id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), R = (() => { let s2 = Math.abs(seed) % 2147483646 + 1; return () => (s2 = s2 * 16807 % 2147483647) / 2147483647; })();
    // fit into the biggest open stretch of sky on the page (stone always hides what is behind it)
    let best = null;
    if (tools.grid && spec.rect) { const cell = W / tools.grid.gw, [x0, y0, x1, y1] = spec.rect;
      best = { sc: Math.min((x1 - x0) * cell / pw, (y1 - y0) * cell * 0.9 / ph), cx: (x0 + x1) / 2 * cell, base: y1 * cell, top: y0 * cell, left: x0 * cell, wpx: (x1 - x0) * cell }; }
    else if (tools.grid) {
      const { gw, gh, air } = tools.grid, cell = W / gw;
      for (let y1 = 1; y1 <= gh; y1++) for (let x0 = 0; x0 < gw; x0++) for (let x1 = x0 + 1; x1 <= gw; x1++) {
        let y0 = y1; while (y0 > 0) { let ok = true; for (let x = x0; x < x1; x++) if (!air(x, y0 - 1)) { ok = false; break; } if (!ok) break; y0--; }
        if (y0 === y1) break;
        const sc = Math.min((x1 - x0) * cell / pw, (y1 - y0) * cell * 0.88 / ph), mid = Math.abs((x0 + x1) / 2 - (spec.x != null ? spec.x : 0.5) * gw);
        const r = { sc, mid, cx: (x0 + x1) / 2 * cell, base: y1 * cell, top: y0 * cell, left: x0 * cell, wpx: (x1 - x0) * cell };
        if (spec.crop) { if (y1 - y0 >= 2 && (!best || r.wpx > best.wpx || (r.wpx === best.wpx && r.base > best.base))) best = r; }
        else if (!best || sc > best.sc * 1.04 || (sc > best.sc * 0.96 && mid < best.mid)) best = r;
      }
    }
    // crop: a close view through a gap in the stone, as wide as the gap; the stone hides the rest
    let S = best && spec.crop ? best.wpx * (spec.w || 0.9) / pw : best ? Math.min(best.sc * (spec.w || 0.96), H * 0.95 / ph) : Math.min(W * 0.62 / pw, H * 0.92 / ph);
    let ox = (best ? best.cx : W / 2) - pw * S / 2, oy = best ? best.base : H;
    if (tools.floorY != null && !spec.rect) {   // the page IS the place: its street is the street the boy walks on
      oy = tools.floorY; const avail = oy - C * 0.6;
      S = Math.min(avail * (spec.h || 0.96) / ph, W * (spec.w || 1.15) / pw);
      ox = W * (spec.x != null ? spec.x : 0.5) - pw * S / 2;
      const run = tools.run; if (run && spec.x == null && run[1] - run[0] < W * 0.5) { S = Math.min(S, (run[1] - run[0]) * 0.95 / pw); ox = (run[0] + run[1]) / 2 - pw * S / 2; }   // a narrow opening: draw the place in it
    }
    const T = q => [ox + (q[0] - u0) * S, oy - (q[1] - v0) * S];
    const scr = p => T(proj(p));
    const RGB = '46,40,44', wp = lineW('pencil'), unit = Math.max(4, S * 0.5);   // unit: px per half metre, sets hatch density
    const stroke = (a, b, al, w) => sLine(g, k, a[0], a[1], b[0], b[1], al, w, RGB);
    const polyline = (P, al, w, close) => { for (let i = 0; i < P.length - (close ? 0 : 1); i++) stroke(P[i], P[(i + 1) % P.length], al, w); };
    const path = P => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };   // faces are flat: straight edges
    const fill = (P, col) => { g.fillStyle = col; path(P); g.fill(); };
    const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };
    const hatchP = (P, gap, a, w, slope) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      g.save(); path(P); g.clip(); const hh = y1 - y0, sl = Math.abs(slope);
      if (slope > 0) for (let t = x0 - hh * sl - gap; t < x1 + gap; t += gap * (0.75 + k() * 0.5)) sLine(g, k, t, y1, t + hh * sl, y0, a, w, RGB);
      else for (let t = x0 - gap; t < x1 + hh * sl + gap; t += gap * (0.75 + k() * 0.5)) sLine(g, k, t, y1, t - hh * sl, y0, a, w, RGB);
      g.restore();
    };
    const hgap = Math.max(C * 0.06, Math.min(C * 0.12, unit * 0.9));
    const hatch = (P, tone, slope = 0.7) => {
      if (tone < 0.32 || area(P) < 8) return;
      const gap = hgap * (1.7 - tone);
      hatchP(P, gap, 0.16 + tone * 0.34, wp * 0.8, slope);
      if (tone > 0.7) hatchP(P, gap * 1.25, 0.12 + (tone - 0.7) * 0.9, wp * 0.75, -1.7);
    };
    const decal = (f, fn) => {
      const p = f.pts, O = p[0], U = norm(sub(p[1], p[0])), e2 = sub(p[p.length - 1], p[0]), Vr = sub(e2, mul(U, dot(e2, U))), V = norm(Vr);
      const w = Math.hypot(...sub(p[1], p[0])), h = Math.hypot(...Vr);
      const at = (a, b) => scr(add(O, add(mul(U, a), mul(V, b)))), shade = f.tone0;
      const D = {
        w, h, at, shade,
        line(pts, al = 0.6, wm = 0.9) { polyline(pts.map(([a, b]) => at(a, b)), al, wp * wm, false); },
        poly(pts, al = 0.6, wm = 0.9) { polyline(pts.map(([a, b]) => at(a, b)), al, wp * wm, true); },
        dark(pts, tone = 0.92, al = 0.62) { const P = pts.map(([a, b]) => at(a, b)); if (area(P) < 1.5) return; fill(P, `rgba(${OPEN},${0.2 + tone * 0.3})`); hatch(P, tone, 0.9); polyline(P, al, wp * 0.85, true); },
        wash(pts, a = 0.08) { fill(pts.map(([x, y]) => at(x, y)), `rgba(${SHADOW},${a * 1.4})`); },
        rect(a0, b0, a1, b1, al) { D.poly([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], al); },
        win(a0, b0, a1, b1, o = {}) {
          D.dark([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], 0.72 + shade * 0.22, 0.55);
          const m = (a0 + a1) / 2; if ((b1 - b0) > (a1 - a0) * 1.3 && area([at(a0, b0), at(a1, b0), at(a1, b1)]) > 30) D.line([[m, b0], [m, b1]], 0.3, 0.55);
          D.line([[a0 - 0.15, b0 - 0.08], [a1 + 0.15, b0 - 0.08]], 0.5, 0.75);
          if (o.pediment) D.line([[a0 - 0.25, b1 + 0.25], [m, b1 + 0.25 + (a1 - a0) * 0.32], [a1 + 0.25, b1 + 0.25]], 0.5, 0.75);
          else if (o.lintel !== false) D.line([[a0 - 0.15, b1 + 0.22], [a1 + 0.15, b1 + 0.22]], 0.42, 0.75);
        },
        archPts(a0, a1, b0, b1, pointed) {
          const r = (a1 - a0) / 2, cx = (a0 + a1) / 2, out = [[a0, b0], [a1, b0]];
          if (pointed) { const sp = b1 - Math.sqrt(3) * r; out.push([a1, sp]);
            for (let i = 1; i <= 6; i++) { const t = i / 6 * PI / 3; out.push([a0 + 2 * r * Math.cos(t), sp + 2 * r * Math.sin(t)]); }
            for (let i = 5; i >= 0; i--) { const t = i / 6 * PI / 3; out.push([a1 - 2 * r * Math.cos(t), sp + 2 * r * Math.sin(t)]); } return out; }
          const sp = b1 - r; out.push([a1, sp]); for (let i = 1; i < 10; i++) { const t = i / 10 * PI; out.push([cx + Math.cos(t) * r, sp + Math.sin(t) * r]); } out.push([a0, sp]); return out;
        },
        arch(a0, a1, b0, b1, o = {}) { D.dark(D.archPts(a0, a1, b0, b1, o.pointed), o.tone || 0.9); if (o.voussoir !== false) { const e = (a1 - a0) * 0.13; D.line(D.archPts(a0 - e, a1 + e, b0, b1 + e, o.pointed).slice(2), 0.45, 0.75); } },
        circle(ca, cb, r, n = 16) { return Array.from({ length: n }, (_, i) => [ca + Math.cos(i / n * 2 * PI) * r, cb + Math.sin(i / n * 2 * PI) * r]); },
        band(b, al = 0.55, dh = 0.35) { D.line([[0, b], [w, b]], al, 0.9); if (dh) { D.line([[0, b - dh], [w, b - dh]], al * 0.6, 0.7); D.wash([[0, b - dh], [w, b - dh], [w, b - dh * 2.5], [0, b - dh * 2.5]], 0.07); } },
        wins(a0, a1, b0, b1, nx, ny, o = {}) { const cw = (a1 - a0) / nx, ch = (b1 - b0) / ny, fw = o.fw || 0.42, fh = o.fh || 0.62;
          for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = a0 + i * cw + cw * (1 - fw) / 2, y = b0 + j * ch + ch * 0.18;
            if (o.arched) D.arch(x, x + cw * fw, y, y + ch * fh, { tone: 0.82, voussoir: false }); else D.win(x, y, x + cw * fw, y + ch * fh, { pediment: o.pediment && j === (o.pedRow || 0) }); } },
        courses(b0, b1, step, al = 0.16) { for (let b = b0; b < b1; b += step) D.line([[0.2, b], [w - 0.2, b]], al, 0.55); },
        pilasters(a0, a1, n, b0, b1, al = 0.4) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); D.line([[a - 0.3, b0], [a - 0.3, b1]], al, 0.7); D.line([[a + 0.3, b0], [a + 0.3, b1]], al * 0.7, 0.6); D.wash([[a + 0.3, b0], [a + 0.6, b0], [a + 0.6, b1], [a + 0.3, b1]], 0.08); } },
      };
      fn(D, w, h);
    };
    // the neighbourhood: plain houses on both sides out to the edges of the page, in the same perspective
    if (def.context !== false && tools.floorY != null) {
      const zf = lo[2] + (def.contextZ || 6), toX = x => ox + (proj([x, 0, zf])[0] - u0) * S;
      let x = lo[0] - 2, n = 0; while (toX(x) > -C && n++ < 12) { const w = 9 + R() * 7, h = 13 + R() * 8, d = 10; houseAt(M, x - w, x, h, zf, zf + d, R); x -= w + 0.2; }
      x = hi[0] + 2; n = 0; while (toX(x) < W + C && n++ < 12) { const w = 9 + R() * 7, h = 13 + R() * 8, d = 10; houseAt(M, x, x + w, h, zf, zf + d, R); x += w + 0.2; }
    }
    // the ground below the street: cobbles; and water wherever a ferry floats (only seen where the stone opens)
    if (tools.floorY != null) {
      g.fillStyle = 'rgba(160,128,96,0.16)'; g.fillRect(0, oy, W, H - oy);
      for (let y = oy + C * 0.18, row = 0; y < H; y += C * (0.16 + row * 0.03), row++)
        for (let x2 = -C * R(); x2 < W; x2 += C * (0.32 + row * 0.04)) { const w2 = C * (0.26 + row * 0.04); polyline([[x2, y], [x2 + w2 * 0.1, y - C * 0.06], [x2 + w2 * 0.9, y - C * 0.06], [x2 + w2, y]], 0.2, wp * 0.7, false); }
    }
    for (const [x0, y0, x1] of tools.water || []) {
      g.fillStyle = PAPER; g.fillRect(x0, y0, x1 - x0, H - y0); { const wg = g.createLinearGradient(0, y0, 0, H); wg.addColorStop(0, 'rgba(96,150,186,0.42)'); wg.addColorStop(1, 'rgba(52,92,130,0.5)'); g.fillStyle = wg; g.fillRect(x0, y0, x1 - x0, H - y0); }
      stroke([x0, y0], [x1, y0], 0.45, wp);
      for (let y = y0 + C * 0.15; y < H; y += C * 0.17) for (let x2 = x0 + C * R() * 0.5; x2 < x1 - C * 0.2; x2 += C * (0.7 + R() * 0.6)) stroke([x2, y], [Math.min(x1, x2 + C * (0.25 + R() * 0.35)), y + (R() - 0.5) * 1.5], 0.28, wp * 0.8);
    }
    const order = M.prims.map(P => ({ P, d: rot(P.c)[2] + (P.bias || 0) })).sort((a, b) => b.d - a.d);
    for (const { P } of order) {
      if (P.sprite) { const q = proj(P.sprite.at), [sx, sy] = T(q), s = S * Dc / q[2];
        const at = (a, b) => [sx + a * s, sy - b * s];
        const Sp = { x: sx, y: sy, s, k, at,
          line(pts, al = 0.7, wm = 1) { polyline(pts.map(([a, b]) => at(a, b)), al, wp * wm, false); },
          poly(pts, al = 0.7, wm = 1) { polyline(pts.map(([a, b]) => at(a, b)), al, wp * wm, true); },
          fill(pts, col) { fill(pts.map(([a, b]) => at(a, b)), col); },
          hatch(pts, tone, slope) { hatch(pts.map(([a, b]) => at(a, b)), tone, slope); },
          knock(pts) { fill(pts.map(([a, b]) => at(a, b)), PAPER); } };
        P.sprite.draw(Sp); continue; }
      const vis = P.faces.map(f => dot(rotN(f.n), rot(avg(f.pts))) < 0);
      P.faces.forEach((f, i) => {
        if (!vis[i]) return;
        if (P.ghost) { f.tone0 = 0.3; if (f.dec) decal(f, f.dec); return; }
        const Q = f.pts.map(scr), lit = Math.max(0, dot(f.n, LIGHT));
        const tone = f.tone != null ? f.tone : Math.min(1, Math.max(0, 0.86 - lit * 1.05)); f.tone0 = tone;
        fill(Q, PAPER);
        // a wash that does not quite keep to the lines, the way a quick watercolour never does
        const bl = C * 0.035, Qw = Q.map(([x, y]) => [x + (k() - 0.5) * bl, y + (k() - 0.5) * bl]);
        fill(Qw, `rgba(${P.roof ? ROOF : P.col || STONE},${P.roof ? 0.5 - tone * 0.1 : 0.42 - tone * 0.18})`);
        if (tone > 0.08) fill(Qw, `rgba(${SHADOW},${0.04 + tone * 0.3})`);
        if (!f.cap) hatch(Q, tone);
        const n = Q.length;
        for (let e = 0; e < n; e++) {
          let draw = true, al = 0.8, wm = 1.35;
          if (f.ring) {
            const [ri, rn] = f.ring, tri = n === 3, vert = tri ? (e === 1 || e === 2) : (e === 1 || e === 3);
            if (vert) { const nb = e === 1 ? i + (ri === rn - 1 ? 1 - rn : 1) : i + (ri === 0 ? rn - 1 : -1); draw = !vis[nb];
              if (!draw && (f.rib && e === 3 || P.fluted)) { draw = true; al = P.fluted ? 0.2 : 0.35; wm = 0.6; } }
            else if (f.kind === 'dome') { if (e === 0) draw = f.lat === 0 || !vis[i - rn]; else draw = f.lat < f.nlat - 1 && !vis[i + rn]; }
            else if (f.kind === 'cone') draw = e === 0;
          } else if (f.cap) { al = 0.55; wm = 1; }
          if (draw) stroke(Q[e], Q[(e + 1) % n], al, wp * wm);
        }
        if (f.dec) decal(f, f.dec);
      });
    }
    for (let i = 0; i < 2; i++) { const y = oy - i * C * 0.05 + (k() - 0.5) * C * 0.02; stroke([-C * 0.2, y], [W + C * 0.2, y], 0.4 - i * 0.12, wp); }
    if (tools.floorY != null && tools.floorY - (tools.ceilY || 0) < C * 3.2) return;      // no room above the street: the page header names the place
    let lx = ox + pw * S * (spec.capX != null ? spec.capX : 0.0), ly = oy - ph * S - C * 0.15;
    if (best) { ly = Math.max(ly, best.top + C * 0.5); lx = Math.max(lx, best.left + C * 0.3); }
    ly = Math.max(ly, (tools.ceilY || 0) + C * 0.55);
    g.save(); g.translate(Math.max(C * 0.3, Math.min(W - C * 3, lx)), Math.max(C * 0.5, ly)); g.rotate(-0.04);
    g.font = `500 ${Math.round(C * 0.4)}px Caveat, cursive`;
    if (spec.crop) { const tw = g.measureText(spec.caption || def.place).width; g.fillStyle = 'rgba(239,230,209,0.88)'; g.fillRect(-C * 0.12, -C * 0.36, tw + C * 0.24, C * 0.5); }
    g.fillStyle = 'rgba(122,58,32,0.66)';
    g.fillText(spec.caption || def.place, 0, 0); g.restore();
  }

  // ---------------- the landmarks ----------------
  const tree = h => S => {
    const k = S.k; S.line([[0, 0], [0.1, h * 0.45], [-0.2, h * 0.62]], 0.75, 1.3); S.line([[0.05, h * 0.42], [h * 0.12, h * 0.6]], 0.6, 1);
    const R = h * 0.28;
    S.fill(Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 2 * PI, r = R * (1.05 + (S.k() - 0.5) * 0.3); return [Math.cos(t) * r, h * 0.72 + Math.sin(t) * r * 0.8]; }), 'rgba(112,146,84,0.42)');
    for (let i = 0; i < 11; i++) { const t = i / 11 * 2 * PI, cx = Math.cos(t) * R * 0.75, cy = h * 0.72 + Math.sin(t) * R * 0.55, r = R * (0.38 + k() * 0.2);
      S.line(Array.from({ length: 7 }, (_, j) => { const a = t - 1.3 + j * 0.5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), 0.5, 0.9); }
    S.hatch([[-R * 0.2, h * 0.5], [R, h * 0.55], [R * 1.05, h * 0.8], [R * 0.3, h * 0.68]], 0.6, 0.9);
  };
  const LANDMARKS = {};
  const api = { LANDMARKS, Model, paintLandmark, tree, place: id => (LANDMARKS[id] || {}).place || '' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LX_LANDMARKS = api;
})(typeof window !== 'undefined' ? window : globalThis);
