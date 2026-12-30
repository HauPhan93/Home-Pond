/* Ao Nhà - bảng Hướng dẫn: nút ? (hình móc câu). Ba thẻ: Luật chơi, Cá nào?, Đội hỗ trợ; bấm ? ở đâu thì mở sẵn trang của chỗ đó.
   Cá chưa mở, bạn chưa kết thì chỉ hiện dấu ?. */
(function () {
'use strict';
const K = window.Choi, L = window.Luat, SG = L.song, N = window.LuatNuoi, $ = i => document.getElementById(i);
/* phần có hình thật trong những file còn viền trống: trái, trên, rộng, cao, rộng file, cao file. Ghi bằng: python thu/vien_hinh.py */
const VIEN = {C00_lon:[1,76,499,360,512,512],C00_giong:[13,51,313,238,340,340],C01_lon:[13,63,313,214,340,340],C01_con:[13,69,313,202,340,340],C02_lon:[13,53,313,234,340,340],C02_con:[13,67,313,206,340,340],C02_quy:[10,50,320,239,340,340],C03_lon:[13,69,313,202,340,340],C03_con:[13,71,313,198,340,340],C05_lon:[13,42,313,255,340,340],C05_con:[13,65,313,209,340,340],C06_lon:[13,59,313,222,340,340],C06_con:[13,73,313,193,340,340],C09_lon:[4,54,394,297,400,400],C10_lon:[10,72,320,196,340,340],C10_con:[10,95,320,149,340,340],C15_lon:[13,64,313,212,340,340],C15_con:[13,77,313,186,340,340],C17_lon:[10,49,320,241,340,340],C17_con:[10,72,320,196,340,340],C18_lon:[10,18,320,304,340,340],C18_con:[10,60,320,220,340,340],C19_lon:[10,21,320,298,340,340],C19_con:[10,62,320,215,340,340],C21_lon:[10,34,320,271,340,340],C21_con:[10,51,320,238,340,340],C24_lon:[16,30,308,281,340,340],C24_con:[10,56,320,228,340,340],C25_lon:[10,70,320,200,340,340],C25_con:[10,58,320,223,340,340],C26_lon:[10,90,320,159,340,340],C26_con:[10,60,320,220,340,340],C27_lon:[10,52,320,235,340,340],C27_con:[10,52,320,235,340,340],C28_lon:[10,110,320,120,340,340],C28_con:[10,101,320,137,340,340],C29_lon:[10,72,320,196,340,340],C29_con:[10,55,320,229,340,340],C30_lon:[10,79,320,182,340,340],C30_con:[10,60,320,220,340,340],C31_lon:[7,58,326,224,340,340],C31_con:[7,58,325,224,340,340],C32_lon:[7,60,326,220,340,340],C32_con:[7,61,326,218,340,340],C33_lon:[7,98,326,144,340,340],C33_con:[7,97,326,146,340,340],C34_lon:[7,60,326,220,340,340],C34_con:[7,58,326,224,340,340],C35_lon:[8,34,324,272,340,340],C35_con:[7,38,326,264,340,340],C36_lon:[7,100,326,140,340,340],C36_con:[7,99,326,142,340,340],D01:[28,134,457,244,512,512],D04:[13,83,476,345,512,512],E00:[10,84,492,333,512,512],E01:[19,64,474,384,512,512],E02:[9,52,493,408,512,512],E03:[19,69,474,374,512,512],E04:[22,65,468,382,512,512],E06:[24,35,464,430,512,512],E07:[7,82,497,305,512,512],E08:[24,66,464,380,512,512],E09:[22,143,469,226,512,512],E17:[22,49,468,414,512,512],E18:[19,26,474,460,512,512],E19:[0,69,340,202,340,340],E20:[1,208,509,97,512,512],Q01:[53,20,406,472,512,512],Q02:[8,92,486,328,512,512],Q03h:[4,2,254,296,280,300],Q04:[23,51,465,410,512,512],Q05:[58,22,396,467,512,512],Q07:[98,17,316,489,512,512],Q08:[32,13,275,310,340,340],Q09:[22,68,468,376,512,512],Q10:[17,184,467,143,512,512],R01:[4,73,451,314,460,460]};
const LUAT = {
  man: [Dich('Chơi màn'), [
    ['C00_lon', Dich('Mua cá'), Dich('Chạm thẻ cá ở trên cùng để mua bằng xu.')],
    ['f01', Dich('Cho ăn'), Dich('Chạm xuống nước để thả thức ăn. Cá đói lâu sẽ chết.')],
    ['f09', Dich('Nhặt xu'), Dich('Cá no nhả xu. Chạm vào bọt xu trước khi bọt vỡ.')],
    ['Q01', Dich('Đuổi quái'), Dich('Quái vào ao thì chạm liên tục vào nó để phun nước.')],
    ['f15', Dich('Giữ nước sạch'), Dich('Cá đông hay thức ăn chìm sâu thì nước mau dơ. Quét chổi hoặc chạm cống.')],
    ['i_sao', Dich('Qua màn'), Dich('Hết giờ mà đủ cá thì qua, thiếu là thua. Đủ việc thì được sao.')],
  ]],
  song: [Dich('Cửa sông'), [
    ['f30', Dich('Chặn xoáy nước'), Dich('Xoáy vừa quay thì chạm ngay vào tâm, quái vào ít hơn.')],
    ['de0', Dich('Vá đê'), Dich('Đê nứt thì chạm để vá. Vá sớm ít tốn xu.')],
    ['f33', Dich('Mở lồng tre'), Dich('Cá bị nhốt trong lồng tre. Triều xuống thì chạm lồng để cứu.')],
    ['t03', Dich('Chữa bệnh'), Dich('Cá bệnh thì chạm vào nó để cho uống thuốc.')],
    ['Q06c', Dich('Cứu cá bị ôm'), Dich('Quái ôm cá thì phun nước cho tới khi nó thả ra.')],
    ['C16b', Dich('Kết bạn'), Dich('Hạ một con đủ số lần thì nó hiền lại và theo bạn.')],
  ]],
  thuoc: [Dich('Thuốc'), [
    ['t01', Dich('No nê'), Dich('Cá no lâu hơn, đỡ phải cho ăn. Hợp lúc ao đông cá.')],
    ['t02', Dich('Tăng sản lượng'), Dich('Cá nhả nhiều tiền hơn và nặng ký hơn trong một lúc.')],
    ['t03', Dich('Cá nổi đốm'), Dich('Tiền nó nhả dính nấm, nhặt là mất xu. Chạm vào cá để chữa.')],
    ['t04', Dich('Cá hắt hơi'), Dich('Bệnh làm cá nhả ít tiền đi. Chạm vào cá để cho uống thuốc.')],
    ['t05', Dich('Cá ngủ gật'), Dich('Cá ngủ thì không nhả tiền. Chạm vào cá để cho nó tỉnh.')],
    ['f09', Dich('Mua thuốc'), Dich('Chạm lọ thuốc bên phải, cả đàn cùng uống. Cá đông thì giá cao hơn.')],
  ]],
  nuoi: [Dich('Ao nhà mình'), [
    ['C00_giong', Dich('Mua cá'), Dich('Chạm con cá, bấm − + để chọn số lượng.')],
    ['f01', Dich('Cho ăn'), Dich('Một lần no 12 giờ cho mọi ao. Tắt game cá vẫn lớn.')],
    ['f15', Dich('Quét ao'), Dich('Miễn phí. Ao càng sạch cá càng lớn nhanh, tới 10%.')],
    ['C10_lon', Dich('Bán cá'), Dich('Lớn 70% là bán được, đủ ký lời hơn. Vào Xem cá để bán nhiều con.')],
    ['f08', Dich('Giá cá'), Dich('Giá đổi 8 tiếng một lần. Thấy ▲ là đang được giá.')],
    ['C02_quy', Dich('Cá hiếm'), Dich('Hên Xui mới có, lớn một phần ba mới lộ ra. Bán được nhiều tiền hơn.')],
  ]],
};
const BENH = ['t03', 't04', 't05'];   // bệnh và thuốc trị chỉ có ở cửa sông: chưa mở thì để dấu ?
const TIEN = { f07: Dich('xu đồng'), f08: Dich('xu bạc'), f09: Dich('xu vàng'), f04: Dich('ngọc trắng'), f05: Dich('ngọc xanh'), f06: Dich('ngọc đỏ'), f14: Dich('vàng thỏi') };
const MEO = {
  C00: Dich('Rẻ và dễ nuôi, hợp mua lúc mới vào màn. Nuôi thật lâu sẽ có bất ngờ!'), C05: Dich('Mua sớm để có xu bạc đều tay.'), C19: Dich('Nhả xu bạc nhanh hơn cá rô phi.'),
  C06: Dich('Con cá đầu tiên nhả được xu vàng.'), C18: Dich('Nhả xu vàng nhanh hơn cá chép đỏ.'), C02: Dich('Vừa nhả ngọc trắng, vừa lọc nước cho sạch.'), C10: Dich('Nhả ngọc trắng nhanh hơn cá mè.'),
  C01: Dich('Hay bơi sát đáy ao, nhả ngọc xanh quý.'), C17: Dich('Hay bơi gần mặt nước, nhả ngọc xanh.'), C24: Dich('Nhả ngọc xanh nhanh hơn cá chép.'), C03: Dich('Hơi đắt, bù lại nhả ngọc đỏ rất quý.'),
  C31: Dich('Nhỏ xíu, đẻ trứng nhờ trong con trai.'), C32: Dich('Hay chu môi ăn rêu, giúp nước sạch hơn.'), C33: Dich('Thích nằm nép dưới đáy cát.'), C34: Dich('Sọc đen cong như áo ong, bơi rất lẹ.'), C35: Dich('Thân tròn dẹt, đốm tròn như bi ve.'), C36: Dich('Đuôi đỏ cam, biết kêu éc éc.'),
  C21: Dich('To nhất ao, nhả ngọc đỏ nhanh hơn cá trắm.'), C15: Dich('Lớn lên thích ăn cá nhỏ, bù lại đẻ vàng thỏi. Nhớ thả nhiều cá con.'), C09: Dich('Không bán ở đâu trong màn. Cá vàng nuôi đủ lâu thì hoá thành.'),
};
const MUA = Dich('Mua');
const QUY = N.LOAI.filter(m => !L.CA[m]);                // những loài chỉ có ở ao nhà mình
const hinh = m => { const v = VIEN[m]; return v ? `<svg viewBox="${v.slice(0, 4).join(' ')}" width="${v[2]}" height="${v[3]}" aria-hidden="true"><image href="${Ve.hinh(m)}" width="${v[4]}" height="${v[5]}"/></svg>` : `<img src="${Ve.hinh(m)}" alt="">`; };
const hoa = s => s[0].toUpperCase() + s.slice(1), dong = (...x) => `<div class="dong">${x.join(' ')}</div>`, lonLen = m => `<div class="dong lonLen">${hinh(m + (m === 'C00' ? '_giong' : '_con'))}<span>${Dich('lớn thành')}</span>${hinh(m + '_lon')}</div>`;
const KIN = (t, s) => `<s>?</s><h3>${t}</h3><p>${s}</p>`;   // ô bên phải của con chưa gặp

const O_HIEM = { m: 'hiem', ten: Dich('Cá hiếm'), hinh: 'C02_quy', ct: () => hinh('C02_quy') + '<h3>' + Dich('Cá hiếm') + '</h3><p>' + Dich('Con nào có trong bộ sưu tập thì Hên Xui sẽ ra chơi. Lớn lên một cỡ mới lộ ra. Nhả nhiều xu hơn cá thường.') + '</p>' };

/* mỗi trang có lưới: m là mã, ten, hinh, kin (chưa gặp) kèm chữ nhỏ dưới dấu ?, ct dựng ô bên phải */
function trangCa() {
  const cao = L.kepMan(K.luu.doc('man', 1)), dang = $('hud').hidden ? null : window.VAN, rong = K.thayRong;
  return { cot: [5, 5], o: Object.keys(L.CA).map(m => { const c = L.CA[m], chua = (c.sau || 0) >= cao, an = m === 'C09' ? !rong : chua;
    return { m, ten: hoa((c.gon || c.ten).replace(/^Cá /, '')), hinh: m + '_lon', kin: an, nho: m === 'C09' ? '' : Dich`Màn ${(c.sau || 0) + 1}`,
      ct: () => an ? KIN(Dich('Chưa gặp'), m === 'C09' ? Dich('Nuôi cá vàng thật lâu xem sao.') : Dich`Tới màn ${c.sau + 1} sẽ biết.`)
        : hinh(m + '_lon') + `<h3>${c.ten}</h3>` + (c.gia ? dong(MUA, `<img src="${Ve.hinh('f09')}" alt="">`, dang ? L.gia(dang, m) : c.gia) : '') + dong(Dich('Nhả'), `<img src="${Ve.hinh(c.tien)}" alt="">`, TIEN[c.tien]) + `<p>${MEO[m]}</p>` + (c.gia ? lonLen(m) : '') }; }).concat(O_HIEM) };
}
function trangQuy() {
  return { cot: [2, 2], o: QUY.map(m => { const c = N.CA[m], ao = Object.keys(N.VUNG).find(a => N.hopAo(a, m));
    return { m, ten: c.ten, hinh: m + '_lon', ct: () => hinh(m + '_lon') + `<h3>${c.ten}</h3>` + dong(Dich('Cá con'), K.VND(c.von)) + `<p>${Dich('Chỉ nuôi được ở Ao nhà mình.')} ${ao ? Dich`Thích ${L.AO[ao].ten}, nuôi ở đó lớn nhanh hơn.` : ''}</p>` + lonLen(m) }; }) };
}
function trangBan(B, co, cot) {
  return { cot, o: Object.keys(B).map(m => { const b = B[m], k = L.CHUNG[b.chung], an = !co(m);
    return { m, ten: b.ten, hinh: m, kin: an, nho: '', ct: () => an ? KIN(Dich('Chưa kết bạn'), Dich('Ra cửa sông chơi rồi sẽ gặp bạn này.')) : hinh(m) + `<h3>${b.ten}</h3><em style="background:${k.mau}">${k.ten}</em><p>${b.sp}.</p>` }; }) };
}
/* ba thẻ, mỗi thẻ mấy trang; trang cửa sông chỉ có từ lúc cửa sông đã mở */
const TRANG = {
  luat: () => [['man', LUAT.man[0]], K.songDaMo && ['song', LUAT.song[0]], ['thuoc', LUAT.thuoc[0]], ['nuoi', LUAT.nuoi[0]]].filter(Boolean),
  ca: () => [['ca', Dich('Cá trong màn'), trangCa], ['quy', Dich('Cá quý ao nhà'), trangQuy]],
  doi: () => [['ao', Dich('Bạn ao nhà'), () => trangBan(L.BAN, () => 1, [4, 5])], K.songDaMo && ['song', Dich('Bạn cửa sông'), () => trangBan(SG.BAN, m => m === 'C16b' || K.banSong.includes(m), [6, 6])]].filter(Boolean),
};
let the = 'luat', phu = {}, chon = {};
function vuaChu() { for (const b of $('gThan').querySelectorAll('.oLuoi b')) { b.style.fontSize = ''; const r = b.parentNode.clientWidth * .92, w = b.offsetWidth; if (w > r) b.style.fontSize = Math.floor(r / w * 100) / 100 + 'em'; } }   // tên dài thì chữ nhỏ lại cho vừa ô
function ve() {
  for (const b of $('gDau').children) { const c = b.dataset.the === the; b.classList.toggle('co', c); b.setAttribute('aria-pressed', c); }
  const ds = TRANG[the](), nay = ds.find(x => x[0] === phu[the]) || ds[0], t = $('gThan'), h = $('gPhu'); phu[the] = nay[0]; h.textContent = ''; h.hidden = ds.length < 2;
  for (const [ma, ten] of ds) { const b = document.createElement('button'); b.textContent = ten; b.className = ma === nay[0] ? 'co' : ''; b.setAttribute('aria-pressed', ma === nay[0]); b.onclick = () => { Am.keu('nhat'); phu[the] = ma; ve(); }; h.append(b); }
  if (the === 'luat') { t.innerHTML = `<div id="gDs">${LUAT[nay[0]][1].map(([m, a, s]) => BENH.includes(m) && !K.songDaMo ? `<div><i>?</i><p><b>${Dich('Chưa gặp')}</b><span>${Dich('Ra cửa sông rồi sẽ biết.')}</span></p></div>` : `<div>${hinh(m)}<p><b>${a}</b><span>${s}</span></p></div>`).join('')}</div>`; return; }
  const { o, cot } = nay[2](), dt = $('khung').classList.contains('be') ? 1 : 0, c = cot[dt], k = the + nay[0]; let x = o.find(x => x.m === chon[k]) || o.find(x => !x.kin) || o[0];
  t.innerHTML = `<div class="oHai"><div class="oLuoi" style="grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${Math.ceil(o.length / c)},minmax(0,1fr))"></div><div class="oCt"></div></div>`;
  const luoi = t.querySelector('.oLuoi'), ct = t.querySelector('.oCt');
  const hien = () => { chon[k] = x.m; ct.innerHTML = x.ct(); ct.classList.toggle('kin', !!x.kin); [...luoi.children].forEach((b, i) => { b.classList.toggle('co', o[i] === x); b.setAttribute('aria-pressed', o[i] === x); }); };
  for (const q of o) { const b = document.createElement('button'); b.className = q.kin ? 'kin' : ''; b.innerHTML = q.kin ? '<s>?</s>' + (q.nho ? `<small>${q.nho}</small>` : '') : hinh(q.hinh) + `<b>${q.ten}</b>`; if (q.kin) b.setAttribute('aria-label', Dich('Chưa gặp')); b.onclick = () => { Am.keu('nhat'); x = q; hien(); }; luoi.append(b); }
  if (o.length % c === 1 && o.length > c) luoi.lastChild.style.gridColumn = '1/-1';   // ô cuối nằm lẻ một mình thì kéo dài hết hàng
  hien(); vuaChu();
}
/* chỗ nào mở trang nấy */
function mo(cho) {
  const song = $('hud').hidden ? !$('dsMan').hidden && $('dsMan').classList.contains('song') : $('khung').classList.contains('song'); the = cho === 'chon' ? 'doi' : 'luat';
  phu = { luat: cho === 'nuoi' ? 'nuoi' : song ? 'song' : 'man', ca: cho === 'nuoi' ? 'quy' : 'ca', doi: cho === 'chon' ? $('cBan').classList.contains('song') ? 'song' : 'ao' : song ? 'song' : 'ao' };
  Am.keu('nhat'); $('huongDan').hidden = false; ve();
}
const dongLai = () => { $('huongDan').hidden = true; $('gThan').textContent = ''; };
$('gDong').onclick = () => { Am.keu('nhat'); dongLai(); }; $('huongDan').onclick = e => { if (e.target === $('huongDan')) dongLai(); };
for (const b of $('gDau').children) b.onclick = () => { Am.keu('nhat'); the = b.dataset.the; ve(); };
addEventListener('resize', () => setTimeout(() => { if (!$('huongDan').hidden) ve(); }, 60));
/* đang chơi thì tạm nghỉ trước, giống nút Cài đặt */
for (const m of ['mo', 'dsMan', 'chon', 'hud', 'nuoi', 'phu']) { const b = document.createElement('button'); b.className = 'nutHoi'; b.setAttribute('aria-label', Dich('Hướng dẫn')); b.onclick = () => { if (m === 'hud') K.tamNghi(); mo(m); }; $(m === 'nuoi' ? 'rAo' : m).prepend(b); }
window.HuongDan = { mo };
})();
