/* Kawasan trafik di luar pagar, mengikut "Pelan Pengurusan Trafik Kenderaan 2027".
   Unit meter, paksi sama dengan js/data.js: X ke kanan, Z ke bawah pelan. Jarak ialah anggaran. */
(function () {
  'use strict';
  const kotak = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const T = window.TAPAKTRAFIK = {
    khemah: [42.6, 36.1, 29.6],                 /* x khemah 1, 2, 3 (1 paling hadapan) */
    zKhemah: [139.8, 144.6], zKereta: 147,
    tungguA: [13.5, 110.6, 39, 115], tungguB: [15.5, 139.8, 25.5, 144.6], bumbung: [13.2, 130, 21.6, 136.4],
    lintas: [13.5, 21], motor: [51.5, 47.3, 43.1]
  };
  const ASF = '#5F6268', KON = '#B3AEA3', RUM = '#5E8038', PTH = '#F4F2EA', MRH = '#E5322D', BRU = '#2130C8';
  /* anak panah lantai: pusat, arah (radian, 0 = ke kanan), warna */
  const panah = (b, x, z, a, w, k = 1) => { const c = Math.cos(a), s = Math.sin(a), q = p => p.map(([u, v]) => [x + (u * c - v * s) * k, z + (u * s + v * c) * k]); b.poly(q([[-2.4, -.32], [.5, -.32], [.5, .32], [-2.4, .32]]), 0, w, 12); b.poly(q([[.4, -1.05], [2.3, 0], [.4, 1.05]]), 0, w, 12); };

  window.SKTambahan = {
    atlas(g, reg, plat) {
      const teks = (k, t, x, y, w, h, bg, fg, sz) => { reg(k, x, y, w, h); g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(x + 9, y + 9, w - 18, h - 18); g.fillStyle = fg; g.font = '600 ' + sz + 'px Fira'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + w / 2, y + h / 2 + 4); };
      [1, 2, 3].forEach((n, i) => teks('k' + n, 'KHEMAH ' + n, 620 + i * 310, 1200, 300, 120, '#0C5F66', '#FFFFFF', 54));
      teks('tA', 'TEMPAT MENUNGGU A', 620, 1330, 620, 90, '#7A1238', '#FFF3C4', 52); teks('tB', 'TEMPAT MENUNGGU B', 620, 1430, 620, 90, '#7A1238', '#FFF3C4', 52);
      teks('rnr', 'SURAU RnR', 1250, 1330, 420, 90, '#0E4A3A', '#FFF3C4', 52); teks('mtr', 'TEMPAT TURUN BERMOTOR', 620, 1530, 620, 80, '#23070D', '#F5D061', 44);
      reg('P', 1250, 1430, 180, 180); g.fillStyle = '#1F4E96'; g.fillRect(1250, 1430, 180, 180); g.fillStyle = '#fff'; g.font = '600 150px Fira'; g.fillText('P', 1340, 1526);
      reg('xP', 1440, 1430, 180, 180); g.fillStyle = '#fff'; g.beginPath(); g.arc(1530, 1520, 86, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '600 120px Fira'; g.fillText('P', 1530, 1526); g.strokeStyle = '#E11B1B'; g.lineWidth = 18; g.beginPath(); g.arc(1530, 1520, 76, 0, 7); g.moveTo(1478, 1468); g.lineTo(1582, 1572); g.stroke();
      reg('lint', 1250, 1620, 180, 180); g.fillStyle = '#F7C51E'; g.fillRect(1250, 1620, 180, 180); g.fillStyle = '#111'; g.beginPath(); g.arc(1340, 1656, 16, 0, 7); g.fill(); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(1340, 1684); g.lineTo(1338, 1724); g.lineTo(1310, 1776); g.moveTo(1338, 1724); g.lineTo(1368, 1774); g.moveTo(1310, 1716); g.lineTo(1340, 1688); g.lineTo(1372, 1712); g.stroke();
    },

    tanah(b) {
      const P = (q, w, m = 9) => b.poly(q, 0, w, m);
      P([[-64, 118], [2, 127], [130, 125], [130, 240], [-64, 240]], RUM, 8); P(kotak(81.5, 116.6, 1500, 125.2), RUM, 8); P(kotak(-10, 189, 2, 1500), RUM, 8);
      /* jalan */
      P(kotak(-34, 117, -22, 600), '#A5A095'); P(kotak(-34, 176, -22, 600), ASF);
      P(kotak(-23, 180, 1500, 190), ASF); P(kotak(-9, 122, 1, 181), ASF); P(kotak(-9, 117.2, 82, 124.6), ASF); P(kotak(73.5, 117.2, 81.5, 181), ASF);
      /* kawasan letak kereta dan laluan khemah */
      P(kotak(5, 127.6, 72, 172.5), KON); P(kotak(.8, 142.5, 5.2, 151.5), KON); P(kotak(45.2, 172, 58.4, 180.4), KON); P(kotak(61.2, 124.4, 66.2, 146), ASF); P(kotak(46.6, 128, 59.6, 136.4), '#5A8C3A', 8);
      P(kotak(12.6, 124.6, 22, 130), KON); P(kotak(4.5, 109.4, 56, 117.3), '#C2BBAE'); P(kotak(13, 100, 28.4, 110), '#C2BBAE'); P(kotak(2, 99.8, 16, 102.6), '#C2BBAE'); P(kotak(74, 108, 84, 116.6), '#9C978C');
      P(kotak(84, 128, 104, 176), '#A9A59A');
      /* laluan pemandu (jalur lebih gelap) */
      P([[1, 144.6], [45, 144.6], [50.6, 149], [50.6, 180.2], [45.4, 180.2], [45.4, 151.4], [44, 149.6], [1, 149.6]], '#8C8981');
      const G = (p, w = .14, c = PTH) => b.garis(p, w, 0, c);
      const putus = (x0, z0, x1, z1, l = 3, j = 7) => { const L = Math.hypot(x1 - x0, z1 - z0), u = (x1 - x0) / L, v = (z1 - z0) / L; for (let d = 1; d + l < L; d += j) G([[x0 + u * d, z0 + v * d], [x0 + u * (d + l), z0 + v * (d + l)]]); };
      putus(-20, 185, -10, 185); putus(3, 185, 72, 185); putus(83, 185, 300, 185); putus(-4, 127, -4, 179); putus(24, 120.9, 73, 120.9); putus(2, 120.9, 12, 120.9); putus(77.5, 126, 77.5, 179); putus(-28, 192, -28, 400);
      G([[3, 180.3], [44.8, 180.3]]); G([[58.8, 180.3], [73, 180.3]]); G([[3, 189.7], [300, 189.7]]); G([[82, 180.3], [300, 180.3]]); G([[-20, 189.7], [3, 189.7]]); G([[-33.6, 192], [-33.6, 400]]);
      /* lintasan pejalan kaki kuning */
      for (let z = 116.4; z < 129; z += 1.5) P(kotak(T.lintas[0], z, T.lintas[1], z + .78), '#F6C93C', 12); G([[23, 121.2], [23, 124.4]], .4);
      /* petak khemah, petak van dan petak kereta */
      T.khemah.forEach(x => b.garis([[x - 2.7, 145.7], [x + 2.7, 145.7], [x + 2.7, 148.5], [x - 2.7, 148.5]], .16, 0, '#16B9C4', true));
      for (let i = 0; i <= 3; i++) G([[49 + i * 4, 139.6], [49 + i * 4, 145.2]], .12); for (let i = 0; i <= 5; i++) G([[62.4, 153.4 + i * 3.5], [68.4, 153.4 + i * 3.5]], .12);
      for (let i = 0; i <= 12; i++) { G([[8 + i * 2.7, 166.4], [8 + i * 2.7, 171.6]], .12); G([[8 + i * 2.7, 153], [8 + i * 2.7, 158.2]], .12); }
      /* larangan letak kereta: garis kuning serong */
      for (let z = 128; z < 174; z += 3) G([[-32.6, z + 2.4], [-23.4, z]], .22, '#E9B92E');
      /* anak panah merah (hadir) dan biru, kedudukan mengikut pelan */
      const U = -Math.PI / 2, B = Math.PI / 2, KR = Math.PI;
      [[-16, 182.5, 0], [-1.5, 168, U], [-1.5, 157, U], [11, 147, 0], [18, 147, 0], [25, 147, 0], [48, 154.5, B], [48, 166, B], [54.4, 171.5, B], [66, 182.5, 0], [96, 182.5, 0], [124, 182.5, 0]].forEach(a => panah(b, a[0], a[1], a[2], MRH, 1.05));
      [[110, 187.5, KR], [62, 187.5, KR], [20, 187.5, KR], [-14, 187.5, KR], [-25.5, 200, B]].forEach(a => panah(b, a[0], a[1], a[2], BRU, 1.05));
      [[75.5, 160, U], [75.5, 135, U], [68.5, 122.7, KR], [63.7, 133, B], [40, 122.7, KR], [58, 118.8, 0], [79.5, 140, B], [-6.5, 150, U]].forEach(a => panah(b, a[0], a[1], a[2], '#EDEBE2', .8));
    },

    binaan(b, { dirian, papan, C }) {
      /* khemah 1, 2, 3 */
      T.khemah.forEach((x, i) => { dirian(b, x - 2.3, 140, x + 2.3, 144.4, .05, 2.5, '#35CBD3', { n: 1, tiang: '#E6EAEC', pitch: .75, rabung: false }); papan(b, x, 2.75, 144.95, 2.7, .95, 'k' + (i + 1), 0, false); });
      /* tempat menunggu: jalur merah jambu, jingga, kuning seperti dalam pelan */
      const W = ['#E75BCB', '#FF8A4C', '#F9DC2E']; const jalur = (r, h) => { const w = (r[2] - r[0]) / 3; W.forEach((c, i) => dirian(b, r[0] + w * i + .25, r[1], r[0] + w * (i + 1) - .25, r[3], .05, h, c, { n: w > 6 ? 2 : 1, tiang: '#D9DDE0', pitch: .34, rabung: false })); };
      jalur(T.tungguA, 2.9); jalur(T.tungguB, 2.7); papan(b, 31, 2.95, 115.5, 6.4, .93, 'tA', 0, false); papan(b, 20.5, 2.75, 144.95, 5, .73, 'tB', 0, false);
      for (let i = 0; i < 4; i++) { b.box(28.6 + i * 2.6, .1, 111, 30.6 + i * 2.6, .5, 111.5, '#7B4A2C', 0); } for (let i = 0; i < 3; i++) b.box(16.2 + i * 3.1, .1, 140.2, 18.6 + i * 3.1, .5, 140.65, '#7B4A2C', 0);
      const q = T.bumbung; dirian(b, q[0], q[1], q[2], q[3], .05, 2.8, '#F1EEE6', { n: 2, tiang: '#8B8F96', pitch: .3, rabung: false });
      /* Surau RnR dan tangga */
      b.box(17.6, 0, 96, 26, 1.2, 102.4, '#A9A296', 0, 'b'); b.box(18, 1.2, 96.4, 25.6, 4.2, 101, '#EFE3C6', 5, 'tb'); b.hip(17.3, 95.7, 26.3, 101.9, 4.2, .5, '#1F9A72'); b.quad([20.6, 1.2, 101.03], [23, 1.2, 101.03], [23, 3.3, 101.03], [20.6, 3.3, 101.03], '#7A4326', 0); papan(b, 21.8, 3.4, 101.95, 3.3, .7, 'rnr', 0, false);
      b.box(16.6, 0, 102.4, 28, 1.2, 105.4, '#B9B2A5', 0, 'b'); for (let i = 0; i < 8; i++) { b.box(24.6, 0, 105.4 + i * .58, 28, 1.2 - i * .15, 105.98 + i * .58, i % 2 ? '#D8CFBD' : '#C4BBA8', 0, 'b'); } b.quad([16.6, 1.2, 102.4], [16.6, 1.2, 105.4], [14.4, .1, 105.4], [14.4, .1, 102.4], '#C9C1B0', 0); b.tri([16.6, 1.2, 105.4], [16.6, .1, 105.4], [14.4, .1, 105.4], '#A9A296', 0);
      const rel = (x0, z0, y0, x1, z1, y1) => { for (let i = 0; i <= 4; i++) { const k = i / 4, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, y = y0 + (y1 - y0) * k; b.box(x - .04, y, z - .04, x + .04, y + .95, z + .04, '#C2202E', 0, 'b'); } b.quad([x0, y0 + .88, z0], [x1, y1 + .88, z1], [x1, y1 + .97, z1], [x0, y0 + .97, z0], '#C2202E', 0); };
      rel(28, 105.4, 1.2, 28, 110, .1); rel(24.6, 105.4, 1.2, 24.6, 110, .1); rel(16.8, 105.4, 1.2, 24.6, 105.4, 1.2); rel(28, 102.6, 1.2, 28, 105.4, 1.2);
      /* pagar hadapan */
      const pagar = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.4); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; b.box(x - .05, 0, z - .05, x + .05, 1.9, z + .05, '#3C7A55', 0, 'b'); } const e = .025; [.35, .8, 1.25, 1.75].forEach(y => b.quad([x0, y - e, z0], [x1, y - e, z1], [x1, y + e, z1], [x0, y + e, z0], '#3C7A55', 0)); };
      pagar(-33, 112, -14, 111); pagar(28.6, 109.8, 73, 108.6);
      /* papan tanda */
      const tanda = (x, z, k, a = 0, s = 1.1) => { b.cyl(x, z, .05, 0, 2.1, 6, '#9DA3A8', 6); papan(b, x, 2, z, s, s, k, a, false); };
      tanda(24.5, 161.8, 'P', 0, 1.5); tanda(69.6, 152, 'P', -1.2, 1.3); tanda(-28, 151, 'xP', .5, 2); tanda(-28, 172, 'xP', 0, 1.6); tanda(24, 125.4, 'lint', 1.571); tanda(12.2, 125.6, 'lint', .6); papan(b, 47.5, 1.7, 111.4, 5.4, .7, 'mtr', 0, true);
      /* menara dan pencawang elektrik */
      const mx = 79, mz = 112.4, kaki = (y0, r0, y1, r1) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((p, i, A) => { const n = A[(i + 1) % 4], e = .07; b.quad([mx + p[0] * r0 - e, y0, mz + p[1] * r0], [mx + p[0] * r0 + e, y0, mz + p[1] * r0], [mx + p[0] * r1 + e, y1, mz + p[1] * r1], [mx + p[0] * r1 - e, y1, mz + p[1] * r1], '#7E868D', 6); b.quad([mx + p[0] * r0, y0, mz + p[1] * r0 - e], [mx + p[0] * r0, y0, mz + p[1] * r0 + e], [mx + n[0] * r1, y1, mz + n[1] * r1 + e], [mx + n[0] * r1, y1, mz + n[1] * r1 - e], '#8B9299', 6); b.quad([mx + p[0] * r1, y1 - e, mz + p[1] * r1], [mx + n[0] * r1, y1 - e, mz + n[1] * r1], [mx + n[0] * r1, y1 + e, mz + n[1] * r1], [mx + p[0] * r1, y1 + e, mz + p[1] * r1], '#7E868D', 6); });
      [[0, 1.6], [3, 1.25], [6, .95], [9, .7], [12, .5], [15, .3]].forEach((a, i, A) => A[i + 1] && kaki(a[0], a[1], A[i + 1][0], A[i + 1][1])); [10.6, 13.2].forEach(y => b.box(mx - 3.2, y, mz - .08, mx + 3.2, y + .16, mz + .08, '#7E868D', 6)); b.box(75, 0, 110, 77, 2, 113.6, '#56616A', 0, 'b');
      /* kawasan perumahan di kanan pelan */
      for (let i = 0; i < 5; i++) { const z = 130 + i * 9; b.box(88, 0, z, 101, 3.4, z + 8, ['#F0E2C4', '#E6D2B8', '#EDE6D6'][i % 3], 5, 'tb'); b.hip(87.2, z - .5, 101.8, z + 8.5, 3.4, .45, i % 2 ? '#7C4536' : '#94503C', { rabung: false }); b.quad([87.96, .1, z + 1], [87.96, .1, z + 4], [87.96, 2.6, z + 4], [87.96, 2.6, z + 1], '#8B6A4A', 0); b.quad([87.96, 1, z + 5], [87.96, 1, z + 7.2], [87.96, 2.3, z + 7.2], [87.96, 2.3, z + 5], C.kaca, 2); }
    },

    pokok(L, rr) {
      const halang = (x, z) => (x > 12 && x < 86 && z > 93) || (x > -50 && x < 108 && z > 116) || (z > 174 && z < 196) || (x > 80 && z > 114 && z < 127);
      ['dekat', 'jauh', 'sawit'].forEach(k => { const a = L[k], o = []; for (let i = 0; i < a.length; i += 12) if (!halang(a[i], a[i + 2])) o.push(...a.slice(i, i + 12)); a.length = 0; for (const v of o) a.push(v); });
      const H = [[.33, .55, .18], [.27, .48, .16], [.42, .6, .2], [.5, .64, .22]];
      const t = (x, z, s, sink) => { const c = H[Math.floor(rr(0, 4))]; L.dekat.push(x, -s * sink, z, s, rr(0, 6.28), .5, 0, 0, c[0] * rr(.9, 1.1), c[1] * rr(.9, 1.1), c[2], 1); };
      const semak = (x0, z0, x1, z1, k = .34) => { const n = Math.round((x1 - x0) * (z1 - z0) * k); for (let i = 0; i < n; i++) t(rr(x0, x1), rr(z0, z1), rr(2.1, 3.3), .36); };
      semak(-44, 118, -36, 240, .2); semak(-20, 134, -11, 178, .3); semak(6, 174, 43.5, 178.4, .42); semak(60.6, 174, 71.5, 178.4, .42); semak(48, 129.4, 58.4, 135.2, .5); semak(69.6, 126.8, 72, 150, .7); semak(70.6, 150, 72, 171, .8); semak(-18, 192.5, 120, 196.5, .2); semak(58, 110, 72.6, 115.4, .4);
      [[-40, 130], [-41, 150], [-40, 170], [-15.5, 142], [-15.5, 160], [84.6, 120], [90, 117], [12, 176.4], [26, 176.4], [39, 176.4], [66, 176.4], [53.5, 132], [64, 112.6], [20, 200], [48, 202], [76, 200], [100, 203], [-4, 203], [34, 207], [62, 208], [90, 210], [33, 106.4], [41, 106], [50, 105.6], [59, 105.8], [68, 105]].forEach(p => t(p[0], p[1], rr(6, 9), 0));
      /* kereta ibu bapa yang sudah meletak kenderaan */
      const W = [[.92, .92, .93], [.72, .74, .77], [.16, .16, .18], [.7, .1, .12], [.14, .28, .55], [.38, .4, .44], [.85, .86, .88]];
      T.parkir = []; for (let i = 0; i < 12; i++) { if (rr(0, 1) < .6) T.parkir.push([9.35 + i * 2.7, 169, Math.PI, W[Math.floor(rr(0, 7))]]); if (rr(0, 1) < .5) T.parkir.push([9.35 + i * 2.7, 155.6, 0, W[Math.floor(rr(0, 7))]]); }
      T.parkirVan = [0, 1, 2].map(i => [51 + i * 4, 142.3, 0]).concat([0, 1, 2, 3, 4].map(i => [65.4, 155.1 + i * 3.5, -Math.PI / 2]));
    }
  };
})();
