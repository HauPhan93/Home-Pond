/* Máy tự chơi: node thu/may_choi.js [số ván] */
const { Luat: L } = require('../js/luat.js');
const N = +process.argv[2] || 40, dt = 1 / 20;
const DOI = ['E03', 'E06', 'E18'];
function choi(kieu, W, seed, man, doi) {
  const g = L.taoVan(W, seed, { man, doi: kieu === 'khongDoi' ? [] : doi || DOI }); let tb = 0, tn = 0, tm = 0, loi = 0;
  const lichSu = {}, tl = []; let moc = 120;
  while (g.t < g.dai + 300 && g.pha !== 'thang' && g.pha !== 'thua') {
    L.buoc(g, dt); g.sk.length = 0;
    const n = L.soLon(g); for (let i = 1; i <= n; i++) lichSu[i] = lichSu[i] || Math.round(g.t); if (g.t >= moc) { tl.push(g.tien + '/' + g.ca.length + '/' + (g.tiaLv + 1)); moc += 120; }
    tb += dt; tn += dt; tm += dt;
    const ks = g.quai.filter(q => q.tt !== 'di'), tre = ks.find(q => q.loai === 'Q02' && q.tt === 'met'), k = ks.filter(q => q !== tre).sort((a, b) => b.bung.length - a.bung.length)[0] || tre;
    if (kieu === 'nhinThoi') continue;
    const vung = kieu === 'vung';
    if (tn > (vung ? 1.1 : .45)) { tn = 0; if (g.bot.length) { const b = g.bot[0]; L.nhat(g, b.x, b.y, 30); } }     // tay người: hai lần nhặt mỗi giây
    if (k && tb > (vung ? .55 : .28) && (k.tt !== 'met' || k.loai === 'Q01')) { tb = 0; L.chamKhach(g, k.x, k.y); }
    if (tm < (vung ? 1.2 : .7)) continue; tm = 0;
    if (kieu === 'dodam') { for (let i = 0; i < 3; i++) if (g.tien > 30) L.thaMoi(g, 200 + g.r() * (W - 400), 340, 'cam'); if (g.tien > 160) L.mua(g, 'C00'); continue; }
    if (tre) { if (Math.abs(tre.x - g.congX) < 270) L.moCong(g); else if (g.cam.filter(c => c.loai !== 'rau').length < 2) L.thaMoi(g, Math.min(tre.x + 220, g.congX), 560, 'cam'); }
    if (vung && g.r() < .3) { L.thaMoi(g, 150 + g.r() * (W - 300), 400, 'cam'); continue; }
    if (g.trong < (vung ? 45 : 60) && g.cong <= 0) L.moCong(g);
    if (g.trong < (vung ? 45 : 62) && g.cong > 0 && g.tien > 60 && kieu !== 'khongChoi') L.quet(g, W / 2, 600);
    const san = f => f.loai === 'C15' && f.co === 2, doi = g.ca.filter(f => !san(f) && f.doi > (f.co === 2 ? 45 : 28)).sort((a, b) => b.doi - a.doi);
    const rau = doi.filter(f => f.loai === 'C03'), cam = doi.filter(f => f.loai !== 'C03');
    if (cam.length > g.cam.filter(c => c.loai !== 'rau' && c.y < 700).length) { const f = cam[0]; L.thaMoi(g, f.x, f.loai === 'C01' ? 600 : f.y - 40, f.co === 0 && !vung ? 'bot' : 'cam'); }
    if (rau.length && !g.cam.some(c => c.loai === 'rau')) L.thaMoi(g, rau[0].x, rau[0].y - 40, 'rau');
    if (g.tien < 60) continue;
    const vang = g.ca.filter(f => f.loai === 'C00').length, du = 45;
    const m = (ma, giu) => { const p = L.gia(g, ma); if (p !== null && g.mo[ma] && g.tien >= p + (giu || du)) return L.mua(g, ma); };
    if (g.ca.some(f => san(f) && f.doi > 50) && !g.ca.some(f => f.loai === 'C00' && f.co < 2)) { m('C00', 5); continue; }
    if (vang < 3) { m('C00'); continue; }
    const co = l => g.ca.filter(f => f.loai === l).length;
    if (kieu !== 'khongSung' && g.tiaLv < Math.min(4, g.luot) && g.mo.tia && (g.ca.length >= 6 || L.gia(g, 'tia') < 400)) { m('tia'); continue; }
    if (kieu === 'chiVang') { if (g.ca.length < 14) { m('C00'); continue; } }
    else {
      if (g.mo.C05 && co('C05') < 2) { m('C05'); continue; }
      if (g.mo.C06 && co('C06') < 2) { m('C06'); continue; }
    }
    if (kieu !== 'chiVang') {
      let xong = false;
      for (const [c, n] of [['C02', 1], ['C01', 1], ['C03', 1], ['C15', kieu === 'khongSan' ? 0 : kieu === 'nhieuSan' ? 4 : 1], ['C02', 3], ['C01', 3], ['C03', 4]]) if (g.mo[c] && co(c) < n && g.ca.length < (vung ? 14 : 18)) { m(c); xong = true; break; }
      if (xong) continue;
    }
    if (kieu !== 'khongSung') m('cam', 200) || m('tia', 200);
  }
  return { pha: g.pha, t: g.t, so: L.soLon(g), tien: g.tien, trong: g.trong, dem: g.dem, ls: lichSu, tl, sao: g.sao || 0, dai: g.dai };
}
const CHAY = [];
for (const kieu of ['dungY', 'vung', 'chiVang', 'khongSung', 'khongDoi', 'khongSan', 'khongChoi', 'dodam', 'nhinThoi']) CHAY.push([1200, kieu, 1], [1950, kieu, 1]);
for (const man of [2, 3, 5]) CHAY.push([1200, 'dungY', man], [1950, 'vung', man], [1600, 'khongSung', man]);
for (const d of Object.keys(L.BAN)) CHAY.push([1600, 'dungY', 1, [d]]);
for (const [W, kieu, man, doi] of CHAY) {
  const r = []; for (let i = 1; i <= N; i++) r.push(choi(kieu, W, i * 77, man, doi));
  const tb = f => (r.reduce((a, b) => a + f(b), 0) / N).toFixed(1), th = r.filter(x => x.pha === 'thang');
  const ts = th.map(x => x.t / 60).sort((a, b) => a - b);
  console.log(W, 'màn', man, kieu.padEnd(10), doi ? doi.join() : '', 'sao', tb(x => x.sao), 'thắng', th.length + '/' + N, 'thua', r.filter(x => x.pha === 'thua').length, '| phút', ts.length ? `${ts[0].toFixed(1)} - ${ts[ts.length >> 1].toFixed(1)} - ${ts[ts.length - 1].toFixed(1)}` : '-', '| cá lớn', tb(x => x.so), 'tiền', tb(x => x.tien), 'nước', tb(x => x.trong), 'mất cá', tb(x => x.dem.mat), 'chết đói', tb(x => x.dem.doi), 'quét', tb(x => x.dem.quet), 'quà', tb(x => x.dem.qua), 'cá mồi', tb(x => x.dem.moi), 'nhặt', tb(x => x.dem.nhat), 'cứu', tb(x => x.dem.cuu), 'trứng hỏng', tb(x => x.dem.hong), 'thừa', tb(x => x.dem.thua), 'xu vỡ', tb(x => x.dem.vo));
  if (kieu === 'dungY' || kieu === 'vung' || kieu === 'chiVang') console.log('   mốc cá lớn (giây):', JSON.stringify(r[0].ls), 'xu/cá/súng mỗi 2 phút:', r[0].tl.join(' '));
}
