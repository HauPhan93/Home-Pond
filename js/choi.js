/* Ao Nhà - nối luật, hình, tiếng và tay người chơi. */
(function () {
'use strict';
const L = window.Luat, $ = i => document.getElementById(i), khung = $('khung'), ao = $('ao');
let rongCu = 0, xoay = false, g = null, W = 1600, s = 1, moi = 'moi', nghi = true, truoc = 0, khung_ = 0, daNhac = {}, nhacT = 0, hangDoi = [];
const luu = { doc(k, d) { try { const v = localStorage.getItem('aonha.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, ghi(k, v) { try { localStorage.setItem('aonha.' + k, JSON.stringify(v)); } catch (e) {} } };

function co() {
  if (!$('hoiTen').hidden && innerWidth === rongCu) return;   // bàn phím đang mở làm màn hình co lại: giữ nguyên ao
  rongCu = innerWidth; const doc = innerHeight > innerWidth, w = doc ? innerHeight : innerWidth, h = doc ? innerWidth : innerHeight, tl = Math.max(4 / 3, Math.min(2.17, w / h)); let kw = w, kh = w / tl; if (kh > h) { kh = h; kw = h * tl; }
  s = kh / 900; khung.style.width = kw + 'px'; khung.style.height = kh + 'px'; khung.classList.toggle('doc', xoay = doc); khung.classList.toggle('hep', tl < 1.75);   // máy đang dọc thì xoay cả ao nằm ngang
  const o = $('hoiTen'); o.classList.toggle('doc', doc); o.style.width = doc ? w + 'px' : ''; o.style.height = doc ? h + 'px' : ''; o.style.left = doc ? h + 'px' : '';   // bảng nhập tên nằm ngang cùng chiều với ao
  const r = document.documentElement.style; r.setProperty('--u', s + 'px');
  // tai thỏ: chỉ né phần khung chạm mép màn hình
  const lech = (w - kw) / 2; r.setProperty('--l', `max(0px, env(safe-area-inset-${doc ? 'top' : 'left'}) - ${lech}px)`); r.setProperty('--p', `max(0px, env(safe-area-inset-${doc ? 'bottom' : 'right'}) - ${lech}px)`);
  const moiW = Math.round(900 * tl); if (!g) W = moiW; else if (moiW !== g.W) doiRong(moiW);
  Ve.datCo(ao, g ? g.W : W, s, devicePixelRatio || 1); if (g) { doLe(); Ve.ve(g, 0); }
}
// cột nút bên phải chiếm bao nhiêu thì đồ trong ao né bấy nhiêu, để tiền không trốn sau nút
function doLe() { const k = $('khay'); if (k.offsetWidth) g.le = Math.min(330, Math.max(190, Math.round(g.W - k.offsetLeft / s + 46))); }
function doiRong(w) { const k = w / g.W; g.ca.concat(g.cam, g.bot, g.ban, g.hop).forEach(o => { o.x *= k; if (o.dx) o.dx *= k; }); g.quai.forEach(q => { q.x *= k; q.dich = null; });
  g.cho.forEach(c => { if (c.ben) c.x += w - g.W; if (c.trung) c.trung.x = c.x; }); g.ban.forEach(b => { if (b.loai === 'E17') b.x = b.ben ? w - 316 : 186; }); g.W = W = w; }

/* ---------- lời nhắc: hiện đúng lúc, mỗi điều một lần ---------- */
function nhac(chu, giay, gap) { hangDoi.push({ chu, giay: giay || 5, gap }); if (gap) { hangDoi = hangDoi.filter(x => x.gap); nhacT = 0; } }
function mot(k, chu, giay, gap) { if (daNhac[k]) return; daNhac[k] = 1; nhac(chu, giay, gap); }
function chayNhac(dt) { nhacT -= dt; const n = $('nhac'); if (nhacT <= 0) { const q = hangDoi.shift(); if (q) { n.textContent = q.chu; n.className = 'co' + (q.gap ? ' gap' : ''); nhacT = q.giay; } else n.className = ''; } }

/* ---------- bảng cảnh báo khi quái tới ---------- */
let henCanh = 0;
function canhBao() {                                   // không nói là quái nào: người chơi phải tự nhìn mà ứng phó
  giauCanh(); void khung.offsetWidth;                  // bật lại từ đầu nếu hai quái tới sát nhau
  $('canh').hidden = false; khung.classList.add('giat'); Am.keu('canh'); if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
  henCanh = setTimeout(giauCanh, 2600);
}
function giauCanh() { clearTimeout(henCanh); $('canh').hidden = true; khung.classList.remove('giat'); }

/* ---------- tên chủ ao ---------- */
const sachTen = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 14);
let ten_ = sachTen(luu.doc('ten', '')), hoiXong = null;
const tenAo = () => ten_ ? 'Ao nhà của ' + ten_ : 'Ao Nhà';
function hienTen() { $('tDau').textContent = ten_ ? 'Ao nhà' : 'Ao Nhà'; $('tCua').textContent = 'của ' + ten_; $('tCua').hidden = !ten_; $('ten').classList.toggle('coTen', !!ten_); $('nTen').textContent = ten_ ? 'Đổi tên' : 'Đặt tên cho ao'; document.title = tenAo(); Ve.datTen(ten_ ? tenAo() : ''); }
function xemTen() { const t = sachTen($('oTen').value); $('xemTen').textContent = t ? 'Ao nhà của ' + t : ''; }
function hoiTen(xong) { hoiXong = xong; $('oTen').value = ten_; xemTen(); $('hoiTen').hidden = false; $('oTen').focus(); }
function dongTen() { $('oTen').blur(); $('hoiTen').hidden = true; luu.ghi('daHoi', 1); hienTen(); co(); setTimeout(co, 350); const f = hoiXong; hoiXong = null; if (f) f(); }
$('oTen').addEventListener('input', xemTen);
$('fTen').addEventListener('submit', e => { e.preventDefault(); ten_ = sachTen($('oTen').value); luu.ghi('ten', ten_); dongTen(); });
$('boTen').onclick = dongTen;
$('nTen').onclick = () => hoiTen(null);

/* ---------- tiệm ao: tiền bán cá dư đem mua cảnh ao mới, mua rồi thì đổi qua đổi lại thoải mái ---------- */
const VND = n => Math.round(n).toLocaleString('vi-VN') + 'đ';
let vi = Math.max(0, +luu.doc('vi', 0) || 0), aoCo = ['b01', ...[].concat(luu.doc('aoCo', [])).filter(m => m !== 'b01' && L.AO[m])], aoNay = luu.doc('aoNay', 'b01'); if (!aoCo.includes(aoNay)) aoNay = 'b01';
const VUNG = { b01: [26, 7, 25, 23, 50, 92], b06: [51, 8, 31, 33, 41, 93], b07: [15, 30, 30, 27, 62, 92], b09: [58, 36, 28, 28, 50, 92], b08: [13, 55, 29, 33, 50, 92], b10: [53, 64, 35, 29, 51, 93], b11: [3.6, 7.8, 22.9, 19.6, 50, 97] };   // chỗ mỗi ao trên bản đồ (phần trăm) và chỗ đặt nhãn
function moTiem() { Am.mo(); $('tiem').hidden = false; $('tXem').hidden = true; dungTiem(); }
function dungTiem() {
  $('soVi').textContent = VND(vi); $('tGiai').textContent = `Qua màn, ký cá dư bán được ${VND(L.GIA_KY)} một ký.`; const h = $('tDo'); h.textContent = '';
  for (const m in VUNG) { const a = L.AO[m], [x, y, w, k, nx, ny] = VUNG[m], co = aoCo.includes(m), b = document.createElement('button'); b.dataset.ma = m; b.className = m === aoNay ? 'nay' : co ? 'co' : vi >= a.gia ? 'du' : ''; b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${k}%`;
    b.innerHTML = `<span style="left:${nx}%;top:${ny}%"><b>${a.ten}</b><i>${m === aoNay ? 'Đang ở' : co ? 'Đã mua' : VND(a.gia)}</i></span>`; b.onclick = () => xemAo(m); h.append(b); }
}
function xemAo(m) {
  Am.keu('nhat'); const a = L.AO[m], co = aoCo.includes(m), o = $('tXem'), thieu = a.gia - vi, n = $('xMua'); o.hidden = false; o.querySelector('img').src = Ve.hinh(m); o.querySelector('h2').textContent = a.ten;
  o.querySelector('p').textContent = a.sp + (co || thieu <= 0 ? '' : ` Còn thiếu ${VND(thieu)}, bằng ${so(Math.ceil(thieu / L.GIA_KY))} ký cá dư.`);
  n.disabled = m === aoNay || !co && thieu > 0; n.textContent = m === aoNay ? 'Đang ở ao này' : co ? 'Đổi qua ao này' : `Mua ${VND(a.gia)}`;
  n.onclick = () => { if (!aoCo.includes(m)) { if (vi < a.gia) return; vi -= a.gia; aoCo.push(m); luu.ghi('vi', vi); luu.ghi('aoCo', aoCo); Am.keu('lon'); } else Am.keu('nhat'); aoNay = m; luu.ghi('aoNay', m); Ve.datAo(m); o.hidden = true; dungTiem(); };
}
for (const b of document.querySelectorAll('.tiem')) b.onclick = moTiem;
$('tDong').onclick = () => { $('tiem').hidden = true; }; $('xLui').onclick = () => { $('tXem').hidden = true; }; $('tXem').onclick = e => { if (e.target === $('tXem')) $('tXem').hidden = true; };

/* ---------- giao diện ---------- */
const HANG = ['C00', 'C05', 'C19', 'C06', 'C18', 'C02', 'C10', 'C01', 'C17', 'C24', 'C03', 'C21', 'C15'], NANG = ['moi', 'tia'];
function dungHang() {
  const h = $('hang'); h.textContent = '';
  for (const m of HANG) if (g.mo[m]) theMoi(m);
  dungMoi(); dungMuc();
}
function theMoi(m) {
  const b = document.createElement('button'); b.className = 'the'; b.dataset.ma = m; b.innerHTML = '<img alt=""><b></b>' + (L.CA[m] ? `<img class="ra" src="${Ve.hinh(L.CA[m].tien)}" alt="">` : ''); const h = $('hang'), sau = [...h.children].find(x => HANG.indexOf(x.dataset.ma) > HANG.indexOf(m)); h.insertBefore(b, sau || null);
  b.addEventListener('click', () => { Am.mo(); if (nghi) return; if (!L.mua(g, m)) { const t = $('tien'); t.classList.remove('thieu'); void t.offsetWidth; t.classList.add('thieu'); nhac(ten(m) + ': ' + mota(m), 2.5); } });
}
const bacKe = m => m === 'tia' ? L.TIA[g.tiaLv + 1] : L.AN[m][g.anLv[m] + 1];
const ten = m => (L.CA[m] || L.BAN[m]).ten, mota = m => (L.CA[m] || L.BAN[m]).sp;
function capNhat() {
  $('soTien').textContent = g.tien;
  for (const b of $('hang').children) {
    const m = b.dataset.ma, p = L.gia(g, m); b.classList.toggle('kho', g.tien < p);
    if (b.lastP !== p) { b.lastP = p; b.firstChild.src = 'hinh/' + m + '_lon.webp'; b.setAttribute('aria-label', ten(m) + ', giá ' + p); b.querySelector('b').textContent = p; }
  }
  for (const b of $('moi').children) {
    const k = b.dataset.k, e = b.querySelector('em');
    if (k === 'moi') { let n = 0; for (const f of g.ca) if (f.doi > 70 && !(L.CA[f.loai].san && f.co === 2)) n++; if (e.lastN !== n) { e.lastN = n; e.hidden = !n; e.textContent = n; } }   // số đỏ: mấy con đang đợi ăn
    else if (L.THUOC[k]) { const con = Math.ceil(g.thuoc[k]), chu = con ? con + 's' : L.giaThuoc(g, k) + ''; if (b.lastC !== chu) { b.lastC = chu; b.querySelector('b').textContent = chu; b.classList.toggle('dang', con > 0); } b.classList.toggle('kho', !con && g.tien < L.giaThuoc(g, k)); }
  }
  const du = NANG.filter(m => g.mo[m] && L.gia(g, m) !== null && g.tien >= L.gia(g, m)).length, e = $('nNang').querySelector('em'); e.hidden = !du; e.textContent = du; $('nNang').hidden = !NANG.some(m => g.mo[m]);
  $('mNuoc').style.transform = 'scaleX(' + g.trong / 100 + ')'; const bn = L.bacNuoc(g); $('mNuoc').style.background = ['#8a6a2a', '#a98a3a', '#7fb87a', '#4fc3b4'][bn];
  const tr = L.troiGio(g), k = (tr.dem ? 'dem' : 'ngay') + (tr.mua ? ' mua' : ''), o = $('troi'); if (o.className !== k) { o.className = k; o.lastChild.textContent = tr.dem ? (tr.mua ? 'Đêm mưa' : 'Đêm') : tr.mua ? 'Mưa' : 'Nắng'; }
  dungMuc();
}
const gio = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function dungMuc() {                                   // màn mấy, còn bao lâu, qua mấy lượt quái, mấy cá lớn
  const m = L.muc(g), dang = L.dangDanh(g), k = [m.man, gio(m.con), m.qua, dang, m.so].join('|'); dungViec(m); if ($('muc').dataset.k === k) return; $('muc').dataset.k = k;
  $('muc').innerHTML = `<span>Màn ${m.man}</span><span class="gio">${gio(m.con)}</span>` + [...Array(m.luot).keys()].map(i => `<i class="${i < m.qua ? 'qua' : i === m.qua && dang ? 'dang' : ''}"></i>`).join('');
  $('muc').setAttribute('aria-label', `Màn ${m.man}, còn ${gio(m.con)}, đã qua ${m.qua} trên ${m.luot} lượt quái, ${m.so} cá lớn`);
}
const so = n => n.toLocaleString('vi-VN');
/* điều kiện của màn: phần đầu phải xong mới qua màn, phần sau mỗi thứ một sao. ngan: số đang có, cho bảng; nho: chữ cho danh sách bên trái */
function dieuKien(g) {
  const m = L.muc(g), v = m.viec, [q, t, k] = m.cham;
  const qua = [{ chu: `Giữ ao đủ ${String(g.dai / 60).replace('.', ',')} phút`, dat: m.con <= 0 }, { chu: `Qua ${m.luot} lượt quái`, dat: m.qua >= m.luot }];
  if (v) qua.push({ ma: 'nv', chu: `${{ lon: 'Nuôi', loai: 'Nuôi', kc: 'Nhặt', du: 'Nuôi đủ' }[g.m.nv.kieu]} ${v.can} ${v.ten}`, nho: `${v.co}/${v.can} ${v.ten}`, dat: v.xong });
  return { qua, sao: [{ ma: 'quai', nho: `${q.co}/${q.can} quái`, chu: `Đuổi được ${q.can} con quái`, ngan: `${q.co}/${q.can} quái`, dat: q.dat }, { ma: 'tien', nho: `${so(t.can)} xu`, chu: `Còn lại ${so(t.can)} xu`, ngan: `${so(t.co)}/${so(t.can)} xu`, dat: t.dat }, { ma: 'ky', nho: `${Math.floor(k.co)}/${k.can} ký`, chu: `Cân cá đủ ${k.can} ký`, ngan: `${so(k.co)}/${k.can} ký`, dat: k.dat }] };
}
function dungViec(m) {                                 // danh sách nhỏ bên trái: đủ thì tự tick, tụt xuống thì tự bỏ tick
  const h = $('vieclam'), d = dieuKien(g), ds = [...d.qua.filter(x => x.ma), ...d.sao], k = ds.map(x => x.ma + x.nho + x.dat).join('|'); if (h.dataset.k === k) return; h.dataset.k = k;
  if (h.children.length !== ds.length || h.dataset.van !== String(g.man)) { h.dataset.van = g.man; h.textContent = ''; for (const x of ds) { const o = document.createElement('div'); o.innerHTML = '<i></i><span></span>'; h.append(o); } }
  ds.forEach((x, i) => { const o = h.children[i], cu = o.classList.contains('dat'); o.lastChild.textContent = x.nho; o.classList.toggle('dat', x.dat); o.setAttribute('aria-label', x.nho + (x.dat ? ', đã đủ' : ', chưa đủ')); if (x.dat && !cu && !nghi) { o.classList.remove('nay'); void o.offsetWidth; o.classList.add('nay'); Am.keu('de'); } });
}
function bangViec(tinh) {                              // hai cột điều kiện trong bảng; tinh: bảng lúc chưa chơi, chưa cần so số
  const d = dieuKien(g), o = document.createElement('div'); o.className = 'dk';
  for (const [ten, ds, sao] of [['Để qua màn', d.qua, 0], ['Mỗi thứ một sao', d.sao, 1]]) { const c = document.createElement('section'); c.innerHTML = `<h3>${ten}</h3>` + ds.map(x => `<p class="${!tinh && x.dat ? 'dat' : ''}"><i></i><span>${x.chu}${!tinh && sao ? `<small>${x.ngan}</small>` : ''}</span></p>`).join(''); o.append(c); }
  return o;
}
function dungMoi() {                                   // cột nút bên phải: thức ăn, nâng cấp, hai lọ thuốc, chổi
  const h = $('moi'), an = L.AN.moi[g.anLv.moi]; h.textContent = '';
  const nut = (k, lop, anh, chu, gia, ten, bam) => { const b = document.createElement('button'); b.className = lop; b.dataset.k = k; b.setAttribute('aria-label', ten); b.innerHTML = `<img src="hinh/${anh}.webp" alt=""><span>${chu}</span><b>${gia}</b>` + (k === 'moi' ? '<em hidden></em>' : ''); b.onclick = () => { Am.mo(); if (!nghi) bam(); }; h.append(b); return b; };
  const chon = k => () => { moi = k; dungMoi(); capNhat(); nhac(k === 'moi' ? `${an.ten}: con nào cũng ăn được, mỗi lần ${an.gia} xu` : `Chổi quét: chạm xuống nước để quét, mỗi nhát ${L.giaChoi(g)} xu`, 2.2); };
  nut('moi', 'an' + (moi === 'moi' ? ' chon' : ''), an.anh, 'Cho ăn', an.gia, an.ten, chon('moi')).setAttribute('aria-pressed', moi === 'moi');
  for (const k in L.THUOC) { const d = L.THUOC[k]; nut(k, 'thuoc ' + k, d.anh, d.nut, L.giaThuoc(g, k), d.ten, () => { if (!L.uong(g, k) && !g.thuoc[k]) nhac(`${d.ten}: ${d.sp} trong ${d.giay} giây, giá ${L.giaThuoc(g, k)} xu`, 3); xuLy(); capNhat(); }); }
  nut('choi', 'cong' + (moi === 'choi' ? ' chon' : ''), L.CHOI.anh, 'Quét', L.giaChoi(g), L.CHOI.ten, chon('choi')).setAttribute('aria-pressed', moi === 'choi');
}
/* ---------- bảng nâng cấp: ao đứng yên trong lúc xem ---------- */
function moNang() { if (nghi || !g) return; nghi = true; $('nang').hidden = false; dungNang(); }
function dongNang() { if ($('nang').hidden) return; $('nang').hidden = true; nghi = false; }
function dungNang() {
  const h = $('nDs'); h.textContent = '';
  for (const m of NANG) {
    const sung = m === 'tia', lv = sung ? g.tiaLv : g.anLv[m], ds = sung ? L.TIA : L.AN[m], nay = ds[lv], ke = ds[lv + 1], p = L.gia(g, m), anh = i => sung ? 'sung' + (i + 1) : ds[i].anh;
    const o = document.createElement('div'); o.className = 'oNang';
    o.innerHTML = `<b>${sung ? 'Súng nước' : 'Thức ăn cho cả ao'}</b><div class="bac">${ds.map((d, i) => `<i class="${i < lv ? 'co' : i === lv ? 'co nay' : i === lv + 1 ? 'ke' : ''}"><img src="hinh/${anh(i)}.webp" alt="${d.ten}"></i>`).join('<u></u>')}</div><strong>${ke ? nay.ten + ' → ' + ke.ten : nay.ten}</strong><span>${!ke ? 'Đã cao nhất' : sung ? ke.sp : `Mau lớn gấp ${(ke.bo / ds[0].bo).toFixed(1).replace('.', ',')} lần, ra tiền nhanh thêm ${(lv + 1) * 5}%`}</span>`;
    if (ke) { const b = document.createElement('button'); b.className = 'mua'; const khoa = !g.mo[m]; b.disabled = khoa || g.tien < p; b.textContent = khoa ? 'Chưa mở' : p + ' xu'; b.onclick = () => { if (L.mua(g, m)) { xuLy(); capNhat(); dungNang(); } }; o.append(b); }
    h.append(o);
  }
}
$('nNang').onclick = moNang; $('nDong').onclick = dongNang; $('nang').addEventListener('click', e => { if (e.target === $('nang')) dongNang(); });
function bang(tieude, noi, nut, coTieng, them, coTiem) { $('nTieng').hidden = !coTieng; $('bTiem').hidden = !coTiem; $('bTen').textContent = tieude; $('bNoi').textContent = noi; if (them) $('bNoi').append(them); $('bNut').textContent = ''; for (const [t, f] of nut) { const b = document.createElement('button'); b.className = 'nut'; b.textContent = t; b.onclick = () => { $('phu').hidden = true; f(); }; $('bNut').append(b); } $('phu').hidden = false; }
function tamNghi() { if (nghi || !g) return; nghi = true; giauCanh(); luuVan(); bang('Nghỉ tay', `Màn ${g.man}, ${g.m.ten}. Ván này được tự lưu.`, [['Chơi tiếp', () => { nghi = false; }], ['Màn khác', moChon]], 1, bangViec()); }

/* ---------- sự kiện từ luật ---------- */
const TIENG = { cap: 'trung', tha2: 'moi', baoKhach: 'bao', gap: 'an', huc: 'trung', hong: 'thoi', hangXom: 'mua', dongVien: 'trung', chamBau: 'trung', chetDoi: 'thua', san: 'nuot', giuc: 'de', qua: 'ngoc', nuocTrong: 'het', duc: 'thoi', doi: 'het', matCa: 'thua', quaiRut: 'thua', tha: 'cong', deCa: 'lon', deHop: 'de', nhaTien: 'no', phanThan: 'lon', congKet: 'het', robotChay: 'bao', robotRoi: 'lon', robotThoat: 'thua', troi: 'mo', hoaRong: 'lon', thuoc: 'mua', conThuoc: 'het', tien: 'cong', chuaCong: 'het' };
function xuLy() {
  for (const e of g.sk) {
    Ve.suKien(e); if (e.loai === 'tha') Am.keu('vo'); else Am.keu(TIENG[e.loai] || e.loai);
    switch (e.loai) {
      case 'mo': if (HANG.includes(e.ma) && !document.querySelector(`[data-ma=${e.ma}]`)) { theMoi(e.ma); if (e.ma !== 'C00') nhac('Mới: ' + ten(e.ma) + '. ' + mota(e.ma), 4); } else if (e.ma === 'moi') mot('nang', 'Có thể nâng thức ăn rồi. Bấm nút Nâng cấp ở bên phải.', 5); else if (e.ma === 'tia') mot('nangSung', 'Súng nước nâng được rồi. Bấm Nâng cấp để quái mau chạy.', 5); break;
      case 'mua': if (L.AN[e.ma]) dungMoi(); break;
      case 'hoaRong': mot('hoaRong', 'Cá vàng nuôi đủ 5 phút đã hoá rồng! Từ giờ nó nhả xu vàng.', 6, 1); break;
      case 'thuoc': nhac(`${L.THUOC[e.ma].ten}: ${L.THUOC[e.ma].sp} trong ${L.THUOC[e.ma].giay} giây.`, 3); break;
      case 'conThuoc': nhac(`${L.THUOC[e.ma].ten} còn tác dụng ${Math.ceil(g.thuoc[e.ma])} giây nữa.`, 2); break;
      case 'deHop': mot('deHop', 'Ốc bươu đẻ hộp quà! Chạm vào hộp để mở.', 5, 1); break;
      case 'deCa': mot('deCa', 'Cá vàng Mẹ vừa đẻ cá con. Nhớ cho cá bé ăn nhé.', 5); break;
      case 'chich': mot('chich', 'Lươn chích điện! Quái đứng im 2,5 giây, phun nước lẹ lên.', 5); break;
      case 'tha2': mot('tha2', 'Chuồn chuồn thả đồ ăn phụ bạn. Cá đông thì bạn vẫn phải cho ăn thêm.', 5); break;
      case 'nhaTien': mot('nhaTien', 'Dộp nhả tiền! Mỗi lần một loại khác nhau, có khi ra vàng thỏi.', 5); break;
      case 'congKet': nhac('Màn này cống bị kẹt, dùng chổi quét nhé.', 2.5); break;
      case 'an': mot('an', 'Cá ăn no sẽ lớn. Chỉ cá vàng lớn mới đẻ trứng vàng.', 5); break;
      case 'doi': if (e.san) mot('doiSan', 'Cá bống tượng đói! Mua cá vàng bột thả xuống cho nó ăn.', 5, 1); else mot('doi', 'Cá đói rồi! Cho ăn trước khi số đếm về 0, không thì cá chết.', 5, 1); break;
      case 'nuocTrong': nhac('Nước đang trong rồi, khỏi quét.', 2); break;
      case 'duc': mot('duc', 'Nước đục: cá mau đói, lâu ra tiền. Lấy chổi quét hoặc mở cống.', 5, 1); break;
      case 'qua': mot('qua', 'Đuổi được khách thì có quà! Chạm nhặt xu và ngọc nhé.', 4, 1); break;
      case 'giuc': mot('giuc', 'Đây là trứng, chưa phải xu. Chạm để giục trứng nở nhanh hơn.', 4); break;
      case 'san': mot('san', 'Cá bống tượng vừa ăn một con cá nhỏ. Chờ chút, nó sẽ đẻ vàng thỏi!', 5); break;
      case 'ngoc': if (e.ma === 'f14') mot('kc', 'Vàng thỏi 300 xu! Chạm nhặt ngay kẻo vỡ.', 4, 1); break;
      case 'chetDoi': nhac(e.ten + ' chết đói rồi. Thấy số đếm là phải cho ăn ngay nhé.', 3.5, 1); break;
      case 'de': mot('de', 'Trứng bám ở cuống sen, nở ra xu đồng. Cá đắt hơn thì ra tiền quý hơn.', 5); break;
      case 'no': mot('no', 'Chạm vào bọt để nhặt xu trước khi bọt vỡ.', 5); break;
      case 'thoi': mot('thoi', 'Thức ăn thừa thối làm nước đục. Thả vừa đủ thôi.', 5); break;
      case 'baoKhach': canhBao(); break;
      case 'vao': if (e.i) break; if (e.lac) { nhac('Mưa làm quái lạc vào ao! Phun nước đuổi nó.', 4, 1); break; } if (e.ma === 'R01') { nhac('Rô-bốt trộm cá! Phun nước liên tục cho nó hỏng máy.', 6, 1); break; } nhac(g.quai.length > 1 || g.dot[g.luot - 1].length > 1 ? 'Cả đàn quái nhảy vào ao! Phun con đang ngậm cá trước.' : { Q08: 'Bạch Tuộc Chum rớt xuống ao! Chạm liên tục vào nó để phun nước.', Q09: 'Răng Sún bơi rất nhanh! Chạm liên tục để phun nước.', Q10: 'Cá mõm dài phóng rất nhanh! Chạm liên tục để phun nước.', Q07: 'Cá mặt trăng bơi chậm mà lì đòn! Phun nước liên tục.', Q04: 'Cua Đá bò dưới đáy, mai cứng lắm! Phun nước liên tục.', Q01: 'Tí Tách! Phun nước cho nó mệt, rồi chạm vào nó 3 lần.', Q02: 'Trê Cụ! Phun cho cụ mệt, rải thức ăn dụ về cống, rồi mở cống.' }[e.ma] || L.DICH_TEN[e.ma] + '! Chạm liên tục vào nó để phun nước.', e.ma === 'Q02' ? 7 : 5, 1); break;
      case 'robotChay': nhac('Rô-bốt ôm cá bay lên! Bắn thật nhanh để nó làm rơi cá.', 5, 1); break;
      case 'robotRoi': nhac('Giỏi quá! Rô-bốt làm rơi hết cá rồi.', 3, 1); break;
      case 'robotThoat': nhac(`Rô-bốt cuỗm mất ${e.so} con cá. Nó sẽ quay lại đó!`, 4, 1); break;
      case 'troi': mot('troi' + e.ma, { nang: 'Trời nắng gắt: cá mau đói hơn, cho ăn sớm nhé.', mua: 'Trời mưa: coi chừng quái lạc vào ao.', dem: 'Trời tối rồi, nhìn kỹ kẻo quái tới gần.' }[e.ma], 4); break;
      case 'nuot': mot('nuot', 'Cá bị nuốt vẫn cứu được trong 8 giây. Phun nhanh lên!', 4, 1); break;
      case 'met': nhac(e.ma === 'Q01' ? 'Chạm ba lần cho bầu kính nổi lên!' : 'Cụ mệt rồi. Rải thức ăn dụ cụ về phía cống, rồi chạm vào cống.', 6, 1); break;
      case 'hoiSuc': nhac(L.DICH_TEN[e.ma] + ' lại sức rồi, phun tiếp!', 3, 1); break;
      case 'hangXom': nhac('Hàng xóm sang cho 40 xu mua thức ăn.', 4); break;
      case 'chat': nhac(`Ao chật rồi, tối đa ${L.sucChua(g)} con.`, 2.5); break;
      case 'chuaCong': nhac('Cống vừa mở, chờ ' + Math.ceil(g.cong) + ' giây nữa.', 2); break;
      case 'quaiRut': nhac((e.het ? 'Hết giờ! ' : 'Đuổi không kịp! ') + (e.so ? `Quái ôm ${e.so} con cá bỏ đi.` : 'Quái bỏ đi.'), 4, 1); break;
      case 'matCa': nhac('Mất một con cá rồi. Lần sau phun sớm hơn nhé.', 3); break;
      case 'thang': {
        xoaVan();
        const khoa = 'kyLuc' + g.man, cu = luu.doc(khoa, 0), kyLuc = g.dem.nhat > cu; if (kyLuc) luu.ghi(khoa, g.dem.nhat);
        luu.ghi('man', L.kepMan(Math.max(luu.doc('man', 1), g.man + 1))); { const s = luu.doc('sao', {}); s[g.man] = Math.max(s[g.man] || 0, g.sao); luu.ghi('sao', s); }
        const du = L.kyDu(g), ban = Math.round(du * L.GIA_KY); vi += ban; if (ban) luu.ghi('vi', vi);
        setTimeout(() => { nghi = true; bang('Qua màn ' + g.man + '! ' + '★'.repeat(g.sao) + '☆'.repeat(3 - g.sao), `${tenAo()} kiếm được ${so(g.dem.nhat)} xu. ` + (kyLuc ? 'Kỷ lục mới!' : 'Kỷ lục: ' + so(cu) + ' xu.') + (ban ? ` Bán ${so(du)} ký cá dư: +${VND(ban)}.` : ' Chưa dư ký cá nào để bán.') + HANG.filter(m => L.CA[m].sau === g.man).map(m => ` Từ màn sau có thêm ${ten(m).toLowerCase().replace(/ /g, '\u00a0')}!`).join(''), [g.man < L.MAN.length ? ['Màn ' + (g.man + 1), () => { man = g.man + 1; moBan(); }] : ['Chọn màn', moChon], ['Chơi lại', moBan]], 0, bangViec(), 1); }, 900); break; }
      case 'thua': xoaVan(); setTimeout(() => { nghi = true; bang('Ao vắng quá', 'Trong ao không còn con cá nào. ' + (g.dem.doi ? `Có ${g.dem.doi} con chết đói. Thấy số đếm trên đầu cá thì cho ăn ngay.` : g.dem.mat ? `Quái bắt mất ${g.dem.mat} con. Nâng súng nước sớm hơn nhé.` : 'Thử thả ít thức ăn hơn, và nhớ mở cống khi nước đục.'), [['Thử lại', moBan], ['Chọn màn', moChon]]); }, 900); break;
    }
  }
  g.sk.length = 0;
}

/* ---------- tay chạm ---------- */
const keo = {};
function diem(e) { const r = ao.getBoundingClientRect(); if (xoay) return [(e.clientY - r.top) / r.height * g.W, (r.right - e.clientX) / r.width * 900]; return [(e.clientX - r.left) / r.width * g.W, (e.clientY - r.top) / r.height * 900]; }
ao.addEventListener('pointerdown', e => {
  if (nghi || !g) return; e.preventDefault(); Am.mo(); const [x, y] = diem(e); keo[e.pointerId] = 1;
  const tay = Math.max(85, 38 / s);                    // vùng chạm luôn to bằng đầu ngón tay, kể cả trên điện thoại
  if (L.nhat(g, x, y, tay)) return;                    // tiền luôn được ưu tiên trước mọi thứ khác
  if (L.moHop(g, x, y, Math.max(70, 34 / s))) return;
  if (!L.timQuai(g, x, y) && L.giucTrung(g, x, y, Math.max(56, 28 / s))) return;
  if (g.quai.some(k => k.loai === 'Q02' && k.tt === 'met') && Math.hypot(x - g.congX, y - g.congY) < 105) { L.moCong(g); return; }
  if (L.chamKhach(g, x, y)) return;
  if (L.timQuai(g, x, y, 0, 1)) { nhac('Nó chưa chạm nước, chờ nó xuống rồi hãy bắn.', 2, 1); return; }
  if (Math.hypot(x - g.congX, y - g.congY) < 100) { L.moCong(g); return; }
  if (moi === 'choi') { if (y > 280) L.quet(g, x, y); return; }
  if (y > 215) L.thaMoi(g, x, Math.min(y, 640));
});
ao.addEventListener('pointermove', e => { if (!nghi && g && keo[e.pointerId]) { const [x, y] = diem(e); L.nhat(g, x, y, Math.max(70, 32 / s)); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => delete keo[e.pointerId]);
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'touchmove']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

/* ---------- tự lưu ván đang chơi ---------- */
let henLuu = 0;
function luuVan() { henLuu = 0; if (g && g.pha === 'choi') luu.ghi('van', { g: L.dongGoi(g), nhac: daNhac }); }
const xoaVan = () => { try { localStorage.removeItem('aonha.van'); } catch (e) {} };
function moVanCu() {                                   // còn ván dở thì mở lại đúng chỗ cũ, đứng yên chờ người chơi bấm
  const v = luu.doc('van', null), cu = v && L.moGoi(v.g); if (!cu) return false;
  g = cu; W = g.W; man = g.man; daNhac = v.nhac || {}; batDau(); co(); const m = L.muc(g);
  bang('Ao đang nuôi dở', `Màn ${m.man}, còn ${gio(m.con)}. Ao có ${g.ca.length} con cá và ${g.tien} xu, đã qua ${m.qua}/${m.luot} lượt quái.`, [['Chơi tiếp', () => { nghi = false; }], ['Màn mới', moChon]]);
  return true;
}
addEventListener('pagehide', luuVan);

/* ---------- chọn đồng đội trước mỗi màn ---------- */
let man = L.kepMan(luu.doc('man', 1)), doi = [].concat(luu.doc('doi', [])).filter(m => L.BAN[m]).slice(0, L.SO_DOI);
function moChon() {                                    // bảng 20 màn
  nghi = true; $('dsMan').hidden = false; $('chon').hidden = true; $('hud').hidden = true; const cao = L.kepMan(luu.doc('man', 1)), sao = luu.doc('sao', {}), h = $('oMan'); h.textContent = '';
  L.MAN.forEach((m, i) => { const n = i + 1, b = document.createElement('button'), khoa = n > cao; b.disabled = khoa; b.className = n === cao ? 'moi' : ''; b.innerHTML = `<b>${n}</b><span>${m.ten}</span>${m.robot ? '<em>Trùm</em>' : ''}<i>${khoa ? '' : [1, 2, 3].map(k => `<u class="${k <= (sao[n] || 0) ? 'co' : ''}">★</u>`).join('')}</i>`; b.setAttribute('aria-label', `Màn ${n}, ${m.ten}` + (khoa ? ', chưa mở' : '')); b.onclick = () => { Am.mo(); man = n; moBan(); }; h.append(b); });
}
function moBan() { nghi = true; $('dsMan').hidden = true; $('chon').hidden = false; $('hud').hidden = true; hienChon(); }
function hienChon() {
  const du = doi.length === L.SO_DOI, m = L.MAN[man - 1];
  $('cMan').textContent = `Màn ${man}: ${m.ten}`; $('cMo').textContent = `${m.sp} ${L.daiMan(man) / 60} phút, ${L.soLuot(man)} lượt quái.`.replace('.5 phút', ',5 phút');
  $('cVao').disabled = !du; $('cVao').textContent = du ? 'Vào ao' : 'Chọn ' + (L.SO_DOI - doi.length) + ' bạn';
  if (!$('cBan').children.length) for (const c in L.CHUNG) {
    const k = L.CHUNG[c], o = document.createElement('section'); o.className = c; o.style.setProperty('--m', k.mau); o.style.setProperty('--n', Object.values(L.BAN).filter(x => x.chung === c).length); o.innerHTML = `<h3>${k.ten}</h3><div></div>`; $('cBan').append(o);
    for (const m in L.BAN) if (L.BAN[m].chung === c) {
      const b = document.createElement('button'); b.dataset.ma = m; b.innerHTML = `<img src="hinh/${m}.webp" alt=""><b>${L.BAN[m].ten}</b><span>${L.BAN[m].sp}</span>`;
      b.onclick = () => { Am.mo(); if (doi.includes(m)) doi = doi.filter(x => x !== m); else { if (doi.length >= L.SO_DOI) doi.shift(); doi.push(m); } Am.keu('nhat'); hienChon(); };   // chọn bạn thứ tư thì thay bạn chọn đầu tiên
      o.lastChild.append(b);
    }
  }
  for (const b of $('cBan').querySelectorAll('button')) { const c = doi.includes(b.dataset.ma); b.classList.toggle('co', c); b.setAttribute('aria-pressed', c); }
}
$('cLui').onclick = moChon;
$('cVao').onclick = () => { Am.mo(); luu.ghi('doi', doi); $('chon').hidden = true; vanMoi(); };

function batDau() { Ve.xoaHet(); hangDoi = []; nhacT = 0; moi = 'moi'; $('nhac').className = ''; $('hud').hidden = false; dungHang(); capNhat(); doLe(); window.VAN = g; }
function vanMoi() {
  giauCanh(); g = null; co(); g = L.taoVan(W, (Date.now() % 1e9) | 0, { man, doi }); g.sk.length = 0; daNhac = {}; batDau(); luuVan(); nghi = true;
  bang(`Màn ${man}: ${g.m.ten}`, g.m.sp, [['Bắt đầu', () => { nghi = false; if (man > 1) nhac(`Màn ${man}, ${g.m.ten}. ${g.m.sp}`, 6); else nhac('Chạm xuống nước để cho cá ăn.', 6); }]], 0, bangViec(1));
}
function lap(t) {
  requestAnimationFrame(lap); const dt = Math.min(.05, (t - truoc) / 1000 || 0); truoc = t; if (!g) return;
  if (!nghi) { L.buoc(g, dt); xuLy(); chayNhac(dt); if (++khung_ % 4 === 0) capNhat(); if ((henLuu += dt) > 5) luuVan(); }
  if (!nghi || khung_ % 6 === 0) Ve.ve(g, nghi ? 0 : dt); if (nghi) khung_++;
}
const tiengNut = () => { $('nTieng').textContent = Am.on ? 'Tiếng: bật' : 'Tiếng: tắt'; };
$('nTieng').onclick = () => { Am.doi(); tiengNut(); }; tiengNut();
$('nNghi').onclick = tamNghi; document.addEventListener('visibilitychange', () => { if (document.hidden) tamNghi(); });
addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 250)); co();
const vaoAo = () => { $('mo').hidden = true; if (!moVanCu()) moChon(); };
$('nChoi').onclick = () => { Am.mo(); if (!ten_ && !luu.doc('daHoi', 0)) hoiTen(vaoAo); else vaoAo(); };   // lần đầu hỏi tên, lần sau vào thẳng
hienTen(); if (aoNay !== 'b01') Ve.datAo(aoNay);
Ve.nap(() => { $('nChoi').disabled = false; $('nChoi').firstChild.textContent = 'Thả cá'; requestAnimationFrame(lap); }, p => { $('nChoi').firstChild.textContent = 'Đào ao ' + Math.round(p * 100) + '%'; });
try { if (/^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
})();
