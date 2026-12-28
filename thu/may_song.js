/* Máy tự chơi cửa sông, chạy bằng luật thật của game (xem do_song.py). Ba kiểu: dungY (khá), vua (trung bình), vung (yếu).
   Chủ dự án chốt 28/12/2026: mức khá là tốc độ tay của trẻ 7-11 tuổi và phụ nữ không phải game thủ, nên chậm hơn máy chơi ao nhà.
   Số tạm ước: khá 2 phát mỗi giây, trúng 92%; trung bình 1,5 phát, trúng 85%; yếu 1,2 phát, trúng 75%.
   Từ 2 con quái cùng lúc thì bắn hai tay (chủ dự án): khá 4,5 phát mỗi giây, trung bình 3, yếu 2.
   nhanh (bé nhanh tay): một tay 3,5 phát mỗi giây, hai tay 6 phát, trúng 95%, nhặt tiền và thả mồi cũng nhanh hơn */
const L = self.Luat, dt = 1 / 20;
function choi(kieu, W, seed, r) {
  const g = L.taoVan(W, seed, { man: 15, doi: ['E03', 'E06', 'E08'], song: r, trai: self.TRAI }), vung = kieu === 'vung', vua = kieu === 'vua', nhanh = kieu === 'nhanh', mot = nhanh ? .28 : vung ? .85 : vua ? .65 : .5, hai = nhanh ? .17 : vung ? .5 : vua ? .33 : .22, y = vung ? 0 : vua ? 1 : 2;
  let tb = 0, tn = 0, tm = 0; const co_ = g.r; let s2 = seed * 7 + 3; const R = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
  while (g.t < g.dai + 200 && g.pha !== 'thang' && g.pha !== 'thua') {
    L.buoc(g, dt); g.sk.length = 0; const s = g.t < 120 ? 1.5 : 1; tb += dt / s; tn += dt / s; tm += dt / s;
    if (g.hop.length) L.moHop(g, g.hop[0].x, g.hop[0].y);
    if (tn > (nhanh ? .45 : [1.4, 1, .7][y])) { tn = 0; if (g.bot.length) { const b = g.bot[0]; L.nhat(g, b.x, b.y, 30); } }
    const tap = g.quai.filter(q => q.tt === 'san').length > 1 ? hai : mot;
    if (tb > tap) {
      const san = g.quai.filter(q => q.tt === 'san');
      if (g.quai.some(q => q.tt === 'cua' && q.cua === 'xoay' && !q.choang && !q.thu) && R() < [.05, .12, .25][y]) { tb = 0; L.song.chamXoay(g); }
      else if (san.length) {
        const diem = q => q.bung.length * 10 + (q.ve ? 15 : 0) + (y && q.loai === 'saoBien' ? 40 : 0) - (y && q.ph > 0 ? 60 : 0) + (q.loai === 'dua' ? 8 : 0), k = san.sort((a, b) => diem(b) - diem(a) || b.t - a.t)[0]; tb = Math.min(dt, tb - tap);
        if (k.loai === 'dua') { tb = -tap; if (R() < [.45, .65, .85][y]) L.song.catOng(g, k); }
        else if (k.loai === 'vuaRong' && k.bung.length >= 3) { tb = -tap * .5; L.song.goRong(g, k); }
        else { const c = L.song.CON[k.loai], trung = (c.ngam && !k.ngoi ? c.ngam + [-.1, .05, .2][y] : 1) * (g.mucT > 0 ? [.6, .7, .85][y] : 1) * (nhanh ? .95 : [.75, .85, .92][y]); if (R() < trung) L.chamKhach(g, k.x, k.y); }
      }
      else if (g.quai.some(q => q.tt === 'giau') && R() < [.02, .05, .1][y]) { tb = 0; const k = g.quai.find(q => q.tt === 'giau'); L.chamKhach(g, k.x, k.y); }
    }
    if (tm < (nhanh ? .7 : [1.6, 1.25, .95][y])) continue; tm = 0;
    if (g.cuuLong && g.long.length && R() < [.15, .35, .7][y]) { L.song.cuuLong(g); continue; }
    if (g.quai.some(q => q.tt === 'cua' && q.cua === 'lo') && R() < [.08, .2, .4][y]) { const k = g.quai.find(q => q.tt === 'cua' && q.cua === 'lo'); if (g.tien > 150 && L.song.vaDe(g, k.lo)) continue; }
    if (!g.quai.length) { const i = g.de.findIndex(d => d); if (i >= 0 && g.tien > 260 && R() < [.1, .3, .6][y] && L.song.vaDe(g, i)) continue; }
    const om = g.ca.find(f => f.benh); if (om && g.tien > [300, 220, 150][y] && R() < [.15, .3, .5][y]) { L.song.chuaBenh(g, om); continue; }
    if ((vung && g.r() < .3) || (vua && g.r() < .13)) { L.thaMoi(g, g.trai + 80 + g.r() * (W - g.le - g.trai - 160), 400); continue; }
    if (g.trong < (vung ? 45 : 60) && g.cong <= 0) L.moCong(g);
    if (g.trong < (vung ? 45 : 62) && g.cong > 0 && g.tien > L.giaChoi(g) + 60) L.quet(g, W / 2, 600);
    const thu = f => f.loai === 'C15' && f.co === 2, doi = g.ca.filter(f => !thu(f) && f.doi > (f.co === 2 ? 45 : 28)).sort((a, b) => b.doi - a.doi);
    if (doi.length > g.cam.filter(c => c.y < 700).length) { const f = doi[0]; L.thaMoi(g, f.x, f.loai === 'C01' ? 600 : f.y - 40); }
    if (y === 2 && g.ca.length >= 8) for (const k of ['tien', 'no']) if (!g.thuoc[k] && g.tien > L.giaThuoc(g, k) * 3) L.uong(g, k);
    if (g.tien < 60) continue;
    const vang = g.ca.filter(f => f.loai === 'C00' || f.loai === 'C09').length, m = (ma, giu) => { const p = L.gia(g, ma); if (p !== null && g.mo[ma] && g.tien >= p + (giu || 45)) return L.mua(g, ma); };
    if (g.ca.some(f => thu(f) && f.doi > 50) && !g.ca.some(f => f.loai === 'C00' && f.co < 2)) { m('C00', 5); continue; }
    if (vang < 3) { m('C00'); continue; }
    const thieu = L.LOAI.find(c => g.mo[c] && L.conThieu(g, c)); if (thieu && !vung) { m(thieu); continue; } if (g.t > g.dai * ((self.CHINH || {}).giu || 99)) continue;   // giu: từ phần này của màn thì để dành xu
    const co = l => g.ca.filter(f => f.loai === l).length;
    if (g.tiaLv < Math.min(4, g.luot) && g.mo.tia && g.ca.length >= 6 + g.tiaLv * 3) { m('tia'); continue; }
    const re = ['f08', 'f09'].map(t => g.nhom.find(c => g.mo[c] && L.CA[c].tien === t)).find(c => c && co(c) < 2); if (re) { m(re); continue; }
    let xong = false;
    for (const [c, n] of [['C02', 1], ['C01', 1], ['C19', 1], ['C18', 1], ['C10', 1], ['C17', 1], ['C03', 1], ['C24', 1], ['C21', 1], ['C15', 1], ['C02', 3], ['C01', 3], ['C10', 2], ['C24', 3], ['C21', 3], ['C03', 4], ['C06', 4], ['C18', 4], ['C01', 5], ['C17', 5], ['C24', 5], ['C10', 4], ['C03', 9], ['C21', 9]]) if (g.mo[c] && co(c) < n && g.ca.length < [16, 22, 28][y]) { m(c); xong = true; break; }
    if (xong) continue;
    m('moi', 200) || m('tia', 200);
  }
  const tong = g.dot.reduce((s, l) => s + l.reduce((a, c) => a + (L.song.CON[c].dan || 1), 0), 0);
  return { pha: g.pha, t: Math.round(g.t), dai: g.dai, tien: Math.round(g.tien), ky: L.kyCa(g), ca: g.ca.length, lon: L.soLon(g), loai: L.LOAI.filter(l => g.ca.some(f => f.loai === l && f.co === 2)).length, long: g.dem.long, trongLong: g.long.length, cuu: g.dem.cuu, sung: g.tiaLv + 1, duoi: g.dem.duoiLuot / tong, benh: g.dem.benh, thuoc: g.dem.thuoc, va: g.dem.va, chan: g.dem.chanCua, de: g.de.join(''), doi: g.dem.doi, luot: g.luot };
}
