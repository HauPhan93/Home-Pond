/* Máy tự chơi: node thu/may_choi.js [số ván]
   Tốc độ tay: chủ dự án báo 29/12/2026 là người chơi bấm bằng 2 tới 3 ngón, 5 tới 7 phát mỗi giây.
   Mỗi dòng xếp theo khá, trung bình, yếu; số là giây giữa hai lần chạm, trung: phần phát bắn trúng */
const TAY = { mot: [1 / 7, 1 / 6, 1 / 5], hai: [1 / 7, 1 / 6, 1 / 5], trung: [.92, .85, .75], nhat: [.7, 1, 1.4], viec: [.95, 1.25, 1.6] };
const { Luat: L } = require('../js/luat.js');
const N = +process.argv[2] || 40, dt = 1 / 20;
const DOI = ['E03', 'E06', 'E08'];
function choi(kieu, W, seed, man, doi) {
  const g = L.taoVan(W, seed, { man, doi: kieu === 'khongDoi' ? [] : doi || DOI }); let tb = 0, tn = 0, tm = 0, loi = 0;
  const lichSu = {}, tl = []; let moc = 120;
  while (g.t < g.dai + 300 && g.pha !== 'thang' && g.pha !== 'thua') {
    L.buoc(g, dt); g.sk.length = 0;
    const n = L.soLon(g); for (let i = 1; i <= n; i++) lichSu[i] = lichSu[i] || Math.round(g.t); if (g.t >= moc) { tl.push(g.tien + '/' + g.ca.length + '/' + (g.tiaLv + 1)); moc += 120; }
    tb += dt; tn += dt; tm += dt;
    const ks = g.quai.filter(q => q.tt !== 'di' && L.duoiNuoc(q)), tre = ks.find(q => q.loai === 'Q02' && q.tt === 'met'), k = ks.filter(q => q !== tre).sort((a, b) => b.bung.length - a.bung.length)[0] || tre;
    if (kieu === 'nhinThoi') continue;
    const vung = kieu === 'vung', vua = kieu === 'vua', bac = vung ? 2 : vua ? 1 : 0; if (g.hop.length) L.moHop(g, g.hop[0].x, g.hop[0].y);
    if (tn > TAY.nhat[bac]) { tn = 0; if (g.bot.length) { const b = g.bot[0]; L.nhat(g, b.x, b.y, 30); } }
    const nhip = TAY[ks.filter(q => q.tt !== 'met').length > 1 ? 'hai' : 'mot'][bac];
    if (k && tb > nhip && (k.tt !== 'met' || k.loai === 'Q01')) { tb = Math.min(dt, tb - nhip); if (g.r() < TAY.trung[bac]) L.chamKhach(g, k.x, k.y); }
    if (tm < TAY.viec[bac]) continue; tm = 0;
    if (kieu === 'dodam') { for (let i = 0; i < 3; i++) if (g.tien > 30) L.thaMoi(g, 200 + g.r() * (W - 400), 340); if (g.tien > 160) L.mua(g, 'C00'); continue; }
    if (tre) { if (Math.abs(tre.x - g.congX) < 270) L.moCong(g); else if (g.cam.length < 2) L.thaMoi(g, Math.max(tre.x - 220, g.congX), 560); }
    if ((vung && g.r() < .3) || (vua && g.r() < .13)) { L.thaMoi(g, 150 + g.r() * (W - 300), 400); continue; }
    if (g.trong < (vung ? 45 : 60) && g.cong <= 0) L.moCong(g);
    if (g.trong < (vung ? 45 : 62) && g.cong > 0 && g.tien > L.giaChoi(g) + 60 && kieu !== 'khongChoi') L.quet(g, W / 2, 600);
    const san = f => f.loai === 'C15' && f.co === 2, doi = g.ca.filter(f => !san(f) && f.doi > (f.co === 2 ? 45 : 28)).sort((a, b) => b.doi - a.doi);
    if (doi.length > g.cam.filter(c => c.y < 700).length) { const f = doi[0]; L.thaMoi(g, f.x, f.loai === 'C01' ? 600 : f.y - 40); }
    if (!vung && !vua && kieu !== 'khongThuoc' && g.ca.length >= 8) { for (const k of ['tien', 'no']) if (!g.thuoc[k] && g.tien > L.giaThuoc(g, k) * 3) L.uong(g, k); }
    if (g.tien < 60) continue;
    const vang = g.ca.filter(f => f.loai === 'C00' || f.loai === 'C09').length, du = 45;
    const m = (ma, giu) => { const p = L.gia(g, ma); if (p !== null && g.mo[ma] && g.tien >= p + (giu || du)) return L.mua(g, ma); };
    if (g.ca.some(f => san(f) && f.doi > 50) && !g.ca.some(f => f.loai === 'C00' && f.co < 2)) { m('C00', 5); continue; }
    if (vang < 3) { m('C00'); continue; }
    const thieu = L.LOAI.find(c => g.mo[c] && L.conThieu(g, c)); if (thieu && !vung) { m(thieu); continue; }
    const co = l => g.ca.filter(f => f.loai === l).length;
    if (kieu !== 'khongSung' && g.tiaLv < Math.min(4, g.luot) && g.mo.tia && g.ca.length >= 6 + g.tiaLv * 3) { m('tia'); continue; }   // súng đắt: đủ đàn cá rồi mới dành tiền mua
    if (kieu === 'chiVang') { if (g.ca.length < 14) { m('C00'); continue; } }
    else {
      const re = ['f08', 'f09'].map(t => g.nhom.find(c => g.mo[c] && L.CA[c].tien === t)).find(c => c && co(c) < 2);   // hai loài rẻ trước
      if (re) { m(re); continue; }
    }
    if (kieu !== 'chiVang') {
      let xong = false;
      for (const [c, n] of [['C02', 1], ['C32', 1], ['C34', 1], ['C01', 1], ['C19', 1], ['C31', 1], ['C18', 1], ['C36', 1], ['C10', 1], ['C17', 1], ['C35', 1], ['C03', 1], ['C33', 1], ['C24', 1], ['C21', 1], ['C15', kieu === 'khongSan' ? 0 : kieu === 'nhieuSan' ? 4 : 1], ['C02', 3], ['C01', 3], ['C10', 2], ['C34', 2], ['C24', 3], ['C35', 3], ['C21', 3], ['C33', 3], ['C03', 4], ['C06', 4], ['C18', 4], ['C32', 4], ['C36', 4], ['C01', 5], ['C17', 5], ['C35', 5], ['C24', 5], ['C10', 4], ['C34', 4], ['C03', 9], ['C21', 9], ['C33', 9]]) if (g.mo[c] && co(c) < n && g.ca.length < (vung ? 16 : vua ? 22 : 28)) { m(c); xong = true; break; }
      if (xong) continue;
    }
    if (kieu !== 'khongSung') m('moi', 200) || m('tia', 200); else m('moi', 200);
  }
  return { pha: g.pha, t: g.t, so: L.soLon(g), tien: g.tien, ky: L.kyCa(g), quai: g.dem.duoiLuot / g.dot.reduce((s, l) => s + l.length, 0), trong: g.trong, dem: g.dem, ls: lichSu, tl, sao: g.sao || 0, dai: g.dai };
}
const CHAY = [];
for (const kieu of ['dungY', 'vua', 'vung', 'chiVang', 'khongSung', 'khongDoi', 'khongSan', 'khongChoi', 'dodam', 'nhinThoi']) CHAY.push([1200, kieu, 1], [1950, kieu, 1]);
for (let man = 2; man <= L.MAN.length; man++) CHAY.push([1200, 'dungY', man], [1600, 'vua', man], [1950, 'vung', man], [1600, 'khongSung', man]);
for (const d of Object.keys(L.BAN)) CHAY.push([1600, 'dungY', 1, [d]]);
for (const [W, kieu, man, doi] of CHAY) {
  const r = []; for (let i = 1; i <= N; i++) r.push(choi(kieu, W, i * 77, man, doi));
  const tb = f => (r.reduce((a, b) => a + f(b), 0) / N).toFixed(1), th = r.filter(x => x.pha === 'thang');
  const ts = th.map(x => x.t / 60).sort((a, b) => a - b);
  console.log(W, 'màn', man, kieu.padEnd(10), doi ? doi.join() : '', 'sao', tb(x => x.sao), 'thắng', th.length + '/' + N, 'thua', r.filter(x => x.pha === 'thua').length, '| phút', ts.length ? `${ts[0].toFixed(1)} - ${ts[ts.length >> 1].toFixed(1)} - ${ts[ts.length - 1].toFixed(1)}` : '-', '| cá lớn', tb(x => x.so), 'tiền', tb(x => x.tien), 'ký', tb(x => x.ky), 'đuổi', tb(x => x.quai * 100) + '%', 'nước', tb(x => x.trong), 'mất cá', tb(x => x.dem.mat), 'chết đói', tb(x => x.dem.doi), 'quét', tb(x => x.dem.quet), 'quà', tb(x => x.dem.qua), 'cá mồi', tb(x => x.dem.moi), 'nhặt', tb(x => x.dem.nhat), 'rồng', tb(x => x.dem.rong || 0), 'cứu', tb(x => x.dem.cuu), 'trứng hỏng', tb(x => x.dem.hong), 'thừa', tb(x => x.dem.thua), 'xu vỡ', tb(x => x.dem.vo));
  if (kieu === 'dungY' || kieu === 'vung' || kieu === 'chiVang') console.log('   mốc cá lớn (giây):', JSON.stringify(r[0].ls), 'xu/cá/súng mỗi 2 phút:', r[0].tl.join(' '));
}
