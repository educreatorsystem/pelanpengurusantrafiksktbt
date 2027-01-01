/* Paparan 3D, kamera dan butang Simulasi Trafik SKTBT */
(function () {
  'use strict';
  const M = window.SIMTRAFIK, T = window.TAPAKTRAFIK, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rad = d => d * Math.PI / 180, had = (v, a, b) => Math.min(b, Math.max(a, v)), cv = $('#gl');
  const ringan = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (navigator.hardwareConcurrency || 8) < 4, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let eng, W = 1, H = 1, mutu = 1, main = true, laju = 1, ikut = null, label = true, hentiLagu = 0;
  const TAN = Math.tan(rad(19));

  /* ---------- mesh kenderaan: [x,y,z, nx,ny,nz, r,g,b, bahan] ---------- */
  const BDN = 253 / 255, KACA = 100 / 255, LAMPU = 101 / 255, GLP = .3, PTH = [.62, .62, .62];
  const mesh = () => {
    const o = [], muka = (P, c, a) => { const u = P[1].map((v, i) => v - P[0][i]), w = P[3].map((v, i) => v - P[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; [0, 1, 2, 0, 2, 3].forEach(i => o.push(...P[i], n[0] / l, n[1] / l, n[2] / l, ...c, a)); };
    /* kotak dengan bahagian atas dikecilkan: tx sisi, tf depan (+z), tb belakang */
    const kotak = (x0, y0, z0, x1, y1, z1, c, a, tx = 0, tf = 0, tb = 0) => { const P = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0 + tx, y1, z0 + tb], [x1 - tx, y1, z0 + tb], [x1 - tx, y1, z1 - tf], [x0 + tx, y1, z1 - tf]]; [[4, 7, 6, 5], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]].forEach(f => muka(f.map(i => P[i]), c, a)); };
    const roda = (x, z, r, w = .2) => { const s = Math.sign(x) || 1, N = 12; for (let k = 0; k < N; k++) { const a = k / N * 6.2832, b = (k + 1) / N * 6.2832, p = (t, q, X) => [X, r + q * Math.sin(t), z + q * Math.cos(t)]; muka([p(a, r, x - w / 2), p(a, r, x + w / 2), p(b, r, x + w / 2), p(b, r, x - w / 2)], [.05, .05, .06], GLP); [1, -1].forEach(e => { const X = x + e * w / 2; for (const [q0, q1, c, g] of [[r * .6, r, [.06, .06, .07], 0], [0, r * .6, [.62, .64, .68], .01]]) { const Y = X + e * g, A = [p(a, q0, Y), p(a, q1, Y), p(b, q1, Y), p(b, q0, Y)]; if (e < 0) A.reverse(); const n = [e, 0, 0]; [0, 1, 2, 0, 2, 3].forEach(i => o.push(...A[i], ...n, ...c, GLP)); } }); } };
    return { o, kotak, roda, muka };
  };
  function kereta() {
    const m = mesh(), k = m.kotak, G = [.07, .07, .08];
    k(-.84, .24, -2.08, .84, .5, 2.08, PTH, BDN, -.02); k(-.86, .5, -2.1, .86, .86, 2.1, PTH, BDN, .05, .16, .08); k(-.8, .2, -2.14, .8, .42, 2.14, G, GLP);
    k(-.79, .86, -1.62, .79, 1.38, 1.0, [.10, .14, .18], KACA, .13, .78, .5); k(-.67, 1.37, -1.14, .67, 1.44, .25, PTH, BDN, .03, .05, .05);
    [-1, 1].forEach(s => { k(s * .76 - .035, .86, -.62, s * .76 + .035, 1.4, -.5, PTH, BDN, 0, 0, 0); k(s * .98 - .09, .86, .58, s * .98 + .09, 1, .72, PTH, BDN); k(s * .62 - .19, .6, 2.02, s * .62 + .19, .74, 2.12, [1, .96, .84], LAMPU); k(s * .66 - .17, .62, -2.13, s * .66 + .17, .78, -2.06, [.75, .05, .05], LAMPU); k(s * .872 - .008, .66, -.75, s * .872 + .008, .7, -.55, G, GLP); k(s * .872 - .008, .66, .1, s * .872 + .008, .7, .3, G, GLP); });
    k(-.26, .48, 2.1, .26, .59, 2.15, [.95, .95, .95], GLP); k(-.26, .5, -2.15, .26, .61, -2.1, [.95, .95, .95], GLP); [-1, 1].forEach(s => [1.32, -1.3].forEach(z => m.roda(s * .78, z, .33))); return m.o;
  }
  function van() {
    const m = mesh(), k = m.kotak, G = [.07, .07, .08];
    k(-.92, .28, -2.45, .92, 1.08, 2.4, PTH, BDN, .01, .1, .02); k(-.91, 1.06, -2.44, .91, 2.02, 1.98, PTH, BDN, .09, .5, .05); k(-.9, .22, -2.5, .9, .46, 2.47, G, GLP); k(-.935, .84, -2.3, .935, .98, 2.1, [.95, .72, .08], GLP);
    [-1, 1].forEach(s => { const X = s * .9; [[-2.2, -1.25], [-1.1, -.15], [0, 1.1]].forEach(z => { const P = [[X + s * .015, 1.2, z[0]], [X + s * .015, 1.2, z[1]], [X - s * .045, 1.78, z[1] - (z[0] === 0 ? .22 : 0)], [X - s * .045, 1.78, z[0]]]; m.muka(s > 0 ? P.slice().reverse() : P, [.10, .14, .18], KACA); }); k(s * 1.02 - .08, 1.15, 1.5, s * 1.02 + .08, 1.42, 1.62, G, GLP); k(s * .66 - .18, .62, 2.3, s * .66 + .18, .82, 2.43, [1, .96, .84], LAMPU); k(s * .78 - .1, .7, -2.52, s * .78 + .1, 1.1, -2.42, [.75, .05, .05], LAMPU); [1.55, -1.5].forEach(z => m.roda(s * .84, z, .36)); });
    m.muka([[-.76, 1.14, 1.975], [.76, 1.14, 1.975], [.7, 1.86, 1.6], [-.7, 1.86, 1.6]], [.10, .14, .18], KACA); m.muka([[.72, 1.2, -2.455], [-.72, 1.2, -2.455], [-.68, 1.8, -2.43], [.68, 1.8, -2.43]], [.10, .14, .18], KACA); k(-.5, 2.0, .9, .5, 2.16, 1.15, [.95, .72, .08], GLP, .04, .04, .04); return m.o;
  }
  function motor() {
    const m = mesh(), k = m.kotak, G = [.08, .08, .09], J = [.13, .16, .24], K = [.72, .52, .38];
    m.roda(0, .62, .29, .1); m.roda(0, -.62, .29, .11); k(-.1, .36, -.5, .1, .62, .35, PTH, BDN, .02, .1); k(-.13, .62, -.85, .13, .74, .12, G, GLP, .02); k(-.16, .5, .32, .16, .95, .52, PTH, BDN, .05, .05, .05); k(-.33, .98, .34, .33, 1.03, .4, G, GLP); k(-.06, .84, .5, .06, .96, .58, [1, .96, .84], LAMPU); k(-.08, .62, -.9, .08, .7, -.84, [.8, .05, .05], LAMPU);
    k(-.19, .74, -.22, .19, 1.3, .08, PTH, BDN, .03, .02); [-1, 1].forEach(s => { k(s * .15 - .08, .6, -.16, s * .15 + .08, .78, .34, J, GLP); k(s * .18 - .06, .26, .2, s * .18 + .06, .66, .34, J, GLP); k(s * .25 - .05, 1.0, .0, s * .25 + .05, 1.14, .4, PTH, BDN); }); k(-.08, 1.3, -.1, .08, 1.38, .04, K, GLP); k(-.14, 1.36, -.19, .14, 1.64, .11, [.85, .85, .88], GLP, .03, .05, .05); k(-.115, 1.42, .08, .115, 1.55, .125, [.10, .14, .18], KACA); return m.o;
  }
  /* murid membonceng, hanya dilihat ketika di atas motosikal */
  function bonceng() { const m = mesh(), k = m.kotak; k(-.15, .74, -.62, .15, 1.16, -.38, [.95, .95, .97], GLP, .02); [-1, 1].forEach(s => { k(s * .15 - .06, .62, -.58, s * .15 + .06, .75, -.2, [.11, .17, .34], GLP); k(s * .18 - .05, .34, -.3, s * .18 + .05, .66, -.2, [.11, .17, .34], GLP); }); k(-.12, 1.16, -.63, .12, 1.4, -.37, [.85, .12, .14], GLP, .03, .03, .03); k(-.14, .8, -.8, .14, 1.12, -.62, [.16, .35, .7], GLP, .02); return m.o; }
  /* pintu belakang kiri; engsel di asal, daun pintu ke arah -z */
  function pintu() { const m = mesh(); m.kotak(-.03, .36, -.92, .04, .86, 0, PTH, BDN); m.kotak(-.02, .86, -.84, .02, 1.34, -.04, [.10, .14, .18], KACA, 0, .04, .16); return m.o; }

  /* ---------- orang ---------- */
  const X = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const KULIT = ['#C98F62', '#B97F55', '#D9A67C', '#A66E48', '#8A5A3B'].map(X), RAMBUT = ['#1B1512', '#241A14', '#120F0E'].map(X), PUTIH = X('#F7F8FA'), BIRU = X('#1D2B55');
  const NG = 4, buf = new Float32Array((M.MAKS + NG) * 32);
  const tulis = (i, o) => { const k = i * 32; buf[k] = o.x; buf[k + 1] = o.y; buf[k + 2] = o.z; buf[k + 3] = o.r; buf.set(o.g, k + 4); buf.set(o.top, k + 12); buf[k + 15] = o.beg ? 1 : 0; buf.set(o.bot, k + 16); buf[k + 19] = o.kain ? 1 : 0; buf.set(o.kulit, k + 20); buf.set(o.kepala, k + 24); buf[k + 27] = o.tud ? 1 : 0; buf[k + 28] = o.sc; buf[k + 29] = o.naik || 0; buf[k + 30] = 0; buf[k + 31] = 0; };
  const gaya = new Float32Array(8);
  function kemasOrang(dt, t) {
    M.orang.forEach((m, i) => {
      const v = m.gerak, A = Math.min(1, v / 1.1) * .48; m.fase += dt * (v ? v / (.74 * m.sc) * 3.1416 : 1); const s = Math.sin(m.fase), c = Math.cos(m.fase);
      if (v) { gaya[0] = -s * A; gaya[1] = s * A; gaya[2] = Math.max(0, -c) * .75; gaya[3] = Math.max(0, c) * .75; gaya[4] = s * .45; gaya[5] = -s * .2 - .2; gaya[6] = .05; gaya[7] = .03; } else { gaya.fill(0); gaya[4] = Math.sin(m.fase * 1.3) * .06; gaya[5] = -.35; gaya[6] = .06; }
      tulis(i, { x: m.x, y: m.y, z: m.z, r: m.r, g: gaya, top: PUTIH, bot: BIRU, kain: m.pr, beg: true, kulit: KULIT[m.kulit], kepala: m.pr ? PUTIH : RAMBUT[m.rambut], tud: m.pr, sc: m.sc * Math.min(1, .55 + m.umur * 2), naik: v ? Math.abs(c) * .022 : 0 });
    });
    for (let i = M.orang.length; i < M.MAKS; i++) buf[i * 32 + 28] = 0;
    /* guru bertugas: merah waktu hadir, biru waktu pulang, mengikut petunjuk pelan */
    const pulang = M.S.mod === 'pulang', L = M.S.lintas, lambai = (v, k) => { gaya.fill(0); gaya[4] = v ? -2.5 + Math.sin(t * 5 + k) * .22 : -.12; gaya[5] = v ? -1.35 : -.1; gaya[6] = .1; return gaya; };
    GURU.forEach((g, i) => { const ada = g.mod === (pulang ? 'pulang' : 'hadir') || g.mod === '*'; if (!ada) { buf[(M.MAKS + i) * 32 + 28] = 0; return; } tulis(M.MAKS + i, { x: g.x, y: g.y || .1, z: g.z, r: g.r, g: lambai(g.lintas && (L.di > 0 || L.tunggu > 0), i), top: X(g.w), bot: X(g.b), kain: g.pr, beg: false, kulit: KULIT[i], kepala: g.pr ? X(g.t) : RAMBUT[0], tud: g.pr, sc: 1.02 }); });
  }
  const GURU = [
    { mod: 'hadir', x: 12.6, z: 116.3, r: 1.1, w: '#E5322D', b: '#20242E', pr: false, lintas: true, n: 'Guru bertugas (hadir)' },
    { mod: 'pulang', x: 22.4, z: 130.2, r: -2.4, w: '#2130C8', b: '#1A2370', pr: true, t: '#DDE3F5', lintas: true, n: 'Guru bertugas (pulang)' },
    { mod: 'pulang', x: 28.6, z: 104, y: .1, r: -1.4, w: '#2130C8', b: '#20242E', pr: false, n: 'Guru bertugas (pulang)' },
    { mod: '*', x: 4.2, z: 112.8, r: -.6, w: '#DCE6EE', b: '#1B2336', pr: false }
  ]; GURU[2].x = 27.4; GURU[2].y = 1.2;

  /* ---------- tatasusunan kenderaan bergerak ---------- */
  const MAKSK = 64, kosong = n => { const a = new Float32Array(n * 12); for (let i = 0; i < n; i++) a[i * 12 + 1] = -20; return a; }; const D = {};
  const isi = (m, i, x, y, z, r, c, s = 1) => { const a = m.inst, k = i * 12; a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = s; a[k + 4] = r; a[k + 5] = 0; a[k + 6] = 0; a[k + 7] = 0; a[k + 8] = c[0]; a[k + 9] = c[1]; a[k + 10] = c[2]; a[k + 11] = 1; };
  function kemasKenderaan() {
    const n = { kereta: 0, van: 0, motor: 0 }; let b = 0, p = 0;
    for (const c of M.kend) {
      const m = D[c.jenis], i = n[c.jenis]; if (i * 12 >= m.inst.length) continue; n[c.jenis]++; const s = had(Math.min(c.s / 5, (c.p.L - c.s) / 5), .02, 1); isi(m, i, c.x, .1, c.z, c.r, c.warna, s);
      if (c.jenis === 'motor') { if (c.muat > 0 && b < 12) isi(D.bonceng, b++, c.x, .1, c.z, c.r, c.warna, s); }
      else if (c.pintu > .01 && p < 10) { const [hx, hz] = M.ruang(c, c.jenis === 'van' ? .75 : -.02, c.jenis === 'van' ? .93 : .85); isi(D.pintu, p++, hx, .1, hz, c.r - c.pintu * 1.15, c.warna, c.jenis === 'van' ? 1.22 : 1); }
    }
    for (const [k, v] of [['kereta', n.kereta], ['van', n.van], ['motor', n.motor], ['bonceng', b], ['pintu', p]]) for (let i = v, a = D[k].inst; i * 12 < a.length; i++) { a[i * 12 + 1] = -20; a[i * 12 + 3] = 0; }
  }

  /* ---------- kamera ---------- */
  const sempit = () => W / H < .85, jauh = d => d * had(1.35 / (W / H), 1, 2.05);
  const PANDANG = {
    semua: () => ({ yaw: rad(sempit() ? 8 : 20), pit: rad(sempit() ? 52 : 40), dist: jauh(132), tx: 31, ty: 0, tz: sempit() ? 150 : 148 }),
    khemah: () => ({ yaw: rad(sempit() ? 84 : 74), pit: rad(21), dist: jauh(25), tx: 37, ty: .8, tz: 145.6 }),
    van: () => ({ yaw: rad(-52), pit: rad(30), dist: jauh(40), tx: 55, ty: 1, tz: 158 }),
    lintas: () => ({ yaw: rad(48), pit: rad(23), dist: jauh(38), tx: 18, ty: 1, tz: 123 }),
    pagar: () => ({ yaw: rad(-20), pit: rad(20), dist: jauh(54), tx: 3, ty: 2, tz: 124 }),
    atas: () => ({ yaw: 0, pit: 1.553, dist: Math.max(132 / (2 * TAN * (W / H)), 100 / (2 * TAN)) * 1.06, tx: 33, ty: 0, tz: 149 })
  };
  const K = { yaw: rad(-30), pit: rad(18), dist: 210, tx: 20, ty: 0, tz: 120 }, G = { ...K }, cam = { eye: [0, 0, 0] }; let aksi = 0;
  const ke = (o, segera) => { Object.assign(G, o); while (G.yaw - K.yaw > Math.PI) K.yaw += 2 * Math.PI; while (K.yaw - G.yaw > Math.PI) K.yaw -= 2 * Math.PI; if (segera || tenang) Object.assign(K, G); aksi = 0; };
  function matriks(q, o) {
    const c = Math.cos(q.pit), E = window.SKEngine.M; o.eye = [q.tx + q.dist * Math.sin(q.yaw) * c, Math.max(1.2, q.ty + q.dist * Math.sin(q.pit)), q.tz + q.dist * Math.cos(q.yaw) * c];
    o.V = E.look(o.eye, [q.tx, q.ty, q.tz], q.pit > 1.5 ? [-Math.sin(q.yaw), 0, -Math.cos(q.yaw)] : [0, 1, 0]); o.P = E.persp(rad(38), W / H, Math.max(.25, Math.min(q.dist * .03, o.eye[1] * .4)), 2600); o.vp = E.mul(o.P, o.V); o.tx = q.tx; o.tz = q.tz; o.R = had(q.dist * .62, 26, 92); return o;
  }
  const tanah = (px, py) => { const o = matriks(G, {}), I = window.SKEngine.M.inv(o.vp), x = px / W * 2 - 1, y = 1 - py / H * 2, w = I[3] * x + I[7] * y + I[11] + I[15], p = [0, 1, 2].map(i => (I[i] * x + I[4 + i] * y + I[8 + i] + I[12 + i]) / w), d = p.map((v, i) => v - o.eye[i]); if (d[1] > -1e-4) return null; const t = -o.eye[1] / d[1], a = o.eye[0] + d[0] * t, b = o.eye[2] + d[2] * t; return Math.hypot(a - G.tx, b - G.tz) < G.dist * 2 ? [a, b] : null; };
  const zum = (k, px, py) => { const d = had(G.dist * k, 9, 300), f = d / G.dist, p = !ikut && px !== undefined ? tanah(px, py) : null; G.dist = d; if (p) { G.tx = p[0] + (G.tx - p[0]) * f; G.tz = p[1] + (G.tz - p[1]) * f; } aksi = performance.now(); bebas(); };
  const geser = (a, b, c, d) => { const p = tanah(a, b), q = p && tanah(c, d); if (!q) return; if (ikut) tetapIkut(null); G.tx += p[0] - q[0]; G.tz += p[1] - q[1]; };
  const bebas = () => { if (!ikut) $$('#kam [data-k]').forEach(b => b.setAttribute('aria-pressed', 'false')); };
  const jari = new Map(); let cubit = null, tekan = null, panMod = false;
  const dua = () => { const [a, b] = [...jari.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, s: Math.atan2(b.y - a.y, b.x - a.x) }; };
  cv.addEventListener('pointerdown', e => { if (jari.size > 1) return; cv.setPointerCapture(e.pointerId); jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); tekan = jari.size === 1 ? { g: 0, t: performance.now(), b: e.button } : null; cubit = jari.size === 2 ? dua() : null; aksi = performance.now(); });
  cv.addEventListener('pointermove', e => { const p = jari.get(e.pointerId); if (!p) return; const x = e.clientX, y = e.clientY, dx = x - p.x, dy = y - p.y; aksi = performance.now(); jari.set(e.pointerId, { x, y }); if (tekan) tekan.g += Math.abs(dx) + Math.abs(dy);
    if (jari.size === 1) { if (tekan && tekan.g < 5) return; if (panMod || e.shiftKey || (tekan && tekan.b === 2)) geser(p.x, p.y, x, y); else { const k = 4.4 / Math.max(700, Math.min(W, H) * 1.2); G.yaw -= dx * k; G.pit = had(G.pit + dy * k, rad(5), 1.553); } bebas(); }
    else if (cubit) { const q = dua(); zum(cubit.d / q.d, q.x, q.y); geser(cubit.x, cubit.y, q.x, q.y); let r = q.s - cubit.s; r = Math.atan2(Math.sin(r), Math.cos(r)); G.yaw += r; cubit = q; } });
  const angkat = e => { if (!jari.delete(e.pointerId)) return; cubit = null; if (e.type === 'pointerup' && tekan && tekan.g < 6 && performance.now() - tekan.t < 450 && tekan.b === 0) pilih(e.clientX, e.clientY); };
  cv.addEventListener('pointerup', angkat); cv.addEventListener('pointercancel', angkat); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); const d = had(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -160, 160) * (e.ctrlKey ? .0085 : .0013); zum(Math.exp(d), e.clientX, e.clientY); }, { passive: false });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: () => G.yaw -= .15, ArrowRight: () => G.yaw += .15, ArrowUp: () => G.pit = had(G.pit + .1, rad(5), 1.553), ArrowDown: () => G.pit = had(G.pit - .1, rad(5), 1.553), '+': () => zum(.85), '=': () => zum(.85), '-': () => zum(1.18) }[e.key]; if (k) { e.preventDefault(); aksi = performance.now(); k(); } });
  const unjur = (x, y, z) => { const m = cam.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w < .3 ? null : [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * W, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * H, w]; };
  /* ketik kenderaan untuk mengikutinya */
  function pilih(px, py) { let b = null, j = 34; for (const c of M.kend) { const q = unjur(c.x, 1, c.z); if (!q) continue; const d = Math.hypot(q[0] - px, q[1] - py); if (d < j) { j = d; b = c; } } if (b) tetapIkut(b); }
  function tetapIkut(c) { ikut = c; $('[data-k=ikut]').setAttribute('aria-pressed', !!c); if (c) { $$('#kam [data-k]:not([data-k=ikut])').forEach(b => b.setAttribute('aria-pressed', 'false')); let y = c.r + Math.PI + .5; ke({ yaw: y, pit: rad(27), dist: jauh(22), ty: 1, tx: c.x, tz: c.z }); } $('#status').textContent = ''; }

  /* ---------- label tempat ---------- */
  const LBL = [
    ['Khemah 1', T.khemah[0], 4.6, 142.2, 1], ['Khemah 2', T.khemah[1], 4.6, 142.2, 1], ['Khemah 3', T.khemah[2], 4.6, 142.2, 1], ['Tempat menunggu B', 20.5, 4.4, 142.2, 1], ['Tempat menunggu A', 27, 4.8, 112.8, 1], ['Lintasan pejalan kaki', 17.2, 1, 122, 1], ['Tempat berbumbung', 17.4, 4.2, 133.2, 2], ['Tempat turun bermotor', 48, 2.9, 112, 1],
    ['Surau RnR', 21.8, 7, 98.6, 1], ['Pondok Pengawal', 9, 5, 113, 1], ['Padang', 52, 1, 84, 1], ['Kawasan Sekolah', 2, 15, 20, 1], ['Kawasan Perumahan', 94, 6.5, 152, 1], ['Tidak dibenarkan parking', -28, 3.6, 151, 1], ['Dari highway', 104, 2.5, 191, 1], ['Dari laluan lama', -28, 2.5, 206, 1], ['Petak van', 65, 4, 162, 2]
  ].map(a => { const e = document.createElement('span'); e.textContent = a[0]; if (a[0].startsWith('Dari')) e.className = 'arah'; $('#label').appendChild(e); return { e, p: [a[1], a[2], a[3]], u: a[4], w: 0 }; });
  const lblGuru = GURU.slice(0, 3).map(g => { const e = document.createElement('span'); e.textContent = g.n; e.className = 'guru ' + g.mod; $('#label').appendChild(e); return { e, g, p: [g.x, (g.y || .1) + 2.3, g.z], u: 0, w: 0 }; });
  let kadarL = 0;
  function kemasLabel() {
    const pa = $('#angka').getBoundingClientRect(), ada = pa.width ? [[pa.left, pa.top, pa.right, pa.bottom]] : []; for (const l of [...lblGuru, ...LBL]) { let ok = label && !(l.g && l.g.mod !== M.S.mod), q = null; if (ok && l.u === 2 && K.dist > 90) ok = false; if (ok && l.g && K.dist > 190) ok = false; if (ok) { q = unjur(...l.p); ok = q && q[0] > 10 && q[0] < W - 10 && q[1] > 64 && q[1] < H - 90 && q[2] < 260; }
      if (ok) { if (!l.w) l.w = l.e.offsetWidth || 90; const x = q[0] - l.w / 2, y = q[1] - 26, r = [x - 3, y - 2, x + l.w + 3, y + 26]; if (ada.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1])) ok = false; else { ada.push(r); l.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
      if (l.ok !== ok) { l.ok = ok; l.e.style.opacity = ok ? 1 : 0; } }
  }

  /* ---------- butang ---------- */
  const tekanB = (sel, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b === v));
  $$('#mod button').forEach(b => b.onclick = () => { tekanB('#mod button', b); tetapIkut(null); M.mula(b.dataset.m); angka(true); ke(PANDANG[pandang]()); tekanB('#kam [data-k]', $(`[data-k=${pandang}]`)); });
  let pandang = 'semua';
  $$('#kam [data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'ikut') { if (ikut) { tetapIkut(null); return $('[data-k=semua]').click(); } const q = M.kend.filter(c => M.jenisHenti[c.p.nama] === 'kereta' && !c.selesai && c.slot === undefined).sort((a, c) => c.p.henti[0] - c.s < a.p.henti[0] - a.s ? -1 : 1); return tetapIkut(q[Math.floor(q.length / 2)] || M.kend[0] || null); } tetapIkut(null); pandang = k; tekanB('#kam [data-k]', b); ke(PANDANG[k]()); });
  const jeda = v => { main = v; $('#main').setAttribute('aria-label', v ? 'Jeda simulasi' : 'Mainkan simulasi'); $('#main').classList.toggle('jeda', !v); }; $('#main').onclick = () => jeda(!main);
  $('#laju').onclick = () => { laju = { 1: 2, 2: 4, 4: 1 }[laju]; $('#laju').textContent = laju + 'x'; $('#laju').setAttribute('aria-label', 'Kelajuan ' + laju + ' kali'); };
  $$('#trafik button').forEach((b, i) => b.onclick = () => { M.S.trafik = i; tekanB('#trafik button', b); });
  $('#lbl').onclick = () => { label = !label; $('#lbl').setAttribute('aria-pressed', label); }; $('#pan').onclick = () => { panMod = !panMod; $('#pan').setAttribute('aria-pressed', panMod); };
  $('#zin').onclick = () => zum(.78); $('#zut').onclick = () => zum(1.28);
  addEventListener('keydown', e => { if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); jeda(!main); } });
  const masa = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); let tA = 0;
  function angka(paksa) { const now = performance.now(); if (!paksa && now - tA < 250) return; tA = now; const s = M.stat, v = { aKereta: s.kereta, aMurid: s.murid, aBaris: M.baris(), aPurata: s.tBil ? masa(s.tJumlah / s.tBil) : '–', aMasa: masa(s.t) }; for (const k in v) { const e = $('#' + k); if (e.textContent !== String(v[k])) e.textContent = v[k]; } $('#nMurid').textContent = M.S.mod === 'hadir' ? 'Murid tiba di sekolah' : 'Murid sudah naik kenderaan';
    if (ikut) { const c = ikut, n = { kereta: 'Kereta', van: 'Van', motor: 'Motosikal' }[c.jenis], j = M.jenisHenti[c.p.nama]; $('#status').textContent = n + ': ' + (!j ? (c.p.nama === 'lalu' ? 'melalui jalan besar' : 'guru menuju pintu pagar') : c.henti && !c.selesai ? (M.S.mod === 'hadir' ? 'murid sedang turun' : 'murid sedang naik') + (j === 'kereta' ? ' di Khemah ' + (c.slot + 1) : '') : c.selesai ? 'keluar mengikut anak panah ke highway' : c.slot !== undefined ? 'menuju ' + (j === 'kereta' ? 'Khemah ' + (c.slot + 1) : 'tempat turun') : c.v < .5 ? 'menunggu giliran' : 'menuju sekolah'); } }

  /* ---------- gelung ---------- */
  function saiz() { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, ringan ? 1.5 : 2) * mutu, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } LBL.concat(lblGuru).forEach(l => l.w = 0); }
  addEventListener('resize', () => { saiz(); if (!ikut && !aksi) ke(PANDANG[pandang]()); });
  let lalu = 0, baki = 0, purata = 16, bil = 0; const t0 = performance.now();
  function gelung(now) {
    requestAnimationFrame(gelung); if (document.hidden) { lalu = now; return; } const mentah = Math.max(0, now - lalu) / 1000, dt = Math.min(.1, mentah); lalu = now; const t = (now - t0) / 1000;
    if (mentah < .5) { purata += (mentah * 1000 - purata) * .05; if (++bil > 80 && purata > 25 && mutu > .5) { mutu *= .84; saiz(); bil = 0; purata = 16; } }
    const ds = main ? dt * laju : 0; baki += ds; let n = 0; while (baki > 1 / 30 && n++ < 14) { M.langkah(1 / 30); baki -= 1 / 30; } if (n >= 14) baki = 0;
    kemasKenderaan(); kemasOrang(ds, t);
    if (ikut) { if (ikut.hilang) { tetapIkut(null); $('[data-k=semua]').click(); } else { G.tx = ikut.x; G.tz = ikut.z; if (!jari.size && now - aksi > 2500) { let d = ikut.r + Math.PI + .5 - G.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); G.yaw += d * Math.min(1, dt * .9); } } }
    G.tx = had(G.tx, -60, 150); G.tz = had(G.tz, -60, 240); const k = 1 - Math.exp(-dt * (jari.size || now - aksi < 700 ? 15 : ikut ? 7 : 3.4)); for (const q in K) K[q] += (G[q] - K[q]) * k;
    matriks(K, cam); const s = eng.s; s.time = t; s.pxm = 2 * TAN / cv.height; s.dekat = K.dist < 110; s.fogD = .00125 * Math.min(1, 215 / K.dist); eng.render(cam); kemasLabel(); angka();
  }
  const imej = u => new Promise((a, b) => { const i = new Image(); i.onload = () => a(i); i.onerror = b; i.src = u; });
  async function mula() {
    saiz(); M.mula('hadir');
    try {
      eng = new window.SKEngine.Engine(cv, ringan); const [sk, kpm] = await Promise.all([imej('assets/logo-sktbt.png'), imej('assets/logo-kpm-jata.png')]);
      try { await Promise.all(['20px Gemilang', '500 20px Fira', '600 20px Fira'].map(f => document.fonts.load(f))); } catch (e) { }
      await new Promise(r => setTimeout(r, 30)); window.SKModel.lengkap(eng, { sk, kpm }, ringan); eng.orang(window.SKModel.meshOrang(), window.SKModel.meshOrang(true), buf);
      const KR = kereta(), VN = van(), dyn = (v, n) => eng.instanced(v, kosong(n), true); D.kereta = dyn(KR, MAKSK); D.van = dyn(VN, 8); D.motor = dyn(motor(), 10); D.bonceng = dyn(bonceng(), 12); D.pintu = dyn(pintu(), 10);
      const tetap = (v, L, w) => { const a = new Float32Array(L.length * 12); L.forEach((p, i) => a.set([p[0], .1, p[1], 1, p[2], 0, 0, 0, ...(p[3] || w[i % w.length]), 1], i * 12)); eng.instanced(v, a, false); }; tetap(KR, T.parkir); tetap(VN, T.parkirVan, [[.94, .94, .92], [.93, .78, .16], [.8, .83, .86], [.94, .94, .92]]);
      Object.assign(eng.s, { build: 60, reveal: [400, 0], sun: [.62, .74, .44], sunCol: [3.3, 2.85, 2.1], sky: [.66, .80, 1.0], gnd: [.46, .42, .28], fog: [.86, 1.02, 1.12], zen: [.10, .36, .86], night: 0, dalam: false });
    } catch (e) { console.error(e); $('#muat p').textContent = 'Simulasi 3D ini memerlukan WebGL2. Cuba buka dengan Chrome, Edge atau Safari versi terkini.'; $('#muat').classList.add('ralat'); return; }
    ke(PANDANG.semua()); if (tenang) Object.assign(K, G); lalu = performance.now(); window.KAM = { ke, PANDANG, K, G, tetapIkut }; requestAnimationFrame(t => { gelung(t); $('#muat').classList.add('siap'); setTimeout(() => $('#muat').remove(), 700); });
  }
  mula();
})();
