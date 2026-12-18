// One night scene on a Paris quay, described once as shapes, then painted by five renderers.
// Nothing here is game code: it is an art-direction test (concepts/index.html).
'use strict';
const W = 960, H = 540, GROUND = 400;

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// kind decides how each style paints it; tone 0 = brightest, 1 = darkest; depth 0 = far, 1 = near
function buildScene() {
  const r = rng(7), items = [], lights = [];
  const add = (kind, pts, tone, depth, extra) => items.push(Object.assign({ kind, pts, tone, depth }, extra || {}));
  // far skyline: dome, spire, and the new tower on the Champ de Mars (raised to show above the roofs)
  const up = p => p.map(([x, y]) => [x, y - 70]);
  add('far', up([[0, 300], [60, 290], [60, 260], [140, 262], [150, 240], [170, 236], [190, 240], [200, 262], [330, 268], [340, 300]]), 0.55, 0);
  add('far', up([[600, 300], [610, 250], [640, 250], [648, 222], [652, 160], [656, 222], [664, 250], [700, 255], [720, 300]]), 0.55, 0);
  add('far', up([[835, 300], [852, 220], [862, 150], [866, 90], [868, 60], [870, 90], [874, 150], [884, 220], [901, 300], [889, 300], [876, 250], [860, 250], [847, 300]]), 0.6, 0);
  add('far', up([[690, 300], [740, 282], [780, 286], [830, 300]]), 0.55, 0);
  // Haussmann blocks: stone, mansard roof, dormers, chimneys, balconies, shop awnings
  const blocks = [[-20, 175, 185], [155, 165, 215], [320, 190, 175], [510, 175, 205], [685, 160, 185], [845, 140, 220]];
  for (const [bx, bw, bh] of blocks) {
    const top = GROUND - bh;
    add('stone', R(bx, top, bw, bh), 0.45 + r() * 0.1, 0.5);
    add('roof', [[bx + 4, top], [bx + bw - 4, top], [bx + bw - 22, top - 44], [bx + 22, top - 44]], 0.75, 0.5);
    for (let c = 0; c < 2 + (r() * 2 | 0); c++) { const cx = bx + 30 + r() * (bw - 60); add('roof', R(cx, top - 62, 14, 22), 0.8, 0.5); }
    add('line', [[bx, top + 2], [bx + bw, top + 2]], 0.8, 0.5, { w: 3 });
    const cols = Math.max(3, Math.floor(bw / 36)), gap = bw / cols;
    for (let c = 0; c < cols; c++) {               // dormers in the roof
      const dx = bx + gap * c + gap / 2 - 7;
      if (dx > bx + 22 && dx < bx + bw - 36) { const lit = r() < 0.3; add('window', R(dx, top - 34, 14, 20), lit ? 0.05 : 0.9, 0.5, { lit }); if (lit) lights.push([dx + 7, top - 24, 26, 0.5]); }
    }
    const floors = Math.floor((bh - 70) / 46);
    for (let f = 0; f < floors; f++) {
      const wy = top + 16 + f * 46;
      if (f === 1 || f === floors - 1) add('line', [[bx + 6, wy + 34], [bx + bw - 6, wy + 34]], 0.85, 0.5, { w: 2, balcony: true });
      for (let c = 0; c < cols; c++) {
        const wx = bx + gap * c + gap / 2 - 8, lit = r() < 0.28;
        add('window', R(wx, wy, 16, 30), lit ? 0.05 : 0.9, 0.5, { lit });
        if (lit) lights.push([wx + 8, wy + 15, 34, 0.6]);
      }
    }
    // shopfront with striped awning
    add('shop', R(bx + 10, GROUND - 52, bw - 20, 52), 0.85, 0.5);
    const lit = r() < 0.6; add('window', R(bx + 22, GROUND - 40, bw - 44, 30), lit ? 0.1 : 0.9, 0.5, { lit, shop: true });
    if (lit) lights.push([bx + bw / 2, GROUND - 26, 70, 0.7]);
    add('awning', [[bx + 14, GROUND - 62], [bx + bw - 14, GROUND - 62], [bx + bw - 4, GROUND - 46], [bx + 4, GROUND - 46]], 0.5, 0.5, { hue: r() < 0.5 ? 'red' : 'green' });
  }
  // the quay, the canal, the iron footbridge railing
  add('quay', [[0, GROUND], [372, GROUND], [372, H], [0, H]], 0.6, 1);
  add('quay', [[588, GROUND], [W, GROUND], [W, H], [588, H]], 0.6, 1);
  add('water', [[372, GROUND + 12], [588, GROUND + 12], [588, H], [372, H]], 0.8, 1);
  add('line', [[0, GROUND], [372, GROUND]], 0.9, 1, { w: 3, edge: true });
  add('line', [[588, GROUND], [W, GROUND]], 0.9, 1, { w: 3, edge: true });
  // gas lamps
  for (const lx of [110, 760]) {
    add('iron', [[lx - 3, GROUND], [lx + 3, GROUND], [lx + 2, GROUND - 120], [lx - 2, GROUND - 120]], 0.95, 1);
    add('iron', R(lx - 10, GROUND - 6, 20, 6), 0.95, 1);
    add('light', [[lx - 9, GROUND - 146], [lx + 9, GROUND - 146], [lx + 6, GROUND - 122], [lx - 6, GROUND - 122]], 0, 1);
    add('iron', [[lx - 12, GROUND - 146], [lx + 12, GROUND - 146], [lx, GROUND - 158]], 0.95, 1);
    lights.push([lx, GROUND - 134, 120, 1]);
  }
  // the ferry with its lantern (the game's light object)
  add('wood', [[420, GROUND + 22], [540, GROUND + 22], [528, GROUND + 40], [432, GROUND + 40]], 0.7, 1);
  add('iron', R(478, GROUND - 30, 4, 52), 0.95, 1);
  add('light', [[470, GROUND - 52], [490, GROUND - 52], [494, GROUND - 30], [466, GROUND - 30]], 0, 1, { ferry: true });
  lights.push([480, GROUND - 41, 110, 1]);
  // the watchman (top hat, long coat) and the player (scarf, box camera), drawn 1.5x so they read
  const n0 = items.length;
  const man = (x) => [[x - 13, GROUND], [x - 11, GROUND - 52], [x - 15, GROUND - 56], [x - 13, GROUND - 92], [x - 7, GROUND - 98], [x - 7, GROUND - 104], [x - 11, GROUND - 104], [x - 11, GROUND - 108], [x - 6, GROUND - 108], [x - 6, GROUND - 128], [x + 6, GROUND - 128], [x + 6, GROUND - 108], [x + 11, GROUND - 108], [x + 11, GROUND - 104], [x + 7, GROUND - 104], [x + 7, GROUND - 98], [x + 13, GROUND - 92], [x + 15, GROUND - 56], [x + 11, GROUND - 52], [x + 13, GROUND]];
  add('figure', man(650), 0.95, 1);
  add('iron', R(664, GROUND - 120, 3, 120), 0.95, 1);    // his pike
  const px = 300;
  add('player', [[px - 10, GROUND], [px - 9, GROUND - 40], [px - 12, GROUND - 70], [px - 6, GROUND - 78], [px - 6, GROUND - 90], [px + 6, GROUND - 90], [px + 6, GROUND - 78], [px + 12, GROUND - 70], [px + 9, GROUND - 40], [px + 10, GROUND]], 0.85, 1);
  add('player', [[px - 9, GROUND - 90], [px + 9, GROUND - 90], [px + 7, GROUND - 96], [px - 7, GROUND - 96]], 0.9, 1);   // cap
  add('scarf', [[px - 8, GROUND - 76], [px + 8, GROUND - 76], [px + 8, GROUND - 70], [px - 3, GROUND - 70], [px - 6, GROUND - 52], [px - 11, GROUND - 54]], 0.4, 1);
  add('wood', R(px + 8, GROUND - 66, 20, 16), 0.75, 1);   // the camera
  add('brass', [[px + 28, GROUND - 62], [px + 34, GROUND - 60], [px + 34, GROUND - 56], [px + 28, GROUND - 54]], 0.3, 1);
  for (let i = n0; i < items.length; i++) { const cx = items[i].pts[0][0] < 500 ? 300 : 650; items[i].pts = items[i].pts.map(([x, y]) => [cx + (x - cx) * 1.5, GROUND + (y - GROUND) * 1.5]); }
  return { items, lights, moon: [800, 92, 34] };
}

// ---------- helpers shared by the renderers ----------
function path(g, pts, close = true) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); }
function wobble(pts, amt, r) {   // subdivide and jitter, for hand-made edges
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
    for (let k = 0; k < n; k++) { const t = k / n; out.push([x0 + (x1 - x0) * t + (r() - 0.5) * amt, y0 + (y1 - y0) * t + (r() - 0.5) * amt]); }
  }
  return out;
}
function bbox(pts) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; }
const SCENE = buildScene();
