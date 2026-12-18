// Paris, 1839, as your father sketched it: one landmark behind each page of the notebook.
// Each landmark is drawn in its own units (x across, v UP from the ground at 0), by the
// stroke helpers of index.html (sLine, hatchIn, pathPts), so it boils with the rest of the page.
// Only things that stood in spring 1839: Notre-Dame without its spire (gone 1786, rebuilt 1859),
// Saint-Sulpice with one tower unfinished, the Luxor obelisk (1836), the Arc de Triomphe (1836).
(function (root) {
  const PI = Math.PI;
  const LANDMARKS = {
    'notre-dame': { w: 100, h: 76, place: 'Notre-Dame', draw(d) {
      const T = [[6, 0], [34, 0], [34, 72], [6, 72]], T2 = [[66, 0], [94, 0], [94, 72], [66, 72]];
      d.knock([[6, 0], [94, 0], [94, 72], [66, 72], [66, 52], [34, 52], [34, 72], [6, 72]]);
      d.poly(T); d.poly(T2); d.line([[34, 52], [66, 52]]); d.line([[34, 49], [66, 49]], 0.6);
      for (const u of [6, 94]) d.line([[u + (u < 50 ? 4 : -4), 0], [u + (u < 50 ? 4 : -4), 72]], 0.35);   // buttresses
      for (const [a, b] of [[6, 34], [66, 94]]) {
        for (let u = a + 1; u < b; u += 3) d.line([[u, 72], [u, 74.5], [u + 2, 74.5], [u + 2, 72]], 0.45);   // balustrade
        for (const o of [4, 15]) { const u0 = a + o, u1 = u0 + 9, p = [[u0, 40], [u0, 60], ...d.arc(u0 + 4.5, 60, 4.5, PI, 0, 6, 5), [u1, 40]];
          d.poly(p, 0.8); d.hatch(p, 1.3, 0.55); }
      }
      d.line([[6, 25], [94, 25]], 0.7); d.line([[6, 21], [94, 21]], 0.7);                     // gallery of kings
      for (let u = 8; u < 93; u += 2.6) d.line([[u, 21.5], [u, 24.5]], 0.35);
      d.poly(d.arc(50, 37, 9, 0, 2 * PI, 14), 0.9); d.poly(d.arc(50, 37, 3, 0, 2 * PI, 8), 0.6);   // rose
      for (let i = 0; i < 8; i++) { const t = i * PI / 4; d.line([[50 + Math.cos(t) * 3, 37 + Math.sin(t) * 3], [50 + Math.cos(t) * 9, 37 + Math.sin(t) * 9]], 0.4); }
      for (const [cu, r] of [[20, 7], [50, 9], [80, 7]]) { const p = [[cu - r, 0], [cu - r, 10], ...d.arc(cu, 10, r, PI, 0, 8, r * 1.1), [cu + r, 0]]; d.line(p); d.hatch(p, 1.4, 0.6); }
    } },
    'saint-jacques': { w: 44, h: 100, place: 'Tour Saint-Jacques', draw(d) {
      d.knock([[10, 0], [34, 0], [34, 86], [10, 86]]);
      d.rect(10, 0, 34, 86); d.line([[13.5, 0], [13.5, 86]], 0.5); d.line([[30.5, 0], [30.5, 86]], 0.5);
      for (const v of [28, 54, 76, 86]) d.line([[9, v], [35, v]], 0.7);
      for (const v0 of [32, 58]) { const p = [[16, v0], [28, v0], [28, v0 + 12], [22, v0 + 17], [16, v0 + 12]]; d.poly(p, 0.8); d.hatch(p, 1.1, 0.6); }
      for (const u of [10, 34, 13.5, 30.5]) d.line([[u - 1.2, 86], [u, 96], [u + 1.2, 86]], 0.8);      // pinnacles
      d.line([[22, 86], [22, 90]]); d.poly(d.arc(22, 92, 1.6, 0, 2 * PI, 6)); d.line([[22, 90], [20, 87]], 0.6); d.line([[22, 90], [24, 87.5]], 0.6);  // the saint on top
      for (let v = 4; v < 26; v += 4) d.line([[16, v], [28, v]], 0.25);
    } },
    'canal': { w: 100, h: 46, place: 'Canal Saint-Martin', draw(d) {
      d.line([[0, 7], [100, 7]], 0.6); for (let u = 4; u < 96; u += 7) d.line([[u, 4.5], [u + 3 + (u % 3), 4.5]], 0.3);
      d.line([[8, 0], [20, 22], [80, 22], [92, 0]]); d.line([[20, 26], [80, 26]], 0.8); d.line([[8, 4], [20, 26]], 0.7); d.line([[80, 26], [92, 4]], 0.7);
      for (let u = 22; u < 80; u += 3) d.line([[u, 22], [u, 26]], 0.35);
      d.line(d.arc(50, 4, 30, PI * 0.88, PI * 0.12, 12, 16), 0.9); d.line(d.arc(50, 4, 27, PI * 0.86, PI * 0.14, 12, 13.5), 0.5);
      for (let i = 1; i < 6; i++) { const u = 23 + i * 9; d.line([[u, 22], [u, 22 - 3 - Math.sin(i / 6 * PI) * 4]], 0.35); }
      for (const [u, r] of [[2, 11], [99, 13]]) d.tree(u, 0, r);
    } },
    'boulevard': { w: 100, h: 72, place: 'Boulevard du Temple', draw(d) {
      d.knock([[0, 0], [100, 0], [100, 58], [70, 58], [68, 52], [50, 63], [32, 52], [30, 56], [0, 56]]);
      d.rect(0, 0, 30, 56); d.wins(3, 27, 18, 50, 4, 4); for (let u = 2; u < 30; u += 7) { const p = [[u, 0], [u, 9], ...d.arc(u + 2.5, 9, 2.5, PI, 0, 5), [u + 5, 0]]; d.line(p, 0.7); d.hatch(p, 1.1, 0.5); }
      d.rect(32, 0, 68, 52); d.poly([[30, 52], [50, 63], [70, 52]]); d.line([[32, 46], [68, 46]], 0.7); d.cols(35, 65, 5, 6, 46);
      d.line([[30, 3], [70, 3]], 0.6); d.line([[29, 6], [71, 6]], 0.6);
      d.rect(70, 0, 100, 58); d.wins(73, 97, 16, 52, 4, 4); d.line([[70, 14], [100, 14]], 0.5);
      for (const [u, r] of [[18, 12], [84, 12]]) d.tree(u, 0, r);
      d.label(50, 48.5, 'THÉÂTRE');
    } },
    'pont-neuf': { w: 100, h: 56, place: 'Pont Neuf', draw(d) {
      d.line([[0, 4], [100, 4]], 0.5);
      d.line([[0, 20], [100, 20]]); d.line([[0, 24], [100, 24]], 0.8); for (let u = 1; u < 100; u += 2.4) d.line([[u, 20], [u, 24]], 0.25);
      for (const cu of [10, 30, 70, 90]) { const p = [[cu - 8, 0], [cu - 8, 8], ...d.arc(cu, 8, 8, PI, 0, 8, 9), [cu + 8, 0]]; d.line(p); d.hatch(p, 1.5, 0.5); }
      d.line([[38, 0], [38, 20]], 0.7); d.line([[62, 0], [62, 20]], 0.7);
      d.knock([[42, 24], [58, 24], [58, 54], [42, 54]]);
      d.rect(44, 24, 56, 33, 0.9); d.line([[43, 33], [57, 33]], 0.8);                          // pedestal
      const horse = [[42.5, 40], [44, 43], [52, 43.5], [55, 46], [57, 49], [58.5, 48], [57, 44], [55, 41], [53, 39.5], [45, 39.5]];
      d.poly(horse); d.hatch(horse, 1.0, 0.35);
      for (const [a, b] of [[45, 33], [47, 33.5], [53, 33], [55, 35]]) d.line([[a, 40], [b, b === 35 ? 37 : 33.3]], 0.9);   // legs
      d.line([[42.5, 40], [41, 36]], 0.6);                                                            // tail
      d.poly([[48, 43], [50.5, 43], [50.5, 49], [48.5, 49]], 0.9); d.poly(d.arc(49.5, 50.5, 1.3, 0, 2 * PI, 6)); d.line([[50.5, 47], [53, 46]], 0.7);  // King Henri
    } },
    'hotel-de-ville': { w: 100, h: 66, place: 'Hôtel de Ville', draw(d) {
      d.knock([[0, 0], [100, 0], [100, 52], [82, 52], [82, 44], [58, 44], [58, 62], [42, 62], [42, 44], [18, 44], [18, 52], [0, 52]]);
      d.rect(0, 0, 100, 36); d.line([[0, 18], [100, 18]], 0.5);
      d.poly([[0, 36], [3, 52], [15, 52], [18, 36]]); d.poly([[82, 36], [85, 52], [97, 52], [100, 36]]); d.line([[18, 36], [22, 44], [78, 44], [82, 36]], 0.8);
      d.rect(42, 36, 58, 50); d.poly(d.arc(50, 44, 3.5, 0, 2 * PI, 10)); d.line([[50, 44], [50, 46.5]], 0.6); d.line([[50, 44], [52, 44]], 0.6);
      d.line([[42, 50], ...d.arc(50, 50, 8, PI, 0, 8, 8), [58, 50]]); d.line([[50, 58], [50, 63]]); d.poly(d.arc(50, 63.5, 1, 0, 2 * PI, 5), 0.8);
      d.wins(3, 40, 4, 32, 6, 2); d.wins(60, 97, 4, 32, 6, 2); d.wins(4, 14, 40, 48, 2, 1); d.wins(86, 96, 40, 48, 2, 1);
      const door = [[46, 0], [46, 10], ...d.arc(50, 10, 4, PI, 0, 6), [54, 0]]; d.line(door); d.hatch(door, 1, 0.6);
    } },
    'conciergerie': { w: 100, h: 70, place: "Quai de l'Horloge", draw(d) {
      d.knock([[16, 0], [92, 0], [92, 68], [74, 68], [74, 40], [56, 40], [56, 64], [16, 64]]);
      for (const a of [18, 38]) { d.line([[a, 0], [a, 44]]); d.line([[a + 16, 0], [a + 16, 44]]); d.line([[a - 1, 44], [a + 17, 44]], 0.8); d.line([[a - 1, 44], [a + 8, 64], [a + 17, 44]]);
        d.hatch([[a + 8, 64], [a + 17, 44], [a + 11, 44]], 1.2, 0.5); for (let v = 8; v < 42; v += 9) d.line([[a + 6, v], [a + 6, v + 4]], 0.5); }
      d.rect(74, 0, 90, 54); d.poly([[73, 54], [82, 68], [91, 54]]); d.rect(76, 30, 88, 42, 0.8); d.poly(d.arc(82, 36, 4, 0, 2 * PI, 10), 0.8);
      for (let i = 0; i < 12; i++) { const t = i * PI / 6; d.line([[82 + Math.cos(t) * 3.2, 36 + Math.sin(t) * 3.2], [82 + Math.cos(t) * 4, 36 + Math.sin(t) * 4]], 0.4); }
      d.rect(56, 0, 74, 34, 0.8); for (const u of [59, 66]) { const p = [[u, 12], [u + 4, 12], [u + 4, 22], [u + 2, 25], [u, 22]]; d.line(p.concat([p[0]]), 0.6); d.hatch(p, 1, 0.5); }
      d.line([[0, 3], [100, 3]], 0.5); for (let u = 20; u < 92; u += 5) d.line([[u, 1.5], [u + 2.5, 1.5]], 0.3);
    } },
    'louvre': { w: 100, h: 46, place: 'Louvre, the colonnade', draw(d) {
      d.knock([[0, 0], [100, 0], [100, 38], [60, 38], [50, 45], [40, 38], [0, 38]]);
      d.rect(0, 0, 100, 14); d.wins(3, 97, 4, 11, 14, 1);
      d.line([[0, 14], [100, 14]]); d.line([[0, 32], [100, 32]]); d.line([[0, 36], [100, 36]], 0.8); d.line([[0, 38], [100, 38]], 0.6);
      for (let u = 4; u < 97; u += 8) { d.line([[u, 14], [u, 32]], 0.7); d.line([[u + 2, 14], [u + 2, 32]], 0.7); }
      d.hatch([[0, 15], [100, 15], [100, 31], [0, 31]], 2.2, 0.25);
      d.poly([[38, 38], [50, 45], [62, 38]]); for (let u = 2; u < 99; u += 3) d.line([[u, 36], [u, 38]], 0.3);
    } },
    'pont-des-arts': { w: 100, h: 68, place: 'Pont des Arts', draw(d) {
      d.knock([[15, 14], [85, 14], [85, 30], [62, 30], [62, 44], [56, 58], [53, 66], [47, 66], [44, 58], [38, 44], [38, 30], [15, 30]]);
      d.rect(15, 14, 85, 30, 0.6); d.wins(18, 82, 18, 27, 10, 1);
      d.rect(38, 30, 62, 44, 0.8); d.cols(40, 60, 6, 31, 43);
      const dome = [[38, 44], ...d.arc(50, 44, 12, PI, 0, 12, 13), [62, 44]]; d.line(dome); d.hatch(dome.concat([[38, 44]]), 1.6, 0.3, -0.5);
      d.rect(47.5, 57, 52.5, 64, 0.8); d.line([[47, 64], [50, 67], [53, 64]], 0.8);
      d.line([[0, 14], [100, 14]]); d.line([[0, 17], [100, 17]], 0.7); for (let u = 1; u < 100; u += 2) d.line([[u, 14], [u, 17]], 0.25);
      for (let i = 0; i < 9; i++) { const a = 1 + i * 11; d.line(d.arc(a + 5.5, 6, 5.5, PI, 0, 6, 6), 0.7); d.line([[a, 0], [a, 7]], 0.6); }
      d.line([[100, 0], [100, 7]], 0.6); d.line([[0, 2], [100, 2]], 0.4);
    } },
    'palais-royal': { w: 100, h: 50, place: 'Palais-Royal', draw(d) {
      d.knock([[0, 0], [100, 0], [100, 46], [0, 46]]);
      d.line([[0, 46], [100, 46]], 0.7); d.line([[0, 42], [100, 42]], 0.5); d.line([[0, 24], [100, 24]]);
      for (let i = 0; i < 7; i++) { const a = 1 + i * 14.1, p = [[a + 2, 0], [a + 2, 12], ...d.arc(a + 7, 12, 5, PI, 0, 8, 6), [a + 12, 0]]; d.line(p); d.hatch(p, 1.4, 0.45);
        d.line([[a + 7, 18], [a + 7, 14]], 0.5); d.poly([[a + 6, 14], [a + 8, 14], [a + 7.6, 11], [a + 6.4, 11]], 0.7);
        d.rect(a + 4.5, 28, a + 9.5, 38, 0.6); d.line([[a + 1, 24], [a + 1, 42]], 0.4); }
    } },
    'saint-sulpice': { w: 100, h: 86, place: 'Saint-Sulpice', draw(d) {
      d.knock([[4, 0], [96, 0], [96, 66], [74, 66], [74, 45], [26, 45], [26, 82], [4, 82]]);
      d.rect(4, 0, 26, 45); d.rect(74, 0, 96, 45); d.line([[26, 0], [26, 45]]); d.line([[74, 0], [74, 45]]);
      d.cols(28, 72, 8, 0, 22); d.line([[24, 22], [76, 22]]); d.line([[24, 25], [76, 25]], 0.8); d.cols(28, 72, 8, 25, 42); d.line([[24, 42], [76, 42]]); d.line([[24, 45], [76, 45]], 0.8);
      d.hatch([[26, 1], [74, 1], [74, 21], [26, 21]], 2.4, 0.25);
      d.rect(6, 45, 24, 66); d.cols(8, 22, 4, 46, 64, 0.6); d.line([[5, 66], [25, 66]]);
      d.poly([[8, 66], [22, 66], [21, 80], [9, 80]], 0.9); d.line([[8, 80], [22, 80]]); d.hatch([[8, 66], [22, 66], [21, 80], [9, 80]], 1.6, 0.3);
      d.rect(76, 45, 94, 66); d.cols(78, 92, 4, 46, 64, 0.6); d.line([[75, 66], [95, 66]], 0.8);   // unfinished: flat, no crown
      for (let u = 76; u < 94; u += 3) d.line([[u, 66], [u + 1.5, 68 + (u % 2)]], 0.25);
    } },
    'bourse': { w: 100, h: 50, place: 'La Bourse', draw(d) {
      d.knock([[2, 0], [98, 0], [98, 46], [2, 46]]);
      for (let i = 0; i < 3; i++) d.line([[2 + i * 2, 2 * i], [98 - i * 2, 2 * i]], 0.7);
      d.line([[6, 6], [94, 6]]);
      for (let u = 8; u < 93; u += 6) { d.line([[u, 6], [u, 36]], 0.8); d.line([[u + 2.2, 6], [u + 2.2, 36]], 0.8); }
      d.hatch([[8, 7], [93, 7], [93, 35], [8, 35]], 2.0, 0.28);
      d.rect(5, 36, 95, 42); d.line([[6, 39], [94, 39]], 0.4); d.rect(8, 42, 92, 46, 0.7);
      d.label(50, 37.2, 'BOURSE');
    } },
    'concorde': { w: 64, h: 100, place: 'Place de la Concorde', draw(d) {
      d.knock([[22, 0], [42, 0], [42, 18], [36, 18], [34, 92], [32, 98], [30, 92], [28, 18], [22, 18]]);
      d.rect(22, 0, 42, 18); d.line([[21, 14], [43, 14]], 0.6); d.line([[21, 4], [43, 4]], 0.6);
      d.poly([[27.5, 18], [36.5, 18], [34.2, 92], [29.8, 92]]); d.poly([[29.8, 92], [32, 98], [34.2, 92]]);
      for (let v = 24; v < 88; v += 3.5) { const u = 30 + (v % 7 > 3 ? 0.4 : 1.2); d.line([[u, v], [u + 1.6 + (v % 2), v + 0.6]], 0.35); d.line([[32.6, v + 1], [33.6, v + 1.8]], 0.3); }
      for (const u of [6, 58]) { d.line([[u - 1, 0], [u - 1, 34]], 0.8); d.line([[u + 1, 0], [u + 1, 34]], 0.8); d.poly([[u - 3, 34], [u + 3, 34], [u + 2, 40], [u - 2, 40]], 0.8); d.line([[u - 2.5, 40], [u, 43], [u + 2.5, 40]], 0.7); }
    } },
    'arc': { w: 100, h: 78, place: "Arc de Triomphe de l'Étoile", draw(d) {
      d.knock([[6, 0], [94, 0], [94, 76], [6, 76]]);
      d.rect(6, 0, 94, 76); d.line([[5, 62], [95, 62]]); d.line([[5, 66], [95, 66]], 0.8); d.line([[6, 72], [94, 72]], 0.4);
      const arch = [[32, 0], [32, 32], ...d.arc(50, 32, 18, PI, 0, 12, 18), [68, 32], [68, 0]]; d.line(arch); d.hatch(arch, 1.4, 0.55);
      d.line([[30, 0], [30, 32], ...d.arc(50, 32, 20, PI, 0, 12, 20), [70, 32], [70, 0]], 0.5);
      for (const u of [10, 74]) { d.rect(u, 10, u + 16, 30, 0.5); for (let i = 0; i < 5; i++) d.line([[u + 3 + i * 2.5, 12 + (i % 2) * 2], [u + 4 + i * 2.5, 26 - (i % 3) * 2]], 0.35); }
      for (let u = 8; u < 93; u += 4) d.line([[u, 66], [u + 1, 72]], 0.2);
    } },
    'pantheon': { w: 100, h: 92, place: 'Panthéon', draw(d) {
      d.knock([[10, 0], [90, 0], [90, 40], [66, 46], [66, 66], [62, 78], [54, 84], [54, 90], [46, 90], [46, 84], [38, 78], [34, 66], [34, 46], [10, 40]]);
      d.rect(10, 0, 90, 40, 0.5); d.cols(20, 80, 6, 0, 32); d.line([[17, 32], [83, 32]]); d.line([[17, 35], [83, 35]], 0.8);
      d.poly([[17, 35], [50, 46], [83, 35]]); d.hatch([[20, 1], [80, 1], [80, 31], [20, 31]], 2.2, 0.25);
      d.rect(34, 46, 66, 66, 0.8); d.cols(36, 64, 8, 47, 64, 0.6); d.line([[33, 66], [67, 66]]);
      const dome = [[35, 66], ...d.arc(50, 66, 15, PI, 0, 12, 13), [65, 66]]; d.line(dome); d.hatch(dome.concat([[35, 66]]), 1.8, 0.28, -0.5);
      d.rect(47, 79, 53, 86, 0.8); d.line([[46.5, 86], [50, 91], [53.5, 86]], 0.8);
    } },
    'barriere': { w: 100, h: 46, place: "Barrière d'Enfer", draw(d) {
      for (const a of [2, 64]) {
        d.knock([[a, 0], [a + 34, 0], [a + 34, 38], [a, 38]]);
        d.rect(a, 0, a + 34, 34); d.line([[a - 1, 34], [a + 35, 34]]); d.rect(a + 2, 34, a + 32, 38, 0.7);
        for (let v = 4; v < 30; v += 4) d.line([[a, v], [a + 34, v]], 0.25);
        const door = [[a + 11, 0], [a + 11, 14], ...d.arc(a + 17, 14, 6, PI, 0, 8, 7), [a + 23, 0]]; d.line(door); d.hatch(door, 1.2, 0.7);
        d.cols(a + 4, a + 30, 4, 0, 22, 0.5);
      }
      for (let u = 37; u < 64; u += 2.2) d.line([[u, 0], [u, 18]], 0.5); d.line([[36, 16], [64, 16]], 0.6); d.line([[36, 4], [64, 4]], 0.6);
    } },
    'montmartre': { w: 100, h: 74, place: 'Montmartre', draw(d) {
      const hill = [[0, 6], [18, 20], [40, 36], [55, 40], [72, 34], [88, 22], [100, 14]]; d.line(hill, 0.8);
      d.hatch([[0, 0], [0, 6], [18, 20], [40, 36], [55, 40], [72, 34], [88, 22], [100, 14], [100, 0]], 2.4, 0.18);
      for (const [x, v, s] of [[48, 39, 1], [74, 33, 0.7], [16, 18, 0.5]]) d.mill(x, v, s);
      for (let i = 0; i < 6; i++) d.line([[22 + i * 5, 10 + i * 1.5], [24 + i * 5, 6 + i * 1.5]], 0.3);   // quarry scars
    } },
  };

  // The painter: maps landmark units onto the page and draws with the notebook's pencil.
  function paintLandmark(g, k, spec, W, H, C, tools) {
    const { sLine, hatchIn, pathPts, lineW, PAPER } = tools;
    const def = LANDMARKS[spec.id]; if (!def) return;
    // fit the drawing into the biggest open stretch of sky on the page (stone always hides what is behind it)
    let best = null;
    if (tools.grid) {
      const { gw, gh, air } = tools.grid, cell = W / gw;
      for (let y1 = 1; y1 <= gh; y1++) for (let x0 = 0; x0 < gw; x0++) for (let x1 = x0 + 1; x1 <= gw; x1++) {
        let y0 = y1; while (y0 > 0) { let ok = true; for (let x = x0; x < x1; x++) if (!air(x, y0 - 1)) { ok = false; break; } if (!ok) break; y0--; }
        if (y0 === y1) break;
        const sc = Math.min((x1 - x0) * cell / def.w, (y1 - y0) * cell * 0.92 / def.h), mid = Math.abs((x0 + x1) / 2 - (spec.x != null ? spec.x : 0.5) * gw);
        if (!best || sc > best.sc * 1.04 || (sc > best.sc * 0.96 && mid < best.mid)) best = { sc, mid, cx: (x0 + x1) / 2 * cell, base: y1 * cell };
      }
    }
    const s = best ? Math.min(best.sc * (spec.w || 0.9), H * 0.95 / def.h) : Math.min(W * 0.62 / def.w, H * 0.92 / def.h);
    const x0 = (best ? best.cx : W / 2) - def.w * s / 2, y0 = best ? best.base : H;
    const T = ([u, v]) => [x0 + u * s, y0 - v * s];
    const A = spec.a || 0.78, w = lineW('pencil') * 1.25;
    const d = {
      line(pts, a = 1) { const P = pts.map(T); for (let i = 0; i < P.length - 1; i++) sLine(g, k, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], A * a, w, '52,44,46'); },
      poly(pts, a = 1) { d.line(pts.concat([pts[0]]), a); },
      rect(u0, v0, u1, v1, a = 1) { d.poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], a); },
      hatch(pts, gap = 1.6, a = 0.5, slope = 0.6) { hatchIn(g, k, pts.map(T), gap * s, A * a, w * 0.8, slope); },
      knock(pts) { g.save(); g.fillStyle = PAPER; g.globalAlpha = 0.72; pathPts(g, pts.map(T)); g.fill(); g.restore(); },
      arc(cu, cv, r, a0, a1, n = 10, ry = r) { return Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [cu + Math.cos(t) * r, cv + Math.sin(t) * ry]; }); },
      cols(u0, u1, n, v0, v1, a = 0.8) { for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * (n === 1 ? 0.5 : i / (n - 1)); d.line([[u - 0.8, v0], [u - 0.8, v1]], a); d.line([[u + 0.8, v0], [u + 0.8, v1]], a); } },
      wins(u0, u1, v0, v1, nx, ny, a = 0.55) { const cw = (u1 - u0) / nx, ch = (v1 - v0) / ny;
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = [[u0 + i * cw + cw * 0.25, v0 + j * ch + ch * 0.15], [u0 + i * cw + cw * 0.75, v0 + j * ch + ch * 0.15], [u0 + i * cw + cw * 0.75, v0 + j * ch + ch * 0.8], [u0 + i * cw + cw * 0.25, v0 + j * ch + ch * 0.8]]; d.poly(p, a); if (k() < 0.4) d.hatch(p, 0.9, a * 0.8); } },
      tree(u, v, r) { d.line([[u, v], [u - 0.4, v + r * 1.2]], 0.8); d.line([[u, v + r * 0.7], [u + r * 0.4, v + r * 1.25]], 0.5);
        for (let i = 0; i < 9; i++) { const t = i / 9 * 2 * PI, cx = u + Math.cos(t) * r * 0.55, cv = v + r * 1.55 + Math.sin(t) * r * 0.45; d.line(d.arc(cx, cv, r * (0.35 + k() * 0.15), t - 1.2, t + 1.6, 6), 0.5); } },
      mill(u, v, sc) { const b = (x, y) => [u + x * sc, v + y * sc]; d.poly([b(-5, 0), b(5, 0), b(4, 14), b(-4, 14)], 0.9); d.poly([b(-5, 14), b(0, 19), b(5, 14)], 0.9); d.hatch([b(-5, 0), b(5, 0), b(4, 14), b(-4, 14)], 1.4 * sc, 0.3);
        const c = b(0, 13); for (let i = 0; i < 4; i++) { const t = 0.4 + i * PI / 2, e = [c[0] + Math.cos(t) * 17 * sc, c[1] + Math.sin(t) * 17 * sc], n = [-Math.sin(t) * 2.4 * sc, Math.cos(t) * 2.4 * sc];
          d.line([c, e]); const m = [c[0] + Math.cos(t) * 5 * sc, c[1] + Math.sin(t) * 5 * sc]; d.poly([m, e, [e[0] + n[0], e[1] + n[1]], [m[0] + n[0], m[1] + n[1]]], 0.55);
          for (let j = 1; j < 4; j++) { const q = [m[0] + (e[0] - m[0]) * j / 4, m[1] + (e[1] - m[1]) * j / 4]; d.line([q, [q[0] + n[0], q[1] + n[1]]], 0.35); } } },
      label(u, v, txt) { const [x, y] = T([u, v]); g.save(); g.font = `600 ${Math.max(7, s * 2.4)}px "Cormorant Garamond", Georgia, serif`; g.textAlign = 'center'; g.fillStyle = `rgba(52,44,46,${A * 0.8})`; g.fillText(txt, x, y); g.restore(); },
    };
    def.draw(d);
    // the father's caption, in his hand, by the drawing
    const [lx, ly] = T([def.w * (spec.capX != null ? spec.capX : 0.02), def.h + 4]);
    g.save(); g.translate(Math.max(C * 0.3, lx), Math.max(C * 0.5, ly)); g.rotate(-0.04);
    g.font = `500 ${Math.round(C * 0.4)}px Caveat, cursive`; g.fillStyle = 'rgba(122,58,32,0.62)';
    g.fillText(spec.caption || def.place, 0, 0); g.restore();
  }

  const api = { LANDMARKS, paintLandmark, place: id => (LANDMARKS[id] || {}).place || '' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LX_LANDMARKS = api;
})(typeof window !== 'undefined' ? window : globalThis);
