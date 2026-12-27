/* Máy tự chơi: node thu/may_choi.js [số ván] */
const { Luat: L } = require('../js/luat.js');
const N = +process.argv[2] || 40, dt = 1 / 20;
function choi(kieu, W, seed) {
  const g = L.taoVan(W, seed); let tb = 0, tn = 0, tm = 0, loai3 = { C01: 0, C02: 0, C03: 0 };
  const lichSu = {};
  while (g.t < 1500 && g.pha !== 'thang' && g.pha !== 'thua') {
    L.buoc(g, dt); g.sk.length = 0;
    const n = L.soLon(g); for (let i = 1; i <= n; i++) lichSu[i] = lichSu[i] || Math.round(g.t);
    tb += dt; tn += dt; tm += dt;
    const k = g.khach;
    const vung = kieu === 'vung';
    if (tn > (vung ? 1.1 : .45)) { tn = 0; if (g.bot.length) { const b = g.bot[0]; L.nhat(g, b.x, b.y, 30); } }     // tay người: hai lần nhặt mỗi giây
    if (kieu !== 'motCaVang' && k && tb > (vung ? .55 : .28) && (k.tt !== 'met' || k.loai === 'Q01')) { tb = 0; L.chamKhach(g, k.x, k.y); }
    if (tm < (vung ? 1.2 : .7)) continue; tm = 0;
    if (kieu === 'dodam') { for (let i = 0; i < 3; i++) if (g.tien > 30) L.thaMoi(g, 200 + g.r() * (W - 400), 340, 'cam'); if (g.tien > 160) L.mua(g, 'C00'); continue; }
    if (k && k.loai === 'Q02' && k.tt === 'met') { if (!L.moCong(g) || k.tt === 'met') if (g.cam.length < 2) L.thaMoi(g, Math.min(k.x + 220, g.congX), 560, 'cam'); continue; }
    if (vung && g.r() < .3) { L.thaMoi(g, 150 + g.r() * (W - 300), 400, 'cam'); continue; }
    if (g.trong < (vung ? 45 : 60) && g.cong <= 0 && kieu !== 'motCaVang') L.moCong(g);
    const san = f => f.loai === 'C15' && f.co === 2, doi = g.ca.filter(f => !san(f) && f.doi > (f.co === 2 ? 45 : 28)).sort((a, b) => b.doi - a.doi);
    const rau = doi.filter(f => f.loai === 'C03'), cam = doi.filter(f => f.loai !== 'C03');
    if (cam.length > g.cam.filter(c => c.loai !== 'rau' && c.y < 700).length) { const f = cam[0]; L.thaMoi(g, f.x, f.loai === 'C01' ? 600 : f.y - 40, f.co === 0 && !vung ? 'bot' : 'cam'); }
    if (rau.length && !g.cam.some(c => c.loai === 'rau')) L.thaMoi(g, rau[0].x, rau[0].y - 40, 'rau');
    if (g.tien < 60) continue;
    if (kieu === 'motCaVang') { if (g.tien > 150) L.mua(g, 'C00'); continue; }
    const vang = g.ca.filter(f => f.loai === 'C00').length, du = 45;
    const m = (ma, giu) => { const p = L.gia(g, ma); if (p !== null && g.mo[ma] && g.tien >= p + (giu || du)) return L.mua(g, ma); };
    if (g.ca.some(f => san(f) && f.doi > 50) && !g.ca.some(f => f.loai === 'C00' && f.co < 2)) { m('C00', 5); continue; }
    if (vang < 4) { m('C00'); continue; }
    let xong = false; for (const c of ['C02', 'C01', 'C03']) if (g.mo[c] && !g.ca.some(f => f.loai === c)) { m(c); xong = true; break; }
    if (xong) continue;
    if (kieu !== 'khongSan' && g.mo.C15 && g.ca.filter(f => f.loai === 'C15').length < (kieu === 'nhieuSan' ? 4 : 1)) { m('C15'); continue; }
    if (g.tiaLv < 1) { m('tia'); continue; } if (g.camLv < 1) { m('cam'); continue; }
    if (g.ban.length < 1) { m('E03'); continue; } if (vang < 6) { m('C00'); continue; } if (g.ban.length < 2) { m('E17'); continue; } if (g.ban.length < 3) { m('E18'); continue; }
    m('cam', 200) || m('tia', 200);
  }
  return { pha: g.pha, t: g.t, so: L.soLon(g), tien: g.tien, trong: g.trong, dem: g.dem, ls: lichSu };
}
for (const W of [1200, 1950]) for (const kieu of ['dungY', 'vung', 'dodam', 'motCaVang', 'khongSan', 'nhieuSan']) {
  const r = []; for (let i = 1; i <= N; i++) r.push(choi(kieu, W, i * 77));
  const tb = f => (r.reduce((a, b) => a + f(b), 0) / N).toFixed(1), th = r.filter(x => x.pha === 'thang');
  const ts = th.map(x => x.t / 60).sort((a, b) => a - b);
  console.log(W, kieu.padEnd(10), 'thắng', th.length + '/' + N, 'thua', r.filter(x => x.pha === 'thua').length, '| phút', ts.length ? `${ts[0].toFixed(1)} - ${ts[ts.length >> 1].toFixed(1)} - ${ts[ts.length - 1].toFixed(1)}` : '-', '| cá lớn', tb(x => x.so), 'tiền', tb(x => x.tien), 'nước', tb(x => x.trong), 'mất cá', tb(x => x.dem.mat), 'chết đói', tb(x => x.dem.doi), 'quà', tb(x => x.dem.qua), 'cá mồi', tb(x => x.dem.moi), 'nhặt', tb(x => x.dem.nhat), 'cứu', tb(x => x.dem.cuu), 'trứng hỏng', tb(x => x.dem.hong), 'thừa', tb(x => x.dem.thua), 'xu vỡ', tb(x => x.dem.vo));
  if (kieu === 'dungY') console.log('   mốc cá lớn (giây):', JSON.stringify(r[0].ls));
}
