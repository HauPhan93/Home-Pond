/* Máy nuôi thử ao riêng nhiều tháng, để cân giá. Nạp js/luat.js và js/luatnuoi.js trước, rồi gọi MayNuoi.chay({...}).
   kieu: 'vang' chỉ nuôi cá vàng; 'kheo' mua loài lời nhất mà vốn cho phép. lan: ghé mấy lần một ngày. canh: đợi ngày được giá mới bán. som: bán từ 70%. tien: tiền kiếm thêm mỗi ngày nhờ chơi màn. */
(function (root) {
'use strict';
function chay(o) {
  const N = root.LuatNuoi, L = root.Luat; let s = o.seed || 1; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const t0 = new Date(2027, 0, 4 + (o.seed || 0) % 300, 7).getTime(), thuTu = Object.keys(L.AO).sort((a, b) => L.AO[a].gia - L.AO[b].gia); let now = t0, vi = 0, co = ['b01'], n = N.tao(now), ke = 1; const moc = {}, dem = { ban: 0, hiem: 0, de: 0 };
  for (let i = 0; i < 3; i++) N.themCa(n, 'b01', 'C00', r, now);
  const buoc = 24 / (o.lan || 2) * N.GIO;
  while (now - t0 < (o.ngay || 150) * N.NGAY && ke < thuTu.length) {
    for (const e of N.troi(n, now, r)) if (e.loai === 'de') dem.de += e.so; N.choAn(n, now); N.quetAo(n, now); const key = N.ngayKey(now), ngay = (now - t0) / N.NGAY;
    if (o.tien) vi += o.tien / (o.lan || 2);
    const duoc = o.kieu === 'vang' ? ['C00'] : N.LOAI, loi = (l, ao) => (N.CA[l].ky * N.CA[l].gia - N.CA[l].von) / N.CA[l].ngay * (N.hopAo(ao, l) ? N.HOP : 1);
    const nhat = ao => Math.max(...duoc.map(l => loi(l, ao)));   // có hơn SO_AO ao thì nuôi ở những ao lời nhất
    const chon = () => co.slice().sort((a, b) => nhat(b) - nhat(a)).slice(0, o.soAo || N.SO_AO || 99); let nay = chon();
    for (const ao of co) { const ds = N.dan(n, ao).filter(f => f.h === N.ME && nay.includes(ao) && f.lon >= 1 ? false : o.som ? N.banDuoc(f) : f.lon >= 1).filter(f => !o.canh || N.phanTram(f.l, key) >= 5 || N.dan(n, ao).length >= N.SUC && N.phanTram(f.l, key) >= -5); for (const f of ds) { vi += N.giaCa(f, key); dem.ban++; if (f.h) dem.hiem++; } N.layRa(n, ao, ds.map(f => f.id)); }
    while (ke < thuTu.length && vi >= L.AO[thuTu[ke]].gia) { vi -= L.AO[thuTu[ke]].gia; co.push(thuTu[ke]); moc[thuTu[ke]] = Math.round(ngay * 10) / 10; ke++; }
    nay = chon(); for (const ao of nay) { const ds = duoc.slice().sort((a, b) => loi(b, ao) - loi(a, ao)); let cho = N.SUC - N.dan(n, ao).length; const vua = vi / Math.max(1, cho), l = ds.find(l => N.CA[l].von <= vua) || 'C00', so = Math.min(cho, Math.floor(vi / N.CA[l].von)); if (so > 0) { vi -= so * N.CA[l].von; N.mua(n, ao, l, so, r, now); } }
    now += buoc;
  }
  return { moc, vi: Math.round(vi), ...dem };
}
root.MayNuoi = { chay };
})(window);
