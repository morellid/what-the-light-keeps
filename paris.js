// The landmarks of the route, as 3D sketch models for landmarks.js (metres; x right, y up, z away).
(function () {
  const { LANDMARKS: L, tree } = LX_LANDMARKS, PI = Math.PI;

  L['notre-dame'] = { place: 'Notre-Dame', cam: { yaw: 0.5, eye: 2, dist: 2.4 }, build(M) {
    const gallery = (D, w) => { D.band(20.5, 0.6); D.band(23.5, 0.55, 0); for (let a = 0.6; a < w - 0.6; a += 1.1) D.arch(a, a + 0.7, 20.8, 23.2, { tone: 0.6, voussoir: false }); };
    const tower = x0 => M.box(x0, x0 + 13, 0, 63, 0, 13, {
      front: (D, w) => { D.arch(2.6, 10.4, 0, 14.5, { pointed: true }); for (const a of [1.6, 11.4]) D.line([[a, 0], [a, 14]], 0.35, 0.7); gallery(D, w);
        D.band(27, 0.4, 0); D.arch(3.8, 9.2, 28.5, 38, { pointed: true, tone: 0.55 }); D.band(42.5, 0.55);
        D.arch(1.5, 5.7, 45, 59.5, { pointed: true }); D.arch(7.3, 11.5, 45, 59.5, { pointed: true }); D.line([[3.6, 45], [3.6, 56]], 0.4, 0.6); D.line([[9.4, 45], [9.4, 56]], 0.4, 0.6);
        D.band(61.6, 0.45, 0); for (let a = 0.5; a < w; a += 1.0) D.line([[a, 61.6], [a + 0.1, 63]], 0.35, 0.55);
        for (const a of [0.9, w - 0.9]) D.line([[a, 0], [a, 61]], 0.3, 0.6); },
      right: (D, w) => { D.band(42.5, 0.5); D.arch(4.2, 8.8, 45, 59.5, { pointed: true }); D.arch(4.6, 8.4, 28.5, 37, { pointed: true, tone: 0.7 }); D.band(20.5, 0.4, 0); D.courses(1.5, 42, 1.4, 0.1); },
      left: (D) => { D.arch(4.2, 8.8, 45, 59.5, { pointed: true }); },
    });
    // the nave behind, with its long roof and the flying buttresses down the side
    M.box(9, 32, 0, 33, 13, 80, { right: (D, w) => { for (let a = 4; a < w - 3; a += 7) { D.arch(a, a + 2.8, 14, 26, { pointed: true, tone: 0.72, voussoir: false }); D.poly(D.circle(a + 1.4, 29.5, 1.1, 10), 0.4); } D.band(31, 0.5, 0.4); } }, { bias: 20 });
    M.roofZ(9, 32, 33, 12, 13, 80, { bias: 20 });
    for (let z = 30; z < 76; z += 16) { M.box(38, 41, 0, 13, z - 0.5, z + 2, {}, { bias: 10 }); M.pyramid(38, 41, z - 0.5, z + 2, 13, 3.5, { bias: 10 });
      M.block([[32, 25, z], [38, 11, z], [38, 11, z + 1.2], [32, 25, z + 1.2]], [[32, 27.5, z], [38, 13, z], [38, 13, z + 1.2], [32, 27.5, z + 1.2]], {}, { bias: 9 }); }
    tower(0); tower(28);
    M.box(13, 28, 0, 45, 1.5, 11, { front: (D, w) => { D.arch(3.2, 11.8, 0, 16, { pointed: true }); gallery(D, w);
      D.dark(D.circle(7.5, 32.5, 5.8, 22), 0.42); D.poly(D.circle(7.5, 32.5, 6.4, 22), 0.5); D.poly(D.circle(7.5, 32.5, 1.7, 10), 0.55);
      for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * PI; D.line([[7.5 + Math.cos(t) * 1.7, 32.5 + Math.sin(t) * 1.7], [7.5 + Math.cos(t) * 5.8, 32.5 + Math.sin(t) * 5.8]], 0.45, 0.6); }
      D.band(42.5, 0.55); for (let a = 0.6; a < w - 0.8; a += 1.45) D.arch(a, a + 0.95, 43, 44.9, { pointed: true, tone: 0.7, voussoir: false }); } });
    M.box(13, 28, 45, 46.5, 1.5, 11);
  } };

  L['pantheon'] = { place: 'Panthéon', cam: { yaw: 0.45, eye: 2, dist: 2.6 }, build(M) {
    M.box(0, 84, 0, 30, 20, 100, { front: (D, w) => { D.band(26, 0.5); D.courses(2, 25, 1.5, 0.1); }, right: (D, w) => { D.band(26, 0.5); D.courses(2, 25, 1.5, 0.12); D.band(4, 0.3, 0); } }, { bias: 10 });
    M.box(19, 65, 0, 1.4, 1, 20); M.box(20, 64, 1.4, 2.4, 2, 20);
    for (const zr of [4, 9.5, 15]) for (let i = 0; i < 6; i++) if (zr === 4 || i === 0 || i === 5) M.column(24 + i * 7.2, zr, 0.95, 2.4, 21.5);
    M.box(21.5, 62.5, 21.5, 25.5, 2.5, 20, { front: (D, w) => { D.band(2.6, 0.5, 0.3); D.line([[0, 1], [w, 1]], 0.35, 0.6); } });
    M.roofZ(21.5, 62.5, 25.5, 8, 2.5, 30, { front: (D, w) => { D.line([[3, 0.8], [w / 2, 6.6], [w - 3, 0.8], [3, 0.8]], 0.45, 0.7); D.wash([[3, 0.8], [w / 2, 6.6], [w - 3, 0.8]], 0.1); for (let i = 0; i < 9; i++) D.line([[w / 2 - 14 + i * 3.5, 1.2], [w / 2 - 13.4 + i * 3.5, 2.6 + Math.min(i, 8 - i) * 0.7]], 0.3, 0.6); } });
    M.box(25, 59, 30, 37, 42, 74, {}, { bias: 2 });
    M.cyl(42, 58, 14, 37, 50, 24, { bias: -2 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; M.column(42 + Math.sin(a) * 15.6, 58 - Math.cos(a) * 15.6, 0.55, 37, 49.5); }
    M.cyl(42, 58, 16.6, 49.5, 52.5, 24, { dec: null });
    M.cyl(42, 58, 12.5, 52.5, 57, 22);
    M.dome(42, 58, 12.5, 57, 0.9, { nlon: 22, nlat: 7, ribs: 2 });
    M.cyl(42, 58, 2.4, 68, 73.5, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; M.column(42 + Math.sin(a) * 2.9, 58 - Math.cos(a) * 2.9, 0.22, 68, 73.5, { n: 5 }); }
    M.dome(42, 58, 2.6, 73.5, 1.1, { nlon: 10, nlat: 3 }); M.sprite([42, 76.3, 58], S => { S.line([[0, 0], [0, 2.4]], 0.8, 1.1); S.line([[-0.8, 1.6], [0.8, 1.6]], 0.7, 1); }, [2, 3]);
  } };

  // ---- helpers: an ordinary Paris house, a horse and rider, people for scale ----
  const house = (M, x0, x1, h, z0, z1, o = {}) => {
    const fl = o.floors || Math.max(2, Math.round(h / 3.4)), nx = o.bays || Math.max(2, Math.round((x1 - x0) / 3.2)), nz = Math.max(2, Math.round((z1 - z0) / 3.2));
    M.box(x0, x1, 0, h, z0, z1, { front: (D, w) => { D.wins(0.4, w - 0.4, 0.6, h - 0.5, nx, fl); D.band(3.6, 0.35, 0.2); },
      right: (D, w) => { D.wins(0.4, w - 0.4, 0.6, h - 0.5, nz, fl); } }, { bias: o.bias || 0, col: o.col || ['232,206,160', '226,182,150', '214,200,170', '236,214,176'][Math.abs(Math.round(x0 * 7 + h)) % 4] });
    M.roofX(x0 - 0.3, x1 + 0.3, h, o.roof || 3.5, z0 - 0.3, z1 + 0.3, { hip: 1.2, bias: o.bias || 0 });
    if (o.chimney !== false) M.box(x0 + (x1 - x0) * 0.7, x0 + (x1 - x0) * 0.7 + 1, h + 1, h + (o.roof || 3.5) + 1.2, (z0 + z1) / 2 - 0.5, (z0 + z1) / 2 + 0.5, {}, { bias: (o.bias || 0) - 1 });
  };
  const person = (hat) => S => { const k = S.k, sw = (k() - 0.5) * 0.15;
    S.line([[-0.12, 0], [-0.08 + sw, 0.85]], 0.75, 1); S.line([[0.14, 0], [0.08 + sw, 0.85]], 0.75, 1);
    S.poly([[-0.25, 0.8], [0.25, 0.8], [0.2, 1.45], [-0.2, 1.45]], 0.75, 1); S.fill([[-0.25, 0.8], [0.25, 0.8], [0.2, 1.45], [-0.2, 1.45]], 'rgba(60,50,52,0.35)');
    S.poly(Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.28) * 0.13, 1.6 + Math.sin(i / 7 * 6.28) * 0.15]), 0.75, 1);
    if (hat) S.line([[-0.16, 1.72], [0.16, 1.72], [0.13, 1.98], [-0.13, 1.98], [-0.16, 1.72]], 0.8, 1); };
  const horseRider = S => {
    const body = [[-1.4, 1.3], [-1.2, 1.75], [0.6, 1.8], [1.1, 2.1], [1.45, 2.65], [1.7, 2.6], [1.55, 2.2], [1.3, 1.75], [1.0, 1.25], [-0.9, 1.15]];
    S.knock(body); S.fill(body, 'rgba(60,52,50,0.32)'); S.poly(body, 0.85, 1.2); S.hatch(body, 0.75, 0.8);
    for (const [a, b, c] of [[-1.1, -1.3, 0], [-0.7, -0.55, 0.05], [0.6, 0.9, 0.6], [0.9, 1.25, 0.05]]) S.line([[a, 1.25], [b, c > 0.3 ? 0.7 : 0.6], [b + 0.05, c]], 0.8, 1.1);
    S.line([[-1.4, 1.6], [-1.75, 1.0], [-1.65, 0.7]], 0.6, 1);                       // tail
    S.line([[1.45, 2.6], [1.3, 2.9], [1.38, 2.55]], 0.6, 0.8);                       // ear
    const rider = [[-0.25, 1.8], [0.15, 1.8], [0.25, 2.6], [-0.1, 2.75], [-0.3, 2.5]]; S.knock(rider); S.fill(rider, 'rgba(60,52,50,0.38)'); S.poly(rider, 0.85, 1.1);
    S.poly(Array.from({ length: 8 }, (_, i) => [0.02 + Math.cos(i / 8 * 6.28) * 0.17, 2.95 + Math.sin(i / 8 * 6.28) * 0.19]), 0.85, 1);
    S.line([[-0.32, 3.08], [0.38, 3.12], [0.2, 3.2], [-0.15, 3.18], [-0.32, 3.08]], 0.8, 1);   // hat
    S.line([[0.2, 2.45], [0.75, 2.3], [1.1, 2.1]], 0.7, 1); S.line([[-0.05, 1.8], [0.05, 1.3]], 0.7, 1);
  };

  L['saint-jacques'] = { place: 'Tour Saint-Jacques', cam: { yaw: 0.55, eye: 1.7, dist: 2.2 }, build(M) {
    const face = (D, w) => { D.arch(3.3, 6.7, 0, 6.5, { pointed: true }); D.band(15.5, 0.45); D.arch(3.6, 6.4, 18, 28, { pointed: true }); D.band(30.5, 0.45);
      D.arch(3.2, 6.8, 33, 46, { pointed: true }); D.line([[5, 33], [5, 42]], 0.4, 0.6); D.band(48.5, 0.5); for (let a = 0.4; a < w; a += 0.9) D.line([[a, 48.6], [a + 0.1, 50]], 0.3, 0.5); D.courses(1, 15, 1.2, 0.12); };
    M.box(0, 10, 0, 50, 0, 10, { front: face, right: face });
    for (const [x, z] of [[-0.6, -0.6], [9.4, -0.6], [9.4, 9.4], [-0.6, 9.4]]) { M.box(x - 0.2, x + 1.4, 0, 30, z - 0.2, z + 1.4); M.box(x, x + 1.2, 30, 50, z, z + 1.2); M.box(x - 0.1, x + 1.3, 50, 51.5, z - 0.1, z + 1.3); M.pyramid(x, x + 1.2, z, z + 1.2, 51.5, 7); }
    M.box(-0.4, 10.4, 50, 51.5, -0.4, 10.4);
    M.sprite([-0.1, 51.5, -0.1], S => { const st = [[-0.5, 0], [0.5, 0], [0.4, 1.8], [0.2, 2.5], [-0.2, 2.5], [-0.4, 1.8]]; S.knock(st); S.poly(st, 0.85, 1.1); S.hatch(st, 0.7, 0.8); S.poly(Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.28) * 0.3, 2.85 + Math.sin(i / 7 * 6.28) * 0.35]), 0.85, 1); S.line([[0.5, 1.4], [0.6, 3.4]], 0.7, 1); }, [1.5, 3.5]);
    house(M, -22, -6, 13, 4, 14, { bias: 8 }); house(M, 14, 28, 15, 6, 16, { bias: 8 }); house(M, 26, 38, 11, 2, 12, { bias: 4 });
    M.sprite([18, 0, -4], person(true), [1, 2]); M.sprite([21, 0, -6], person(false), [1, 2]);
  } };

  L['canal'] = { ground: 'water', place: 'Canal Saint-Martin', cam: { yaw: 0.38, eye: 3, dist: 1.05, cx: 11, cz: -4 }, build(M) {
    // the quays recede; the iron footbridge with its stairs crosses the water
    M.box(-16, 0, -1, 2.4, -4, 40, { right: (D, w) => { D.courses(0.3, 2.3, 0.8, 0.2); } }, { bias: 30 });
    M.box(22, 38, -1, 2.4, -4, 40, {}, { bias: 30 });
    M.sprite([11, -1, 60], S => { for (let i = 0; i < 9; i++) { const y = 0.5 + i * 0.35, x = (S.k() - 0.5) * 10; S.line([[x - 4, y], [x + 4 - i * 0.3, y]], 0.25, 0.7); } }, [20, 3]);
    const deck = 7.4;
    M.box(-0.5, 22.5, deck, deck + 0.5, 6, 9, { front: (D, w) => { D.line([[0, -0.2], [w, -0.2]], 0.5); } }, { bias: -4 });
    M.box(-0.5, 22.5, 0, deck, 6, 6.2, { front: (D, w) => { const n = 18, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([0.6 + t * (w - 1.2), 2.4 + Math.sin(t * PI) * 4.4]); } D.line(pts, 0.85, 1.3);
      const p2 = pts.map(([a, b]) => [a, b - 0.5]); D.line(p2, 0.6, 1); for (let i = 1; i < n; i += 1) D.line([pts[i], [pts[i][0], deck - 0.1]], 0.4, 0.6);
      for (let a = 0.4; a < w; a += 0.7) D.line([[a, deck + 0.5], [a, deck + 1.6]], 0.35, 0.55); D.line([[0, deck + 1.6], [w, deck + 1.6]], 0.7, 1); } }, { ghost: true, bias: -5 });
    for (const [x0, dir] of [[-0.5, -1], [22.5, 1]]) {   // the stairs: a ramp of steps, drawn tread by tread
      const xe = x0 + dir * 10, lo = [xe, 2.4], hi = [x0, deck], n = 9;
      const b = dir < 0 ? [[xe, 2.4, 6], [x0, 2.4, 6], [x0, 2.4, 9], [xe, 2.4, 9]] : [[x0, 2.4, 6], [xe, 2.4, 6], [xe, 2.4, 9], [x0, 2.4, 9]];
      const t = b.map(([x, , z]) => [x, Math.abs(x - xe) < 0.01 ? 2.5 : deck, z]);
      M.block(b, t, { top: (D, w, h) => { for (let i = 1; i < n; i++) D.line([[w * i / n, 0.1], [w * i / n, h - 0.1]], 0.5, 0.8); },
        front: (D, w, h) => { const pts = []; for (let i = 0; i <= n; i++) { const a = w * i / n, hh = dir < 0 ? (deck - 2.4) * i / n : (deck - 2.4) * (1 - i / n); pts.push([a, hh]); if (i < n) pts.push([a + (dir < 0 ? 0 : w / n), dir < 0 ? hh + (deck - 2.4) / n : hh]); } D.line(pts, 0.6, 0.9); } }, { bias: -3 });
      for (const z of [6, 9]) M.sprite([x0, deck, z], S => { S.line([[0, 0], [0, 1.1]], 0.6, 0.9); }, [0.5, 1.2]);
    }
    for (let z = 14; z < 40; z += 11) { M.sprite([-3, 2.4, z], tree(10), [6, 10]); M.sprite([25, 2.4, z + 4], tree(10), [6, 10]); }
    house(M, 28, 38, 15, 18, 30, { bias: 20 });
    M.sprite([-6, 2.4, 2], person(true), [1, 2]);
  } };

  L['boulevard'] = { context: false, place: 'Boulevard du Temple', cam: { yaw: -0.6, eye: 1.7, dist: 1.25, cx: -4, cz: -8 }, build(M) {
    // the row of theatres down the boulevard, facades facing the street (+x)
    let z = 0, i = 0;
    for (const [len, h, kind] of [[14, 18, 'house'], [18, 17, 'theatre'], [12, 19, 'house'], [16, 16, 'theatre'], [14, 18, 'house'], [16, 17, 'house'], [16, 15, 'house']]) {
      const z0 = z, z1 = z + len, x0 = 12;
      if (kind === 'theatre') {
        M.box(0, x0, 0, h, z0, z1, { left: (D, w) => { D.band(h - 4, 0.5); D.wins(1, w - 1, h - 9, h - 4.5, 5, 1, { arched: true }); for (let a = 1.5; a < w - 1; a += 3.5) D.arch(a, a + 2.4, 0, 5.5, { tone: 0.8 }); D.line([[1, 7.5], [w - 1, 7.5]], 0.6); D.wash([[1, 7.5], [w - 1, 7.5], [w - 1, 9], [1, 9]], 0.1); },
          front: (D, w) => { D.wins(0.5, w - 0.5, 1, h - 1, 3, 4); } }, { bias: 0 });
        for (let c = 0; c < 4; c++) M.column(-1.4, z0 + 2.5 + c * (len - 5) / 3, 0.45, 0, 7.5, { n: 6 });
        M.box(-2.4, 0, 7.5, 9, z0 + 1, z1 - 1); M.roofZ(0, x0, h, 4, z0, z1, { hip: 1.5 });
      } else {
        M.box(0, x0, 0, h, z0, z1, { left: (D, w) => { D.wins(0.6, w - 0.6, 4.4, h - 0.6, Math.round(w / 3), 4, { pediment: true, pedRow: 1 }); for (let a = 0.8; a < w - 1; a += 3.2) D.dark([[a, 0], [a + 2.2, 0], [a + 2.2, 3.2], [a, 3.2]], 0.7); D.band(4, 0.45); },
          front: (D, w) => { D.wins(0.5, w - 0.5, 4, h - 0.5, 4, 4); } });
        M.roofZ(-0.4, x0, h, 4.5, z0, z1, { hip: 2 }); M.box(5, 6, h + 1, h + 5.5, z0 + len * 0.4, z0 + len * 0.4 + 1);
      }
      z = z1; i++;
    }
    for (let t = 0; t < 7; t++) M.sprite([-6, 0, 2 + t * 15], tree(11), [6, 11]);
    for (const [x, zz, h] of [[-3, 5, 1], [-4.5, 18, 0], [-2.5, 30, 1], [-5, 44, 1]]) M.sprite([x, 0, zz], person(!!h), [1, 2]);
  } };

  L['pont-neuf'] = { ground: 'water', place: 'Pont Neuf', cam: { yaw: 0.36, eye: 2.4, dist: 1.6, cx: 46 }, build(M) {
    const piers = [0, 18, 36, 56, 74, 92];
    M.box(0, 92, 0, 9.5, 0, 20, { front: (D, w) => { for (let p = 0; p < 5; p++) { const a0 = piers[p] + 2.2, a1 = piers[p + 1] - 2.2; D.arch(a0, a1, 0, 7.6, { tone: 0.9 });
      const e = 0.9; D.line(D.archPts(a0 - e, a1 + e, 0, 7.6 + e).slice(2), 0.5, 0.8); } D.line([[0, 8.5], [w, 8.5]], 0.5, 0.8); for (let a = 1; a < w; a += 1.4) D.line([[a, 8.6], [a + 0.15, 9.3]], 0.28, 0.5); D.courses(1, 7, 1.1, 0.08); } }, { bias: 8 });
    for (const x of piers.slice(1, -1)) { M.extrude([[x - 2.3, 0], [x, -3.5], [x + 2.3, 0]], 0, 5.5, { bias: -2 }); M.pyramid(x - 2.3, x + 2.3, -3.5, 0, 5.5, 2, { bias: -2 });
      const sc = []; for (let i = 0; i <= 8; i++) { const t = PI + i / 8 * PI; sc.push([x + Math.cos(t) * 3, Math.sin(t) * 3]); } M.extrude(sc.reverse(), 7.5, 11, { bias: -3 }); }
    M.box(0, 92, 9.5, 11, -0.3, 0.6, { front: (D, w) => { for (let a = 0.6; a < w; a += 1.1) D.line([[a, 0.2], [a, 1.3]], 0.25, 0.5); } });
    M.box(40, 52, 9.5, 13.5, 20, 26);       // the platform of the Vert-Galant
    M.box(43.5, 48.5, 13.5, 21, 21, 25, { front: (D, w) => { D.rect(0.6, 1, w - 0.6, 5.2, 0.4); D.band(5.6, 0.45, 0.3); } }); M.box(43, 49, 21, 21.8, 20.6, 25.4);
    M.sprite([46, 21.8, 23], S => { const sc = 2.3; const T = (S2) => S2; horseRider({ ...S, at: (a, b) => S.at(a * sc, b * sc), line: (p, al, w) => S.line(p.map(([a, b]) => [a * sc, b * sc]), al, w), poly: (p, al, w) => S.poly(p.map(([a, b]) => [a * sc, b * sc]), al, w), fill: (p, c) => S.fill(p.map(([a, b]) => [a * sc, b * sc]), c), hatch: (p, t, sl) => S.hatch(p.map(([a, b]) => [a * sc, b * sc]), t, sl), knock: p => S.knock(p.map(([a, b]) => [a * sc, b * sc])) }); }, [8, 8]);
    house(M, 22, 38, 17, 28, 44, { bias: 4, roof: 6 }); house(M, 54, 70, 17, 28, 44, { bias: 4, roof: 6 });
    M.sprite([30, 11, 4], tree(9), [5, 9]); M.sprite([62, 11, 6], tree(8), [5, 8]);
    M.sprite([20, 11, 2], person(true), [1, 2]); M.sprite([74, 11, 3], person(false), [1, 2]);
  } };

  L['hotel-de-ville'] = { place: 'Hôtel de Ville', cam: { yaw: 0.4, eye: 1.7, dist: 1.9 }, build(M) {
    const facade = (D, w) => { for (let a = 1.2; a < w - 2; a += 4) D.arch(a, a + 2.4, 0, 4.8, { tone: 0.82 }); D.band(6, 0.5); D.wins(0, w, 6.5, 19, Math.round(w / 4), 2, { pediment: true, pedRow: 0 }); D.pilasters(0.3, w - 0.3, Math.round(w / 4) + 1, 6.4, 19.5, 0.3); D.band(20, 0.55); };
    M.box(0, 64, 0, 20.5, 0, 16, { front: facade, right: facade });
    M.roofX(-0.3, 64.3, 20.5, 8, -0.3, 16.3, { hip: 2.5, bias: 2 });
    for (let x = 5; x < 60; x += 8) if (Math.abs(x - 32) > 6) M.box(x, x + 2, 21.5, 24.5, 0.6, 1.6, { front: (D, w) => D.win(0.5, 0.5, w - 0.5, 2.4) });
    for (const x0 of [-9, 62]) { M.box(x0, x0 + 11, 0, 23, -1.5, 16.5, { front: (D, w) => { D.arch(3.5, 7.5, 0, 5, { tone: 0.82 }); D.band(6, 0.5); D.wins(0, w, 6.5, 22, 2, 2, { pediment: true }); D.band(22.5, 0.5); D.pilasters(0.4, w - 0.4, 3, 6.4, 22.5, 0.35); }, right: facade }); M.roofX(x0 - 0.3, x0 + 11.3, 23, 12, -1.8, 16.8, { hip: 3.5 }); M.box(x0 + 7, x0 + 8, 28, 37, 7, 8); }
    M.box(26, 38, 0, 27, -1.2, 10, { front: (D, w) => { D.arch(3.8, 8.2, 0, 6.5, { tone: 0.85 }); D.band(7.5, 0.55); D.wins(0, w, 8.5, 18, 2, 1, { pediment: true }); D.band(20, 0.55);
      D.poly(D.circle(6, 23.5, 2.2, 16), 0.8); D.wash(D.circle(6, 23.5, 2.2, 16), 0.06); D.line([[6, 23.5], [6, 25.1]], 0.7); D.line([[6, 23.5], [7.2, 23.2]], 0.7); for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * PI; D.line([[6 + Math.cos(t) * 1.8, 23.5 + Math.sin(t) * 1.8], [6 + Math.cos(t) * 2.1, 23.5 + Math.sin(t) * 2.1]], 0.4, 0.5); } } });
    M.roofZ(25.7, 38.3, 27, 4, -1.5, 10.3, { hip: 0.01 });
    M.cyl(32, 4.5, 2.3, 30, 34.5, 10); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; M.column(32 + Math.sin(a) * 2.6, 4.5 - Math.cos(a) * 2.6, 0.2, 30, 34.5, { n: 5 }); }
    M.dome(32, 4.5, 2.8, 34.5, 1.25, { nlon: 12, nlat: 4 }); M.sprite([32, 38, 4.5], S => { S.line([[0, 0], [0, 2.2]], 0.8, 1); S.poly([[-0.4, 1.6], [0.5, 1.9], [0.45, 1.3]], 0.6, 0.8); }, [1, 2.2]);
    for (const [x, h] of [[8, 1], [12, 0], [50, 1], [55, 1]]) M.sprite([x, 0, -6], person(!!h), [1, 2]);
  } };

  L['conciergerie'] = { ground: 'water', place: "Quai de l'Horloge", cam: { yaw: 0.32, eye: 3, dist: 1.8 }, build(M) {
    M.box(-6, 90, -2, 4, -1, 4, { front: (D, w) => { D.courses(0.6, 5.6, 1, 0.16); D.band(5.7, 0.4, 0); for (let a = 4; a < w; a += 9) D.poly(D.circle(a, 2.8, 0.35, 6), 0.4); } }, { bias: 6 });
    M.sprite([40, -2, -4], S => { for (let i = 0; i < 12; i++) { const y = 0.2 + i * 0.12, x = (S.k() - 0.5) * 80; S.line([[x - 6, y], [x + 6, y]], 0.25, 0.6); } }, [90, 1.5]);
    M.box(6, 66, 4, 20, 6, 22, { front: (D, w) => { for (let a = 3; a < w - 2; a += 6) { D.arch(a, a + 2.2, 4, 10, { pointed: true, tone: 0.78, voussoir: false }); } D.band(13, 0.45, 0); D.courses(0.5, 12, 1.2, 0.1); } }, { bias: 10 });
    M.roofX(5.6, 66.4, 20, 11, 5.6, 22.4, { front: (D, w) => { for (let a = 6; a < w - 4; a += 9) D.dark([[a, 1], [a + 1.8, 1], [a + 1.8, 3.2], [a, 3.2]], 0.7); } , bias: 10 });
    for (const [x, r] of [[14, 5], [28, 5], [-2, 4]]) { M.cyl(x, 5, r, 4, 26, 18, { dec: null }); M.cone(x, 5, r + 0.5, 26, 13, 18); M.cyl(x, 5, r + 0.5, 25, 26.2, 18); }
    M.box(72, 82, 4, 36, 2, 12, { front: (D, w) => { D.arch(3.5, 6.5, 0, 6, { pointed: true }); D.dark([[1.2, 11], [8.8, 11], [8.8, 20], [1.2, 20]], 0.3, 0.55); D.wash([[1.2, 11], [8.8, 11], [8.8, 20], [1.2, 20]], 0.05);
      D.poly(D.circle(5, 15.5, 3, 18), 0.8); D.poly(D.circle(5, 15.5, 0.5, 8), 0.6); for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * PI; D.line([[5 + Math.cos(t) * 2.4, 15.5 + Math.sin(t) * 2.4], [5 + Math.cos(t) * 2.9, 15.5 + Math.sin(t) * 2.9]], 0.4, 0.5); }
      D.line([[5, 15.5], [5.4, 17.6]], 0.75); D.line([[5, 15.5], [6.4, 15]], 0.75); D.line([[0.8, 21], [9.2, 21], [5, 23], [0.8, 21]], 0.4, 0.6); D.arch(4, 6, 25, 30, { pointed: true, tone: 0.8 }); },
      right: (D, w) => { D.arch(4, 6, 25, 30, { pointed: true, tone: 0.8 }); D.arch(4, 6, 12, 17, { pointed: true, tone: 0.8 }); } });
    M.pyramid(71.6, 82.4, 1.6, 12.4, 36, 9); M.box(70, 72, 4, 38, 1, 3); M.pyramid(70, 72, 1, 3, 38, 3);
  } };

  L['louvre'] = { ground: 'water', place: 'Louvre, the colonnade', cam: { yaw: 0.6, eye: 1.7, dist: 1.35, cx: 45, cz: -10 }, build(M) {
    M.box(0, 120, 0, 10, 0, 16, { front: (D, w) => { D.courses(0.4, 9.4, 0.9, 0.12); for (let a = 3; a < w - 2; a += 4) D.win(a, 3, a + 1.6, 6.6, { lintel: false }); D.band(9.6, 0.5, 0.3); } }, { bias: 6 });
    M.box(7, 113, 10, 26, 5, 16, { front: (D, w) => { for (let a = 2.4; a < w - 2; a += 8) { D.win(a, 2.4, a + 2.6, 9.5, { pediment: true }); D.dark([[a + 0.2, 11.4], [a + 2.4, 11.4], [a + 2.4, 13.4], [a + 0.2, 13.4]], 0.7, 0.5); } } }, { bias: 6 });
    for (let x = 11; x < 110; x += 8) if (x < 50 || x > 70) for (const dx of [0, 2.6]) M.column(x + dx, 2.4, 0.7, 10, 26, { n: 7 });
    for (const x0 of [0, 110]) M.box(x0, x0 + 10, 10, 26, 0, 16, { front: (D, w) => { D.arch(3.2, 6.8, 2, 12, { tone: 0.7 }); D.pilasters(1, 9, 2, 0.5, 15.5, 0.4); } });
    M.box(51, 69, 10, 26, -0.6, 16, { front: (D, w) => { D.arch(7, 11, 0.5, 11, { tone: 0.85 }); D.pilasters(1.2, 16.8, 4, 0.5, 15.5, 0.45); D.wins(1, w - 1, 11.6, 15.4, 3, 1, { fw: 0.3, fh: 0.6 }); } });
    M.box(-0.3, 120.3, 26, 29.5, -0.8, 16.3, { front: (D, w) => { D.band(2.4, 0.45, 0.3); D.line([[0, 1.1], [w, 1.1]], 0.3, 0.6); for (let a = 0.6; a < w; a += 1.6) D.line([[a, 2.6], [a + 0.5, 2.6]], 0.25, 0.5); } });
    M.box(0, 120, 29.5, 32, 0, 16, { front: (D, w) => { for (let a = 0.6; a < w; a += 0.9) D.line([[a, 0.2], [a, 2.1]], 0.3, 0.55); D.line([[0, 2.2], [w, 2.2]], 0.5, 0.7); } });
    M.roofZ(51, 69, 29.5, 7.5, -0.8, 6, { front: (D, w) => { D.line([[2.2, 0.8], [w / 2, 6.3], [w - 2.2, 0.8], [2.2, 0.8]], 0.45, 0.7); D.wash([[2.2, 0.8], [w / 2, 6.3], [w - 2.2, 0.8]], 0.1); D.poly(D.circle(w / 2, 3, 1.1, 10), 0.4); } });
    for (const [x, z, h] of [[30, -12, 1], [36, -9, 0], [80, -10, 1]]) M.sprite([x, 0, z], person(!!h), [1, 2]);
  } };

  L['pont-des-arts'] = { ground: 'water', place: 'Pont des Arts', cam: { yaw: 0.3, eye: 3, dist: 1.15, cz: -16 }, build(M) {
    const cx = 50, cz = 30;
    const wing = (sx) => { const x0 = cx + sx * 9, x1 = cx + sx * 34, b = sx > 0 ? [[x0, 0, cz - 2], [x1, 0, cz - 9], [x1, 0, cz + 3], [x0, 0, cz + 8]] : [[x1, 0, cz - 9], [x0, 0, cz - 2], [x0, 0, cz + 8], [x1, 0, cz + 3]];
      M.block(b, b.map(([x, , z]) => [x, 14, z]), { front: (D, w) => { D.wins(0.5, w - 0.5, 1, 13, Math.round(w / 3.2), 3); D.band(4.6, 0.4, 0.25); } }, { bias: 6 });
      M.block(b.map(([x, , z]) => [x, 14, z]), b.map(([x, , z], i) => [x + (i === 0 || i === 3 ? 1 : -1) * 0.6 * sx * 0, 17, z + (i < 2 ? 1.6 : -1.6)]), {}, { bias: 6 }); };
    wing(-1); wing(1);
    M.box(cx - 9, cx + 9, 0, 16, cz - 6, cz + 6, { front: (D, w) => { D.arch(7, 11, 0, 7, { tone: 0.85 }); D.band(8, 0.5); D.pilasters(1, w - 1, 5, 8.4, 15.5, 0.4); D.wins(1, w - 1, 9.5, 14.5, 4, 1, { fh: 0.65 }); } });
    M.roofZ(cx - 9.3, cx + 9.3, 16, 4.5, cz - 6.3, cz + 3, { front: (D, w) => D.line([[1.5, 0.6], [w / 2, 3.7], [w - 1.5, 0.6], [1.5, 0.6]], 0.4, 0.6) });
    M.cyl(cx, cz + 3, 6.2, 16, 25, 18); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; M.column(cx + Math.sin(a) * 6.9, cz + 3 - Math.cos(a) * 6.9, 0.32, 16, 24.5, { n: 5 }); }
    M.cyl(cx, cz + 3, 7.4, 24.5, 26, 18);
    M.dome(cx, cz + 3, 6.4, 26, 1.35, { nlon: 18, nlat: 6, ribs: 2 }); M.cyl(cx, cz + 3, 1.3, 34.6, 37.5, 8); M.dome(cx, cz + 3, 1.4, 37.5, 1.3, { nlon: 8, nlat: 3 });
    // the iron footbridge in front, nine arches on stone piers
    for (let i = 0; i <= 9; i++) M.box(4 + i * 10.4 - 0.8, 4 + i * 10.4 + 0.8, -3, 4.2, -14, -8, {}, { bias: -10 });
    M.box(2, 100, 4.2, 4.8, -14, -8, {}, { bias: -12 });
    M.box(2, 100, -3, 4.2, -14, -13.9, { front: (D, w) => { for (let i = 0; i < 9; i++) { const a0 = 2.8 + i * 10.4, a1 = a0 + 8.8, pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12; pts.push([a0 + t * (a1 - a0), 3 + Math.sin(t * PI) * 3.4]); } D.line(pts, 0.75, 1.1); for (let j = 1; j < 12; j += 1) D.line([pts[j], [pts[j][0], 6.9]], 0.3, 0.5); }
      D.line([[0, 7.2], [w, 7.2]], 0.6, 0.9); for (let a = 0.3; a < w; a += 0.55) D.line([[a, 7.8], [a, 8.8]], 0.3, 0.5); D.line([[0, 8.8], [w, 8.8]], 0.7, 1); } }, { ghost: true, bias: -14 });
    M.sprite([50, -3, -20], S => { for (let i = 0; i < 14; i++) { const y = 0.2 + i * 0.25, x = (S.k() - 0.5) * 90; S.line([[x - 7, y], [x + 7, y]], 0.22, 0.6); } }, [100, 4]);
    for (const [x, h] of [[30, 1], [33, 0], [70, 1]]) M.sprite([x, 4.8, -11], person(!!h), [1, 2]);
  } };

  L['palais-royal'] = { context: false, place: 'Palais-Royal', cam: { yaw: -0.7, eye: 1.7, dist: 1.2, cx: -8, cz: -10 }, build(M) {
    M.box(0, 14, 0, 17, 0, 100, { left: (D, w) => { for (let a = 0.6; a < w - 3; a += 4.2) { D.arch(a + 0.5, a + 3.3, 0, 6.2, { tone: 0.88 }); D.line([[a + 1.9, 5.9], [a + 1.9, 4.6]], 0.5, 0.6); D.poly([[a + 1.6, 4.6], [a + 2.2, 4.6], [a + 2.1, 3.8], [a + 1.7, 3.8]], 0.55, 0.7); }
      D.band(7, 0.5); D.pilasters(0.6, w - 0.6, Math.round(w / 4.2) + 1, 7.2, 15.5, 0.38); D.wins(0.6, w - 0.6, 7.5, 15, Math.round(w / 4.2), 2, { fh: 0.66, pediment: true }); D.band(16, 0.55); for (let a = 0.4; a < w; a += 0.8) D.line([[a, 16.2], [a, 17]], 0.25, 0.45); },
      front: (D, w) => { D.arch(4, 10, 0, 6.5, { tone: 0.88 }); D.band(7, 0.5); D.wins(0, w, 7.5, 15, 3, 2); } });
    M.roofZ(-0.3, 14.3, 17, 4, -0.3, 100.3, { hip: 2 });
    for (let z = 2; z < 100; z += 11) { M.sprite([-9, 0, z], tree(8.5), [5, 8.5]); M.sprite([-17, 0, z + 5], tree(8), [5, 8]); }
    for (const [x, z, h] of [[-2.5, 6, 1], [-3.5, 16, 0], [-6, 9, 1]]) M.sprite([x, 0, z], person(!!h), [1, 2]);
  } };

  L['saint-sulpice'] = { place: 'Saint-Sulpice', cam: { yaw: 0.4, eye: 1.7, dist: 1.9 }, build(M) {
    M.box(10, 48, 0, 34, 10, 60, {}, { bias: 30 }); M.roofZ(10, 48, 34, 9, 10, 60, { bias: 30 });
    M.box(12, 46, 0, 31, 5, 10, { front: (D, w) => { D.wins(0, w, 1, 13, 4, 1, { arched: true, fw: 0.38, fh: 0.8 }); D.wins(0, w, 18.5, 29, 4, 1, { arched: true, fw: 0.36, fh: 0.8 }); } }, { tone: 0.62, bias: 2 });
    for (let i = 0; i < 8; i++) { M.column(13.5 + i * 4.43, 1.2, 0.85, 0, 15); M.column(13.5 + i * 4.43, 1.2, 0.7, 17.5, 30.5); }
    M.box(10, 48, 15, 17.5, 0, 10, { front: (D, w) => { D.band(1.8, 0.45, 0.3); for (let a = 0.6; a < w; a += 1.3) D.line([[a, 2.2], [a + 0.4, 2.2]], 0.3, 0.5); } });
    M.box(10, 48, 30.5, 33.5, 0, 10, { front: (D, w) => { D.band(2.2, 0.45, 0.3); } });
    for (let a = 10.5; a < 48; a += 1.2) M.box(a, a + 0.4, 33.5, 34.8, 0.4, 1);
    const tw = (x0, h) => M.box(x0, x0 + 11, 0, h, 0, 12, { front: (D, w) => { D.arch(3.5, 7.5, 0, 9, { tone: 0.85 }); D.band(15.5, 0.5); D.wins(0, w, 18, 29, 1, 1, { arched: true, fw: 0.35, fh: 0.8 }); D.band(30.5, 0.5); D.courses(0.6, 15, 1.1, 0.12); D.pilasters(0.6, w - 0.6, 2, 16, 30, 0.4); },
      right: (D, w) => { D.wins(0, w, 18, 29, 1, 1, { arched: true, fw: 0.33, fh: 0.8 }); D.courses(0.6, 15, 1.1, 0.12); } });
    tw(-1, 33.5); tw(47, 33.5);
    // north tower (left) finished: a square stage with columns, then a round stage with its balustrade
    M.box(0, 9, 33.5, 46, 1.5, 10.5, { front: (D, w) => { D.arch(2.8, 6.2, 1.5, 10, { tone: 0.9 }); D.band(11.5, 0.5, 0.3); }, right: (D, w) => { D.arch(2.8, 6.2, 1.5, 10, { tone: 0.9 }); } });
    for (const [x, z] of [[0.6, 1.2], [8.4, 1.2]]) M.column(x, z, 0.45, 33.5, 45, { n: 6 });
    M.cyl(4.5, 6, 4.2, 46, 47.4, 14); M.cyl(4.5, 6, 3.6, 47.4, 54.5, 14, {}); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; M.column(4.5 + Math.sin(a) * 4, 6 - Math.cos(a) * 4, 0.25, 47.4, 54, { n: 5 }); }
    M.cyl(4.5, 6, 4.3, 54.5, 55.8, 14);
    M.sprite([4.5, 55.8, 6], S => { for (let a = -3.8; a <= 3.8; a += 0.55) S.line([[a, 0], [a, 0.9]], 0.4, 0.6); S.line([[-4, 0.95], [4, 0.95]], 0.6, 0.8); }, [8, 1]);
    // south tower (right) never finished: a rough square stage, no crown
    M.box(48, 57, 33.5, 43, 1.5, 10.5, { front: (D, w) => { D.arch(2.8, 6.2, 1.5, 9, { tone: 0.88 }); for (let a = 0.2; a < w; a += 0.8) D.line([[a, 9.5 + (a * 7 % 1)], [a + 0.5, 9.6]], 0.3, 0.5); } });
    M.sprite([52.5, 43, 6], S => { for (let i = 0; i < 6; i++) { const x = -4 + i * 1.6, h = 0.3 + (i * 37 % 7) / 7 * 1.2; S.line([[x, 0], [x + 0.2, h], [x + 1.4, h * 0.6]], 0.55, 0.8); } }, [9, 1.5]);
    for (const [x, h] of [[18, 1], [30, 1], [34, 0]]) M.sprite([x, 0, -8], person(!!h), [1, 2]);
  } };

  L['bourse'] = { place: 'La Bourse', cam: { yaw: 0.45, eye: 1.7, dist: 1.7 }, build(M) {
    M.box(5, 65, 3, 22, 6, 42, { front: (D, w) => { D.wins(0, w, 1.5, 17, 9, 2, { arched: false, fw: 0.36 }); } }, { bias: 2, tone: 0.55 });
    for (let s = 0; s < 3; s++) M.box(12 - s * 0.01, 58, s, s + 1, -3 + s, 2, {}, { bias: -2 });
    M.box(0, 70, 0, 3, 0, 46, { front: (D, w) => D.courses(0.4, 2.8, 0.7, 0.15) }, { bias: 3 });
    for (let i = 0; i < 14; i++) M.column(2.4 + i * 5.16, 2.2, 0.85, 3, 21);
    for (let j = 1; j < 9; j++) M.column(67.6, 2.2 + j * 5.2, 0.85, 3, 21);
    M.box(0, 70, 21, 24.2, 0, 46, { front: (D, w) => { D.band(2.4, 0.45, 0.3); D.line([[0, 1], [w, 1]], 0.3, 0.6); }, right: (D, w) => { D.band(2.4, 0.45, 0.3); } });
    M.box(1.5, 68.5, 24.2, 26.8, 1.5, 44.5, { front: (D, w) => { D.wins(0, w, 0.4, 2.3, 18, 1, { fw: 0.3, fh: 0.8 }); } });
    for (const x of [11, 59]) { M.box(x - 1.4, x + 1.4, 0, 2.6, -5, -2.2); M.sprite([x, 2.6, -3.6], S => { const f = [[-0.6, 0], [0.6, 0], [0.5, 1.7], [0.25, 2.4], [-0.3, 2.4], [-0.55, 1.6]]; S.knock(f); S.poly(f, 0.8, 1); S.hatch(f, 0.7, 0.8); S.poly(Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.28) * 0.3, 2.75 + Math.sin(i / 7 * 6.28) * 0.34]), 0.8, 1); }, [1.4, 3.2]); }
    for (const [x, h] of [[24, 1], [27, 0], [44, 1]]) M.sprite([x, 0, -8], person(!!h), [1, 2]);
  } };

  L['concorde'] = { place: 'Place de la Concorde', cam: { yaw: 0.3, eye: 1.7, dist: 0.5, cx: 0, cz: -14 }, build(M) {
    M.box(-3, 3, 0, 1.2, -3, 3); M.box(-2.2, 2.2, 1.2, 4.6, -2.2, 2.2, { front: (D, w) => { D.rect(0.5, 0.5, w - 0.5, 2.9, 0.4); D.line([[0.9, 1.3], [w - 0.9, 1.3]], 0.25, 0.5); D.line([[0.9, 2], [w - 0.9, 2]], 0.25, 0.5); } }); M.box(-2.5, 2.5, 4.6, 5.3, -2.5, 2.5);
    const glyphs = (D, w, h) => { for (let col = 0; col < 3; col++) { const a = w * (0.25 + col * 0.25); for (let b = 1.2; b < h - 0.8; b += 0.75) { const t = Math.floor(b * 7 + col * 3) % 5;
      if (t === 0) D.poly(D.circle(a, b, 0.13, 5), 0.35, 0.45); else if (t === 1) D.line([[a - 0.15, b], [a + 0.15, b]], 0.35, 0.45); else if (t === 2) D.line([[a, b - 0.15], [a, b + 0.2], [a + 0.15, b + 0.25]], 0.35, 0.45); else if (t === 3) D.line([[a - 0.15, b - 0.1], [a, b + 0.15], [a + 0.15, b - 0.1]], 0.35, 0.45); else D.line([[a - 0.12, b + 0.12], [a + 0.12, b - 0.12]], 0.35, 0.45); } } };
    M.frustum(0, 0, 2.45, 2.45, 1.55, 1.55, 5.3, 25.5, { front: glyphs, right: glyphs });
    M.pyramid(-0.78, 0.78, -0.78, 0.78, 25.5, 1.8);
    for (const x of [-12, 12]) { M.box(x - 0.9, x + 0.9, 0, 1.5, -0.9, 0.9); M.cyl(x, 0, 0.55, 1.5, 9, 10); for (let i = 0; i < 3; i++) M.box(x - 0.9, x + 0.9, 3 + i * 2, 3.4 + i * 2, -0.25, 0.25);
      M.sprite([x, 9, 0], S => { const g = [[-0.45, 0], [0.45, 0], [0.55, 1.1], [0, 1.5], [-0.55, 1.1]]; S.knock(g); S.fill(g, 'rgba(242,184,74,0.4)'); S.poly(g, 0.8, 1); S.line([[0, 1.5], [0, 1.9]], 0.7, 0.9); }, [1.2, 2]); }
    for (const [x, z, h] of [[-5, -6, 1], [-4, -7, 0], [7, -4, 1]]) M.sprite([x, 0, z], person(!!h), [1, 2]);
  } };

  L['arc'] = { place: "Arc de Triomphe de l'Étoile", cam: { yaw: 0.5, eye: 1.7, dist: 1.8 }, build(M) {
    const relief = (D, a0, b0, a1, b1) => { D.rect(a0, b0, a1, b1, 0.4); D.wash([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], 0.06);
      const hgt = b1 - b0, n = Math.max(3, Math.round((a1 - a0) / (hgt * 0.32)));
      for (let i = 0; i < n; i++) { const x = a0 + (a1 - a0) * (i + 0.5) / n, s2 = hgt * 0.8, y = b0 + hgt * 0.08, lean = ((i * 5) % 3 - 1) * 0.12 * s2;
        D.poly(D.circle(x + lean, y + s2 * 0.88, s2 * 0.07, 7), 0.5, 0.6);
        const body = [[x - s2 * 0.1, y + s2 * 0.42], [x + s2 * 0.1, y + s2 * 0.42], [x + s2 * 0.12 + lean, y + s2 * 0.78], [x - s2 * 0.1 + lean, y + s2 * 0.78]]; D.wash(body, 0.1); D.poly(body, 0.45, 0.6);
        D.line([[x - s2 * 0.06, y + s2 * 0.42], [x - s2 * 0.18, y]], 0.45, 0.6); D.line([[x + s2 * 0.06, y + s2 * 0.42], [x + s2 * 0.16, y]], 0.45, 0.6);
        D.line([[x + lean, y + s2 * 0.74], [x + s2 * 0.3 + lean, y + s2 * (0.95 - (i % 2) * 0.3)]], 0.45, 0.6); D.line([[x - s2 * 0.08 + lean, y + s2 * 0.72], [x - s2 * 0.28, y + s2 * 0.5]], 0.4, 0.6);
        if (i % 3 === 1) D.line([[x + s2 * 0.3 + lean, y + s2 * 0.95], [x + s2 * 0.35 + lean, y + s2 * 1.12]], 0.5, 0.6); } };
    M.box(0, 45, 0, 42, 0, 22, {
      front: (D, w) => { D.arch(15, 30, 0, 29.2, { tone: 0.88 }); D.line(D.archPts(14, 31, 0, 30.2).slice(2), 0.5, 0.8); D.band(19.5, 0.45, 0.4);
        relief(D, 2.5, 3.5, 12.5, 17.5); relief(D, 32.5, 3.5, 42.5, 17.5); D.rect(2.5, 22, 12.5, 30, 0.35); D.rect(32.5, 22, 42.5, 30, 0.35); relief(D, 2, 33, 43, 39.5); D.band(41.5, 0.5, 0.3); D.courses(0.5, 19, 1.6, 0.08); },
      right: (D, w) => { D.arch(7.5, 14.5, 0, 18.5, { tone: 0.9 }); D.band(19.5, 0.45, 0.4); relief(D, 1.5, 33, 20.5, 39.5); D.band(41.5, 0.5, 0.3); D.courses(0.5, 19, 1.6, 0.1); } });
    M.box(-0.8, 45.8, 42, 44.6, -0.8, 22.8, { front: (D, w) => { for (let a = 0.6; a < w; a += 1.3) D.line([[a, 0.3], [a + 0.5, 0.3]], 0.3, 0.5); } });
    M.box(0, 45, 44.6, 50.5, 0, 22, { front: (D, w) => { for (let a = 1.5; a < w - 1; a += 2.86) D.rect(a, 1.2, a + 1.9, 4.6, 0.3); D.band(5.6, 0.45, 0.3); }, right: (D, w) => { for (let a = 1.5; a < w - 1; a += 2.86) D.rect(a, 1.2, a + 1.9, 4.6, 0.3); } });
    for (const [x, z, h] of [[10, -10, 1], [13, -9, 0], [30, -12, 1]]) M.sprite([x, 0, z], person(!!h), [1, 2]);
  } };

  L['barriere'] = { place: "Barrière d'Enfer", cam: { yaw: 0.4, eye: 1.7, dist: 1.6 }, build(M) {
    const pav = (x0, door) => {
      const fr = (D, w) => { D.courses(0.6, 7.5, 0.9, 0.2); for (const a of [1.5, 5.6, 9.7]) D.arch(a, a + 2.8, 0, 6, { tone: a === 5.6 && door ? 0.98 : 0.8 }); D.band(8.3, 0.55, 0.4); for (let a = 0.6; a < w; a += 1.5) D.rect(a, 8.6, a + 0.9, 9.5, 0.3); D.band(10.2, 0.5, 0.3); };
      M.box(x0, x0 + 14, 0, 10.5, 0, 14, { front: fr, right: fr });
      M.box(x0 + 2.5, x0 + 11.5, 10.5, 13.5, 2.5, 11.5, { front: (D, w) => { D.arch(3.2, 5.8, 0.3, 2.8, { tone: 0.7 }); D.band(2.9, 0.45, 0.25); } });
      M.box(x0 + 2.2, x0 + 11.8, 13.5, 14.2, 2.2, 11.8);
    };
    pav(0, true); pav(34, false);
    M.box(14, 34, 0, 6, 6.9, 7.1, { front: (D, w) => { for (let a = 0.3; a < w; a += 0.45) D.line([[a, 0], [a, 4.6], [a + 0.1, 5.2]], 0.45, 0.6); D.line([[0, 4.4], [w, 4.4]], 0.6, 0.8); D.line([[0, 0.8], [w, 0.8]], 0.5, 0.7); D.line([[w / 2, 0], [w / 2, 5.6]], 0.7, 1); } }, { ghost: true });
    M.sprite([7, 6.4, -0.3], S => { const g = [[-0.35, 0], [0.35, 0], [0.42, 0.8], [0, 1.1], [-0.42, 0.8]]; S.knock(g); S.fill(g, 'rgba(242,184,74,0.45)'); S.poly(g, 0.8, 1); S.line([[0, 1.1], [0, 1.6]], 0.7, 0.9); }, [1, 1.6]);
    M.sprite([24, 0, -4], person(true), [1, 2]);
  } };

  L['montmartre'] = { context: false, place: 'Montmartre', cam: { yaw: 0.2, eye: 1.7, dist: 1.6 }, build(M) {
    const hill = (x) => 4 + 12 * Math.exp(-Math.pow((x - 40) / 34, 2));
    M.sprite([40, 0, 30], S => { const pts = []; for (let x = -10; x <= 90; x += 4) pts.push([x - 40, hill(x) - 2]); S.line(pts, 0.75, 1.3);
      S.hatch([[-50, 0]].concat(pts).concat([[50, 0]]), 0.35, 0.7);
      for (const [x, y] of [[-22, 3], [-14, 6], [18, 4]]) { const g = [[x - 1.4, y], [x + 1.4, y], [x + 1.4, y + 1.6], [x, y + 2.6], [x - 1.4, y + 1.6]]; S.knock(g); S.fill(g, 'rgba(50,42,46,0.35)'); S.hatch(g, 0.95, 0.9); S.poly(g, 0.7, 1); }
      for (let i = 0; i < 18; i++) { const x = -38 + i * 4.3, y = hill(x + 40) - 3 - (i % 3); S.line([[x, y], [x + 1.6, y - 1.4]], 0.3, 0.7); } }, [100, 30], { bias: 50 });
    const mill = (x, z, sc, ang) => { const y = hill(x) - 2.6 - (z - 30) * 0.05;
      M.box(x - 2 * sc, x + 2 * sc, y + 3 * sc, y + 9 * sc, z - 2 * sc, z + 2 * sc, { front: (D, w) => { D.dark([[w * 0.35, 0], [w * 0.65, 0], [w * 0.65, w * 0.6], [w * 0.35, w * 0.6]], 0.85); D.courses(0.4, 6 * sc, 0.6 * sc, 0.18); } });
      M.roofX(x - 2.3 * sc, x + 2.3 * sc, y + 9 * sc, 2.4 * sc, z - 2.3 * sc, z + 2.3 * sc);
      M.sprite([x, y, z - 2.1 * sc], S => { S.line([[-1.5 * sc, 0], [0, 3 * sc], [1.5 * sc, 0]], 0.75, 1.1); S.line([[0, 3 * sc], [0, 0]], 0.6, 1); S.line([[-2.2 * sc, 2.5 * sc], [-0.2 * sc, 4.2 * sc]], 0.6, 1); }, [3 * sc, 3 * sc]);
      M.sprite([x, y + 7.6 * sc, z - 2.4 * sc], S => { for (let i = 0; i < 4; i++) { const t = ang + i * PI / 2, L = 9 * sc, c = Math.cos(t), s2 = Math.sin(t), n = [-s2 * 1.3 * sc, c * 1.3 * sc], m = [c * 2 * sc, s2 * 2 * sc], e = [c * L, s2 * L];
          S.line([[0, 0], e], 0.85, 1.3); const sail = [m, e, [e[0] + n[0], e[1] + n[1]], [m[0] + n[0], m[1] + n[1]]]; S.knock(sail); S.poly(sail, 0.6, 0.8); S.hatch(sail, 0.4, 0.5);
          for (let j = 1; j < 5; j++) { const q = [m[0] + (e[0] - m[0]) * j / 5, m[1] + (e[1] - m[1]) * j / 5]; S.line([q, [q[0] + n[0], q[1] + n[1]]], 0.4, 0.6); } }
        S.poly(Array.from({ length: 6 }, (_, i) => [Math.cos(i) * 0.4 * sc, Math.sin(i) * 0.4 * sc]), 0.8, 1); }, [18 * sc, 18 * sc]); };
    mill(36, 26, 1.6, 0.5); mill(58, 32, 1.25, 1.1); mill(16, 36, 1, 0.2);
    for (const [x, z] of [[24, 24], [64, 28]]) M.sprite([x, hill(x) - 2.5, z], tree(7), [4, 7]);
  } };
})();
