/* Màn câu cá: vẽ hồ, người đứng câu, phao, cá; nhận chạm. Luật ở luatcau.js, tin máy chủ tới từ mang.js, hình cá ở doca.js */
(function () {
'use strict';
const L = LuatCau, HC = HinhCa, B = BoiCa, $ = i => document.getElementById(i), W = 1600, H = 900, NUOC = 398, SAN = 346, TREN = 273, cv = $('c'), hoa = HC.hoa, so1 = v => Dich.so(Math.round(v * 10) / 10), tenHo = l => Dich(CaHo.CON[l].ten), giuaCau = t => Dich.en ? t : t[0].toLowerCase() + t.slice(1);
let c = cv.getContext('2d'); const A = {}, nap = (k, s) => { const i = new Image(); i.onload = () => { A[k] = i; }; i.src = s + k + '.webp'; };
for (const k of ['nen', 'lan_can', 'phao', ...['dung', 'keo', 'giat', 'hut', 'vui'].flatMap(k => Array.from({ length: 12 }, (_, i) => k + i))]) nap(k, 'hinh/'); for (const k of ['i_sao', 'giay_ten', 'canh', 'k_bang', 'n_xanh', 'n_do', 'n_rom', 'i_dong']) nap(k, '../hinh/');
/* số đo từng dáng người trong hồ: rộng, cao, chân cách mép trái, đầu cần câu cách chân (ngang, cao). ghep_choi.py tự ghi */
const DAU = [[91.9, 164.3, 31.3, 59.6, 164.3], [86.4, 161.2, 25.1, 61.0, 161.2], [91.2, 169.4, 27.5, 63.0, 167.7], [96.3, 169.4, 31.8, 63.9, 168.7], [75.8, 171.5, 26.0, 48.8, 164.6], [86.1, 150.6, 29.5, 55.8, 150.6], [85.4, 138.3, 29.2, 55.2, 138.3], [84.4, 167.0, 28.4, 55.3, 167.0], [85.7, 173.5, 25.4, 59.6, 173.5], [86.4, 174.9, 31.3, 54.1, 174.9], [96.0, 175.2, 36.4, 58.9, 173.2], [82.0, 172.2, 23.4, 57.9, 172.2]];
const DANG = { dung: DAU, keo: [[111.4, 170.8, 53.3, 57.7, 170.8], [107.3, 168.1, 41.5, 65.4, 168.1], [110.0, 174.9, 48.2, 61.5, 174.9], [121.3, 174.2, 49.9, 71.0, 172.2], [162.6, 208.7, 52.6, 109.6, 208.4], [137.7, 161.2, 42.2, 95.1, 152.3], [98.7, 139.4, 44.7, 53.6, 139.4], [129.8, 166.7, 36.5, 92.9, 156.8], [128.4, 187.2, 52.6, 75.5, 186.8], [132.2, 185.1, 31.3, 100.6, 184.4], [139.4, 183.1, 55.5, 83.5, 182.4], [126.4, 179.3, 25.8, 100.3, 178.3]], giat: [[108.4, 193.9, 36.2, 71.8, 193.9], [109.9, 191.5, 24.6, 84.9, 191.5], [121.4, 197.8, 31.5, 89.6, 197.8], [120.6, 207.6, 26.9, 93.3, 207.6], [103.0, 210.5, 39.5, 63.1, 210.5], [113.9, 178.4, 39.4, 74.2, 178.4], [104.2, 165.8, 33.4, 70.5, 165.8], [116.5, 183.4, 37.2, 78.9, 183.4], [96.8, 196.3, 41.9, 54.6, 196.3], [112.0, 203.2, 41.5, 70.1, 203.2], [119.4, 196.1, 42.3, 76.8, 196.1], [103.6, 200.1, 35.6, 67.6, 200.1]], hut: [[91.5, 165.4, 31.2, 60.0, 165.4], [84.4, 159.6, 24.7, 59.4, 159.6], [88.0, 171.5, 27.5, 60.1, 166.3], [94.4, 170.8, 31.6, 62.4, 168.0], [76.2, 173.1, 26.3, 49.2, 165.5], [87.3, 153.0, 30.3, 56.3, 153.0], [86.2, 141.1, 30.3, 55.6, 141.1], [84.2, 167.7, 29.1, 54.8, 167.7], [83.8, 173.6, 24.9, 58.3, 173.6], [85.3, 177.2, 31.7, 53.2, 175.1], [95.6, 179.5, 37.1, 58.1, 175.0], [75.2, 168.5, 23.5, 51.3, 166.0]], vui: [[84.8, 159.9, 33.5, 51.0, 159.9], [93.8, 155.7, 36.4, 57.0, 155.7], [86.6, 169.8, 31.0, 55.3, 162.8], [99.4, 166.6, 39.3, 59.7, 163.5], [83.4, 178.8, 31.2, 51.8, 173.1], [83.5, 147.7, 31.8, 51.4, 147.7], [85.5, 134.1, 32.9, 52.3, 134.1], [94.7, 161.5, 42.5, 51.8, 161.5], [80.9, 171.2, 27.4, 53.1, 167.5], [83.9, 179.7, 34.1, 49.4, 172.2], [92.2, 180.6, 39.2, 52.7, 168.7], [76.4, 171.7, 25.6, 50.5, 165.0]] };
/* nút Tiết kiệm pin trong Cài đặt của game có tác dụng ở đây luôn */
const tietPin = !!HC.doc('tietPin', 0); let hanVe = 0;
let s = 1, ox = 0, x0 = 0, x1 = W, y0 = 0, y1 = H, T = 0, truoc = 0, u = 1, px = 1;
function co() { const w = innerWidth, h = innerHeight, d = Math.min(tietPin ? 1.5 : Math.min(w, h) < 460 ? 1.75 : 2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); s = Math.max(w / W, h / H); const vw = w / s, vh = h / s; x0 = Math.min((W - vw) / 2, 120); x1 = x0 + vw; y1 = y0 + vh; ox = -x0; px = 1 / s; s *= d; u = Math.min(w / 1180, h / 620); document.documentElement.style.setProperty('--u', u + 'px'); }
addEventListener('resize', co); co();
/* SAN: mặt sàn chòi và cầu, cao hơn mặt nước NUOC; TREN: mép trên hình lan can. Khung nước 0..1 đổi sang toạ độ hồ; đáy chừa một dải hẹp cho dòng nhắc nên chữ không bao giờ đè lên cá */
const nX = x => x0 + x * (x1 - x0), sau = () => y1 - NUOC - 26 - 58 * u * px, nY = y => NUOC + 26 + y * sau();

/* nhân vật và tên lấy từ hồ sơ trong game */
const TOI = Dich('Bạn'), nhanVat = () => { const v = HC.doc('nhanVat', -1); return Number.isInteger(v) && v >= 0 && v < 12 ? v : 0; }, tenToi = () => String(HC.doc('ten', '') || '').slice(0, 14) || TOI; let toi = nhanVat(), tenMinh = tenToi();
const MAY = window.MAY_CHU || '', THU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
/* mang: đường dây; g: tấm gương của hồ; q: con cá mình đang kéo; mung: vừa kéo được cá hiếm; gio: giờ của hồ theo máy mình */
let mang = null, g = null, q = null, minhToi = 0, giu = false, noi = {}, hat = [], vong = [], nay = [], moiRoi = [], lech = {}, thien = 0, rung = 0, loiHen = 0, che = 'nghi', ro = [], hiem = [], trung = null, miengCu = [800, 600], day_ = { cang: 0, giu: false }, nutCu = '', gio = 0, lechGio = null, mung = null, anhDep = null, cu = {}, dem = 0, theo = new Map(), ngoai = false, ngoaiTu = -9, buongCu = 0;      // ngoai: mình đã buông con cá chung, đang câu riêng
/* 5 chỗ trên cầu, 7 chỗ trong chòi; bạn đứng chỗ đầu tiên trong chòi */
const CHO = [660, 188, 275, 362, 449, 536, 755, 851, 946, 1042, 1138, 1234], oCho = i => ({ x: CHO[i], y: SAN - 3, h: i > 8 ? -1 : 1, i }), minhO = () => oCho(0), choCua = id => { if (mang && id === mang.toi) return 0; const n = mang && mang.ds.get(id); return n ? n.cho : -1; };
/* người câu quay mặt về phía mồi hay con cá mình đang kéo; mat: đang quay tới đâu */
let mat = {}; function quayMat(id, o, tx, dt) { const v = mat[id] === undefined ? o.h : mat[id], dich = tx === null ? o.h : Math.abs(tx - o.x) < 80 ? Math.sign(v) || o.h : Math.sign(tx - o.x); mat[id] = v + (dich - v) * Math.min(1, dt * 20); o.h = Math.abs(mat[id]) < .2 ? .2 * (dich || 1) : mat[id]; }
/* ---------- động tác: quang (vung cần thả câu), dung (đứng câu), keo (gồng kéo), giat (giật cần), hut (tiếc), vui (hoan hô). Mỗi dáng một hình, máy thêm nhún, lắc, rung ---------- */
let viec = {}, truocDo = {}, ketCa = '', dut = null;
const lamDang = (id, ...ds) => { viec[id] = { ds, tu: T }; }, soDo = (k, dang) => A[k + dang] ? DANG[k][dang] : DAU[dang];
function dangCua(id, keo, o, vung) {
  let v = viec[id], k = ketCa; if (v && !k) { let t = T - v.tu; for (const [a, l] of v.ds) { if (t < l) { k = a; break; } t -= l; } if (!k) delete viec[id]; }
  const q = truocDo[id] || (truocDo[id] = { k: 'dung', tu: -9, keo: -9, xoay: 0 }); if (keo) q.keo = T; if (!k) k = T - q.keo < .7 ? 'keo' : 'dung'; if (k !== q.k) { q.k = k; q.tu = T; }
  if (k === 'quang') { const t = T - q.tu, x = t < L.NEM ? -.2 * Math.sin(t / L.NEM * 1.57) : .24 * Math.sin(Math.min(1, (t - L.NEM) / .34) * Math.PI) * (t - L.NEM < .34 ? 1 : 0); q.xoay += (x - q.xoay) * .6; return { k: t < L.NEM ? 'giat' : 'dung', x: q.xoay, y: 0, sx: 1, sy: 1 }; }
  const t = T - q.tu, nay_ = Math.exp(-t * 8) * Math.cos(t * 20), n = (T + o.x * .013) * 6.4; let x = 0, y = 0, sy = 1 - nay_ * .06;
  if (k === 'dung') { sy += Math.sin(T * 1.7 + o.x) * .006; x = Math.sin(T * .9 + o.x) * .008; }
  if (k === 'keo') x = (keo ? -.045 - Math.max(0, Math.sin(T * 4.6 + o.x)) * .05 : .045) + (vung ? .035 + Math.sin(T * 38) * .014 : 0);
  if (k === 'giat') { x = .1 - .19 * Math.min(1, t * 7); y = -7 * Math.sin(Math.min(1, t * 3.4) * Math.PI); }
  if (k === 'hut') x = .012 + Math.sin(t * 7) * .035 * Math.exp(-t * 1.6);
  if (k === 'vui') { y = -Math.abs(Math.sin(n)) * 13; x = Math.sin(n) * .035; }
  q.xoay += (x - q.xoay) * (k === 'vui' || vung ? .5 : .22); return { k, x: q.xoay, y, sx: 1 + nay_ * .035, sy };
}
function dauCan(o, dang, p) { const d = soDo(p.k, dang), q = p.x; return [o.x + o.h * p.sx * (d[3] * Math.cos(q) + d[4] * Math.sin(q)), o.y + p.y + p.sy * (d[3] * Math.sin(q) - d[4] * Math.cos(q))]; }

/* ---------- vào hồ, ra hồ ---------- */
function bat({ may = '', dai = 0, so } = {}) {
  Am.mo(); Am.vung('b08'); Am.keu('mo'); $('man').textContent = ''; if (mang) mang.dong(); g = q = null; day_ = { cang: 0, giu: false }; anKeo(); giu = false; hat = []; vong = []; nay = []; moiRoi = []; noi = {}; lech = {}; B.xoa(); mat = {}; trung = mung = anhDep = null; ro = []; hiem = []; viec = {}; ketCa = ''; dut = null; lechGio = null; cu = {}; theo.clear(); ngoai = false; che = 'choi';
  toi = nhanVat(); tenMinh = tenToi(); $('bRa').hidden = $('bLoa').hidden = false; for (const i of ['tren', 'soNg', 'minh', 'noi']) $(i).hidden = true; loi(Dich('Đang vào hồ...'));
  const m = Mang.vao({ may, dai, so, dang: toi, ten: tenMinh === TOI ? '' : tenMinh, khiMang: matMang, khiVao: lai => { mang = m; g = m.g; minhToi = m.toi; if (lai) lechGio = null; }, khiTin: tinToi, khiSuKien: suKien }); mang = m;
}
/* nối máy chủ trục trặc. doi: đang nối lại; khong: chưa vào được; mat, het: rớt lâu quá; dong: chưa tới giờ mở */
function matMang(vi, con) {
  if (vi === 'doi') return loi(Dich('Mạng yếu, đang nối lại...'), 1, 5); if (vi === 'dong') { moSau = Date.now() + con * 1e3; return ve(); } const conDo = ro.length || hiem.length; if (conDo && vi !== 'khong') return ketThuc(Dich('Rớt mạng mất rồi'), Dich('Cá đã câu được vẫn còn đủ. Mạng khỏe lại thì vào câu tiếp nhé.')); ve();
  the(vi === 'khong' ? Dich('Chưa vào được hồ') : Dich('Rớt mạng mất rồi'), `<p>${Dich('Bạn xem lại mạng rồi thử lần nữa nhé.')}</p>`, [[Dich('VỀ HỒ CÂU'), mo]]);
}
function dung() { ketCa = ''; viec = {}; if (mang) mang.dong(); mang = g = q = null; che = 'nghi'; ngoai = false; mung = trung = null; for (const i of ['tren', 'bRa', 'bLoa', 'soNg', 'minh', 'noi', 'loi']) $(i).hidden = true; anKeo(); giu = false; }
function ve() { dung(); mo(); }
function loi(t, do_, lau) { const o = $('loi'); o.textContent = t; o.className = do_ ? 'do' : ''; o.hidden = false; loiHen = lau ? T + lau : 0; }
function the(tua, trong, nut, lop = '') { $('man').innerHTML = `<div class="the ${lop}"><h1>${tua}</h1>${trong}<div class="hang">${nut.map(([t, , l]) => `<button class="nut ${l || ''}">${t}</button>`).join('')}</div></div>`; [...$('man').querySelectorAll('.nut')].forEach((b, i) => { b.onclick = () => { Am.keu('nhat'); nut[i][1](null); }; }); }

/* ---------- tin từ máy chủ ---------- */
const toiN = () => g && g.nguoi.get(mang.toi), cho1 = id => id === mang.toi;
function tinToi(m) {
  const d = m.t - performance.now() / 1e3; lechGio = lechGio === null || Math.abs(d - lechGio) > 1.5 ? d : d > lechGio ? d : lechGio + (d - lechGio) * .02; const pha = g.pha; g.tin(m, mang.toi); if (g.chung && T - ngoaiTu > 2 && toiN()) ngoai = !!toiN().ngoai; if (g.pha !== pha) doiPha(); hud();
}
function doiPha() { if (g.pha === 'moi') loi(Dich('Chạm xuống nước để rải mồi'), 0, 9); if (g.pha === 'cau') { loi(Dich('Thả mồi trước đầu cá. Phao chìm thì chạm và giữ!'), 0, 9); Am.keu('mo'); } if (g.pha === 'xong') ketThuc(Dich('Hết giờ câu rồi!'), ''); }
function hud() {
  if (!g || che !== 'choi') return; for (const i of ['tren', 'soNg', 'minh', 'noi']) $(i).hidden = false; const x = g.chung, n = Math.ceil(Math.max(0, g.con)), t = toiN(); $('tPha').textContent = x ? Dich('Cùng kéo') : g.pha === 'moi' ? Dich('Rải mồi') : Dich('Câu cá'); $('tGio').textContent = (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0');
  const [v, ch] = x ? [x.tien, x.tt === 'goi' ? Dich`${tenHo(x.l)} mắc câu!` : x.suc < x.can && x.tt === 'yen' ? Dich`Cần ${x.can} người cùng giữ` : Dich`${x.suc} người đang giữ`] : g.pha === 'moi' ? [g.moi, g.moi >= 1 ? Dich('Thúng mồi đã đầy') : Dich('Mồi cả hồ góp')] : [Math.max(0, g.con / g.dai), Dich`Cả hồ câu ${g.nho} con`]; $('day').style.width = v * 100 + '%'; $('tThanh').textContent = ch;
  $('soNg').textContent = Dich`${g.so} người`; $('minh').textContent = g.pha === 'moi' ? Dich`Bạn góp ${t ? t.moi : 0} nắm` : Dich`Bạn câu ${t ? t.ca : 0} con`;
}
/* nút kéo và thanh căng dây nhỏ nằm ngay trên nút, không che cá */
function bangKeo(tt, cg, tuot) {
  const nha = !tuot && (tt !== 'yen' || cg > .8), n = tuot ? Dich('ĐANG NỐI DÂY') : nha ? Dich('NHẢ TAY!') : Dich('GIỮ ĐỂ KÉO'), b = $('bKeo'); b.hidden = $('cang').hidden = false; if (n !== nutCu) { nutCu = n; b.textContent = n; b.classList.toggle('nghi', nha || !!tuot); } $('cKim').style.left = 3 + cg * 94 + '%';
}
/* nút nhỏ ở góc dưới bên trái, xa nút kéo nên không bấm nhầm: buông con cá đang kéo, hoặc vào kéo lại với cả hồ */
function nutBuong() {
  const k = che !== 'choi' || !g ? 0 : q ? (q.kho > 1 ? 1 : 0) : g.chung ? (ngoai ? 2 : 1) : 0; if (k === buongCu) return; buongCu = k; const b = $('bBuong'); b.hidden = !k; if (k) b.textContent = k === 1 ? Dich('BUÔNG CÁ') : Dich('VÀO KÉO');
}
function songCa() { mang.gui({ k: 'hut' }); lamDang(mang.toi, ['hut', 1.8]); dut = { t: T, b: miengCu }; toe(miengCu[0], NUOC, 9); troLai(q.v, q.ca); thoiKeo(); Am.keu('het'); }
$('bBuong').addEventListener('pointerdown', e => {
  e.preventDefault(); if (che !== 'choi' || !g || !mang) return; if (q) { songCa(); return noiTo(Dich('Bạn đã buông cá'), 2); } const n = toiN(); if (!g.chung || !n || T - ngoaiTu < .4) return;
  giuTay(false); ngoai = !ngoai; ngoaiTu = T; n.ngoai = ngoai ? 1 : 0; n.phao = null; n.tuot = 0; day_ = { cang: 0, giu: false }; anKeo(); mang.gui({ k: 'buong', v: ngoai ? 1 : 0 }); Am.keu('nhat'); if (ngoai) lamDang(mang.toi, ['hut', .8]); noiTo(ngoai ? Dich('Bạn đã buông, cứ thả mồi câu con khác nhé') : Dich('Cả hồ cùng giữ, cá vùng thì cùng nhả!'), 3);
});
function anKeo() { $('bKeo').hidden = $('cang').hidden = true; nutCu = ''; }
function thoiKeo() { q = null; giuTay(false); anKeo(); day_ = { cang: 0, giu: false }; }
/* chỗ con cá đổi đường bơi thì giữ lại độ lệch cũ rồi cho tan dần, cá không nhảy chỗ */
function giuLech(id, lam) { const a = g.ca.get(id), p = a && L.viTri(a, gio); lam(); const b = g.ca.get(id); if (!p || !b) return; const r = L.viTri(b, gio), d = lech[id] || { x: 0, y: 0 }; if (Math.abs(p.x - r.x) < .3) lech[id] = { x: p.x + d.x - r.x, y: p.y + d.y - r.y }; }
function suKien(e) {
  if (!g || !mang) return; const la = e.id !== undefined && cho1(e.id), i = e.id === undefined ? -1 : choCua(e.id), o = i < 0 ? null : oCho(i), n = toiN(), ca = typeof e.ca === 'number' ? g.ca.get(e.ca) : e.c ? g.ca.get(e.c[0]) : null, chungCu = g.chung;
  if (la && e.k === 'tha' && n && n.phao) return;                       // phao của mình đã vẽ ngay lúc chạm rồi
  const cho = ca ? L.viTri(ca, gio) : null; if (ca && e.k === 'tu' && theo.has(ca.id)) { const v = theo.get(ca.id); g.suKien(e); troLai(v, g.ca.get(ca.id)); theo.delete(ca.id); } else if (ca && (e.k === 'tu' || e.k === 'can' || e.k === 'mac' || e.k === 'chung')) giuLech(ca.id, () => g.suKien(e)); else g.suKien(e);
  if (e.k === 'pha') doiPha();
  if (e.k === 'moi' && !la) { const x = o ? o.x + o.h * (10 + Math.random() * 90) : nX(.3 + Math.random() * .68); nemMoi(o ? o.x : x, SAN - 80, x, false); }
  if (e.k === 'dayThung') { loi(Dich('Thúng mồi đầy rồi, cá hiếm sắp tới!'), 0, 4); Am.keu('nhat'); }
  if (e.k === 'hiemToi') { loi(Dich`${tenHo(e.l)} đang bơi tới, cả hồ để ý nhé!`, 0, 5); Am.keu('canh'); }
  if (e.k === 'thieu' && la) loi(Dich`${tenHo(e.l)} khỏe lắm, cần ${L.HIEM[e.l].can} người cùng kéo`, 1, 4);
  if (e.k === 'tha' && !la && !mung) lamDang(e.id, ['quang', .55]);
  if (la && e.k === 'can') { n.phao.tc = gio; }
  if (la && (e.k === 'som' || e.k === 'nha')) { if (q) thoiKeo(); lamDang(e.id, ['hut', 1.2]); noiTo(e.k === 'som' ? Dich('Sớm quá, chờ phao chìm hẳn nhé') : Dich('Cá nhả mồi rồi'), 1.7); Am.keu('het'); }
  if (e.k === 'mac') { if (la) { if (!q && ca) batKeo(ca); } else lamDang(e.id, ['giat', .3]); toe(nX(cho ? cho.x : .5), NUOC, 6); }
  if (e.k === 'duoc') {
    const x = { l: e.d[0], k: e.d[1], b: e.d[2], to: ca ? ca.to : .8, kho: ca ? ca.kho : 1, ky: e.ky || L.canKy(e.d[0], Math.random), nhom: '' }, xong = la ? duocCa(x) : x.k ? () => { noi[e.id] = { t: T + 3.2, c: Dich`Được ${giuaCau(HC.ten(x))}!` }; } : () => {};
    let f = la && nay.find(f => f.ca === e.ca); if (!f) f = nhacLen(ca && (theo.get(ca.id) || khoiKeo(ca, o ? o.x : 800)) || { mx: o ? o.x + o.h * 60 : 800, my: NUOC + 60, h: 1, hx: 1, g: 1.2 }, x, e.ca, e.id); f.c = x; f.xong = xong; theo.delete(e.ca);
  }
  if (e.k === 'hut') { if (la) { if (q) thoiKeo(); nay = nay.filter(f => f.xong || !cho1(f.id)); } else lamDang(e.id, ['hut', 1.7]); }
  if (e.k === 'tuot') { lamDang(e.id, ['hut', 1.8]); if (la) { dut = { t: T, b: miengCu }; giuTay(false); loi(Dich('Đứt dây rồi, đang nối lại nhé'), 1, 2.8); } }
  if (e.k === 'chung') { ngoai = false; mung = trung = null; cu.cx = cho ? cho.x : .6; cu.cy = cho ? cho.y : .6; cu.q = (B.nho.get(e.ca) || { quay: Math.PI }).quay; cu.ng = 0; day_ = { cang: 0, giu: false }; if (!q) giuTay(false); loi(q ? Dich('Kéo xong con này rồi vào phụ cả hồ nhé!') : Dich('Cả hồ cùng giữ, cá vùng thì cùng nhả!'), 0, 6); Am.keu('canh'); lamDang(e.id, ['giat', .4]); toe(nX(cu.cx), NUOC, 14); hud(); }
  if (e.k === 'chungDuoc' || e.k === 'chungThoat') ketChung(e, chungCu);
  if (e.k === 'noi' && o) noi[e.id] = { t: T + 3, c: Dich(L.NOI[e.c]) };
}
/* cất cá vào giỏ ngay; phần báo cho người chơi thì trả về để đợi cá lên khỏi mặt nước mới làm */
function duocCa(x) {
  dem++; if (x.k) x.moi = HC.cat(x); ro.push(x);
  if (!x.k) return () => { noiTo(Dich`Bạn nhận được ${giuaCau(HC.ten(x))} ${so1(x.ky)} ký`, 2.4); Am.keu('nhat'); };
  return () => { Am.keu(L.bacCua(x.l, x.k) <= 2 ? 'moHop' : 'lon'); if (g && g.chung) return noiTo(Dich`Được ${giuaCau(HC.ten(x))}!`, 2.6);      // cả hồ đang kéo cá hiếm thì chỉ nhắc một dòng, khỏi che
    trung = { ca: x, tu: T, t: T + 2.8 }; if (x.moi) noiTo(Dich('Bạn nhận được bộ đồ mới!'), 2.8); };
}
function ketChung(e, x) {
  const duoc = e.k === 'chungDuoc', phan = duoc && e.ids.includes(mang.toi), da = ngoai; ngoai = false; if (!q) { giuTay(false); anKeo(); day_ = { cang: 0, giu: false }; } for (const id of mang.ds.keys()) if (!g.nguoi.get(id) || !g.nguoi.get(id).keo && !g.nguoi.get(id).ngoai) lamDang(id, ...(duoc ? [['giat', LEN], ['vui', 3]] : [['hut', 2]]));
  mung = { l: e.l, ca: e.ca, q: cu.q || Math.PI, tu: T, duoc, ngoai: da, x: cu.cx, y: cu.cy, ng: cu.ng || 0 }; const nuoc = () => { for (let i = 0; i < 5; i++) toe(nX(mung.x - .1 + i * .05), NUOC, 12); }; if (!duoc) { nuoc(); Am.keu('met'); return loi(Dich`${tenHo(e.l)} thoát mất rồi, lần sau cùng nhịp nhé!`, 1, 4); }
  if (phan) { const moi = HC.catHiem(e.l); hiem.push(e.l); mung.moi = moi; } $('loi').hidden = true; mung.nuoc = nuoc; mung.xong = () => { Am.keu('thang'); loi(phan || da ? Dich('Mình thả cá về sông nhé!') : Dich('Lần sau bạn giữ lâu hơn chút để có phần nhé'), 0, 4); }; hud();
}
const noiTo = (t, lau) => loi(t, 0, lau);      // chữ nằm ở dải nhắc dưới đáy hồ, không che cá
const nemMoi = (x, y, dx, minh) => { if (moiRoi.length < 40) moiRoi.push({ x, y, dx, t: 0, minh }); };
function toe(x, y, n) { for (let i = 0; i < n; i++) hat.push({ x, y, vx: (Math.random() - .5) * 180, vy: -80 - Math.random() * 190, t: .7, r: 2 + Math.random() * 4 }); vong.push({ x, t: 0 }); }

/* ---------- chạm ---------- */
function batKeo(ca) { q = { ...L.taoKeo(ca.kho), ca, v: khoiKeo(ca, minhO().x + 60) }; goc_ = null; const n = toiN(); if (n) n.phao = null; day_ = { cang: q.cang, giu: false }; lamDang(mang.toi, ['giat', .3]); Am.keu('no'); $('loi').hidden = true; giuTay(true); }
function cham(X, Y) {
  if (che !== 'choi' || !g || !mang) return; const x = x0 + X / innerWidth * (x1 - x0), y = Y / innerHeight * y1, n = toiN(); if (!n) return;
  if (g.pha === 'moi') { if (T - thien < .35) return; thien = T; nemMoi(minhO().x + 20, SAN - 90, x, true); mang.gui({ k: 'moi' }); Am.keu('moi'); return; }
  if (g.pha !== 'cau' || q || g.chung && !ngoai) return; const p = n.phao, ca = p && p.ca && g.ca.get(p.ca), t = ca ? gio - p.tc - p.den : -1;
  if (ca && t >= 0) { mang.gui({ k: 'giat' }); if (t >= p.nhap && !ca.nhom) batKeo(ca); else if (t < p.nhap) p.ca = 0; return; }
  if (ca || y < NUOC + 6 || T - thien < .4) return; thien = T; for (const f of nay) if (f.bao > 0 && cho1(f.id)) f.bao = Math.min(f.bao, T - 1.15); lamDang(mang.toi, ['quang', .55]); const a = Math.max(.02, Math.min(.98, (x - x0) / (x1 - x0))), b = Math.max(.03, Math.min(.97, (y - NUOC - 26) / sau())); n.phao = { x: a, y: b, t: gio, ca: 0 }; mang.gui({ k: 'tha', x: +a.toFixed(4), y: +b.toFixed(4) }); Am.keu('luoi');
}
const dangKeo = () => !!g && (!!q || !!g.chung && !ngoai && g.chung.tt !== 'goi');
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (dangKeo()) return giuTay(true); cham(e.clientX, e.clientY); });
function giuTay(v) { if (v && !dangKeo() || giu === v) return; if (v && !q && toiN() && toiN().tuot > 0) return; giu = v; $('bKeo').classList.toggle('giu', v); if (q) q.giu = v; day_.giu = v; if (mang) mang.gui({ k: 'giu', v }); }
$('bKeo').addEventListener('pointerdown', e => { e.preventDefault(); giuTay(true); }); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => giuTay(false)); document.addEventListener('visibilitychange', () => { if (document.hidden) giuTay(false); }); addEventListener('contextmenu', e => e.preventDefault());
const loa = () => { $('bLoa').classList.toggle('tat', !Am.on); $('bLoa').setAttribute('aria-label', Am.on ? Dich('Tiếng: bật') : Dich('Tiếng: tắt')); }; $('bLoa').onclick = () => { Am.doi(); loa(); }; loa();
$('bRa').onclick = () => { if (ro.length || hiem.length) { Am.keu('nhat'); ketThuc(Dich('Về sớm nhé!'), ''); } else ve(); }; $('bNoi').onclick = () => { $('dsNoi').hidden = !$('dsNoi').hidden; }; L.NOI.forEach((t, i) => { const b = document.createElement('button'); b.textContent = Dich(t); b.onclick = () => { $('dsNoi').hidden = true; if (mang) mang.gui({ k: 'noi', c: i }); }; $('dsNoi').append(b); });

