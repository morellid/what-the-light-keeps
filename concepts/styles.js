'use strict';
// Five renderers for the same scene. Each takes a 2D context already scaled to 960x540 units.
const STYLES = {};

// 1. PIXEL ART: paint small with a soft brush, then quantise to a 16-colour palette with ordered dithering.
STYLES.pixel = { name: 'Pixel art', blurb: 'Low resolution, 16-colour palette, dithered gaslight. Readable and cheap to animate; the period lives in the silhouettes (mansards, top hats, gas lamps).', draw(g, cw, ch) {
  const s = 4, lw = W / s, lh = H / s, c = document.createElement('canvas'); c.width = lw; c.height = lh;
  const q = c.getContext('2d'); q.scale(1 / s, 1 / s);
  const P = { far: '#2b2d55', stone: '#5b5470', roof: '#3a3c5c', line: '#25213a', window: '#1c1a2e', lit: '#ffcf6b', shop: '#2a2236', awningred: '#9c3a3a', awninggreen: '#2f6b55', quay: '#4a4458', water: '#1d2a4d', iron: '#141224', light: '#fff1b8', wood: '#6b4a32', figure: '#141224', player: '#7a4a32', scarf: '#d8433c', brass: '#e0b050' };
  const sky = q.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, '#0e1030'); sky.addColorStop(0.7, '#2d2f63'); sky.addColorStop(1, '#5a4a74');
  q.fillStyle = sky; q.fillRect(0, 0, W, H);
  const [mx, my, mr] = SCENE.moon; q.fillStyle = '#f2e6c0'; q.beginPath(); q.arc(mx, my, mr, 0, 7); q.fill();
  for (const it of SCENE.items) {
    if (it.kind === 'line') { q.strokeStyle = P.line; q.lineWidth = it.w * 1.5; path(q, it.pts, false); q.stroke(); continue; }
    q.fillStyle = it.kind === 'window' ? (it.lit ? P.lit : P.window) : it.kind === 'awning' ? P['awning' + it.hue] : P[it.kind]; path(q, it.pts); q.fill();
  }
  q.globalCompositeOperation = 'lighter';
  for (const [x, y, rr, a] of SCENE.lights) { const gr = q.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,190,90,${0.22 * a})`); gr.addColorStop(1, 'rgba(255,190,90,0)'); q.fillStyle = gr; q.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  q.globalCompositeOperation = 'source-over';
  // reflections in the canal
  q.globalAlpha = 0.5; q.fillStyle = '#ffcf6b'; for (let i = 0; i < 6; i++) q.fillRect(470 + (i % 2) * 6, GROUND + 44 + i * 14, 16, 4); q.globalAlpha = 1;
  const pal = ['#0e1030', '#141224', '#1d2a4d', '#2b2d55', '#3a3c5c', '#5a4a74', '#5b5470', '#4a4458', '#7a4a32', '#6b4a32', '#9c3a3a', '#2f6b55', '#d8433c', '#e0b050', '#ffcf6b', '#fff1b8', '#f2e6c0'].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const im = q.getImageData(0, 0, lw, lh), d = im.data, bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
    const i = (y * lw + x) * 4, t = (bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 26;
    let best = 0, bd = 1e9;
    for (let k = 0; k < pal.length; k++) { const dr = d[i] + t - pal[k][0], dg = d[i + 1] + t - pal[k][1], db = d[i + 2] + t - pal[k][2], dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (dd < bd) { bd = dd; best = k; } }
    d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2];
  }
  q.putImageData(im, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, W, H);
} };

// 2. WATERCOLOUR: pen and wash. Wobbly layered washes, darker pooled edges, sepia ink, paper grain.
STYLES.watercolour = { name: 'Watercolour and ink', blurb: 'Pen-and-wash sketchbook, like a painter\u2019s notes from the quays. Warm, emotional, suits the father/son story; light blooms soak into the paper.', draw(g) {
  const r = rng(3);
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, W, H);
  const wash = (pts, col, alpha, layers = 3, amt = 6) => {
    g.save(); g.globalCompositeOperation = 'multiply';
    for (let l = 0; l < layers; l++) { const p = wobble(pts, amt, r); g.globalAlpha = alpha; g.fillStyle = col; path(g, p); g.fill(); g.globalAlpha = alpha * 0.9; g.strokeStyle = col; g.lineWidth = 1.6; g.stroke(); }
    g.restore();
  };
  // sky: wet-into-wet blotches
  g.save(); g.globalCompositeOperation = 'multiply'; g.filter = 'blur(18px)';
  g.globalAlpha = 0.55; g.fillStyle = '#4a5a8c'; g.fillRect(-40, -40, W + 80, GROUND - 60);
  for (let i = 0; i < 18; i++) { g.globalAlpha = 0.3; g.fillStyle = i % 3 ? '#3e4f86' : '#7a5f92'; g.beginPath(); g.ellipse(r() * W, r() * 260, 160 + r() * 140, 70 + r() * 60, 0, 0, 7); g.fill(); }
  g.restore();
  const [mx, my, mr] = SCENE.moon; g.save(); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(3px)'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.globalAlpha = 0.85; g.fill(); g.restore();
  g.save(); g.fillStyle = 'rgba(239,230,210,0.9)'; g.beginPath(); g.arc(mx, my, mr - 2, 0, 7); g.fill(); g.restore();
  const C = { far: ['#6f78a0', 0.35], stone: ['#c9b48f', 0.4], roof: ['#6b7591', 0.45], shop: ['#5a4a56', 0.4], quay: ['#7d7268', 0.55], water: ['#3f5f8c', 0.4], wood: ['#8a5a36', 0.5], iron: ['#2d2a33', 0.7], figure: ['#2d2a3a', 0.65], player: ['#8c5534', 0.6], scarf: ['#c2392f', 0.7], brass: ['#c9962f', 0.6] };
  for (const it of SCENE.items) {
    if (it.kind === 'line' || it.kind === 'light') continue;
    if (it.kind === 'window') { if (it.lit) wash(it.pts, '#f0b453', 0.5, 2, 3); else wash(it.pts, '#3d3a52', 0.45, 2, 3); continue; }
    if (it.kind === 'awning') { wash(it.pts, it.hue === 'red' ? '#b8483e' : '#3f7a62', 0.45, 2, 4); continue; }
    const [col, a] = C[it.kind]; wash(it.pts, col, a, it.kind === 'far' ? 2 : 3, it.depth ? 4 : 8);
  }
  // light: lift the paint, then a warm bloom
  for (const [x, y, rr, a] of SCENE.lights) {
    g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(6px)';
    const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); g.restore();
  }
  for (const it of SCENE.items) if (it.kind === 'light') wash(it.pts, '#f6c25e', 0.7, 2, 2);
  // reflections: vertical dragged strokes
  g.save(); g.globalCompositeOperation = 'multiply'; g.strokeStyle = '#d39a45'; g.lineWidth = 5; g.globalAlpha = 0.35;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(468 + r() * 24, GROUND + 44 + i * 10); g.lineTo(478 + r() * 24, GROUND + 50 + i * 10); g.stroke(); }
  g.restore();
  // sepia ink: loose, broken outlines on the near things and the building edges
  g.save(); g.strokeStyle = '#3b2a20'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const it of SCENE.items) {
    if (it.kind === 'far' || it.kind === 'water') continue;
    g.globalAlpha = it.kind === 'window' ? 0.45 : 0.75; g.lineWidth = it.kind === 'line' ? 1.2 : it.depth ? 1.3 : 1;
    const p = wobble(it.pts, 1.6, r); path(g, p, it.kind !== 'line');
    g.setLineDash(it.kind === 'stone' ? [40 + r() * 60, 6 + r() * 14] : []); g.stroke();
    if (it.balcony) { g.setLineDash([]); g.globalAlpha = 0.5; for (let x = it.pts[0][0]; x < it.pts[1][0]; x += 5) { g.beginPath(); g.moveTo(x, it.pts[0][1]); g.lineTo(x + 0.5, it.pts[0][1] - 7); g.stroke(); } }
  }
  g.restore();
  // paper grain
  const n = document.createElement('canvas'); n.width = 240; n.height = 135; const nq = n.getContext('2d'), nd = nq.createImageData(240, 135);
  for (let i = 0; i < nd.data.length; i += 4) { const v = 200 + r() * 55; nd.data[i] = v; nd.data[i + 1] = v * 0.97; nd.data[i + 2] = v * 0.9; nd.data[i + 3] = 255; }
  nq.putImageData(nd, 0, 0); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35; g.drawImage(n, 0, 0, W, H); g.restore();
} };

// 3. ETCHING: hatching on cream paper, like the engraved views in 19th-century illustrated papers.
STYLES.etching = { name: 'Etching / engraving', blurb: 'Line engraving, as in the illustrated papers of the period. Very evocative and fits the photographic theme; light is simply the paper left blank, which matches the game\u2019s light/dark rule.', draw(g) {
  const r = rng(11), ink = '#1b1712';
  g.fillStyle = '#f1e8d4'; g.fillRect(0, 0, W, H);
  const hatch = (pts, tone, ang, cross) => {
    if (tone < 0.12) return;
    const [x0, y0, x1, y1] = bbox(pts); const sp = 2.2 + (1 - tone) * 9;
    g.save(); path(g, pts); g.clip(); g.strokeStyle = ink; g.lineWidth = 0.55 + tone * 0.6;
    const a = ang, ca = Math.cos(a), sa = Math.sin(a), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
    g.beginPath(); for (let t = -L; t <= L; t += sp) { const j = (r() - 0.5) * 0.6; g.moveTo(cx + ca * -L - sa * (t + j), cy + sa * -L + ca * (t + j)); g.lineTo(cx + ca * L - sa * (t + j), cy + sa * L + ca * (t + j)); } g.stroke();
    if (cross && tone > 0.7) hatch.call(null, pts, (tone - 0.45) * 1.4, ang + Math.PI / 2.4, false);
    g.restore();
  };
  // sky: horizontal ruled lines, denser at the top, open around the moon
  const [mx, my, mr] = SCENE.moon;
  g.save(); g.strokeStyle = ink; g.lineWidth = 0.6;
  for (let y = 4; y < GROUND; y += 2.6 + y / 38) { g.beginPath(); for (let x = 0; x <= W; x += 8) { const d = Math.hypot(x - mx, y - my); const skip = d < mr + 6 + (y > 200 ? 0 : 30 * Math.max(0, 1 - d / 160)); if (skip) { g.stroke(); g.beginPath(); continue; } g.lineTo(x, y + (r() - 0.5) * 0.4); } g.stroke(); }
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 0.8; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.stroke();
  const ang = { far: 0, stone: Math.PI / 2, roof: -0.5, shop: Math.PI / 2, quay: 0, water: 0, iron: 0.8, wood: 0.3, figure: 1.2, player: 1.0, scarf: 0.6, brass: 0.5, awning: -0.9, window: Math.PI / 2 };
  for (const it of SCENE.items) {
    if (it.kind === 'line') { g.strokeStyle = ink; g.lineWidth = it.w * 0.6; path(g, it.pts, false); g.stroke(); if (it.balcony) { g.lineWidth = 0.6; for (let x = it.pts[0][0]; x < it.pts[1][0]; x += 4) { g.beginPath(); g.moveTo(x, it.pts[0][1]); g.lineTo(x, it.pts[0][1] - 7); g.stroke(); } } continue; }
    if (it.kind === 'light' || (it.kind === 'window' && it.lit)) { g.strokeStyle = ink; g.lineWidth = 0.8; path(g, it.pts); g.stroke(); continue; }
    const tone = it.kind === 'window' ? 0.85 : it.kind === 'scarf' ? 0.35 : it.kind === 'stone' ? 0.22 : it.kind === 'quay' ? 0.4 : it.kind === 'roof' ? 0.6 : it.tone;
    hatch(it.pts, tone, ang[it.kind] || 0, true);
    if (it.kind !== 'far') { g.strokeStyle = ink; g.lineWidth = it.depth ? 1.1 : 0.7; path(g, it.pts); g.stroke(); }
  }
  // light: blank paper with radiating strokes around each lamp, and a reflection of broken lines
  for (const [x, y, rr, a] of SCENE.lights) if (a >= 1) {
    g.save(); g.fillStyle = '#f1e8d4'; g.globalAlpha = 0.85; g.beginPath(); g.arc(x, y, rr * 0.35, 0, 7); g.fill(); g.restore();
    g.strokeStyle = ink; g.lineWidth = 0.5; for (let k = 0; k < 28; k++) { const a2 = k / 28 * Math.PI * 2, r0 = rr * 0.38, r1 = rr * (0.48 + r() * 0.12); g.beginPath(); g.moveTo(x + Math.cos(a2) * r0, y + Math.sin(a2) * r0); g.lineTo(x + Math.cos(a2) * r1, y + Math.sin(a2) * r1); g.stroke(); }
  }
  g.save(); g.fillStyle = '#f1e8d4'; for (let i = 0; i < 7; i++) g.fillRect(466 + r() * 10, GROUND + 46 + i * 11, 22 - i * 2, 3); g.restore();
  g.strokeStyle = ink; g.lineWidth = 1.5; g.strokeRect(10, 10, W - 20, H - 20); g.lineWidth = 0.6; g.strokeRect(16, 16, W - 32, H - 32);
} };

// 4. LITHOGRAPH POSTER: flat colour, thick outlines, Belle Epoque poster palette and lettering.
STYLES.poster = { name: 'Lithograph poster', blurb: 'Flat colour and bold outlines, after the Belle \u00c9poque posters of the 1890s. Striking and very readable; less intimate, and it pulls the setting later than 1839.', draw(g) {
  const P = { sky: '#20355a', far: '#3a5578', stone: '#e3cf9f', roof: '#55708e', shop: '#3d2c3a', quay: '#b79c74', water: '#1f4a63', iron: '#1c1724', wood: '#a0562e', figure: '#1c1724', player: '#8d4a2a', scarf: '#d63a2c', brass: '#f0b232', light: '#ffe08a', winLit: '#f6b23e', winDark: '#2a2440', red: '#c8402f', green: '#2f7a5c' };
  g.fillStyle = P.sky; g.fillRect(0, 0, W, H);
  const [mx, my, mr] = SCENE.moon; g.fillStyle = '#f3dfa4'; g.beginPath(); g.arc(mx, my, mr * 2.2, 0, 7); g.fill();
  g.strokeStyle = '#f3dfa4'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.globalAlpha = 0.5 / k; g.beginPath(); g.arc(mx, my, mr * 2.2 + k * 16, 0, 7); g.stroke(); } g.globalAlpha = 1;
  for (const it of SCENE.items) {
    if (it.kind === 'line') { g.strokeStyle = '#1c1724'; g.lineWidth = it.w * 1.2; path(g, it.pts, false); g.stroke(); continue; }
    g.fillStyle = it.kind === 'window' ? (it.lit ? P.winLit : P.winDark) : it.kind === 'awning' ? P[it.hue] : P[it.kind];
    path(g, it.pts); g.fill();
    if (it.kind !== 'window' && it.kind !== 'far') { g.strokeStyle = '#1c1724'; g.lineWidth = it.depth ? 3 : 2.2; g.lineJoin = 'round'; g.stroke(); }
  }
  // stylised light: concentric bands, no gradients
  for (const [x, y, rr, a] of SCENE.lights) if (a >= 1) { for (let k = 3; k >= 1; k--) { g.globalAlpha = 0.18; g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(x, y, rr * k / 4, 0, 7); g.fill(); } g.globalAlpha = 1; }
  for (const it of SCENE.items) if (it.kind === 'light') { g.fillStyle = P.light; path(g, it.pts); g.fill(); g.strokeStyle = '#1c1724'; g.lineWidth = 2.5; g.stroke(); }
  g.fillStyle = '#f6b23e'; for (let i = 0; i < 5; i++) g.fillRect(468, GROUND + 50 + i * 15, 24 - i * 3, 5);
  // lettering band
  g.fillStyle = '#efe0bd'; g.fillRect(0, 0, W, 64); g.fillStyle = '#1c1724'; g.fillRect(0, 64, W, 4);
  g.fillStyle = '#c8402f'; g.font = '700 44px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.fillText('LONG EXPOSURE', W / 2, 46);
  g.fillStyle = '#1c1724'; g.font = 'italic 600 18px "Cormorant Garamond", Georgia, serif'; g.fillText('Paris', 110, 40); g.fillText('ce que la plaque garde, est', W - 160, 40); g.textAlign = 'left';
  g.strokeStyle = '#1c1724'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
} };

// 5. SHADOW THEATRE: black paper cut-outs against a lit backdrop, after the Chat Noir shadow plays (1880s).
STYLES.shadow = { name: 'Shadow theatre', blurb: 'Black cut-outs against a glowing backdrop, after the Chat Noir shadow plays of 1880s Montmartre. The strongest fit for the mechanic: everything is silhouette, only light has colour.', draw(g) {
  const sky = g.createLinearGradient(0, 0, 0, GROUND + 40); sky.addColorStop(0, '#0d1a3a'); sky.addColorStop(0.55, '#2c4a7a'); sky.addColorStop(0.85, '#c7764a'); sky.addColorStop(1, '#e8b26a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const [mx, my, mr] = SCENE.moon; const mg = g.createRadialGradient(mx, my, mr, mx, my, mr * 4); mg.addColorStop(0, 'rgba(255,240,200,0.35)'); mg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = mg; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
  g.fillStyle = '#fbf1d6'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  const r = rng(5);
  const cut = (it) => {
    g.fillStyle = it.kind === 'far' ? '#1c2a4a' : it.kind === 'water' ? '#0f1426' : '#08070c';
    if (it.kind === 'stone' || it.kind === 'roof' || it.kind === 'shop' || it.kind === 'awning') g.fillStyle = it.kind === 'stone' ? '#1b2747' : '#162039';
    path(g, it.kind === 'far' ? it.pts : wobble(it.pts, 0.8, r)); g.fill();
  };
  for (const it of SCENE.items) {
    if (it.kind === 'light' || (it.depth === 1 && it.kind !== 'water')) continue;
    if (it.kind === 'window') { if (it.lit) { g.fillStyle = '#ffc45c'; path(g, it.pts); g.fill(); } continue; }
    if (it.kind === 'line') { if (!it.balcony) continue; g.strokeStyle = '#0f1729'; g.lineWidth = 1; for (let x = it.pts[0][0]; x < it.pts[1][0]; x += 6) { g.beginPath(); g.moveTo(x, it.pts[0][1]); g.lineTo(x, it.pts[0][1] - 6); g.stroke(); } continue; }
    g.fillStyle = it.kind === 'far' ? '#1c2a4a' : it.kind === 'water' ? '#0f1426' : '#08070c';
    if (it.kind === 'stone' || it.kind === 'roof' || it.kind === 'shop' || it.kind === 'awning') g.fillStyle = it.kind === 'stone' ? '#1b2747' : '#162039';
    path(g, it.kind === 'far' ? it.pts : wobble(it.pts, 0.8, r)); g.fill();
  }
  // windows were cut out before the facade was drawn: redraw lit ones on top
  for (const it of SCENE.items) if (it.kind === 'window' && it.lit) { g.fillStyle = it.shop ? '#ffb347' : '#ffc45c'; path(g, it.pts); g.fill(); g.fillStyle = '#162039'; const [x0, y0, x1, y1] = bbox(it.pts); g.fillRect((x0 + x1) / 2 - 0.8, y0, 1.6, y1 - y0); g.fillRect(x0, (y0 + y1) / 2 - 0.8, x1 - x0, 1.6); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y, rr, a] of SCENE.lights) { const gr = g.createRadialGradient(x, y, 0, x, y, rr * 1.1); gr.addColorStop(0, `rgba(255,180,90,${0.5 * a})`); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(x - rr * 1.1, y - rr * 1.1, rr * 2.2, rr * 2.2); }
  g.restore();
  for (const it of SCENE.items) if (it.depth === 1 && it.kind !== 'water' && it.kind !== 'light' && it.kind !== 'line') cut(it);   // the near cut-outs, crisp in front of every glow
  for (const it of SCENE.items) if (it.kind === 'light') { g.fillStyle = '#fff0c4'; path(g, it.pts); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,190,110,0.5)'; for (let i = 0; i < 7; i++) g.fillRect(466 + r() * 8, GROUND + 46 + i * 11, 26 - i * 3, 2); g.restore();
  // the scarf is the only other colour: the player is the one thing that is not a shadow
  for (const it of SCENE.items) if (it.kind === 'scarf') { g.fillStyle = '#c8392f'; path(g, it.pts); g.fill(); }
  // proscenium: curtain edge and footlight vignette
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.fillStyle = '#3a0f14'; g.fillRect(0, 0, W, 14); for (let x = 0; x < W; x += 40) { g.beginPath(); g.arc(x + 20, 14, 20, 0, Math.PI); g.fill(); }
} };

// 6. NOCTURNE: Japonisme flat shapes (Hiroshige's night prints) with Impressionist light (Caillebotte's wet
// pavements, Monet's broken reflections). Flat woodblock colour, gradated sky, rain, light as dabs of paint.
STYLES.nocturne = { name: 'Nocturne (Japonisme and Impressionist light)', blurb: 'Flat woodblock shapes and a gradated indigo sky, after the Japanese prints Paris fell for in the 1870s; light painted in broken dabs, as Caillebotte and Monet painted wet streets. Silhouettes stay crisp for play; only light is loose.', draw(g) {
  const r = rng(21);
  // bokashi sky: a deep indigo band fading down to a pale grey-blue horizon
  const sky = g.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, '#16224a'); sky.addColorStop(0.28, '#2b3f6e'); sky.addColorStop(0.75, '#7f8fa8'); sky.addColorStop(1, '#a9a7a0');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const [mx, my, mr] = SCENE.moon; g.fillStyle = '#efe4c4'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.fillStyle = 'rgba(22,34,74,0.55)'; g.beginPath(); g.ellipse(mx - 20, my + 6, 120, 9, -0.05, 0, 7); g.fill();   // a cloud bar across the moon
  const P = { far: '#5e6c88', stone: '#6c6870', roof: '#3c4862', shop: '#3a3442', quay: '#454753', water: '#22305a', iron: '#1c2032', wood: '#6a4630', figure: '#1c2032', player: '#5a3a2c', scarf: '#c43a2e', brass: '#d6a548', light: '#ffe6a6', winDark: '#363b52', winLit: '#e8b05a', red: '#9e4a3c', green: '#4f6e5a' };
  // flat shapes with a slight misregistration, like a print pulled from several blocks
  for (const it of SCENE.items) {
    if (it.kind === 'line') { g.strokeStyle = 'rgba(28,32,50,0.8)'; g.lineWidth = it.w * 0.8; path(g, it.pts, false); g.stroke(); if (it.balcony) { g.lineWidth = 0.8; for (let x = it.pts[0][0]; x < it.pts[1][0]; x += 5) { g.beginPath(); g.moveTo(x, it.pts[0][1]); g.lineTo(x, it.pts[0][1] - 7); g.stroke(); } } continue; }
    if (it.kind === 'light') continue;
    const col = it.kind === 'window' ? (it.lit ? P.winLit : P.winDark) : it.kind === 'awning' ? P[it.hue] : P[it.kind];
    g.fillStyle = col; g.save(); g.translate((r() - 0.5) * 1.4, (r() - 0.5) * 1.4); path(g, it.pts); g.fill(); g.restore();
    if (it.kind === 'stone') {       // a darker block for the shadow side of each building
      const [x0, y0, x1, y1] = bbox(it.pts); g.fillStyle = 'rgba(40,44,70,0.28)'; g.fillRect(x1 - (x1 - x0) * 0.18, y0, (x1 - x0) * 0.18, y1 - y0);
    }
  }
  // Impressionist light: halo of short dabs around each source, and long broken reflections on the wet quay and water
  const dab = (x, y, len, ang, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke(); };
  g.save(); g.lineCap = 'round';
  const warm = ['rgba(255,214,130,0.55)', 'rgba(240,160,80,0.45)', 'rgba(255,236,180,0.6)', 'rgba(210,120,70,0.35)'];
  for (const [x, y, rr, a] of SCENE.lights) {
    g.save(); g.globalCompositeOperation = 'screen';
    const gl = g.createRadialGradient(x, y, 0, x, y, rr); gl.addColorStop(0, `rgba(255,200,120,${0.38 * a})`); gl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); g.restore();
    const n = a >= 1 ? 34 : 0;
    for (let i = 0; i < n; i++) { const t = r() * Math.PI * 2, d = (0.15 + Math.sqrt(r()) * 0.3) * rr; dab(x + Math.cos(t) * d, y + Math.sin(t) * d, 3 + r() * 5, r() * 0.6 - 0.3, warm[i % 4], 2 + r() * 2); }
    if (a >= 1) for (let i = 0; i < 46; i++) {   // reflection: a column of horizontal strokes below the light, widening downward
      const yy = GROUND + 6 + r() * (H - GROUND - 10), spread = 6 + (yy - GROUND) * 0.18;
      dab(x - spread / 2 + r() * spread, yy, 6 + r() * 12, 0, warm[i % 4], 2 + r() * 1.5);
    }
  }
  for (let i = 0; i < 90; i++) { const yy = GROUND + 14 + r() * (H - GROUND - 14); dab(372 + r() * 200, yy, 8 + r() * 18, 0, r() < 0.5 ? 'rgba(110,130,180,0.5)' : 'rgba(40,56,100,0.6)', 2); }
  g.restore();
  for (const it of SCENE.items) if (it.kind === 'light') { g.fillStyle = P.light; path(g, it.pts); g.fill(); }
  // Hiroshige rain: long fine slanted lines over everything
  g.save(); g.strokeStyle = 'rgba(30,36,60,0.32)'; g.lineWidth = 0.8;
  for (let i = 0; i < 520; i++) { const x = r() * (W + 200) - 100, y = r() * H, L = 40 + r() * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.18, y + L); g.stroke(); }
  g.restore();
  // woodgrain: long horizontal streaks of paper and block texture
  const n = document.createElement('canvas'); n.width = 60; n.height = 270; const nq = n.getContext('2d'), nd = nq.createImageData(60, 270);
  for (let y = 0; y < 270; y++) { const row = 225 + r() * 30; for (let x = 0; x < 60; x++) { const i = (y * 60 + x) * 4, v = row + (r() - 0.5) * 14; nd.data[i] = v; nd.data[i + 1] = v * 0.98; nd.data[i + 2] = v * 0.93; nd.data[i + 3] = 255; } }
  nq.putImageData(nd, 0, 0); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; g.imageSmoothingEnabled = true; g.drawImage(n, 0, 0, W, H); g.restore();
  // cartouche, as on a print
  g.fillStyle = '#e9dcc0'; g.fillRect(40, 34, 34, 150); g.strokeStyle = '#7a2e24'; g.lineWidth = 2; g.strokeRect(40, 34, 34, 150);
  g.save(); g.translate(57, 109); g.rotate(Math.PI / 2); g.fillStyle = '#7a2e24'; g.font = 'italic 600 17px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.fillText('Quai, la nuit', 0, 6); g.restore();
  g.fillStyle = '#b8402f'; g.fillRect(44, 192, 26, 26); g.fillStyle = '#e9dcc0'; g.font = '700 15px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.fillText('A', 57, 211); g.textAlign = 'left';
} };
