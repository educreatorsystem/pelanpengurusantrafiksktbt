/* Simulasi trafik: pergerakan kereta, van, motosikal dan murid. Tiada lukisan di sini, jadi boleh diuji berasingan.
   Aliran mengikut anak panah pelan: jalan pagar -> khemah 1, 2, 3 -> keluar ke jalan besar -> arah highway. */
(function () {
  'use strict';
  const T = window.TAPAKTRAFIK, hyp = Math.hypot, had = (v, a, b) => Math.min(b, Math.max(a, v));
  let sd = 4217; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
  const DS = .25;

  /* ---------- laluan: garis patah dengan selekoh bulat, disampel setiap 0.25 m ---------- */
  class Laluan {
    constructor(nama, titik) {
      this.nama = nama; const P = []; const n = titik.length;
      const tambah = (x, z) => { const l = P[P.length - 1]; if (!l || hyp(l[0] - x, l[1] - z) > 1e-3) P.push([x, z]); };
      for (let i = 0; i < n; i++) {
        const b = titik[i], r0 = b[2] || 0; if (!i || i === n - 1 || !r0) { tambah(b[0], b[1]); continue; }
        const a = titik[i - 1], c = titik[i + 1], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = hyp(...u), lv = hyp(...v), d = Math.min(r0, lu * .5, lv * .5), p = [b[0] + u[0] / lu * d, b[1] + u[1] / lu * d], q = [b[0] + v[0] / lv * d, b[1] + v[1] / lv * d];
        for (let k = 0; k <= 14; k++) { const t = k / 14, m = 1 - t; tambah(m * m * p[0] + 2 * m * t * b[0] + t * t * q[0], m * m * p[1] + 2 * m * t * b[1] + t * t * q[1]); }
      }
      const X = [], Z = []; let baki = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = hyp(b[0] - a[0], b[1] - a[1]); let d = baki; for (; d < l; d += DS) { X.push(a[0] + (b[0] - a[0]) * d / l); Z.push(a[1] + (b[1] - a[1]) * d / l); } baki = d - l; }
      this.X = X; this.Z = Z; this.n = X.length; this.L = (this.n - 1) * DS;
      /* had laju: jenis jalan dan kelengkungan, kemudian brek awal sebelum selekoh */
      const V = this.V = X.map((x, i) => { const z = Z[i]; let v = z > 174 ? 9.5 : x < 4 && z > 126 ? 5.5 : x > 72 ? 7 : z < 126 ? 6 : 3.3; const a = this.arah(i * DS - 1), b = this.arah(i * DS + 1), k = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) / 2; if (k > .01) v = Math.min(v, Math.sqrt(1.9 / k)); return Math.max(2, v); });
      for (let i = this.n - 2; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 2 * 1.6 * DS));
    }
    i(s) { return had(Math.round(s / DS), 0, this.n - 1); }
    x(s) { const f = had(s / DS, 0, this.n - 1.001), i = Math.floor(f), t = f - i; return this.X[i] + (this.X[i + 1] - this.X[i]) * t; }
    z(s) { const f = had(s / DS, 0, this.n - 1.001), i = Math.floor(f), t = f - i; return this.Z[i] + (this.Z[i + 1] - this.Z[i]) * t; }
    arah(s) { return Math.atan2(this.x(s + .6) - this.x(s - .6), this.z(s + .6) - this.z(s - .6)); }
    /* jarak pada laluan yang paling hampir dengan satu titik */
    dekat(x, z) { let b = 1e9, k = 0; for (let i = 0; i < this.n; i++) { const d = hyp(this.X[i] - x, this.Z[i] - z); if (d < b) { b = d; k = i; } } return k * DS; }
    /* setiap kali laluan memasuki petak dikira berasingan, kerana van melalui simpang yang sama dua kali */
    julat([x0, z0, x1, z1]) { const o = []; let a = -1; for (let i = 0; i <= this.n; i++) { const d = i < this.n && this.X[i] > x0 && this.X[i] < x1 && this.Z[i] > z0 && this.Z[i] < z1; if (d && a < 0) a = i; if (!d && a >= 0) { o.push([a * DS, (i - 1) * DS]); a = -1; } } return o; }
  }
  const JAUH = 175, zk = T.zKereta, khemah = [[-1.5, zk, 4.6], [48, zk, 4.6], [48, 182.5, 5], [JAUH, 182.5]];
  const LAL = {
    highway: new Laluan('highway', [[JAUH, 187.5], [-1.5, 187.5, 6], ...khemah]),
    lama: new Laluan('lama', [[-30.5, 250], [-30.5, 182.5, 7], [-1.5, 182.5, 4.6], ...khemah]),
    lalu: new Laluan('lalu', [[JAUH, 187.5], [-25.5, 187.5, 6], [-25.5, 250]]),
    van: new Laluan('van', [[JAUH, 187.5], [75.5, 187.5, 6.5], [75.5, 122.7, 5], [63.7, 122.7, 5], [63.7, 146.5, 5], [54.4, 152, 5], [54.4, 182.5, 5], [JAUH, 182.5]]),
    motor: new Laluan('motor', [[JAUH, 187.5], [75.5, 187.5, 6.5], [75.5, 122.7, 5], [37, 122.7, 2.2], [37, 118.5, 2.2], [79.5, 118.5, 5], [79.5, 182.5, 5], [JAUH, 182.5]]),
    /* jalan di hadapan Tempat Menunggu A untuk motosikal sahaja, jadi kereta guru masuk melalui jalan pagar */
    guruA: new Laluan('guruA', [[JAUH, 187.5], [-6.5, 187.5, 6], [-6.5, 106, 6], [-15, 98, 6], [-20, 86, 6], [-24, 62, 8], [-30, 40, 8], [-32, 0]]),
    guruB: new Laluan('guruB', [[-30.5, 250], [-30.5, 182.5, 7], [-6.5, 182.5, 4.6], [-6.5, 106, 6], [-15, 98, 6], [-20, 86, 6], [-24, 62, 8], [-30, 40, 8], [-32, 0]])
  };
  /* simpang: hanya satu aliran melintas pada satu masa */
  const SIMPANG = { mulut: [-9.5, 174, 4, 185.4], keluar: [44.5, 175, 61, 185], kanan: [70, 177, 84, 185.4], pagar: [-10, 112, 2, 126.5] };
  for (const p of Object.values(LAL)) { p.simpang = []; for (const [id, r] of Object.entries(SIMPANG)) { if (p.nama !== 'lalu') p.julat(r).forEach((j, n) => p.simpang.push({ id, n: id + n, al: p.nama + n, a: j[0], b: j[1] })); } }
  /* hentian: kedudukan berhenti setiap laluan, yang paling hadapan dahulu */
  const HENTI = {
    kereta: { titik: T.khemah.map(x => [x, zk]), tunggu: [20.5, zk] },
    van: { titik: [[54.4, 166.5], [54.4, 158.6]], tunggu: [60.5, 148.4] },
    motor: { titik: T.motor.map(x => [x, 118.5]), tunggu: [40, 118.5] }
  };
  for (const h of Object.values(HENTI)) { h.seterusnya = 0; h.aktif = 0; }
  const jenisHenti = { highway: 'kereta', lama: 'kereta', van: 'van', motor: 'motor' };
  for (const [n, j] of Object.entries(jenisHenti)) { const p = LAL[n], h = HENTI[j]; p.henti = h.titik.map(t => p.dekat(t[0], t[1])); p.tunggu = p.dekat(...h.tunggu); }

  /* ---------- laluan murid ---------- */
  const DARAT = [[17.3, 142.2], [17.4, 137.2], [17.3, 130.6]], SEKOLAH = [[17.3, 115.6], [20, 112.8], [26.2, 111.6], [26.3, 110.2], [26.3, 105], [24, 103.9], [17, 103.9], [14, 103.6], [13.8, 101.2], [3, 101.1], [2.5, 86], [2.5, 70], [1.7, 58], [4, 47], [2.3, 42], [2.3, 30]];
  const iTangga = 2;
  const tinggi = (x, z) => { if (x > 24.4 && x < 28.2 && z > 105.4 && z < 110.1) return .1 + 1.1 * (1 - (z - 105.4) / 4.7); if (z > 102.3 && z < 105.5 && x > 14.4 && x < 28.2) return x > 16.6 ? 1.2 : .1 + 1.1 * (x - 14.4) / 2.2; return .1; };

  const WARNA = [[.93, .93, .94], [.70, .73, .77], [.13, .13, .15], [.72, .09, .11], [.13, .27, .55], [.36, .39, .44], [.84, .86, .88], [.50, .10, .18], [.80, .66, .30], [.10, .42, .46]];
  const MAKS = 190, orang = [], kend = [], stat = { kereta: 0, van: 0, motor: 0, murid: 0, tJumlah: 0, tBil: 0, t: 0 };
  const S = { mod: 'hadir', trafik: 1, t: 0, lintas: { di: 0, tunggu: 0, lama: 0, kereta: false }, jadual: {} };
  const TAHAP = [{ nama: 'Lengang', k: 10, maks: 5, v: 26, m: 22, g: 24 }, { nama: 'Biasa', k: 5.2, maks: 9, v: 19, m: 15, g: 20 }, { nama: 'Sesak', k: 2.6, maks: 16, v: 14, m: 10, g: 17 }];
  const kpd = (id, w) => { const d = S.jadual[id] = (S.jadual[id] === undefined ? rr(0, w * .6) : S.jadual[id]) - S.dt; if (d <= 0) { S.jadual[id] = w * rr(.7, 1.3); return true; } return false; };

  /* ---------- murid ---------- */
  function murid(x, z, P, o) {
    if (orang.length >= MAKS) return null;
    const m = Object.assign({ x, z, y: tinggi(x, z), r: 0, P, k: 0, v: rr(1.35, 1.75), ox: rr(-.9, .9), oz: rr(-.35, .35), pr: rnd() < .5, kulit: Math.floor(rnd() * 5), rambut: Math.floor(rnd() * 3), sc: rr(.70, .86), fase: rnd() * 6, lewat: 0, gerak: 0, umur: 0, hilang: false }, o); orang.push(m); return m;
  }
  function jalanMurid(m, dt) {
    m.umur += dt; m.gerak = 0; if (m.lewat > 0) { m.lewat -= dt; return; }
    if (!m.P || m.k >= m.P.length) { if (m.tamat) { const f = m.tamat; m.tamat = null; f(m); } return; }
    const p = m.P[m.k];
    /* berhenti di tepi lintasan sehingga guru memberi isyarat */
    if (p.l && !m.lintas) { m.tunggu = true; if (S.lintas.buka) { m.lintas = true; m.tunggu = false; } else { if (!m.sediaL) { const d = hyp(m.x - p[0] - m.ox, m.z - p[1]); if (d < 1.2) { m.r += Math.atan2(Math.sin(p.a - m.r), Math.cos(p.a - m.r)) * Math.min(1, dt * 6); return; } } } }
    const sempit = p.s ? .35 : 1, tx = p[0] + (p.t ? 0 : m.ox * sempit), tz = p[1] + (p.t ? 0 : m.oz), dx = tx - m.x, dz = tz - m.z, l = hyp(dx, dz);
    if (l < .18) { m.k++; if (p.h) m.lintas = false; return; }
    const v = m.v * (m.lintas ? 1.12 : 1), s = Math.min(l, v * dt); m.x += dx / l * s; m.z += dz / l * s; m.y = tinggi(m.x, m.z); const a = Math.atan2(dx, dz); m.r += Math.atan2(Math.sin(a - m.r), Math.cos(a - m.r)) * Math.min(1, dt * 8); m.gerak = v;
  }
  const t = (x, z, o) => Object.assign([x, z], o);
  const keSekolah = () => [t(17.3, 129.4, { l: 1, a: Math.PI }), t(17.3, 116.4, { h: 1 }), ...SEKOLAH.slice(1).map((p, i) => t(p[0], p[1], { s: i >= 1 }))];
  const habis = m => { m.hilang = true; if (S.mod === 'hadir') stat.murid++; };
  const keluarSekolah = () => SEKOLAH.slice(iTangga).reverse().map(p => t(p[0], p[1], { s: 1 }));

  /* ---------- kenderaan ---------- */
  let nombor = 0;
  function kenderaan(jenis, lal) {
    const p = LAL[lal]; if (kend.some(c => c.p === p && c.s - c.L / 2 < 9)) return null;
    if (kend.some(c => c.p !== p && Math.abs(c.x - p.X[0]) < 9 && Math.abs(c.z - p.Z[0]) < 1.5)) return null;
    const c = { id: ++nombor, jenis, p, s: 0, v: p.V[0] * .9, L: jenis === 'van' ? 5 : jenis === 'motor' ? 1.9 : 4.3, warna: jenis === 'van' ? pick([[.94, .94, .92], [.93, .78, .16], [.80, .83, .86]]) : pick(WARNA), pegang: {}, tJalan: 0, pintu: 0, roda: 0, mula: S.t, had: rr(.92, 1.05) };
    c.tp = jenis === 'van' ? 5 + Math.floor(rnd() * 3) : jenis === 'motor' ? 1 : pick([1, 1, 2, 2, 3]); c.muat = S.mod === 'hadir' ? c.tp : 0; c.arah = S.mod; letak(c); kend.push(c); return c;
  }
  const letak = c => { c.x = c.p.x(c.s); c.z = c.p.z(c.s); c.r = c.p.arah(c.s); };
  const ruang = (c, maju, kiri) => { const s = Math.sin(c.r), k = Math.cos(c.r); return [c.x + s * maju + k * kiri, c.z + k * maju - s * kiri]; }; /* kiri pemandu */
  const punca = (x, z) => [x, z];

  /* kawalan simpang: pemegang satu aliran; selepas tiga kenderaan, aliran lain diberi laluan */
  const kunci = {}; for (const id in SIMPANG) kunci[id] = { pegang: new Set(), al: null, bil: 0, giliran: new Map() };
  function mintaSimpang(c, q) {
    const k = kunci[q.id]; if (k.pegang.has(c)) return true; if (!k.giliran.has(c)) k.giliran.set(c, S.t); c.minta = q.al;
    let lain = null; for (const d of k.giliran.keys()) if (d.minta !== q.al && (!lain || k.giliran.get(d) < k.giliran.get(lain))) lain = d;
    const boleh = k.pegang.size ? k.al === q.al && (!lain || k.bil < 3) : !lain || k.giliran.get(c) <= k.giliran.get(lain) || (k.al === q.al && k.bil < 3);
    if (!boleh) return false; if (k.al !== q.al) { k.al = q.al; k.bil = 0; } k.bil++; k.pegang.add(c); k.giliran.delete(c); return true;
  }
  function lepas(c) { for (const k of Object.values(kunci)) { k.pegang.delete(c); k.giliran.delete(c); } }

  const B0 = 2.6, A0 = 1.9;
  function pandu(c, dt) {
    const p = c.p, depan = c.s + c.L / 2; let vm = p.V[p.i(c.s)] * c.had, jarak = 1e9; c.tJalan += dt;
    /* halangan di hadapan sepanjang laluan sendiri */
    const pandang = Math.min(24, 5 + c.v * c.v / (2 * B0) + c.v * 1.4 + 3);
    const calon = []; for (const d of kend) if (d !== c && hyp(d.x - c.x, d.z - c.z) < pandang + 8) calon.push(d);
    if (calon.length) { luar: for (let u = 0; u <= pandang; u += .5) { const x = p.x(depan + u), z = p.z(depan + u); if (depan + u > p.L) break; for (const d of calon) { const q = d.L / 2 - .5, sx = Math.sin(d.r), cz = Math.cos(d.r); for (let e = -1; e <= 1; e++) if (hyp(d.x + sx * q * e - x, d.z + cz * q * e - z) < 1.45) { if (d.p === p && d.s < c.s) continue; jarak = Math.min(jarak, u - .9); break luar; } } } }
    /* murid di laluan */
    for (const m of orang) if (hyp(m.x - c.x, m.z - c.z) < 11) for (let u = 0; u < 6; u += .6) if (hyp(m.x - p.x(depan + u), m.z - p.z(depan + u)) < 1.15) { jarak = Math.min(jarak, u - 1.2); break; }
    /* simpang */
    for (const q of p.simpang) { const mula = q.a - .8; if (c.s - c.L / 2 > q.b) { if (!(c.pegang[q.n] === 2)) { c.pegang[q.n] = 2; kunci[q.id].pegang.delete(c); kunci[q.id].giliran.delete(c); } continue; } if (depan > mula + .4 && c.pegang[q.n]) continue; const d = mula - depan; if (d < 3 + c.v * c.v / (2 * B0) + c.v) { if (jarak > d + 1 && mintaSimpang(c, q)) c.pegang[q.n] = 1; else jarak = Math.min(jarak, d); } }
    /* lintasan pejalan kaki */
    if (p.garisan) { const d = p.garisan - depan; if (d > -.5 && d < 14) { const L = S.lintas; if (L.di > 0 || (L.tunggu > 0 && !L.kereta)) { jarak = Math.min(jarak, d); if (c.v < .2) L.sabar = (L.sabar || 0) + dt; } } }
    /* hentian */
    if (p.henti && !c.selesai) { const h = HENTI[jenisHenti[p.nama]];
      if (c.slot === undefined) { const d = p.tunggu - c.s; if (d < 12 && d > -2) { if (h.seterusnya < h.titik.length && jarak > d - 3.5 && !kend.some(o => o !== c && o.p.henti && jenisHenti[o.p.nama] === jenisHenti[p.nama] && o.slot === undefined && !o.selesai && o.p.tunggu - o.s < d && o.p.tunggu - o.s > -2)) { c.slot = h.seterusnya++; h.aktif++; } else jarak = Math.min(jarak, d); } }
      if (c.slot !== undefined) { const d = p.henti[c.slot] - c.s; if (!c.henti) { jarak = Math.min(jarak, d); if (d < .35 && c.v < .5) { c.henti = true; c.v = 0; c.tH = 0; c.dipanggil = 0; c.naik = 0; } } }
    }
    if (c.henti && !c.selesai) { c.v = 0; layan(c, dt); letak(c); return; }
    const vs = jarak < 1e8 ? Math.sqrt(Math.max(0, 2 * 1.9 * Math.max(0, jarak - .05))) : 99, sasar = Math.min(vm, vs);
    c.v = sasar < c.v ? Math.max(sasar, c.v - (jarak < 2 ? 6 : B0 + 1) * dt) : Math.min(sasar, c.v + A0 * dt); if (jarak <= .05) c.v = 0;
    c.brek = sasar < c.v + .02 && c.v < 3 && jarak < 4; c.s += c.v * dt; c.roda += c.v * dt; letak(c);
    if (c.slot !== undefined && c.selesai && !c.lepasH && c.s - p.henti[c.slot] > 5) { c.lepasH = true; const h = HENTI[jenisHenti[p.nama]]; if (--h.aktif === 0) h.seterusnya = 0; }
    if (c.s >= p.L - .5) { c.hilang = true; lepas(c); }
  }

  /* menurunkan murid (hadir) atau mengambil murid (pulang) di hentian */
  function layan(c, dt) {
    c.tH += dt; const j = jenisHenti[c.p.nama], siap = () => { c.pintu = Math.max(0, c.pintu - dt * 2); if (c.pintu <= 0) { c.selesai = true; stat[j]++; if (j === 'kereta') { stat.tJumlah += S.t - (c.tMasuk || c.mula); stat.tBil++; } } };
    if (c.tH > .4 && !c.tutup) c.pintu = Math.min(1, c.pintu + dt * 2.4); if (c.tutup) return siap();
    const pintu = ruang(c, j === 'van' ? .2 : j === 'motor' ? -.3 : -.55, j === 'motor' ? .8 : 1.45);
    if (c.arah === 'hadir') {
      if (c.pintu >= 1 && c.muat > 0 && c.tH > 1) { c.muat--; c.tH = j === 'van' ? .15 : 0; if (c.pintu >= 1) c.tH = Math.max(c.tH, .2);
        const sek = keSekolah(); let P;
        if (j === 'motor') P = [t(c.x + rr(-.5, .5), 115.2), t(33, 113.4), ...sek.slice(3)];
        else if (j === 'van') P = [t(pintu[0] + .3, c.z - 3.4, { t: 1 }), t(55.4, 154.4), t(51, 149.8, { t: 1 }), t(51, 138.1, { s: 1 }), t(27, 138.1, { s: 1 }), ...DARAT.slice(1).map(p => t(...p)), ...sek];
        else P = [t(c.x - .5 + rr(-.3, .3), 142.4), ...T.khemah.filter(x => x < c.x - 3).map(x => t(x, 142.4, { s: 1 })), ...DARAT.map(p => t(...p)), ...sek];
        murid(pintu[0], pintu[1], P, { tamat: habis, r: c.r + 1.57, dari: c }); }
      if (c.muat === 0) { c.tAkhir = (c.tAkhir || 0) + dt; if (c.tAkhir > 1.5 && !orang.some(m => m.dari === c && hyp(m.x - c.x, m.z - c.z) < 2.3)) c.tutup = true; }
    } else {
      if (c.pintu >= 1) { while (c.dipanggil < c.tp) { const ada = orang.filter(m => m.sedia === (j === 'motor' ? 'A' : 'B')).sort((a, b) => a.sejak - b.sejak)[0]; if (!ada) break; c.dipanggil++; ada.sedia = null; ada.tempat = null; ada.ox = rr(-.3, .3); ada.lewat = c.dipanggil * .5;
          ada.P = j === 'motor' ? [t(c.x, 115.4, { s: 1 }), t(pintu[0], pintu[1], { t: 1 })] : j === 'van' ? [t(26, 138.1, { s: 1 }), t(51, 138.1, { s: 1 }), t(51, 149.8, { t: 1 }), t(55.4, 154.4), t(pintu[0] + .3, c.z - 3.4, { t: 1 }), t(pintu[0], pintu[1], { t: 1 })] : [...T.khemah.slice().reverse().filter(x => x <= c.x + 1).map(x => t(x - .6, 142.4, { s: 1 })), t(pintu[0], pintu[1], { t: 1 })]; ada.k = 0;
          ada.tamat = m => { m.hilang = true; c.naik++; c.muat++; stat.murid++; }; } }
      const cukup = c.naik >= c.tp || (c.naik > 0 && c.naik === c.dipanggil && c.tH > 16); if (cukup) { c.tAkhir = (c.tAkhir || 0) + dt; if (c.tAkhir > .8) c.tutup = true; }
    }
  }

  /* murid menunggu dalam Tempat menunggu A dan B (waktu pulang) */
  const petak = (x0, z0, n, m, d) => Array.from({ length: n * m }, (_, i) => [x0 + (i % n) * d, z0 + Math.floor(i / n) * d]);
  const TEMPAT = { B: petak(16.2, 140.9, 9, 4, 1.02), A: petak(30, 112.3, 7, 2, 1.15) };
  function keTempat(m, id) { const g = new Set(orang.filter(o => o.tempat && o.tempat[0] === id).map(o => o.tempat[1])), i = TEMPAT[id].findIndex((_, k) => !g.has(k)); m.tempat = [id, i < 0 ? 0 : i]; const p = TEMPAT[id][m.tempat[1]]; m.P = [t(p[0], p[1], { t: 1 })]; m.k = 0; m.tamat = o => { o.sedia = id; o.sejak = S.t; o.hadap = id === 'A' ? .3 : 0; }; }
  function muridPulang(id, terus) {
    if (terus) { const p = TEMPAT[id][orang.filter(o => o.tempat && o.tempat[0] === id).length]; if (!p) return; const m = murid(p[0], p[1], [], { tempat: [id, orang.filter(o => o.tempat && o.tempat[0] === id).length], sedia: id, sejak: S.t }); return m; }
    const P = keluarSekolah(); if (id === 'B') P.push(t(17.3, 116.2, { l: 1, a: 0 }), t(17.3, 129.6, { h: 1 }), t(17.4, 137.2)); else P.push(t(30, 113.4));
    murid(SEKOLAH[SEKOLAH.length - 1][0], SEKOLAH[SEKOLAH.length - 1][1], P, { tamat: m => keTempat(m, id) });
  }

  function langkah(dt) {
    S.t += dt; S.dt = dt; stat.t += dt; const J = TAHAP[S.trafik], hadir = S.mod === 'hadir';
    const masuk = kend.filter(c => jenisHenti[c.p.nama] === 'kereta' && !c.selesai); if (masuk.length < J.maks && kpd('k', J.k)) { const l = rnd() < .5 ? 'highway' : 'lama'; kenderaan('kereta', l) || kenderaan('kereta', l === 'lama' ? 'highway' : 'lama'); }
    if (kend.filter(c => c.jenis === 'van' && !c.selesai).length < 3 && kpd('v', J.v)) kenderaan('van', 'van');
    if (kend.filter(c => c.jenis === 'motor' && !c.selesai).length < 4 && kpd('m', J.m)) kenderaan('motor', 'motor');
    if (kpd('l', [16, 11, 9][S.trafik])) kenderaan('kereta', 'lalu');
    if (hadir && kpd('g', J.g)) kenderaan('kereta', rnd() < .6 ? 'guruA' : 'guruB');
    if (!hadir) { const sb = orang.filter(o => o.sedia === 'B').length; if (sb < 28 && orang.length < 150 && kpd('pb', [2.6, 1.7, 1.3][S.trafik])) muridPulang('B'); if (orang.filter(o => o.sedia === 'A').length < 5 && kpd('pa', J.m * .9)) muridPulang('A'); }
    /* guru di lintasan: murid didahulukan, kereta diberi laluan selepas menunggu lama */
    const L = S.lintas; L.tunggu = orang.filter(m => m.tunggu && !m.lintas).length; L.di = orang.filter(m => m.lintas && m.z > 116.5 && m.z < 129.2).length; const dalam = kend.some(c => c.p.garisan && c.x + c.L / 2 > T.lintas[0] - 1 && c.x - c.L / 2 < T.lintas[1] + 2.2), dekat = kend.some(c => c.p.garisan && c.x - c.L / 2 < T.lintas[1] + 4 && c.x > T.lintas[1] && c.v > 2.5);
    if ((L.sabar || 0) > 7) { L.kereta = true; L.sabar = 0; L.tK = 0; } if (L.kereta) { L.tK += dt; if (L.tK > 5 && !dalam) L.kereta = false; } L.buka = !dalam && !dekat && !L.kereta;
    for (const c of kend) { if (!c.tMasuk && jenisHenti[c.p.nama] === 'kereta' && c.z < 180) c.tMasuk = S.t; pandu(c, dt); }
    for (const m of orang) { if (m.sedia) { m.gerak = 0; m.umur += dt; m.r += Math.atan2(Math.sin(m.hadap - m.r), Math.cos(m.hadap - m.r)) * Math.min(1, dt * 3) || 0; } else jalanMurid(m, dt); }
    for (const A of [kend, orang]) for (let i = A.length - 1; i >= 0; i--) if (A[i].hilang) A.splice(i, 1);
  }
  function mula(mod, panas = 115) {
    S.mod = mod; kend.length = orang.length = 0; S.jadual = {}; S.lintas = { di: 0, tunggu: 0 }; for (const h of Object.values(HENTI)) h.seterusnya = h.aktif = 0; for (const k of Object.values(kunci)) { k.pegang.clear(); k.giliran.clear(); k.al = null; k.bil = 0; }
    if (mod === 'pulang') { for (let i = 0; i < 22; i++) muridPulang('B', true); for (let i = 0; i < 5; i++) muridPulang('A', true); orang.forEach(m => { m.hadap = 0; }); }
    for (let i = 0; i < panas * 20; i++) langkah(.05); Object.assign(stat, { kereta: 0, van: 0, motor: 0, murid: 0, tJumlah: 0, tBil: 0, t: 0 });
  }
  const baris = () => kend.filter(c => jenisHenti[c.p.nama] === 'kereta' && !c.selesai && c.slot === undefined && c.v < 2 && c.z < 192).length;
  window.SIMTRAFIK = { S, TAHAP, LAL, HENTI, kend, orang, stat, langkah, mula, baris, ruang, MAKS, jenisHenti, kunci };
})();