/* ---------- vẽ ---------- */
const caBoi = (...a) => B.lat(c, ...a);      // hình phẳng, cho cá đã lên khỏi mặt nước và cá hiện giữa hồ
/* một con cá của hồ, dai: bề dài thân */
function motCa(ca, X, Y, dai, h, lac, t, ng = 0) { const v = HC.hinh(ca); if (!v) return false; HC.hat(c, v, X, Y, dai, h, 'sau'); caBoi(v.im, X - h * v.lech * dai * v.rong, Y, dai * v.rong, h, lac / v.rong, t, ng); HC.hat(c, v, X, Y, dai, h, 'truoc'); return true; }
/* ---------- cá bị kéo theo dây: miệng dính lưỡi câu, thân xuôi theo dây. Cá ở ngay dưới cần thì lên thẳng, ở xa thì lên xéo ----------
   mx, my: miệng; ax, ay: chỗ mắc câu; h: phía đầu cần; hx: đang quay mình tới đâu; g: thân dốc bao nhiêu so với mặt nước */
const GOC = (v, d) => Math.max(.12, Math.min(1.75, Math.atan2(v.my - d[1], v.h * (d[0] - v.mx)))), MAT = NUOC + 16;
function khoiKeo(ca, tx) { const d = B.nho.get(ca.id), p = cho2(ca), mx = nX(p.x) + p.h * daiCa(ca) * .47, my = nY(p.y); return { mx, my, ax: mx, ay: my, h: Math.abs(tx - mx) < 40 ? p.h : Math.sign(tx - mx), hx: d ? Math.cos(d.quay) : p.h, g: d ? -d.chui : 0, vung: false, m: ca.kho > 5 ? 2 : ca.kho > 3 ? 1.4 : 1 }; }
/* góc dưới bên phải có nút kéo: con cá mình đang kéo không nằm khuất sau nút */
let goc_ = null; const doGoc = () => { const a = $('cang').getBoundingClientRect(), b = $('bKeo').getBoundingClientRect(), k = (x1 - x0) / innerWidth; goc_ = a.width ? { x: x0 + Math.min(a.left, b.left) * k, y: a.top / innerHeight * y1 } : null; };
function theoDay(v, id, d, k, vung, dt, tranh) {
  let tx = v.ax + (d[0] + (v.ax - d[0]) * .1 - v.ax) * k + (vung ? Math.sin(T * (4 + v.m) + id) * 28 * v.m : Math.sin(T * 1.6 + id) * 5), ty = v.ay + (MAT - v.ay) * k + (vung ? 34 * v.m * (1 - k * .5) : 0); ty = Math.min(ty, Math.max(v.ay, y1 - 96 * u * px)); v.vung = vung; if (tranh && ty > tranh.y - 70) tx = Math.min(tx, tranh.x - 125);
  v.mx += Math.max(-900 * dt, Math.min(900 * dt, (tx - v.mx) * Math.min(1, dt * 6))); v.my += (ty - v.my) * Math.min(1, dt * 6); v.g += (GOC(v, d) * (vung ? .62 + Math.sin(T * 12 + id) * .2 * (.5 + v.m * .8) : 1) - v.g) * Math.min(1, dt * (vung ? 13 : 5)); v.hx += (v.h - v.hx) * Math.min(1, dt * 9);
}
/* cá tới mồi: rỉa từng nhịp, rồi ngậm mồi lắc đầu lôi phao xuống. LOI: mồi và cá cùng xuống bấy nhiêu */
const LOI = 16, tuCan = p => gio - p.tc - p.den, loiXuong = p => Math.min(LOI, Math.max(0, .93 - p.y) * sau()) * Math.min(1, Math.max(0, (tuCan(p) - p.nhap) * 5));
function rungMoi(ca, o, h) { const n = g.nguoi.get(o.ng), p = n && n.phao; if (!p || p.ca !== ca.id) return null; const w = tuCan(p); return w < 0 ? null : w < p.nhap ? [h * (Math.abs(Math.sin(w * 11)) * 9 - 5), 0] : [Math.sin(w * 24) * 4 - h * 3, loiXuong(p)]; }
/* cá dưới nước đang bị kéo: đưa vào danh sách vẽ chung với cả đàn */
function keoTrongNuoc(dan, ca, v, dai, dt, mo) { const q = Math.acos(Math.max(-1, Math.min(1, v.hx))), k = dai * .47, X = v.mx - v.hx * Math.cos(v.g) * k, Y = v.my + Math.sin(v.g) * k; dan.push({ ca, X, Y, dai, mo, d: B.ep(ca.id, X, Y, q, -v.g, dt, v.vung ? 19 : 10, v.vung ? .15 : .08) }); }
function caTheoDay(ca, v, dai, lac, t) { c.save(); c.translate(v.mx, v.my); c.scale(Math.abs(v.hx) < .15 ? .15 * v.h : v.hx, 1); c.rotate(-v.g); motCa(ca, -dai * .47, 0, dai, 1, lac, t); c.restore(); }
/* cá sổng: bơi tiếp từ đúng chỗ đang bị kéo */
function troLai(v, ca) { const d = daiCa(ca) * .47, r = L.viTri(ca, gio); lech[ca.id] = { x: (v.mx - v.h * Math.cos(v.g) * d - x0) / (x1 - x0) - r.x, y: (v.my + Math.sin(v.g) * d - NUOC - 26) / sau() - r.y }; }
/* kéo xong: cá lên nốt tới mặt nước (a giây), được nhấc khỏi nước (NHAC giây), treo ở đầu cần, lúc đó mới báo. xong để trống thì đang đợi máy chủ */
const NHAC = .5; function nhacLen(v, ca, idCa, id) { const a = Math.max(.12, Math.min(.7, (v.my - MAT) / 330)), f = { c: ca, v: { ...v }, x: v.mx, y: v.my, g0: v.g, a, ca: idCa, id, t: 0, bao: 0, xong: null }; nay.push(f); lamDang(id, ['giat', a + NHAC], ['vui', 1.6]); return f; }
const LEN = 1.15;      // cả hồ kéo cá hiếm: giây cá trồi hẳn lên mặt nước trước khi báo
function chu(t, x, y, co, mau = '#fff4d8') { c.font = `800 ${co}px Barlow,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = co * .26; c.strokeStyle = '#3a1c0c'; c.strokeText(t, x, y); c.fillStyle = mau; c.fillText(t, x, y); }
/* miệng cá hiếm: cách giữa hình bao nhiêu phần bề ngang, thấp xuống bao nhiêu; DAI: bề dài vẽ trong hồ, cá khổng lồ hơn hai lần chiều cao người lớn */
const MIENG = { tra_dau: [.47, .015], ho: [.485, .034], duoi: [.485, .045], anh_vu: [.47, .02], vo_co: [.47, .02], su_vang: [.47, .02] }, DAI = { tra_dau: 350, ho: 340, duoi: 440, vo_co: 175, su_vang: 155, anh_vu: 95 };
const daiCa = ca => ca.nhom ? DAI[ca.l] : 96 * ca.to;
function nguoi(o, dang, p) {
  const k = A[p.k + dang] ? p.k : 'dung', im = A[k + dang], d = soDo(k, dang); if (im) { c.save(); c.translate(o.x, o.y + p.y); c.scale(o.h * p.sx, p.sy); c.rotate(p.x); c.drawImage(im, -d[2], -d[1], d[0], d[1]); c.restore(); }
}
function tenNguoi(o, ten, id) {      // tên so le hai hàng, đè lên mái chòi, không chạm nhau
  chu(ten, o.x, SAN - (o.x > 540 ? 194 : 190) - (CHO.slice().sort((a, b) => a - b).indexOf(o.x) % 2 ? 0 : 28), id === 1 ? 27 : 23, id === 1 ? '#ffe27a' : undefined);
}
/* lời nói nằm gọn trên dầm chòi, dưới chân người nói, không che cá; hai lời đè nhau thì lời sau đợi */
function bongNoi() { const co_ = [], im = A.giay_ten; c.font = '800 24px Barlow,sans-serif'; for (const id in noi) { const n = noi[id]; if (T > n.t) { delete noi[id]; continue; } const cho = choCua(+id); if (cho < 0) continue; const w = c.measureText(n.c).width + 44, x = Math.max(x0 + w / 2 + 6, Math.min(x1 - w / 2 - 6, oCho(cho).x)), y = SAN + 28; if (co_.some(q => Math.abs(q[0] - x) < (q[1] + w) / 2)) { n.t = Math.max(n.t, T + 1.5); continue; } co_.push([x, w]); if (im) c.drawImage(im, x - w / 2, y - 22, w, 44); c.textAlign = 'center'; c.fillStyle = '#4a2a12'; c.fillText(n.c, x, y + 8); } }
/* dây cước từ đầu cần a tới b. chung 0..1: dây chùng thì rủ xuống từ đầu cần rồi mới sang cá; rung: dây căng thì rung nhẹ; cg: gần đứt thì ánh màu ấm; phần dưới nước mờ hơn */
function dayCau(a, b, { day = 1.5, mo: m = .6, chung = 0, rung: r = 0, cg = 0, vien = 0 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], gx = a[0] + dx * (.5 - .3 * chung), gy = a[1] + dy * (.5 + .38 * chung) + Math.abs(dx) * .1 * chung, dai = Math.hypot(dx, dy) || 1, n = r ? 22 : 1; c.beginPath(); c.moveTo(a[0], a[1]);
  if (!r) c.quadraticCurveTo(gx, gy, b[0], b[1]); else for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, l = Math.sin(t * 9.4 + T * 55) * Math.sin(t * Math.PI) * r; c.lineTo(q * q * a[0] + 2 * q * t * gx + t * t * b[0] - dy / dai * l, q * q * a[1] + 2 * q * t * gy + t * t * b[1] + dx / dai * l); }
  const k = Math.max(0, Math.min(1, (cg - .6) / .35)), mau = `${255},${Math.round(252 - 92 * k)},${Math.round(238 - 128 * k)}`, to = (tren, duoi) => { const v = c.createLinearGradient(0, NUOC - 8, 0, NUOC + 26); v.addColorStop(0, tren); v.addColorStop(1, duoi); return v; };
  c.lineCap = c.lineJoin = 'round'; if (vien) { c.strokeStyle = to('#2a1c0e66', '#06302a40'); c.lineWidth = day + vien; c.stroke(); } c.strokeStyle = to(`rgba(${mau},${m})`, `rgba(${mau},${m * .72})`); c.lineWidth = day; c.stroke();
}
/* chỗ một con cá đang hiện trên màn hình */
function cho2(ca) { const p = L.viTri(ca, gio), d = lech[ca.id]; return d ? { ...p, x: p.x + d.x, y: p.y + d.y } : p; }
function ho(dt, khongChu) {
  c.setTransform(s, 0, 0, s, ox * s, 0); if (A.nen) c.drawImage(A.nen, 0, 0, W, H); else { c.fillStyle = '#9cc'; c.fillRect(0, 0, W, NUOC); c.fillStyle = '#2c7a6b'; c.fillRect(0, NUOC, W, H); }
  const x = g && g.chung, keoChung = x && x.tt !== 'goi', vg = !!keoChung && x.tt === 'vung', toiId = mang ? mang.toi : 0, n1 = g && toiN(), m = minhO(), nhinMinh = quayMat(toiId, m, q ? q.v.mx : keoChung && !ngoai && cu.cx ? nX(cu.cx) - 60 : n1 && n1.phao ? nX(n1.phao.x) : null, dt), keoMinh = giu && (!!q || keoChung && !ngoai), pm = dangCua(toiId, keoMinh, m, vg && !q && !ngoai || !!q && q.tt === 'vung'), dm = dauCan(m, toi, pm);
  const ds = g ? [...mang.ds].filter(([id]) => id !== toiId).map(([id, d]) => { const o = oCho(d.cho), n = g.nguoi.get(id) || {}, tv = n.keo && theo.get(n.keo.ca), nhin = quayMat(id, o, tv ? tv.mx : keoChung && !n.ngoai && !n.keo && cu.cx ? nX(cu.cx) - 60 : n.phao ? nX(n.phao.x) : null, dt), keo = (keoChung && !n.ngoai || !!n.keo) && !!n.giu, p = dangCua(id, keo || !!n.keo && !keoChung, o, vg && !n.keo && !n.ngoai); return { id, ten: d.ten, dang: d.dang, n, o, p, keo, d: dauCan(o, d.dang, p) }; }) : [], dauCua = id => { if (id === toiId) return dm; const k = ds.find(k => k.id === id); return k && k.d; };
  for (const id in lech) { const d = lech[id], k = Math.exp(-dt * 5); d.x *= k; d.y *= k; if (Math.abs(d.x) + Math.abs(d.y) < .002) delete lech[id]; }

  /* cả đàn 15 con; con đang bị ai kéo thì theo dây về phía người đó */
  const dayCa = [], dan = []; let mieng = null;
  if (g) { const mo = trung && T < trung.t ? nX(.5) : mung && mung.duoc ? nX(mung.x) : null; for (const ca of g.ca.values()) {
    if (x && x.ca === ca.id) continue; const laQ = q && q.ca.id === ca.id, dai = daiCa(ca); if (laQ || nay.some(f => f.ca === ca.id)) continue; const o = ca.o, chuN = o && o.tt === 'keo' ? ds.find(k => k.id === o.ng) : null;
    if (chuN) { let v = theo.get(ca.id); if (!v) theo.set(ca.id, v = khoiKeo(ca, chuN.d[0])); const vung = Math.sin(gio * 1.7 + ca.id) > .55; theoDay(v, ca.id, chuN.d, .82 * (1 - Math.exp(-Math.max(0, gio - o.t) / 5)), vung, dt); keoTrongNuoc(dan, ca, v, dai, dt, mo !== null && Math.abs(v.mx - mo) < 290 ? .18 : 1); dayCa.push([chuN, [v.mx, v.my]]); continue; }
    theo.delete(ca.id); const p = cho2(ca), can = o && o.tt === 'theo' ? rungMoi(ca, o, p.h) : null, X = nX(p.x) + (can ? can[0] : 0), Y = nY(p.y) + (can ? can[1] : 0);
    if (X < x0 - dai || X > x1 + dai) continue; dan.push({ ca, X, Y, dai, xa: .02 + .12 * (ca.id * .618 % 1), mo: mo !== null && Math.abs(X - mo) < 290 ? .18 : 1, d: B.dang(ca.id, X, Y, p.w, dt, dai / 80) }); } }
  if (q) { const v = q.v, vung = q.tt === 'vung', dai = daiCa(q.ca), gan = v.my < MAT + 26; if (!goc_) doGoc(); theoDay(v, q.ca.id, dm, 1 - q.xa, vung, dt, goc_); keoTrongNuoc(dan, q.ca, v, dai, dt); mieng = [v.mx, v.my]; if (q.tt !== 'yen' && Math.random() < dt * 12) bot(v.mx, v.my + dai * .4, 70 * q.ca.to); if (gan && Math.random() < dt * 7) toe(v.mx, NUOC, 3); }
  /* cá hiếm cả hồ đang kéo: ở giữa hồ, càng kéo càng nổi lên */
  let mc = null; const dayBan = () => ds.forEach(({ n, d }, i) => { if (!n.keo && !n.ngoai && !(n.tuot > 0)) dayCau(d, [mc[0] + (i % 3 - 1) * 2, mc[1] + (i % 2) * 2], { day: 1.4, mo: .42, chung: n.giu ? .06 : .6 }); }), dayKhung = (...ks) => { c.save(); c.beginPath(); for (const [a, b] of ks) c.rect(x0, a, x1 - x0, b - a); c.clip(); dayBan(); c.restore(); };
  if (x) { const R = DAI[x.l], [MX, MY] = MIENG[x.l], dai_ = Math.max(R * .16, 30), sap = x.tt === 'sap', vt = T - (cu.vt || 0), ddx = vg ? .5 + Math.sin(vt * 5.2) * (cu.vh || 1) * .13 : .53 + Math.sin(T * .5) * .04; cu.cx += (ddx - cu.cx) * Math.min(1, dt * (vg ? 5 : 1.8)); cu.ng = (cu.ng || 0) + ((x.tt === 'goi' ? 0 : -(.16 + .4 * x.tien) * (vg ? .4 : 1)) + (vg ? Math.sin(vt * 11) * .24 : sap ? Math.sin(T * 24) * .05 : 0) - (cu.ng || 0)) * Math.min(1, dt * (vg || sap ? 14 : 2.5)); const ng = cu.ng, dinh = (R * .47 * Math.sin(.56) + dai_ - 8) / sau(); cu.cy += (Math.min(.74, .78 + (dinh - .78) * x.tien) + (vg ? .02 + Math.abs(Math.sin(vt * 3.4)) * .07 : 0) - cu.cy) * Math.min(1, dt * (vg ? 4.5 : 1.6)); cu.q += (Math.PI - cu.q) * Math.min(1, dt * 3); const X = nX(cu.cx), Y = nY(cu.cy); mc = [X + Math.cos(cu.q) * R * (MX * Math.cos(ng) - MY * Math.sin(ng)), Y + R * (MX * Math.sin(ng) + MY * Math.cos(ng))];
    dayKhung([y0, TREN + 6], [NUOC, H]); dan.push({ ca: { nhom: 'hiem', l: x.l }, X, Y, dai: R, d: B.ep(x.ca, X, Y, cu.q, ng, dt, vg ? 15 : sap ? 6 : 3, vg ? .13 : sap ? .08 : .05) }); if (vg && Math.random() < dt * 26) bot(X, Y, R); if (vg && x.tien > .3 && Math.random() < dt * 7) toe(X + (Math.random() - .5) * R * .7, NUOC, 5); }
  if (mung) { const M = mung, t = T - M.tu - (M.duoc ? LEN : 0), im = HC.hinh({ nhom: 'hiem', l: M.l }), R = DAI[M.l], di = Math.max(0, t - (M.duoc ? 2.6 : 0));
    if (t >= 0 && M.xong) { M.xong(); M.xong = null; } if (t > (M.duoc ? 5.4 : 2.6)) mung = null;
    else if (im && t < 0) {      // cả hồ kéo cá trồi lên, đầu nhô khỏi mặt nước rồi mới báo
      const k = 1 + t / LEN, z = k * k * (3 - 2 * k), ng = M.ng + (-.8 - M.ng) * z, X = nX(M.x), Y0 = nY(M.y), Y = Y0 + (NUOC + R * .2 - Y0) * z, [MX, MY] = MIENG[M.l]; if (k > .62 && M.nuoc) { M.nuoc(); M.nuoc = null; rung = .4; Am.keu('phut'); }
      M.q += (Math.PI - M.q) * Math.min(1, dt * 5); dan.push({ ca: { nhom: 'hiem', l: M.l }, X, Y, dai: R, d: B.ep(M.ca, X, Y, M.q, ng, dt, 12, .1) }); M.Y = Y; M.gc = ng; mc = [X + Math.cos(M.q) * R * (MX * Math.cos(ng) - MY * Math.sin(ng)), Y + R * (MX * Math.sin(ng) + MY * Math.cos(ng))]; if (Math.random() < dt * 16) bot(X, Y + 20, R); }
    else if (im) { const z = Math.min(1, t * 1.8), X = nX(M.x - (M.duoc ? 1 : -1) * di * di * .16), Yn = nY(.2), Y = M.duoc ? M.Y + (Yn - M.Y) * z + di * 40 : nY(M.y + di * .2); if (M.duoc && di === 0) { const v = c.createRadialGradient(X, Y, 10, X, Y, R * .8); v.addColorStop(0, '#fff3b8b0'); v.addColorStop(1, '#fff3b800'); c.fillStyle = v; c.fillRect(X - R, Y - R, R * 2, R * 2); } M.q += ((M.duoc ? Math.PI - .2 : .2) - M.q) * Math.min(1, dt * 4.5); if (!M.duoc) M.gc = M.ng * (1 - z); dan.push({ ca: { nhom: 'hiem', l: M.l }, X, Y, dai: R, d: B.ep(M.ca, X, Y, M.q, M.gc * (M.duoc ? 1 - z : 1), dt, di ? 9 : 4, di ? .08 : .05) }); if (M.duoc && di === 0 && z === 1) { const h = R * im.im.height / im.im.width / 2; chu(tenHo(M.l), X, Math.min(y1 - 70 * u * px, Y + h + 44), 40, '#ffe27a'); } } }
  if (dan.length) B.ve(c, dan, { x0, y0: NUOC - 90, rong: x1 - x0, cao: y1 - NUOC + 90, s }, T);

  c.strokeStyle = '#ffffff70'; c.lineWidth = 2.5; for (const v of vong) { v.t += dt; c.globalAlpha = Math.max(0, .8 - v.t); c.beginPath(); c.ellipse(v.x, NUOC + 3, 14 + v.t * 60, 3 + v.t * 9, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; vong = vong.filter(v => v.t < .8);
  for (const k of moiRoi) { k.t += dt; const f = k.t / .5; if (f < 1) { c.fillStyle = '#b98146'; c.beginPath(); c.arc(k.x + (k.dx - k.x) * f, k.y + (NUOC - k.y) * f - Math.sin(f * Math.PI) * 90, k.minh ? 9 : 6, 0, 7); c.fill(); } else { if (!k.xong) { k.xong = 1; toe(k.dx, NUOC, k.minh ? 7 : 3); } const z = k.t - .5; c.fillStyle = '#d3a15f'; c.globalAlpha = Math.max(0, 1 - z / 2.6); for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(k.dx + Math.sin(i * 2.4 + z) * (8 + z * 12) + (i - 3) * 5, NUOC + 12 + z * (50 + i * 9), 3.4, 0, 7); c.fill(); } c.globalAlpha = 1; } } moiRoi = moiRoi.filter(k => k.t < 3.1);

  if (g || che !== 'nghi') { for (const { o, dang, p } of ds) nguoi(o, dang, p); } nguoi(m, toi, pm);
  if (A.lan_can) c.drawImage(A.lan_can, 0, TREN);
  if (x) dayKhung([TREN + 6, NUOC]); else if (mc) { dayBan(); if (!(mung && mung.ngoai)) dayCau(dm, mc, { day: 2.3, mo: .96, vien: 2 }); }
  for (const [k, b] of dayCa) dayCau(k.d, b, { day: 1.4, mo: .38, chung: k.keo ? .05 : .4 });
  if (g) for (const { n, d, id } of ds) if (n.phao) vePhao(n.phao, d, false, id);
  if (g && khongChu !== 2) for (const k of ds) tenNguoi(k.o, k.ten, 0); if (g || che === 'nghi') tenNguoi(m, tenMinh, 1);
  if (dut) { const k = (T - dut.t) / .55; if (k >= 1) dut = null; else { const z = 1 - (1 - k) ** 3; dayCau(dm, [dut.b[0] + (dm[0] + 26 - dut.b[0]) * z, dut.b[1] + (dm[1] + 90 - dut.b[1]) * z], { day: 2, mo: 1 - k * .6, chung: z, rung: 5 * (1 - k) }); } }      // dây bật lên khi sổng cá
  const minhDay = (b, cg, v) => { miengCu = b; dayCau(dm, b, { day: 2.3, mo: .96, vien: 2, chung: Math.max(0, Math.min(1, (.42 - cg) / .4)), rung: cg > .5 || v ? 1 + cg * 2.2 : 0, cg }); if (Math.random() < .03 + (v ? .05 : 0)) vong.push({ x: dm[0] + (b[0] - dm[0]) * (NUOC - dm[1]) / Math.max(1, b[1] - dm[1]), t: .25 }); };
  if (q) minhDay(mieng, q.cang, q.tt === 'vung'); else if (x && !ngoai && !(n1 && n1.tuot > 0)) minhDay(mc, day_.cang, vg); else if (n1 && n1.phao && (!mc || ngoai)) vePhao(n1.phao, dm, true);
  for (const f of nay) {
    f.t += dt; const d = dauCua(f.id), w0 = daiCa(f.c), v = f.v; if (!d || !f.xong && f.t > 4) { f.bao = -9; if (f.xong) f.xong(); continue; }      // máy chủ im quá lâu thì thôi, cá về lại hồ
    const k = Math.min(1, Math.max(0, (f.t - f.a) / NHAC)), z = 1 - (1 - k) ** 2, w = w0 + (Math.min(92, w0 * .85) - w0) * z, sx = d[0] + (f.x - d[0]) * .55;
    if (k <= 0) { const e = f.t / f.a; v.mx = f.x + (sx - f.x) * e; v.my = f.y + (MAT - 8 - f.y) * e; } else { if (!f.no) { f.no = 1; toe(v.mx, NUOC, 14); toe(v.mx + 14, NUOC, 6); Am.keu(cho1(f.id) ? 'phut' : ''); } v.mx = sx + (d[0] - sx) * z; v.my = MAT - 8 + (Math.max(d[1] + 24, SAN - 58) - MAT + 8) * z - Math.sin(k * Math.PI) * 40; }
    const treo = f.t - f.a - NHAC, dua = treo > 0 ? Math.sin(treo * 9) * .3 * Math.exp(-treo * 1.3) : 0, goc = GOC(v, d); v.hx += (v.h - v.hx) * Math.min(1, dt * 9); v.g = f.g0 + ((k > 0 ? 1.57 : goc) - f.g0) * Math.min(1, f.t / (f.a + NHAC * .6)) + dua + (k > 0 ? Math.sin(f.t * 26) * .07 : 0);
    if (treo >= 0 && f.xong && !f.bao) { f.bao = T; f.xong(); }
    const mo_ = f.bao ? Math.max(0, Math.min(1, (f.bao + 1.35 - T) * 5)) : 1, im = HC.hinh(f.c); dayCau(d, [v.mx, v.my], { day: cho1(f.id) ? 2.1 : 1.6, mo: .9 }); if (!im) continue; if (mo_ === 1) { caTheoDay(f.c, v, w, k > 0 ? .05 : .08, T * 12); continue; }
    c.save(); c.globalAlpha = mo_; c.translate(v.mx, v.my); c.scale(v.h, 1); c.rotate(-v.g); const R = w * im.rong, h = R * im.im.height / im.im.width; c.drawImage(im.im, -w * .47 - R / 2 - im.lech * R, -h / 2, R, h); c.restore();
  } nay = nay.filter(f => !f.bao || f.bao > 0 && T < f.bao + 1.35);
  for (const h of hat) { h.t -= dt; h.x += h.vx * dt; h.y += h.vy * dt; if (!h.bot) h.vy += 620 * dt; c.globalAlpha = Math.max(0, Math.min(1, h.t * 1.6)) * (h.bot ? .6 : .9); c.fillStyle = '#e9fbff'; c.beginPath(); c.arc(h.x, h.y, h.r, 0, 7); c.fill(); } c.globalAlpha = 1; hat = hat.filter(h => h.t > 0 && (h.bot ? h.y > NUOC : h.y < NUOC + 30)).slice(-160);
  if (!khongChu && g) { if (!mung) bongNoi(); veTrung(); }
}
const bot = (X, Y, rong) => hat.push({ x: X + (Math.random() - .5) * rong, y: Y + (Math.random() - .5) * 30, vx: 0, vy: -70, t: .9, r: 3 + Math.random() * 5, bot: 1 });
/* phao, dây xuống mồi và dấu chấm than. minh: của mình thì rõ, của người khác thì mờ.
   Quăng câu: ngả cần ra sau (L.NEM), mồi bay vòng ra (L.BAY), chạm nước rồi chìm dần tới đúng chỗ đã chạm (L.roi); lúc đó cá mới thấy mồi */
function vePhao(p, d, minh) {
  const X = nX(p.x), hy = nY(p.y), t = gio - p.t, bay = Math.min(1, Math.max(0, (t - L.NEM) / L.BAY)), roi = L.roi(p.y), cz = Math.min(1, Math.max(0, (t - L.NEM - L.BAY) / (roi - L.NEM - L.BAY))), chim = cz * (1.5 - .5 * cz), w = p.ca ? tuCan(p) : -1, tt = w < 0 ? 'cho' : w < p.nhap ? 'nhap' : 'chim', M = minh ? 1 : .45, r = minh ? 7 : 4.5, h = minh ? 46 : 28;
  const lun = tt === 'chim' ? (minh ? 34 : 18) * Math.min(1, (w - p.nhap) * 7) : tt === 'nhap' ? 5 + Math.abs(Math.sin(w * 11)) * 10 : Math.sin(T * 2.4 + X) * 3 + (bay >= 1 ? 13 * Math.exp(-(t - L.NEM - L.BAY) * 7) : 0), mau = o => { c.fillStyle = '#d99a4e'; c.strokeStyle = '#5a2f10'; c.lineWidth = 1.5; c.globalAlpha = o; }, cham = (x, y) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (minh) c.stroke(); };
  if (minh && t < roi) { const k = t / roi; c.globalAlpha = Math.min(1, t * 9) * .75; c.strokeStyle = '#fff4d8'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, hy, 25 - 13 * k, 25 - 13 * k, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }      // vòng tròn ở chỗ mồi sẽ tới
  if (bay <= 0) { const k = minh ? 34 : 24, x = d[0] + Math.sin(t * 20) * 5; dayCau(d, [x, d[1] + k], { day: minh ? 1.8 : 1.1, mo: .8 * M }); mau(minh ? 1 : .6); cham(x, d[1] + k); c.globalAlpha = 1; return; }
  const a = d[0] + (X - d[0]) * bay, b = bay < 1 ? d[1] + 30 + (NUOC - d[1] - 30) * bay * bay - Math.sin(bay * Math.PI) * (26 + Math.abs(X - d[0]) * .1) : NUOC + 2 + lun;
  const y = bay < 1 ? b + 15 : Math.max(b + 15, NUOC + 15 + (hy - NUOC - 15) * chim + (tt === 'chim' ? loiXuong(p) : 0)), lac = bay >= 1 && chim < 1 ? Math.sin(t * 13) * 5 * (1 - chim) : 0; dayCau([a, b + 13], [a + lac, y], { mo: .8 * M, day: minh ? 1.5 : 1.1 });
  if (minh && chim >= 1 && !p.ca) { const z = t - roi; if (z < 2.4) { c.strokeStyle = '#ffd98a'; c.lineWidth = 2; for (const k of [z / 1.2 % 1, (z / 1.2 + .5) % 1]) { c.globalAlpha = (1 - k) * .55 * Math.min(1, (2.4 - z) * 2); c.beginPath(); c.arc(a, y, 9 + k * 26, 0, 7); c.stroke(); } c.globalAlpha = 1; } }      // mùi mồi mới lan ra, lúc này cá dữ mới chịu ăn
  mau(minh ? 1 : .6); cham(a + lac, y); c.globalAlpha = 1; if (bay >= 1 && !p.xong) { p.xong = 1; toe(a, NUOC, minh ? 8 : 3); }
  dayCau(d, [a, b - (minh ? 20 : 12)], { day: minh ? 2 : 1.1, mo: minh ? .92 : .24, vien: minh ? 1.8 : 0, chung: tt === 'chim' ? .05 : bay < 1 ? .3 : .3 + .45 * Math.min(1, t - .4) }); if (A.phao) c.drawImage(A.phao, a - h * A.phao.width / A.phao.height / 2, b - h * .55, h * A.phao.width / A.phao.height, h);
  if (minh && tt !== cu.tt) { if (tt === 'nhap') Am.keu('no'); if (tt === 'chim') Am.keu('phut'); cu.tt = tt; } if (minh && tt === 'chim' && A.canh) { const z = 1 + Math.sin(T * 18) * .1; c.drawImage(A.canh, a + 44 - 13 * z, NUOC + 62 - 40 * z, 26 * z, 81 * z); } if (tt !== 'cho' && Math.random() < .08) vong.push({ x: a, t: 0 });
}
/* câu được bộ đồ: hiện to giữa hồ một lát; từ trên xuống là sao theo bậc, cá, tên, không món nào chạm nhau */
function veTrung() {
  if (!trung || T > trung.t) { trung = null; return; } const { ca } = trung, v = HC.hinh(ca); if (!v) return; const [vx, vy, vX, vY] = HC.vien(ca), sao = 6 - L.bacCua(ca.l, ca.k), e = 30, co_ = 34, them = ca.moi ? 0 : 32, tren = NUOC + 14, duoi = y1 - 62 * u * px, cao = duoi - tren - e - co_ - them - 34, w = Math.min(290, cao / ((vY - vy) * v.rong), 400 / ((vX - vx) * v.rong));
  const k = Math.min(1, (T - trung.tu) * 4), W1 = w * v.rong, hc = (vY - vy) * W1, X = nX(.5), tong = e + 12 + hc + 14 + co_ + them, y = Math.max(tren, (tren + duoi - tong) / 2), Y = y + e + 12 - vy * W1 + W1 / 2, ch = y + e + 12 + hc + 14 + co_ * .8, w2 = w * (.6 + .4 * k); c.globalAlpha = Math.min(1, (trung.t - T) * 3);
  const g_ = c.createRadialGradient(X, y + tong / 2, 10, X, y + tong / 2, w); g_.addColorStop(0, '#fff3b8c0'); g_.addColorStop(1, '#fff3b800'); c.fillStyle = g_; c.fillRect(X - w, NUOC, w * 2, y1 - NUOC); motCa(ca, X - ((vx + vX) / 2 - .5 - v.lech) * W1, Y, w2, 1, .02, T * 5);
  chu(HC.ten(ca), X, ch, co_, '#ffe27a'); if (them) chu(Dich('Bạn đã có bộ này rồi'), X, ch + them, 25); if (A.i_sao) for (let n = 0; n < sao; n++) c.drawImage(A.i_sao, X + (n - sao / 2) * (e + 4), y, e, e * A.i_sao.height / A.i_sao.width); c.globalAlpha = 1;
}
/* đỡ hao pin: vẽ nhiều nhất chừng 60 hình một giây dù màn hình 120; Tiết kiệm pin thì 30, đang chờ cá mà ba giây không chạm cũng 30, mắc cá hay chạm là lại 60; lúc chỉ có bảng chờ hay bảng kết quả thì 20 */
let chamCuoi = 0; for (const k of ['pointerdown', 'pointermove', 'pointerup', 'touchmove']) addEventListener(k, () => { chamCuoi = performance.now(); }, { capture: true, passive: true });
function denLuot(t) { const p = che === 'choi' ? tietPin || !q && !(g && g.chung) && performance.now() - chamCuoi > 3000 ? 32 : 16 : 48; if (t < hanVe - 2 && hanVe - t < 100) return false; hanVe = Math.max(hanVe + p, t + p - 4); return true; }
function khung(t) {
  requestAnimationFrame(khung); if (!denLuot(t)) return; const dt = Math.min(.05, (t - truoc) / 1000 || 0); truoc = t; T += dt; if (document.hidden) return; if (loiHen && T > loiHen) { loiHen = 0; $('loi').hidden = true; }
  if (g && lechGio !== null) { gio = performance.now() / 1e3 + lechGio; g.t = gio; if (g.con > 0 && che === 'choi') g.con -= dt; } HC.don(T);
  if (g && che === 'choi') { if (q) { const v = L.buocKeo(q, Math.random, dt); day_.cang = q.cang; if (v === 'nhip') { if (q.tt === 'sap') Am.keu('bao'); if (q.tt === 'vung') { rung = .4; Am.keu('phut'); } }
        if (v === 'duoc') { mang.gui({ k: 'duoc' }); nhacLen(q.v, q.ca, q.ca.id, mang.toi); thoiKeo(); } else if (v === 'dut' || v === 'song') { songCa(); noiTo(v === 'dut' ? Dich('Dây căng quá, cá sổng mất rồi!') : Dich('Dây chùng quá, cá sổng mất rồi!'), 2); } else bangKeo(q.tt, q.cang, 0); }
    else if (g.chung) { const x = g.chung, n = toiN(); if (x.tt !== cu.nhip) { cu.nhip = x.tt; if (x.tt === 'sap') Am.keu('bao'); if (x.tt === 'vung') { rung = .6; cu.vt = T; cu.vh = Math.random() < .5 ? -1 : 1; Am.keu('phut'); } } if (n && x.tt !== 'goi' && !ngoai) { if (n.tuot > 0) { day_.cang = 0; n.tuot = Math.max(0, n.tuot - dt); } else { L.cang(day_, x.tt === 'vung' ? 'vung' : 'yen', L.KHO_CHUNG[L.HIEM[x.l].kho], dt); day_.cang += (n.cang - day_.cang) * Math.min(1, dt * 2.5); } bangKeo(x.tt, day_.cang, n.tuot); } } else if (nutCu) anKeo(); }
  nutBuong(); rung = Math.max(0, rung - dt); ho(dt); if (mung && mung.duoc && !mung.chup && T - mung.tu > LEN + 1.1) { mung.chup = 1; if (hiem.length) chupHinh(mung.l); } if (window.__sau) __sau();
}
requestAnimationFrame(khung);

/* ---------- mở đầu và kết thúc ---------- */
let moSau = 0, henMo = 0; const dem2 = v => String(v).padStart(2, '0');
function conLai(ms) { const s = Math.max(0, Math.ceil(ms / 1e3)), h = s / 3600 | 0, p = (s % 3600) / 60 | 0; return h ? Dich`${h} giờ ${p} phút nữa` : p ? Dich`${p} phút ${dem2(s % 60)} giây nữa` : Dich`${s} giây nữa`; }
function mo() {
  clearInterval(henMo); toi = nhanVat(); tenMinh = tenToi(); const cach = [['../hinh/f40', Dich('Thả mồi trước đầu cá')], ['hinh/phao', Dich('Phao chìm thì chạm và giữ')], ['hinh/ho', Dich('Cá hiếm thì cả hồ kéo cùng nhịp')]].map(([h, t]) => `<div><img src="${h}.webp" alt=""><b>${t}</b></div>`).join(''), dang = () => { const l = L.lichMo(Date.now()); return l.dang && Date.now() > moSau && l.dong - Date.now() > 3e4; };
  let cu_ = null; const dungThe = () => { const d = dang(); if (d !== cu_) { cu_ = d; the(Dich('Hồ câu Cây Dừa'), `<p>${d ? Dich('Hồ đang mở, vào câu thôi!') : Dich('Mở lúc 20:20 mỗi tối, câu 15 phút')}</p><p class="con" ${d ? 'hidden' : ''}></p><div class="buoc">${cach}</div>`, [...(d ? [[Dich('VÀO HỒ'), () => { clearInterval(henMo); bat({ may: MAY }); }]] : []), ...(THU ? [['CÂU THỬ', () => { clearInterval(henMo); bat({ dai: 300 }); }], ['CÂU THỬ QUA MẠNG', () => { clearInterval(henMo); bat({ may: MAY, dai: 300 }); }, 'rom']] : []), [Dich('VỀ NHÀ'), veNha, 'rom']]); } const o = $('man').querySelector('.con'); if (o && !d) o.textContent = conLai(L.lichMo(Math.max(Date.now(), 0)).mo - Date.now()); };
  dungThe(); henMo = setInterval(() => { if (che === 'nghi' && $('man').querySelector('.con')) dungThe(); else clearInterval(henMo); }, 1000);
}
const veNha = (e, v = 'nha') => { try { sessionStorage.setItem('aonha.tuCau', v); } catch (x) {} location.href = window.NHA || '../index.html'; };
/* tấm hình chụp lúc cả hồ kéo được cá hiếm, đưa lên thẻ cuối buổi */
function chupHinh(l) { const f = document.createElement('div'); f.id = 'chop'; document.body.append(f); setTimeout(() => f.remove(), 700); Am.keu('vo'); ho(0, 1); const a = document.createElement('canvas'), k = cv.width / (x1 - x0), sy = 70 * k, sh = Math.min(cv.height - sy, cv.width * .5); a.width = 720; a.height = Math.round(720 * sh / cv.width); a.getContext('2d').drawImage(cv, 0, sy, cv.width, sh, 0, 0, a.width, a.height); anhDep = { a, l }; }
/* giỏ cá: cá hiếm trước, rồi bộ đồ theo bậc, cá thường gom chung tính ký */
const khit = x => { const [a, b, c_, d] = HC.vien(x), S = Math.min(140 / (c_ - a), 82 / (d - b)), n = v => `calc(var(--u)*${v.toFixed(1)})`; return `width:${n(S)};height:${n(S)};left:${n(75 - (a + c_) / 2 * S)};top:${n(42 - (b + d) / 2 * S)}`; };      // canh cho cả con cá lẫn mũ, đồ đeo nằm trọn trong ô
function gio_() {
  const o = [], h = {}; for (const l of hiem) h[l] = (h[l] || 0) + 1; for (const l in h) o.push([`hinh/${l}.webp`, tenHo(l), h[l] > 1 ? Dich`${h[l]} con` : Dich('Cá hiếm'), 'to']); const bo = ro.filter(x => x.k), da = new Map(); for (const x of bo) { const m = x.l + x.k + x.b; if (!da.has(m)) da.set(m, x); }
  for (const x of [...da.values()].sort((a, b) => L.bacCua(a.l, a.k) - L.bacCua(b.l, b.k))) o.push([HC.tep(x), hoa(HC.ten(x).replace(/^Cá /, '')), x.moi ? '<i>' + '<u></u>'.repeat(6 - L.bacCua(x.l, x.k)) + '</i>' : Dich('Đã có'), 'do', x]);
  const t = ro.filter(x => !x.k), nang = t.reduce((a, b) => !a || b.ky > a.ky ? b : a, null), tong = t.reduce((s, x) => s + x.ky, 0);
  return (o.length ? `<div class="ro">${o.map(([a, b, d, l, x]) => `<div class="${l}">${x ? `<span><img src="${a}" alt="" style="${khit(x)}"></span>` : `<img src="${a}" alt="">`}<b>${b}</b><small>${d}</small></div>`).join('')}</div>` : '') + (t.length ? `<p>${Dich`${t.length} con cá thường, nặng ${so1(tong)} ký. Lớn nhất là ${giuaCau(HC.ten(nang))} ${so1(nang.ky)} ký.`}</p>` : '');
}
function ketThuc(tua, loi_) {
  const cao = gio_(), vui = ro.length || hiem.length, a = anhDep; if (mang) mang.dong(); giuTay(false); q = null; anKeo(); for (const i of ['loi', 'tren', 'bRa', 'bLoa', 'noi', 'minh', 'soNg']) $(i).hidden = true; che = 'het'; ketCa = vui ? 'vui' : ''; Am.keu(vui ? 'thang' : 'het'); trung = null; if (g) { g.chung = null; for (const n of g.nguoi.values()) n.phao = n.keo = null; }
  const moi = ro.filter(x => x.k && x.moi).length, nut = [[Dich('VỀ HỒ CÂU'), ve]]; if (moi || hiem.length) nut.unshift([Dich('XEM BỘ SƯU TẬP'), () => veNha(null, moi ? 'tu' : 'ho')]);
  the(tua, `${loi_ ? `<p>${loi_}</p>` : ''}${moi ? `<p>${Dich`Bạn mở được ${moi} bộ đồ mới`}</p>` : ''}${a ? `<div class="anhCh"><b>${Dich`Cả hồ kéo được ${giuaCau(tenHo(a.l))}`}</b></div><p class="nho">${Dich(CaHo.CON[a.l].chuyen)}</p>` : ''}${cao || `<p>${Dich('Hôm nay cá chưa cắn câu. Lần sau thả mồi trước đầu cá nhé!')}</p>`}`, nut, a ? 'coAnh' : ''); if (a) $('man').querySelector('.anhCh').prepend(a.a);
}
window.__cau = { bat, get g() { return g; }, get q() { return q; }, get mang() { return mang; }, get day() { return day_; }, get gio() { return gio; }, get giu() { return giu; }, get trung() { return trung; }, get mung() { return mung; }, get nay() { return nay; }, get ro() { return ro; }, get hiem() { return hiem; }, giuTay, cham, chamHo: (x, y) => cham((nX(x) - x0) / (x1 - x0) * innerWidth, nY(y) / y1 * innerHeight), toiN, ketThuc, ve };
mo();
})();
