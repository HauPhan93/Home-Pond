/* Ao Nhà - phần vẽ. Cá và quái vẽ bằng khối (ca3d.js); máy không có WebGL thì uốn hình phẳng bằng cách cắt thành dải. */
(function () {
'use strict';
const L = window.Luat, A = {}, PI = Math.PI;
/* hình nào vẽ lại mà giữ tên cũ thì tăng số ở đây, máy người chơi sẽ lấy hình mới chứ không dùng hình đã nhớ */
const HINH_MOI = { f14: 2, b03: 5, b01: 2, b11: 2 }, hinh = m => 'hinh/' + m + '.webp' + (HINH_MOI[m] ? '?v=' + HINH_MOI[m] : '');
const TEN = ['mam', 'so', 'be', 'lasen', 'b01', 'b02', 'b03', 'b05', 'C00_bot', 'C00_giong', 'C00_lon', 'C01_con', 'C01_lon', 'C02_con', 'C02_lon', 'C03_con', 'C03_lon', 'C15_con', 'C15_lon', 'C05_con', 'C05_lon', 'C06_con', 'C06_lon', 'C09_lon', 'C18_con', 'C18_lon', 'C10_con', 'C10_lon', 'C24_con', 'C24_lon', 'C19_con', 'C19_lon', 'C17_con', 'C17_lon', 'C21_con', 'C21_lon', 'C31_con', 'C31_lon', 'C32_con', 'C32_lon', 'C33_con', 'C33_lon', 'C34_con', 'C34_lon', 'C35_con', 'C35_lon', 'C36_con', 'C36_lon', 'D01', 'D04', 'Q01', 'Q02', 'Q04', 'Q05', 'Q07', 'Q08', 'Q08a', 'Q08b', 'Q08c', 'Q09', 'Q10', 'R01', 'E00', 'E01', 'E02', 'E03', 'E04', 'E06', 'E07', 'E08', 'E09', 'E19a', 'E19b', 'E20', 'E17', 'E18',
  'f01', 'f04', 'f05', 'f06', 'f07', 'f08', 'f09', 'f10', 'f13', 'f14', 'f15', 'f16', 'f18', 'f20', 'f22', 'w01', 'w02', 'w03', 'w04', 'w05', 'w06',
  /* khung và biểu tượng của giao diện (giaodien.css): nạp trước để mở bảng nào cũng thấy ngay */
  'n_do', 'n_xanh', 'n_rom', 'o_kem', 'o_vang', 't_kem', 't_nau', 'k_bang', 'i_cai', 'i_lui', 'i_hoi', 'i_nghi', 'i_dong', 'i_len', 'i_cong', 'i_tru', 'i_dat', 'i_khoa', 'i_sao', 'i_sao0', 'i_nang', 'i_trang', 'i_mua', 'i_nuoc'];
for (const t of TEN.filter(t => /^C/.test(t))) TEN.push(t + '_chet');
const KHOI = /^(C\d\d_[a-z]+$|D01|D04|Q02|Q07|Q08[abc]|Q09|Q10|E07|E08|E20|E00)/, DOI_ = [.62, .69, .54, .5], TRANG = [1, 1, 1, .6];
let cv, c, S = 1, W = 1600, H = 900, T = 0, hat = [], chu = [], tia = [], VS = null, gNay = null, maCu = 'b01', xac = [], choi = [], luoi = [], dien = [], rung = 0, vien = {}, cuop = {}, tenAo = '';
const NHO = .82;                                       // cả cá, bạn hỗ trợ và quái vẽ nhỏ lại cho ao đông vẫn thoáng và nhẹ máy; chỉ đổi hình, luật chơi và vùng chạm giữ nguyên
const NHO_AN = .72, NHO_SUNG = .74;                     // đồ ăn thả xuống và vệt nước bắn, thu theo cỡ cá và quái
const TO = { D01: 250, D04: 250, Q01: 200, Q02: 380, Q04: 240, Q05: 205, Q07: 250, Q08: 235, Q09: 250, Q10: 300, R01: 570 }; for (const k in TO) TO[k] *= NHO;   // cỡ hình của quái
const giam = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
function nap(xong, tien) {
  let n = 0; const all = TEN.length;
  TEN.forEach(t => { const im = new Image(); im.onload = im.onerror = () => { n++; tien(n / all); if (n === all) { chuanBi(); xong(); } }; im.src = hinh(t); A[t] = im; });
}
function to(im, mau, a) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = mau; x.fillRect(0, 0, k.width, k.height); return k; }
/* cánh tay của quái: phần hình vẽ đè lên con cá đang bị bắt, nhìn như kẹp nách. Mỗi mảng là các điểm viền 0..1 trên hình; goc: chỗ gắn vào thân, to: vây nhỏ thì vẽ to ra mấy lần, vien: tô viền cho rõ */
const TAY = {
  D01: { goc: [.6, .605], to: 1.3, vien: 1, m: [[[.55, .6], [.61, .605], [.635, .64], [.625, .69], [.585, .728], [.53, .715], [.512, .67], [.53, .62]]] },
  D04: { goc: [.67, .66], to: 1.15, vien: 1, m: [[[.63, .645], [.685, .655], [.69, .71], [.66, .77], [.6, .815], [.5, .838], [.505, .76], [.54, .69]]] },
  Q02: { goc: [.63, .57], to: 1.45, vien: 1, m: [[[.61, .552], [.64, .575], [.635, .62], [.6, .66], [.52, .68], [.502, .65], [.51, .595], [.56, .56]]] },
  Q07: { goc: [.55, .54], to: 1.7, vien: 1, m: [[[.49, .457], [.54, .465], [.572, .52], [.545, .55], [.51, .572], [.478, .545], [.478, .49]]] },
  Q09: { goc: [.575, .67], to: 1.5, vien: 1, m: [[[.52, .662], [.575, .665], [.585, .7], [.56, .76], [.5, .797], [.44, .77], [.422, .72], [.46, .68]]] },
  Q10: { goc: [.545, .56], to: 1.9, vien: 1, m: [[[.52, .558], [.553, .56], [.548, .625], [.5, .637], [.483, .6]]] },
  Q04: { goc: [.85, .7], to: 1, m: [[[.79, .6], [.84, .565], [.91, .575], [.96, .64], [.965, .74], [.92, .84], [.85, .85], [.8, .81], [.815, .74], [.8, .66]]] },
  Q05: { goc: [.5, .5], to: 1, m: [[.2, .7, .15], [.3, .33, .13], [.46, .86, .13]].map(([x, y, r]) => Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8, q = r * (i % 2 ? 1.08 : .92); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })) } };
/* chỗ giữ cá của từng con quái, tối đa ba con: [ngang, dọc, sâu, góc nghiêng, 1: nằm trước thân / 0: ló ra sau thân]. co: cỡ con cá lúc bị giữ */
const OM = {
  D01: { co: 112, cho: [[.55, .71, .1, -.12, 1], [.36, .72, -.08, .1, 0], [.42, .3, -.06, -.15, 0]] },
  D04: { co: 104, cho: [[.56, .77, .1, -.1, 1], [.4, .8, -.08, .12, 0], [.32, .42, -.06, -.2, 0]] },
  Q02: { co: 146, cho: [[.58, .69, .16, -.12, 1], [.66, .83, -.08, .08, 0], [.38, .3, -.06, -.2, 0]] },
  Q07: { co: 112, cho: [[.5, .6, .14, -.1, 1], [.62, .77, -.08, .1, 0], [.3, .27, -.06, -.2, 0]] },
  Q09: { co: 106, cho: [[.48, .76, .12, -.12, 1], [.66, .86, -.08, .05, 0], [.28, .3, -.06, -.25, 0]] },
  Q10: { co: 92, cho: [[.5, .64, .08, -.08, 1], [.3, .62, -.06, .06, 0], [.4, .35, -.05, -.1, 0]] },
  Q04: { co: 100, cho: [[1, .74, .1, -.1, 1], [.22, .13, -.06, -.35, 0], [.06, .36, -.06, -.5, 0]] },
  Q05: { co: 100, cho: [[.36, .69, .16, -.12, 1], [.45, .3, .14, -.25, 1], [.62, .84, .12, .05, 1]] },
  Q08: { co: 96, cho: [[.8, .6, .14, -.15, 1], [.24, .36, -.06, -1, 0], [.2, .6, .14, .1, 1]] },
  Q01: { co: 68, cho: [[.64, .66, .1, 0, 1], [.34, .64, .1, 0, 1], [.42, .3, .1, 0, 1]] } };
function hinhTay(t) {
  const { goc: [gx, gy], to: f, vien: v, m } = TAY[t], n = 512, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d');
  x.translate(gx * n, gy * n); x.scale(f, f); x.translate(-gx * n, -gy * n); x.beginPath();
  for (const d of m) d.forEach((p, i) => { const q = d[(i + 1) % d.length], a = (p[0] + q[0]) / 2 * n, b = (p[1] + q[1]) / 2 * n; if (!i) { const e = d[d.length - 1]; x.moveTo((e[0] + p[0]) / 2 * n, (e[1] + p[1]) / 2 * n); } x.quadraticCurveTo(p[0] * n, p[1] * n, a, b); });
  x.fill(); x.globalCompositeOperation = 'source-in'; x.drawImage(A[t], 0, 0, n, n); x.globalCompositeOperation = 'source-atop'; if (v) { x.lineWidth = 5 / f; x.strokeStyle = 'rgba(60,34,22,.5)'; x.stroke(); } return k;
}
function chuanBi() {
  for (const t of TEN) if (/^(C|D|Q|R)/.test(t) && !/_chet/.test(t) && A[t].width) { A[t + '_doi'] = to(A[t], '#9fb08a', .5); if (/^(D|Q|R)/.test(t)) A[t + '_dau'] = to(A[t], '#ffffff', .6); }
  for (const t of TEN) if (KHOI.test(t)) Ca3D.dungKhoi(t, A[t], /^Q08|E07/.test(t)); else if (Khop.co(t)) Ca3D.dungKhoi(t, A[t], t !== 'E01');
  for (const t in TAY) if (A[t] && A[t].width) Ca3D.dungKhoi(t + '_tay', A[t], Khop.co(t), hinhTay(t));
  const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d');   // bọt
  const g = x.createRadialGradient(64, 64, 34, 64, 64, 62); g.addColorStop(0, 'rgba(210,250,255,.08)'); g.addColorStop(.8, 'rgba(210,250,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,.75)');
  x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(64, 64, 47, 3.5, 4.4); x.stroke(); A.bot = k;
}
function datCo(canvas, w, s, dpr) { cv = canvas; c = cv.getContext('2d'); W = w; const d = Math.min(dpr, 2, 2400 / (w * s)); cv.width = Math.round(w * s * d); cv.height = Math.round(H * s * d); S = cv.width / w; }

/* hình uốn: bien = độ vẫy, đuôi vẫy mạnh, đầu gần như đứng yên */
function uon(im, x, y, co, huong, pha, bien, nghieng, phong) {
  if (!im || !im.width) return;
  const n = 14, w = im.width, sw = w / n, dw = co / n;
  c.save(); c.translate(x, y); if (nghieng) c.rotate(nghieng); c.scale(huong * (1 + (phong || 0) * .12), 1 - (phong || 0) * .07);
  for (let i = 0; i < n; i++) {
    const u = 1 - i / (n - 1), a = u * u, dy = Math.sin(pha - u * 2.4) * bien * a * co, k = 1 - Math.abs(Math.cos(pha - u * 2.4)) * bien * a * .8;
    c.drawImage(im, i * sw, 0, Math.min(sw + 1, w - i * sw), im.height, -co / 2 + i * dw * 1 + (1 - k) * dw, -co / 2 + dy, dw + .8, co);
  }
  c.restore();
}
function tinh(im, x, y, co, huong, xoay, sx, sy) { if (!im || !im.width) return; c.save(); c.translate(x, y); if (xoay) c.rotate(xoay); c.scale((huong || 1) * (sx || 1), sy || 1); c.drawImage(im, -co / 2, -co / 2, co, co); c.restore(); }
const mem = (k, dich, tocdo, dt) => { const v = vien[k] === undefined ? dich : vien[k]; return vien[k] = v + (dich - v) * (1 - Math.exp(-tocdo * dt)); };

/* dáng bơi của một con: góc quay đầu, chúi, nhịp đuôi đều đi theo vận tốc thật nên không giật */
function dang(id, o, dt, co, lech) {
  const d = vien['d' + id] || (vien['d' + id] = { quay: o.huong > 0 ? 0 : PI, w: 0, chui: 0, pha: id * 1.7, bien: .05, x: o.x, y: o.y, sau: (id * .618) % 1 });
  const v = Math.hypot(o.vx, o.vy), nghi = .3 + .16 * Math.sin(T * .5 + id * 2.1);          // lúc bơi hơi nghiêng mặt về phía người xem
  const dich = o.huong > 0 ? nghi : PI - nghi, b = Math.min(dt, .05);
  d.w += ((dich - d.quay) * 46 - d.w * 11.5) * b; d.quay += d.w * b;                        // quay đầu có đà, hơi quá rồi về
  d.chui += (Math.max(-.6, Math.min(.6, Math.atan2(o.vy, Math.abs(o.vx) + 45))) - d.chui) * (1 - Math.exp(-5 * b));
  d.pha += b * (3.2 + v * .055 + Math.abs(d.w) * 1.6); d.bien += (Math.min(.13, .045 + v * .00042 + Math.abs(d.w) * .012) - d.bien) * (1 - Math.exp(-4 * b));
  return { x: o.x, y: o.y + (lech || 0), co, quay: d.quay, chui: d.chui, pha: d.pha, bien: d.bien, cong: Math.max(-.3, Math.min(.3, d.w * .075)), sau: d.sau };
}
/* bóng dưới đáy ao: càng gần đáy càng đậm và gọn */
function bong(x, y, co) { const h = Math.max(0, L.DAY + 14 - y), a = Math.max(.13, .42 - h / 1300), k = co * (.42 + h / 1500); c.fillStyle = `rgba(28,26,12,${a})`; c.beginPath(); c.ellipse(x + h * .1, L.DAY + 20, k, k * .17, 0, 0, 7); c.fill(); }

function them(n, x, y, o) { for (let i = 0; i < n && hat.length < 220; i++) { const a = Math.random() * PI * 2, v = (o.v || 80) * (.4 + Math.random()); hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.len || 0), t: 0, s: (o.s || .7) * (.6 + Math.random() * .7), r: (o.r || 6) * (.5 + Math.random()), k: o.k || 'bot', g: o.g || 0, m: o.m }); } }
function suKien(e) {
  if (VS && gNay && gNay.song) VS.suKien(e, gNay); if (e.loai === 'sChe' || e.loai === 'sTroi' || e.loai === 'sBanMuc' || e.loai === 'sThom' || e.loai === 'sLoc' || e.loai === 'sSong') { if (VS && gNay && !gNay.song) VS.suKien(e, gNay); }
  switch (e.loai) {
    case 'moi': if (e.y < L.MAT + 12) dapNuoc(e.x, 90, 2); if (e.y < L.MAT + 12) them(3, e.x, L.MAT, { v: 50, len: 70, g: 260, k: 'giot', r: 4 }); break;
    case 'tha': dapNuoc(e.x, 260, 3); them(12, e.x, L.MAT + haNuoc(), { v: 110, len: 150, g: 420, k: 'giot', r: 7 }); break;
    case 'an': them(4, e.x, e.y, { v: 40, r: 5, len: 30 }); break;
    case 'lon': them(16, e.x, e.y, { v: 130, k: 'sao', r: 10, s: .9 }); break;
    case 'de': them(6, e.x, e.y, { v: 50, k: 'sao', r: 6 }); break;
    case 'no': them(8, e.x, e.y, { v: 70, r: 6 }); break;
    case 'hong': them(8, e.x, e.y, { v: 40, k: 'bun', r: 8 }); chu.push({ x: e.x, y: e.y, s: Dich('Nước đục quá'), t: 0, m: '#ffe0c2' }); break;
    case 'thoi': them(9, e.x, e.y - 8, { v: 45, k: 'bun', r: 13, len: 30, s: 1.6 }); break;
    case 'nhat': them(7, e.x, e.y, { v: 110, k: 'sao', r: 7 }); chu.push({ x: e.x, y: e.y - 24, s: '+' + e.gia, t: 0, m: '#ffe27a', co: .7 }); break;
    case 'vo': them(8, e.x, e.y, { v: 90, k: 'giot', r: 5, g: 200 }); break;
    case 'trung': if (e.nhe) { them(3, e.x, e.y, { v: 120, k: 'giot', r: 5 }); break; }   // trúng đòn thì chỉ có thanh máu tụt xuống, không hiện số
      tia.push({ x: e.x, y: e.y, t: 0, lv: e.lv, a: Math.random() * 6 }); them(4 + e.lv * 3, e.x, e.y, { v: NHO_SUNG * (170 + e.lv * 45), k: 'giot', r: NHO_SUNG * (6 + e.lv) }); rung = Math.max(rung, 3 + e.lv * 1.6); break;
    case 'chamBau': tia.push({ x: e.x, y: e.y, t: 0, lv: 0, a: 0 }); chu.push({ x: e.x, y: e.y - 100, s: e.n + '/3', t: 0, m: '#fff' }); break;
    case 'nuot': cuop['k' + e.id] = { x: e.x, y: e.y, t: 0 }; them(14, e.x, e.y, { v: 130, r: 8 }); break;
    case 'san': them(14, e.x, e.y, { v: 100, r: 8 }); break;
    case 'ngoc': if (e.ma === 'f14') them(18, e.x, e.y, { v: 140, k: 'sao', r: 11, s: .9 }); break;
    case 'qua': them(20, e.x, e.y, { v: 170, k: 'sao', r: 11, s: 1 }); chu.push({ x: e.x, y: e.y - 70, s: Dich`Quà ${e.gia} xu`, t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'giuc': them(3, e.x, e.y, { v: 60, k: 'sao', r: 6 }); break;
    case 'quet': choi.push({ x: e.x, y: e.y, t: 0 }); them(14, e.x, e.y + 50, { v: 150, r: 8, s: .9 }); break;
    case 'cuu': them(12, e.x, e.y, { v: 120, k: 'sao', r: 9 }); break;
    case 'duoi': tia.push({ x: e.x, y: e.y, t: 0, lv: 5, a: 0 }); rung = 9; break;
    case 'phut': tia.push({ x: e.x, y: e.y, t: 0, cot: 1 }); rung = 6; break;
    case 'gap': them(4, e.x, e.y, { v: 40, r: 5, len: 30 }); break;
    case 'huc': tia.push({ x: e.x, y: e.y, t: 0, lv: 2, a: 0 }); them(12, e.x, e.y, { v: 160, r: 8 }); rung = 7; break;
    case 'deCa': them(16, e.x, e.y, { v: 110, k: 'sao', r: 9, s: 1 }); chu.push({ x: e.x, y: e.y - 40, s: Dich('Cá con!'), t: 0, m: '#ffe27a' }); break;
    case 'deHop': them(12, e.x, e.y, { v: 90, k: 'sao', r: 9 }); break;
    case 'nhaTien': them(9, e.x, e.y, { v: 90, len: 60, r: 8 }); break;
    case 'cap': them(6, e.x, e.y, { v: 150, k: 'sao', r: 8, s: .6 }); break;
    case 'chich': dien.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0 }); them(14, e.x2, e.y2, { v: 190, k: 'sao', r: 9, s: .8 }); chu.push({ x: e.x2, y: e.y2 - 90, s: Dich('Tê cứng!'), t: 0, m: '#fff3a0', lau: 1 }); rung = 6; break;
    case 'tha2': them(4, e.x, e.y, { v: 50, k: 'sao', r: 6, s: .6 }); break;
    case 'luoi': luoi.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0 }); break;
    case 'moHop': them(26, e.x, e.y, { v: 190, k: 'sao', r: 11, s: 1 }); chu.push({ x: e.x, y: e.y - 60, s: { tien: Dich('Có tiền!'), nuoc: Dich('Nước trong hơn!'), an: Dich('Bữa ăn miễn phí!'), ca: Dich('Có cá con!') }[e.co], t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'hiem': them(16, e.x, e.y, { v: 140, k: 'sao', r: 11, s: 1.1 }); chu.push({ x: e.x, y: e.y - 70, s: '✦ ' + (e.f && window.TiemCa && TiemCa.tenMan(e.f) || window.LuatNuoi.tenHiem({ l: e.ma, h: e.h, lon: 1 })), t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'hoaRong': them(34, e.x, e.y, { v: 220, k: 'sao', r: 14, s: 1.5 }); them(14, e.x, e.y, { v: 130, r: 13, s: 1.2 }); tia.push({ cot: 1, x: e.x, y: Math.max(L.MAT + 60, e.y - 40), t: 0 }); chu.push({ x: e.x, y: e.y - 90, s: Dich('Cá chép rồng!'), t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'thuoc': for (let i = 0; i < 26; i++) them(1, W * (.08 + i * .031), L.MAT + 30 + Math.random() * 300, { v: 50, len: -60, k: e.ma === 'tien' ? 'sao' : undefined, r: 11, s: 1.6 }); break;
    case 'robotRoi': them(30, e.x, e.y, { v: 230, k: 'sao', r: 13, s: 1.1 }); chu.push({ x: e.x, y: e.y - 60, s: Dich('Rơi hết cá rồi!'), t: 0, m: '#ffe27a', lau: 1 }); rung = 12; break;
    case 'phanThan': them(22, e.x, e.y, { v: 170, k: 'sao', r: 10, s: 1 }); them(10, e.x, e.y, { v: 120, r: 9 }); chu.push({ x: e.x, y: e.y - 70, s: Dich('Phân thân!'), t: 0, m: '#bff6ff', lau: 1 }); break;
    case 'nhapThan': them(12, e.x, e.y, { v: 90, r: 8 }); them(5, e.x, e.y, { v: 90, k: 'sao', r: 7 }); break;
    case 'hat': them(5, e.x, e.y - 40, { v: 70, len: 90 }); break;
    case 'chetDoi': xac.push({ im: ANHCA(e.ca), x: e.x, y: e.y, co: coVe(e.ca), h: e.ca.huong, t: 0 }); chu.push({ x: e.x, y: e.y - 30, s: e.ten + Dich(' chết đói'), t: 0, m: '#ffd9c9', lau: 1 }); them(8, e.x, e.y, { v: 60 }); break;
    case 'vao': dapNuoc(e.x, e.ma === 'R01' ? 420 : 200, 5); if (e.ma === 'Q01' || e.ma === 'R01') them(16, e.x, L.MAT, { v: 150, len: 170, g: 420, k: 'giot', r: 8 }); break;
  }
}
const anhAn = g => L.AN.moi[g.anLv.moi].anh;
/* cá ở ao riêng: hình nạp khi cần, cá hiếm dựng thêm bản riêng một lần rồi dùng lại; chưa dựng xong thì tạm vẽ hình thường */
let khoiMoi = 0;
/* tự dọn: hình nạp thêm lúc nuôi (loài, cá hiếm, bộ đồ, cảnh ao) đều ghi lại lần dùng cuối. Quá GIU hình thì bỏ bớt hình lâu không thấy nhất, cần lại thì nạp lại. Hình có sẵn trong TEN không bao giờ bỏ */
const GIU = 90, GIU_AO = 2, NGHI = 8000, SAN = new Set(TEN), luc = {}, lucAo = {}; let lanDon = 0;
const dung = t => { if (!SAN.has(t)) luc[t] = performance.now(); };
function don() {
  const nay = performance.now(); if (nay - lanDon < 1000) return; lanDon = nay; if (window.TiemCa) TiemCa.donHat(T);
  const cu = Object.keys(luc).filter(t => A[t]).sort((a, b) => luc[a] - luc[b]); let du = cu.length - GIU;
  for (const t of cu) { if (du <= 0 || nay - luc[t] < NGHI) break; if (!A[t].width || A[t].cho || /^hu_/.test(t) && !TiemCa.boHu(t)) continue; delete A[t]; delete luc[t]; Lac.bo(t); du--; }
  lucAo[maAo] = nay; const ao = Object.keys(lucAo).filter(m => m !== maAo && m !== maCu && m !== 'b20' && !SAN.has(m) && A[m] && A[m].width).sort((a, b) => lucAo[b] - lucAo[a]);
  for (const m of ao.slice(GIU_AO - 1)) if (nay - lucAo[m] > NGHI) { delete A[m]; delete lucAo[m]; }
}
/* dựng khối cá lần lượt, mỗi khung hình chỉ dựng trong vài phần nghìn giây, để mở ao đông cá không khựng */
const hangKhoi = []; let henKhoi = 0; const xepHang = (t, im) => { if (hangKhoi.some(h => h[1] === im)) return; hangKhoi.push([t, im]); if (!henKhoi) henKhoi = requestAnimationFrame(dungHang); };
/* cá đeo phụ kiện có món treo thì hiện liền một khối trước, rồi tách món ra cho lắc lư (lac.js): mỗi lần một con, cách nhau một nhịp để mở ao đông cá không khựng. Đang tiết kiệm pin thì để liền */
const hangTach = []; let henTach = 0;
function tachDo() { henTach = 0; const [t, im] = hangTach.shift(); if (A[t] === im && !gon && Ca3D.co(t) && !Lac.co(t)) { if (Lac.tai(t, () => xepTach(t, im))) { Ca3D.bo(t); Lac.dung(t, im); } } if (hangTach.length) henTach = setTimeout(tachDo, 90); }
function xepTach(t, im) { if (gon || !Lac.can(t) || hangTach.some(h => h[1] === im)) return; hangTach.push([t, im]); if (!henTach) henTach = setTimeout(tachDo, 90); }
function dungCa(t, im) { if (Ca3D.co(t)) Lac.bo(t); Ca3D.dungKhoi(t, im); xepTach(t, im); }
const doiGon = () => { for (const t in A) if (A[t] && A[t].width && !A[t].cho && Lac.can(t) && Ca3D.co(t)) if (gon) xepHang(t, A[t]); else xepTach(t, A[t]); };
function dungHang() { henKhoi = 0; const a = performance.now(); do { const [t, im] = hangKhoi.shift(); im.cho = 0; if (A[t] === im) dungCa(t, im); } while (hangKhoi.length && performance.now() - a < 5); if (hangKhoi.length) henKhoi = requestAnimationFrame(dungHang); }
function napCa(t) { dung(t); if (A[t]) return A[t].width && !A[t].cho ? t : ''; const im = A[t] = new Image(); im.cho = 1; im.onload = () => xepHang(t, im); im.onerror = () => setTimeout(() => { if (A[t] === im) delete A[t]; }, 2000); im.src = hinh(t); return ''; }   // mạng chập chờn làm hụt hình thì lát sau tải lại
/* con có hình chéo (_x1) và chính diện (_x2) thì lúc xoay người chuyển dần qua hai hình đó, khỏi dẹp lép; hướng trái là lật gương. Hình tải khi con đó xuất hiện, chưa tải xong thì xoay kiểu cũ */
const GOC = window.GOC_NHIN || {}, napGoc = k => { if (!A[k]) { const im = A[k] = new Image(); im.onload = () => Ca3D.dungKhoi(k, im, true); im.onerror = () => setTimeout(() => { delete A[k]; }, 4000); im.src = hinh(k); } return Ca3D.co(k); };
const coGoc = t => { if (GOC[t] === undefined) return false; const a = napGoc(t + '_x1'), b = napGoc(t + '_x2'); return a && b; };
const doi_ = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
Khop.day = coGoc;
function veXoay(t, q, ngang) {                            // ngang: cách vẽ lúc nhìn ngang, nếu con đó ghép từ nhiều lớp
  const trai = Math.cos(q.quay) < 0, g = Math.max(0, trai ? PI - q.quay : q.quay);          // 0: nhìn ngang, PI / 2: nhìn thẳng mặt
  ngang = ngang || (p => Ca3D.ve(t, p)); if (!coGoc(t) || g < .5) return ngang(q);
  const o = GOC[t] * Math.cos(q.quay) * q.co, mo = q.mo === undefined ? 1 : q.mo;
  const goc = (k, lech, a) => { if (a > .01) Ca3D.ve(t + '_x' + k, { ...q, x: q.x + o, quay: trai ? PI - lech : lech, chui: (q.chui || 0) * .6, bien: 0, cong: 0, khop: q.khop && [], luon: 0, mo: mo * a }); };
  const h = g < .95 ? doi_(g, .5, .66) : doi_(g, 1.12, 1.28), duoi = Math.min(1, 2 - 2 * h), tren = Math.min(1, 2 * h);   // hình sau hiện lên trước rồi hình trước mới tan, để thân không bị trong suốt
  if (g < .95) { if (duoi > .01) ngang({ ...q, mo: mo * duoi }); goc(1, (g - PI / 4) * .8, tren); } else { goc(1, (g - PI / 4) * .8, duoi); goc(2, (g - PI / 2) * .8, tren); }
}
const dangDung = {};
function hinhRieng(l, lon, h, m, dan) {                    // dan: đang chơi màn thì dựng hình cá hiếm rải ra nhiều khung hình cho khỏi khựng
  const N = window.LuatNuoi, co = lon >= N.LO, hd = co ? h : 0; if (hd === N.RIENG) { const q = napCa(l + '_quy'); if (q) return q; }
  const t = napCa(l + (co || l === 'C09' ? '_lon' : l === 'C00' ? lon < .15 ? '_bot' : '_giong' : '_con')); if (!t || !CaHiem.can(hd)) return t;
  const k = `${l}_h${hd}${hd === 1 ? m : ''}`; dung(k);
  if (dan) {
    if (A[k] && (Ca3D.co(k) || !Ca3D.co(t))) return k; if (khoiMoi) return t; khoiMoi = 1;
    if (A[k]) { Ca3D.dungKhoi(k, A[k]); return t; }
    if (dangDung[k] === undefined) { dangDung[k] = CaHiem.dungDan(A[t], l, hd, m); return t; }
    const o = dangDung[k] && dangDung[k](3); if (o) { A[k] = o; delete dangDung[k]; } return t;
  }
  if (!A[k]) { if (khoiMoi) return t; khoiMoi = 1; const o = CaHiem.hinh(A[t], l, hd, m); if (!o) return t; A[k] = o; Ca3D.dungKhoi(k, o); } return k;   // mỗi khung hình dựng nhiều nhất một bản để ao không khựng
}
/* cỡ vẽ của cá: lúc lớn vẽ nhỏ lại cho ao đỡ chật (lia thia vây xoè to nên nhỏ thêm chút); chỉ đổi hình, luật ăn và số ký vẫn theo cỡ trong luat.js */
const NHO_LON = .85, NHO_RIENG = { C19: .8 };
const TO_KHONG_LO = 1.2;                              // cá hiếm dạng khổng lồ vẽ to hơn mấy lần
const coVe = f => NHO * L.CA[f.loai].co[f.co] * (f.co === 2 ? NHO_RIENG[f.loai] || NHO_LON : 1) * (f.h === 4 && !f.bo && f.co ? TO_KHONG_LO : 1);
const ANHCA = (f) => f.loai + '_' + (f.loai === 'C00' ? L.CO[f.co] : f.co === 2 ? 'lon' : 'con');
/* cá trong màn: tên hình, chỗ và cỡ vẽ. Cá hiếm lên cỡ hai thì lộ hình hiếm (khung hình đó rộng hơn nên bù lại cỡ và chỗ); huong: 1 phải, -1 trái, hoặc cos của góc xoay */
function hinhCa(f, x, co, huong) {
  /* cá còn nhỏ thì chỉ chuẩn bị sẵn hình, chưa lộ ra */
  const m = f.h && f.loai !== undefined && window.TiemCa && TiemCa.macMan(f), a = m && napMac(m); if (a && f.co) return m.rong ? [a, x - huong * TiemCa.LECH * co * TiemCa.RONG, co * TiemCa.RONG] : [a, x, co];
  const r = f.h && !f.bo && hinhRieng(f.loai, 1, f.h, f.m, 1), t = r && f.co ? r : ANHCA(f);
  if (!/_h/.test(t)) return [t, x, co];
  return [t, x - huong * CaHiem.LECH * co * CaHiem.RONG, co * CaHiem.RONG];
}
const xanhDoi = t => A[t + '_doi'] || (A[t + '_doi'] = to(A[t], '#9fb08a', .5));   // hình cá đang đói, cho máy vẽ kiểu phẳng

function nenTroi() {
  if (maAo === 'b20') return VS.nen();
  const b = nen(), tl = Math.max(W / 1600, 1);             // iPad: cắt hai bên; điện thoại dài: kéo ngang nhẹ
  if (tl > 1) c.drawImage(b, 0, 0, b.width, b.height, 0, 0, W, H); else c.drawImage(b, (1600 - W) / 2 / 1600 * b.width, 0, W / 1600 * b.width, b.height, 0, 0, W, H);
  const x = W > 1600 ? 1741 / 1920 * W : 1451 - (1600 - W) / 2, w = 200; c.drawImage(A.b02, x - w / 2, 662, w, w * A.b02.height / A.b02.width);   // chum sành nằm nghiêng dưới đáy
  denBao();
}
/* đổi toạ độ trên hình nền (1920 điểm ngang) ra toạ độ ao, để đồ vẽ thêm luôn dính đúng chỗ ở mọi cỡ màn hình */
const NX = x => maAo === 'b20' ? canhSong().X(x) : W > 1600 ? x / 1920 * W : x / 1.2 - (1600 - W) / 2, NY = y => maAo === 'b20' ? canhSong().Y(y) : y / 1.2;
let cnS = null, cnW = 0; const canhSong = () => { if (cnW !== W) { cnW = W; cnS = L.song.canh(W); } return cnS; };   // cảnh cửa sông (vesong.js) co giãn khác cảnh ao
/* mỗi ao một cảnh. den: đèn bão (x, y), chỗ đóng giá treo (x0, tr), ben: rọi sang phải 1 hay trái -1; cua: ô cửa sáng đèn; troi: chỗ mặt trời, mặt trăng, luôn ở khoảng trời trống trên cao, không đè nhà cây; bien: bảng tên, số sau là mép bờ cỏ nơi cắm chân bảng */
const CANH = {
  b20: { den: { x: 700, y: 214, x0: 646, tr: 158, ben: 1 }, cua: [[354, 170, 38, 48, .8], [442, 170, 48, 84, .7], [568, 180, 28, 36, .8], [1776, 236, 24, 40, .7]], troi: [1130, 40], bien: [1080, 318] },
  b21: { den: { x: 578, y: 254, x0: 530, tr: 200, ben: 1 }, cua: [[298, 212, 38, 36, .8], [395, 212, 32, 46, .7], [450, 217, 28, 28, .8]], troi: [980, 44], be: 1, bien: [850, 345] },
  b01: { den: { x: 702, y: 206, x0: 634, tr: 150, ben: 1 }, cua: [[352, 172, 41, 48, .8], [438, 168, 52, 84, .7], [568, 178, 30, 38, .8], [230, 97, 16, 26, .6], [1563, 218, 24, 38, .7]], troi: [835, 44], bien: [1330, 310] },
  b06: { den: { x: 990, y: 244, x0: 944, tr: 190, ben: 1 }, cua: [[568, 180, 33, 74, .6], [615, 178, 75, 84, .7], [742, 180, 42, 80, .7]], troi: [975, 100], bien: [1640, 318] },
  b07: { den: { x: 604, y: 262, x0: 556, tr: 208, ben: 1 }, cua: [[426, 204, 37, 72, .7], [367, 204, 20, 33, .8], [234, 202, 28, 32, .8], [488, 204, 18, 32, .7]], troi: [850, 40], bien: [1330, 350] },
  b08: { den: { x: 1408, y: 240, x0: 1456, tr: 186, ben: -1 }, cua: [[1536, 154, 42, 125, .6], [1669, 159, 42, 40, .8]], troi: [892, 36], bien: [950, 322] },
  b09: { den: { x: 556, y: 252, x0: 508, tr: 198, ben: 1 }, cua: [[372, 207, 33, 83, .7], [195, 210, 42, 33, .8], [287, 207, 20, 38, .8]], troi: [830, 46], bien: [800, 296] },
  b10: { den: { x: 1212, y: 240, x0: 1258, tr: 186, ben: -1 }, cua: [[1382, 217, 90, 70, .7]], troi: [837, 42], bien: [800, 325] },
  b12: { den: { x: 384, y: 258, x0: 338, tr: 204, ben: 1 }, cua: [[251, 216, 24, 38, .9], [190, 220, 48, 24, .6]], troi: [585, 36], bien: [760, 332] },
  b13: { den: { x: 728, y: 250, x0: 680, tr: 196, ben: 1 }, cua: [[434, 222, 22, 78, .9], [184, 238, 13, 44, .7], [652, 242, 14, 60, .7], [90, 226, 12, 50, .6]], troi: [830, 44], bien: [980, 325] },
  b14: { den: { x: 1046, y: 262, x0: 1002, tr: 206, ben: 1 }, cua: [[392, 202, 52, 102, .8], [648, 224, 34, 82, .8], [318, 192, 64, 70, .6], [468, 206, 46, 58, .6], [584, 220, 44, 50, .6], [596, 110, 30, 46, .6], [652, 118, 30, 46, .6], [706, 124, 26, 46, .6], [792, 236, 28, 68, .7], [930, 246, 22, 56, .7], [1208, 210, 254, 44, .55]], troi: [853, 34], bien: [850, 305],
    long: [[18, 150], [91, 156], [161, 164], [229, 176], [330, 179], [386, 182], [490, 193], [536, 195], [588, 199], [648, 209], [709, 211], [751, 214], [767, 139], [798, 148], [830, 152], [861, 152], [885, 148], [795, 226], [829, 228], [872, 229], [915, 230], [953, 235], [992, 237], [1015, 230], [1040, 232], [1062, 233], [1083, 232]] },
  b22: { den: { x: 1352, y: 240, x0: 1400, tr: 186, ben: -1 }, cua: [[1454, 184, 28, 30], [1522, 154, 22, 84], [1628, 168, 50, 46]], troi: [855, 40], sen: 0, be: 1, bien: [930, 345] },
  b23: { den: { x: 1536, y: 268, x0: 1584, tr: 214, ben: -1 }, cua: [[692, 226, 14, 12], [660, 224, 8, 14], [714, 224, 8, 14]], troi: [855, 40], bien: [615, 330] },
  b24: { den: { x: 682, y: 248, x0: 634, tr: 194, ben: 1 }, cua: [[1428, 232, 22, 16], [1418, 266, 14, 14], [1440, 266, 14, 14]], troi: [855, 40], sen: 0, be: 1, bien: [980, 345] },
  b25: { den: { x: 1590, y: 226, x0: 1640, tr: 172, ben: -1 }, cua: [], troi: [855, 42], sen: 0, bien: [770, 318] },
  b26: { den: { x: 1392, y: 304, x0: 1440, tr: 252, ben: -1 }, cua: [], troi: [1215, 38], sen: 0, bien: [960, 300], long: [[190, 190], [250, 180], [250, 230], [320, 190], [390, 210], [470, 230]] },
  b27: { den: { x: 1362, y: 226, x0: 1410, tr: 172, ben: -1 }, cua: [], troi: [880, 40], bien: [660, 262], long: [[1470, 186], [1570, 180], [1660, 186]] },
  b28: { den: { x: 468, y: 270, x0: 420, tr: 216, ben: 1 }, cua: [[176, 220, 22, 28], [322, 220, 24, 66]], troi: [855, 40], sen: 0, be: 1, bien: [900, 345] },
  b29: { den: { x: 548, y: 292, x0: 500, tr: 238, ben: 1 }, cua: [[352, 270, 30, 20], [443, 272, 19, 34], [1178, 257, 16, 12], [1204, 257, 16, 12], [1230, 252, 18, 12]], troi: [880, 40], sen: 0, be: 1, bien: [870, 345] },
  b11: { den: { x: 716, y: 256, x0: 668, tr: 200, ben: 1 }, cua: [[238, 210, 42, 84, .8], [364, 208, 50, 90, .9], [506, 210, 42, 84, .8]], troi: [850, 42], bien: [930, 322] },
};
let maAo = 'b01', DEN = CANH.b01.den;
/* vào trận cửa sông thì đổi cảnh, ra khỏi trận thì trả lại ao đang ở */
function vaoSong(bat) { if (bat) { if (maAo !== 'b20') maCu = maAo; maAo = 'b20'; if (window.Am) Am.vung('b09'); } else { maAo = maCu; if (window.Am) Am.vung(maCu); } DEN = CANH[maAo].den; }
const nen = () => A[maAo] && A[maAo].width ? A[maAo] : A.b01;
/* đổi ao: hình ao mới tải xong thì mới đổi cảnh; tải không được thì giữ cảnh cũ */
let lanAo = 0;                                           // bấm đổi ao thật nhanh thì chỉ lần bấm cuối được đổi cảnh, hình tải chậm về sau bỏ qua
function datAo(ma, xong) {
  const lan = ++lanAo;
  if (!CANH[ma] || ma === 'b20') ma = 'b01'; lucAo[ma] = performance.now();
  if (ma === 'b11' && !A.n01) { A.n01 = new Image(); A.n01.src = hinh('n01'); }
  const doi = () => { const duoc = !!A[ma].width; if (duoc) { if (lan === lanAo) { if (window.Am) Am.vung(ma); maAo = ma; DEN = CANH[ma].den; } } else delete A[ma]; if (xong) xong(duoc); };
  if (A[ma] && A[ma].width) return doi();
  const im = A[ma] || new Image(); im.addEventListener('load', doi); im.addEventListener('error', doi); if (!A[ma]) { A[ma] = im; im.src = hinh(ma); }
}
/* phần chuyển động riêng của từng cảnh; toạ độ theo hình nền 1920 x 1080 */
const TI = () => W > 1600 ? W / 1920 : 1 / 1.2;
function lac(x, y, w, h, bien, doc, tre) {             // đung đưa một khoảng hình: doc = 1 thì cờ gợn sóng từng cột, 0 thì cành rủ lắc từng hàng, càng xuống thấp càng mạnh
  const b = nen(), k = TI(), q = b.width / 1920, n = doc ? Math.ceil(w / 10) : Math.ceil(h / 8);
  for (let i = 0; i < n; i++) { const u = i / n;
    if (doc) { const d = Math.sin(T * 3.1 - u * w * .034 + tre) * bien * Math.min(1, u * 6, (1 - u) * 6), sx = x + i * 10; c.drawImage(b, sx * q, (y - d) * q, 10.6 * q, h * q, NX(sx), NY(y), 10.6 * k + .6, h / 1.2); }
    else { const d = Math.sin(T * .9 + tre + u * .9) * bien * Math.min(1, u * 1.6), sy = y + i * 8; c.drawImage(b, (x - d) * q, sy * q, w * q, 8 * q, NX(x), NY(sy), w * k, 8 / 1.2 + .6); } }
}
function roi(so, x0, x1, y0, mau, co, xoay) {          // lá, cánh hoa rơi chao qua chao lại, chạm nước thì nằm trôi một lúc
  for (let i = 0; i < so; i++) { const q = T / 13 + i / so + ngau(i, 2), s = Math.floor(q), p = q - s, roiXuong = Math.min(1, p / .55), y = NY(y0) + (L.MAT - NY(y0)) * roiXuong, noi = p > .55, x = NX(x0 + (x1 - x0) * ngau(i, s)) + Math.sin(p * 17 + i) * 24 * (1 - roiXuong * .7) + (noi ? (p - .55) * 90 : 0);
    c.save(); c.globalAlpha = Math.min(1, p * 9, (1 - p) * 7); c.translate(x, noi ? nuoc(x) - 2 : y); c.rotate(noi ? .1 * Math.sin(T * 2 + i) : Math.sin(p * 17 + i) * xoay); c.scale(1, noi ? .42 : .6 + .4 * Math.cos(p * 23 + i)); c.fillStyle = mau[i % mau.length]; c.strokeStyle = 'rgba(60,40,16,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-co, 0); c.quadraticCurveTo(0, -co * .85, co, 0); c.quadraticCurveTo(0, co * .85, -co, 0); c.fill(); c.stroke(); c.restore(); }
}
function mayTroi(so, y, a) { for (let i = 0; i < so; i++) { const r = 520 + i % 3 * 120, x = (i * 460 + T * (7 + i * 2)) % (W + r) - r, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(240,248,250,${a})`); g.addColorStop(1, 'rgba(240,248,250,0)'); c.save(); c.translate(x + r / 2, y + i * 23 % 50); c.scale(r / 2, 34); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } }
const lapLanh = (n, x0, x1, y0, y1, mau) => { c.lineWidth = 2.2; c.lineCap = 'round'; c.strokeStyle = `rgba(${mau},.7)`; for (let i = 0; i < n; i++) { const w = 13 * Math.max(0, Math.sin(T * 1.4 + i * 2.3)); if (w > 2) { const x = NX(x0 + (x1 - x0) * ngau(i, 21)), y = NY(y0 + (y1 - y0) * ngau(i, 22)); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); } } };   // vệt nắng lấp lánh trên mặt nước xa
const domDom = n => { c.fillStyle = '#ffe27a'; for (let i = 0; i < n; i++) { const p = (T * .07 + i / n) % 1; c.globalAlpha = .75 * Math.sin(p * PI); c.beginPath(); c.arc((i * 263 + Math.sin(T * .6 + i) * 40) % W, L.MAT - 12 - p * 170, 2.6, 0, 7); c.fill(); } c.globalAlpha = 1; };
function veCanh() {
  if (nen() === A.b01) return; const t = giam ? 0 : T; if (giam) return;
  if (maAo === 'b06') { lac(1010, 60, 90, 130, 5, 0, 0); lac(1510, 60, 260, 128, 5, 0, 1.4); roi(9, 900, 1660, 110, ['#7c9a3a', '#a9a03c', '#c98a34'], 9, 1.1); }
  else if (maAo === 'b07') {
    mayTroi(5, 96, .34);
    const x = NX(1615), y = NY(212), x1 = NX(1553), k = TI(); c.save(); c.lineCap = 'round';      // nước chảy từ máng tre
    for (let i = 0; i < 9; i++) { const p = (t * 1.5 + i / 9) % 1, o = (i % 3 - 1) * 5 * k, u = Math.min(1, p + .16), X = v => x + o + (x1 - x) * Math.sqrt(v) * 1, Y = v => y + (L.MAT - y) * v * v * .55 + (L.MAT - y) * v * .45; c.strokeStyle = `rgba(255,255,255,${.75 * Math.sin(p * PI)})`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X(p), Y(p)); c.lineTo(X(u), Y(u)); c.stroke(); }
    c.restore(); if (Math.random() < .12) dapNuoc(x1, 45 + Math.random() * 40, 2);
    for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1; c.globalAlpha = .7 * (1 - p); c.strokeStyle = '#f0fbff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x1, L.MAT - 5, 8 + p * 46, 1.5 + p * 6, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
  }
  else if (maAo === 'b08') { lac(300, 0, 125, 165, 6, 0, 0); lac(440, 60, 180, 180, 8, 0, .8); lac(680, 70, 215, 175, 8, 0, 1.7); roi(8, 330, 900, 170, ['#f7c52e', '#ffd95a', '#eeb11f'], 6, 1.4); }
  else if (maAo === 'b09') {
    lac(1218, 130, 150, 190, 5, 0, .5);
    for (let i = 0; i < 4; i++) { const p = (t / 34 + i * .06 + (i > 2 ? .45 : 0)) % 1, x = W * 1.15 * p - W * .07, y = 150 - i % 3 * 17 + Math.sin(t * .8 + i) * 8, v = Math.sin(t * 6.5 + i * 1.3), s = 15 - i % 3 * 2; c.save(); c.translate(x, y); c.strokeStyle = '#4a4438'; c.lineWidth = 1.6; c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(s * 1.5, -1); c.quadraticCurveTo(0, -5, -s * 1.4, 1); c.quadraticCurveTo(0, 6, s * 1.5, -1); c.fill(); c.stroke(); for (const d of [0, 1]) { c.beginPath(); c.moveTo(s * .5, -2); c.quadraticCurveTo(-s * .1 - d * 4, -s * 1.3 * v, -s * .9 - d * 5, -s * 1.7 * v); c.quadraticCurveTo(-s * .5, -s * .5 * v, -s * .5, -1); c.fill(); c.stroke(); } c.strokeStyle = '#d9902c'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * 1.5, -1); c.lineTo(s * 2, 0); c.stroke(); c.restore(); }   // đàn cò bay ngang
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const x = (i * 211) % W, w = 15 * Math.max(0, Math.sin(t * 1.5 + i * 2.3)); if (w > 2) { c.beginPath(); c.moveTo(x - w, 278 + i * 5 % 30); c.lineTo(x + w, 278 + i * 5 % 30); c.stroke(); } }
  }
  else if (maAo === 'b22') { lac(348, 30, 50, 116, 4, 0, 0); mayTroi(3, 190, .2); lapLanh(16, 620, 1060, 268, 330, '255,240,200'); }                 // Chợ Nổi: trái thơm treo cây bẹo đưa nhẹ, sương sớm
  else if (maAo === 'b23') { mayTroi(3, 60, .3); roi(8, 300, 1640, 150, ['#9db83a', '#d9b23c', '#c98a34'], 8, 1.1); lapLanh(16, 560, 1500, 338, 366, '255,255,255'); }   // Bà Đen: mây vờn núi, lá cao su rơi
  else if (maAo === 'b24') { mayTroi(4, 205, .26); roi(6, 400, 760, 190, ['#f7a8c4', '#fbd0df', '#ee86ab'], 7, 1); lapLanh(16, 760, 1200, 300, 350, '255,255,255'); }    // Đà Lạt: sương trên hồ, mai anh đào rơi
  else if (maAo === 'b25') { lapLanh(22, 480, 1560, 268, 350, '255,255,255'); for (let i = 0; i < 12; i++) { const p = (t * .55 + ngau(i, 3)) % 1, x = NX((i % 3 ? 470 : 960) + 130 * ngau(i, 5) + 40 * p), h = 24 + 34 * ngau(i, 8); c.globalAlpha = .85 * (1 - p); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, NY(318) - h * 4 * p * (1 - p), 1.6 + 2.6 * (1 - p), 0, 7); c.fill(); } c.globalAlpha = 1; }   // Gành Đá Đĩa: sóng bắn lên ghềnh
  else if (maAo === 'b26') { napSang(); toa(QAM, NX(250), NY(215), 190, 120, .3 + .08 * Math.sin(t * 2.3) + .05 * Math.sin(t * 5.1)); lapLanh(14, 200, 560, 300, 350, '255,214,140'); domDom(10); }   // Phong Nha: ánh lửa trong hang chập chờn
  else if (maAo === 'b27') { roi(8, 120, 1700, 200, ['#f4a3bd', '#fbd3df', '#ee86a8'], 8, .9); lapLanh(14, 740, 1040, 250, 340, '255,240,200'); }                       // Tràng An: cánh sen trôi
  else if (maAo === 'b28') { mayTroi(5, 130, .3); lapLanh(16, 700, 1360, 296, 350, '255,255,255'); }                                                                 // Ba Bể: sương núi
  else if (maAo === 'b29') { mayTroi(4, 215, .24); lapLanh(22, 560, 1360, 290, 360, '255,236,180'); for (let i = 0; i < 6; i++) { const p = (t * .28 + i * .31) % 1; sao(NX(700 + i * 113 % 420), NY(300 + i * 17 % 50), 10 * Math.sin(p * PI) ** 6, '#fff6c4'); } }   // Hạ Long: nắng sớm rải trên vịnh
  else if (maAo === 'b10') { lac(626, 84, 330, 122, 7, 1, 0); lac(956, 130, 250, 84, 6, 1, 1.5); lac(1690, 50, 230, 160, 7, 1, .6); roi(9, 100, 1800, 200, ['#f4a3bd', '#fbd3df', '#ee86a8'], 9, .9); }
  else if (maAo === 'b12') {                           // Tây Nguyên: thác lớn đổ thẳng xuống ao
    const T0 = u => [1446 + 186 * u, 30], T1 = u => [1340 + 240 * u, 326], P = (u, v) => { const [a, b] = T0(u), [d, e] = T1(u); return [NX(a + (d - a) * Math.pow(v, .62)), NY(b + (e - b) * v)]; };
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const u = .04 + .92 * ngau(i, 7), p = (t * (.62 + .3 * ngau(i, 3)) + ngau(i, 5)) % 1, d = .13 + .12 * ngau(i, 9), a = p * p * .7 + p * .3, b = Math.min(1, a + d * (.4 + p)); c.strokeStyle = i % 4 ? `rgba(255,255,255,${.8 * Math.sin(p * PI)})` : `rgba(128,190,204,${.55 * Math.sin(p * PI)})`; c.lineWidth = 2 + 3.4 * ngau(i, 1); c.beginPath(); c.moveTo(...P(u, a)); c.quadraticCurveTo(...P(u, (a + b) / 2), ...P(u, b)); c.stroke(); }
    c.restore();
    for (let i = 0; i < 26; i++) { const p = (t * (.7 + .5 * ngau(i, 2)) + ngau(i, 4)) % 1, x = NX(1300 + 330 * ngau(i, 6)), h = 16 + 44 * ngau(i, 8); c.globalAlpha = .85 * (1 - p); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + (ngau(i, 11) - .5) * 90 * p, NY(338) - h * 4 * p * (1 - p), 3 + 5 * (1 - p), 0, 7); c.fill(); }       // bọt bắn lên ở chân thác
    for (let i = 0; i < 9; i++) { const p = (t * .16 + i / 9) % 1, x = NX(1250 + i * 53 % 430), r = 46 + 60 * p; const g = c.createRadialGradient(x, NY(330) - p * 46, 0, x, NY(330) - p * 46, r); g.addColorStop(0, `rgba(244,252,252,${.34 * Math.sin(p * PI)})`); g.addColorStop(1, 'rgba(244,252,252,0)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - r, NY(330) - p * 46 - r, r * 2, r * 2); }   // hơi nước
    const cv7 = .2 * (1 - (vien.dem || 0)); if (cv7 > .02) for (let i = 0; i < 6; i++) { c.globalAlpha = cv7; c.strokeStyle = ['#ff6b5e', '#ffae4d', '#ffe766', '#7fdc7a', '#62b8f2', '#a583e0'][i]; c.lineWidth = 6; c.beginPath(); c.arc(NX(1180), NY(372), 128 - i * 6, PI * 1.04, PI * 1.86); c.stroke(); }   // cầu vồng trong hơi nước
    c.globalAlpha = 1; if (Math.random() < .5) dapNuoc(NX(1320 + Math.random() * 300), 40 + Math.random() * 60, 3);
    thacDuoiNuoc(t);
    roi(6, 640, 1300, 110, ['#7c9a3a', '#c98a34', '#a9a03c'], 8, 1.1);
  }
  else if (maAo === 'b13') {                           // tháp Chăm: hoa giấy rơi, cỏ lau đưa, chim bay ngang trời chiều, cát lấp lánh
    lac(812, 272, 70, 84, 4, 0, 0); roi(9, 1560, 1900, 190, ['#d14fb4', '#e58ad0', '#b63a9a'], 8, 1.1);
    for (let i = 0; i < 5; i++) { const p = (t / 46 + i * .035) % 1, x = NX(620) + (W - NX(620)) * p, y = 74 + Math.abs(i - 2) * 13 + Math.sin(t * .5) * 6, v = Math.sin(t * 5 + i) * 7; c.globalAlpha = Math.min(1, p * 12, (1 - p) * 12); c.strokeStyle = '#7a4a3a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 12, y - v); c.quadraticCurveTo(x - 5, y - 4, x, y); c.quadraticCurveTo(x + 5, y - 4, x + 12, y - v); c.stroke(); } c.globalAlpha = 1;
    for (let i = 0; i < 8; i++) { const p = (t * .3 + i * .29) % 1; sao(NX(1290 + i * 71 % 270), NY(318 - i * 43 % 62), 8 * Math.sin(p * PI) ** 6, '#fff3c0'); }
  }
  else if (maAo === 'b14') {                           // phố Hội: hoa đăng trôi trên mặt nước, hoa giấy rơi
    roi(7, 1100, 1620, 190, ['#e24f9e', '#f08cc2', '#c93b86'], 8, 1.1); if ((vien.dem || 0) < .98) hoaDang(t, 0);
  }
  else if (maAo === 'b11') {                           // cung đình: lọng vàng đung đưa, cờ Kỳ Đài bay, hoa sứ trắng rơi, ngói vàng lấp lánh, vua quan dạo quanh hồ
    lac(1716, 56, 204, 108, 5, 1, 0); lac(1654, 64, 44, 50, 3, 1, .4); doanVua(t); roi(8, 1230, 1580, 120, ['#fffdf4', '#fff3cf', '#ffffff'], 8, 1);
    for (let i = 0; i < 9; i++) { const p = (t * .32 + i * .37) % 1, k = i * 97 % 520; sao(NX(120 + k), NY(i % 2 ? 176 - Math.abs(k - 270) * .03 : 100), 12 * Math.sin(p * PI) ** 6, '#fff6c4'); }
    for (let i = 0; i < 12; i++) { const p = (t * .07 + i / 12) % 1; c.globalAlpha = .75 * Math.sin(p * PI); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc((i * 263 + Math.sin(t * .6 + i) * 40) % W, L.MAT - 12 - p * 170, 2.6, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
}
/* đoàn vua quan dạo dọc lối đá trắng, qua cầu, hết bờ hồ thì nghỉ một lúc rồi quay lại. Hình ở n01.webp cắt sẵn thân áo và bàn chân, ai cũng quay mặt sang phải.
   t: thân [x, rộng, cao, hàng trên cùng], c: bàn chân [x, rộng, cao], g: trục người, co: cổ chân, q: màu ống quần, d: bề rộng ống, b: nửa bước, v: độ bay của tà áo, gau: gấu áo buông tới đâu */
const NGUOI = {
  linh: { t: [0, 86, 189, 25], c: [90, 33, 28], g: 38, co: 9, q: '#4b3f38', d: 13, b: 15, v: 3, gau: 238 }, vo: { t: [127, 98, 180, 57], c: [229, 33, 29], g: 45, co: 9, q: '#3a3f48', d: 13, b: 14, v: 3, gau: 243 },
  van: { t: [266, 78, 182, 61], c: [348, 35, 22], g: 38, co: 11, q: '#ddd6cd', d: 14, b: 14, v: 4, gau: 249 }, vua: { t: [387, 81, 197, 49], c: [472, 32, 19], g: 40, co: 8, q: '#c98f24', d: 12, b: 14, v: 4, gau: 250 },
  long: { t: [508, 99, 244, 0], c: [611, 34, 31], g: 36, co: 10, q: '#4a3f3a', d: 12, b: 15, v: 1.4, gau: 236, thua: 24 }, van2: { t: [649, 77, 182, 62], c: [730, 41, 23], g: 35, co: 12, q: '#d9d3cf', d: 14, b: 14, v: 4, gau: 249 } };
const LOI = [[-400, 336], [620, 336], [660, 331], [700, 314], [750, 289], [800, 267], [850, 250], [900, 240], [965, 234], [1030, 240], [1100, 260], [1150, 281], [1200, 304], [1240, 322], [1270, 333], [1300, 336], [2400, 336]];                  // mặt lối đi theo hình nền: chỗ cầu thì cong lên
const matDi = X => { const x = (X - NX(0)) / (NX(1) - NX(0)); let i = 0; while (i < LOI.length - 2 && x > LOI[i + 1][0]) i++; const [a, b] = LOI[i], [d, e] = LOI[i + 1]; return NY(b + (e - b) * Math.max(0, Math.min(1, (x - a) / (d - a)))); };
function buocChan(p, b) {                                // một chu kỳ bước: chân trụ lùi đều theo mặt đất, chân kia nhấc nhẹ đưa lên trước
  p -= Math.floor(p); if (p < .6) return [b * (1 - p / .3), 0]; const u = (p - .6) / .4; return [-b + 2 * b * u * u * (3 - 2 * u), 5.5 * Math.sin(PI * u)];
}
function doanVua(t) {
  motDoan(t + 40, ['van', 'vo'], [0, 98], .54, -7, 24);                         // quan văn, quan võ vừa đi vừa bàn việc ở phía trong
  motDoan(t + 14, ['linh', 'long', 'vua', 'van', 'vo', 'van2', 'linh'], [0, 108, 74, 122, 98, 100, 98], .62, 0, 28);   // lính dẫn đường, người che lọng, vua, các quan, lính đi sau
}
function motDoan(t, ai, cach, k, lui, toc) {
  const im = A.n01; if (!im || !im.width) return; const dai = cach.reduce((a, b) => a + b, 0), het = W + dai + 120, luot = het / toc + 4, p = t % (luot * 2), huong = p < luot ? 1 : -1, q = Math.min(het, p % luot * toc);
  let x = huong > 0 ? q - 60 : W + 60 - q;
  for (let i = 0; i < ai.length; i++) { x -= huong * cach[i]; if (x > -80 && x < W + 80) motNguoi(im, NGUOI[ai[i]], ai[i], x, huong, k, lui, q / (k * NGUOI[ai[i]].b * 10 / 3) + i * .37, t + i); }
}
function motNguoi(im, n, ten, X, huong, k, lui, p, t) {
  const f = [buocChan(p + .5, n.b), buocChan(p, n.b)], dat = matDi(X), nen = f.map(q => (matDi(X + q[0] * k * huong) - dat) / k), Y = (nen[0] + nen[1]) / 2, w2 = 2 * PI * p, nhun = 1.1 * Math.cos(2 * w2 - .5), HONG = 106;
  c.fillStyle = 'rgba(40,48,44,.26)'; c.beginPath(); c.ellipse(X, dat + lui + 1, 36 * k, 4, 0, 0, 7); c.fill();
  c.save(); c.translate(X, dat + lui); c.scale(huong * k, k);
  for (let j = 0; j < 2; j++) {                          // chân xa trước, chân gần sau; cả chân đưa thẳng từ hông nên gót và mũi tự nghiêng đúng theo bước
    const [fx, nang] = f[j], [cx, cw, ch] = n.c, goc = Math.asin(fx / HONG); c.save(); c.translate(0, nen[j] - nang - HONG * Math.cos(goc)); c.rotate(-goc);
    c.fillStyle = n.q; c.fillRect(-n.d / 2, HONG - ch - 34, n.d, 36); c.drawImage(im, cx, 0, cw, ch, -n.co, HONG - ch + 1, cw, ch); c.restore();
  }
  c.translate(0, Y + nhun); c.rotate(.008 * Math.sin(w2)); const [tx, tw, th, tr] = n.t, day = tr + th, L0 = 128, he = (n.gau - L0) / (day - L0 - (n.thua || 0));
  if (ten === 'long') { for (let y = 0; y < 70; y += 7) c.drawImage(im, tx, y, tw, 7, -n.g + 2.2 * Math.sin(t * 2 - y * .05) * (y > 38 ? (y - 38) / 30 : .25), y - 261, tw, 7.5); c.drawImage(im, tx, 70, tw, L0 - 70 + .5, -n.g, -191, tw, L0 - 70 + .5); }
  else c.drawImage(im, tx, 0, tw, L0 - tr + .5, -n.g, tr - 261, tw, L0 - tr + .5);
  for (let y = L0; y < day; y += 4) { const u = (y - L0) / (day - L0), h = Math.min(4, day - y), yy = L0 + (y - L0) * he; if (yy > 257) break; const dx = n.v * Math.pow(u, 1.6) * (.75 * Math.sin(w2 * 2 - 2.2 * u) - .55), ro = 1 + .014 * n.v * u * u * Math.abs(Math.cos(w2)); c.drawImage(im, tx, y - tr, tw, h, -n.g * ro + dx, yy - 261, tw * ro, h * he + .5); }   // tà áo buông dài, đưa theo nhịp chân, càng gần gấu càng bay
  if (ten === 'linh') for (const [m, l] of [['#22150f', 5.4], ['#7a4632', 2.8]]) { c.strokeStyle = m; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(31, -112); c.lineTo(23.5, -8); c.stroke(); }
  c.restore();
}
/* thác Tây Nguyên: nước đổ xuống dưới mặt ao thì cuộn thành cột bọt, trào ngược lên hai bên rồi tan; sóng từ chân thác lan ra khắp ao */
let BOT;
const botNuoc = n => may1(128, 128, o => { const r = i => ngau(i, n); for (let i = 0; i < 26; i++) { const a = r(i) * 7, d = 38 * Math.sqrt(r(i + 40)), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * .85, q = 9 + 15 * r(i + 80), g = o.createRadialGradient(x - q * .3, y - q * .35, 0, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.55, 'rgba(224,250,246,.6)'); g.addColorStop(1, 'rgba(190,236,230,0)'); o.fillStyle = g; o.beginPath(); o.arc(x, y, q, 0, 7); o.fill(); }
  o.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = r(i + 120) * 7, d = 42 * r(i + 140); o.strokeStyle = 'rgba(255,255,255,.9)'; o.beginPath(); o.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d * .85, 3 + 5 * r(i + 160), 0, 7); o.stroke(); } });
function thacDuoiNuoc(t) {
  if (!BOT) BOT = [1, 2, 3, 4].map(botNuoc); const M = L.MAT, x0 = NX(1345), rg = NX(1600) - x0, k = TI() * 1.2;
  c.save(); const g = c.createLinearGradient(0, M, 0, M + 380); g.addColorStop(0, 'rgba(222,255,250,.5)'); g.addColorStop(.5, 'rgba(190,246,238,.2)'); g.addColorStop(1, 'rgba(190,246,238,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 20, M);   // luồng nước sáng đâm xuống, lắc qua lắc lại
  for (let y = 0; y <= 380; y += 38) c.lineTo(x0 - 20 - y * .16 + Math.sin(y * .03 - t * 4) * (4 + y * .04), M + y); for (let y = 380; y >= 0; y -= 38) c.lineTo(x0 + rg + 16 + y * .1 + Math.sin(y * .027 - t * 4.4 + 2) * (4 + y * .04), M + y); c.closePath(); c.fill();
  c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const p = (t * (.85 + .5 * ngau(i, 21)) + ngau(i, 22)) % 1, u = ngau(i, 23), y = 250 * p * (1.5 - .5 * p), x = x0 + rg * u + (u - .5) * y * .35; c.strokeStyle = `rgba(255,255,255,${.62 * Math.sin(p * PI)})`; c.lineWidth = 2 + 3 * ngau(i, 24); c.beginPath(); c.moveTo(x, M + y); c.lineTo(x + (u - .5) * 10, M + y + 34 + 34 * (1 - p)); c.stroke(); }   // tia nước lao xuống
  for (let i = 0; i < 64; i++) {                         // cuộn bọt: lao xuống nhanh, chậm dần, xoè ra rồi trào lên hai bên
    const v = .24 + .14 * ngau(i, 31), q = t * v + ngau(i, 32), lan = Math.floor(q), p = q - lan, u = ngau(i, 33 + lan % 17), sau = (120 + 210 * ngau(i, 34 + lan % 13)) * (1 - .5 * Math.abs(u - .5)), xuong = Math.min(1, p / .5), y = p < .5 ? sau * (1 - Math.pow(1 - xuong, 2.4)) : sau - (sau * .5 + 30) * Math.pow((p - .5) / .5, 1.5), ben = (u - .5) * 2, x = x0 + rg * u + ben * (18 * p + 120 * p * p) + Math.sin(t * 2.6 + i * 1.7) * 9 * p, co = (24 + 44 * Math.sqrt(p) + 16 * ngau(i, 35)) * k, a = .8 * Math.min(1, p * 9) * Math.pow(1 - p, 1.15);
    c.globalAlpha = a; c.save(); c.translate(x, M + 6 + y); c.rotate(i + t * (i % 2 ? .9 : -.9)); c.drawImage(BOT[i % 4], -co, -co, co * 2, co * 2); c.restore(); }
  c.globalAlpha = 1; for (let i = 0; i < 34; i++) { const q = t * (.2 + .16 * ngau(i, 41)) + ngau(i, 42), p = q % 1, u = ngau(i, 43 + Math.floor(q) % 11), x = x0 - 70 + (rg + 140) * u + Math.sin(t * 3 + i * 2) * 8 * (1 + p), y = M + 14 + (330 * (.4 + .6 * ngau(i, 44))) * (1 - p * p), r = (2.4 + 6 * ngau(i, 45)) * (.7 + .5 * p); c.strokeStyle = `rgba(240,255,252,${.85 * Math.min(1, p * 6, (1 - p) * 8)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = `rgba(255,255,255,${.5 * Math.min(1, p * 6, (1 - p) * 8)})`; c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .28, 0, 7); c.fill(); }   // bong bóng nổi lên
  for (let i = 0; i < 14; i++) { const p = (t * .055 + i / 14) % 1, x = x0 - 40 - (x0 - 60) * p, y = M + 50 + 260 * ngau(i, 51) + Math.sin(t * .9 + i) * 14; c.fillStyle = `rgba(232,255,250,${.5 * Math.sin(p * PI)})`; c.beginPath(); c.arc(x, y, 2 + 2.6 * ngau(i, 52), 0, 7); c.fill(); }   // hạt bọt li ti trôi theo dòng ra giữa ao
  const xt = NX(1470); c.lineWidth = 3; for (let i = 0; i < 7; i++) { const p = (t * .13 + i / 7) % 1, r = 130 + (W * .85) * p; c.strokeStyle = `rgba(240,255,252,${.75 * (1 - p) * Math.min(1, p * 8)})`; c.beginPath(); c.ellipse(xt, 297, r, 6 + 12 * Math.sqrt(p), 0, PI * .02, PI * .98); c.stroke(); }   // vòng sóng lan trên mặt ao
  for (let i = 0; i < 18; i++) { const p = (t * .05 + ngau(i, 61)) % 1, x = xt - 110 - (xt - 40) * p, y = 293 + 20 * ngau(i, 62), l = 7 + 13 * ngau(i, 63); c.fillStyle = `rgba(255,255,255,${.8 * Math.sin(p * PI)})`; c.beginPath(); c.ellipse(x, y, l * (1 - .4 * p), 2.4, 0, 0, 7); c.fill(); }   // mảng bọt trôi xa dần
  c.restore();
}
/* hoa đăng phố Hội: ngày thì trôi vài chiếc, tối thì thắp sáng rực, soi bóng xuống nước. sang = 1 là lượt vẽ sau lớp trời tối */
function hoaDang(t, sang) {
  for (let i = 0; i < 14; i++) { if (!sang && i % 2) continue; const x = ((i + .35 * Math.sin(i * 2.3)) * (W + 120) / 14 + t * 9 + 8 * Math.sin(t * .4 + i)) % (W + 120) - 60, y = nuoc(x), xa = i % 2 ? .74 : 1, yy = i % 2 ? 305 + i % 3 * 4 : y, m = [['#ff7a2a', '#ffd257'], ['#ff4f63', '#ffb35c'], ['#ffb52e', '#ffee9a'], ['#ff62a8', '#ffc277']][i % 4], chay = .86 + .14 * Math.sin(t * 7 + i * 2.3) * Math.sin(t * 4.3 + i);
    if (sang) { toa(QCAM, x, yy - 12, 135 * xa, 104 * xa, .8 * sang * chay); toa(QAM, x, yy - 12, 56 * xa, 50 * xa, .5 * sang * chay);
      for (let j = 0; j < 7; j++) toa(QCAM, x + Math.sin(t * 2.6 + j * 1.3 + i) * (2 + j * 2), L.MAT + 14 + j * 20, (38 - j * 3) * xa, 10, (1 - j * .12) * sang * chay); }   // bóng đèn lung linh dưới nước
    c.save(); c.translate(x, yy - 1); c.scale(1.6 * xa, 1.6 * xa); c.rotate(Math.sin(t * 1.4 + i) * .06); c.globalAlpha = sang || 1; if (sang) c.globalCompositeOperation = 'source-over'; c.strokeStyle = sang ? '#a8431c' : '#6b2f1c'; c.lineWidth = 1.6;
    for (const s of [-1, 1, 0]) { const g = c.createLinearGradient(0, -22, 0, 3); g.addColorStop(0, m[0]); g.addColorStop(1, sang ? m[1] : m[0]); c.fillStyle = g; c.beginPath(); c.moveTo(s * 5 - 6, 2); c.quadraticCurveTo(s * 20 - 5, -8, s * 15, -20 - (s ? 0 : 3)); c.quadraticCurveTo(s * 20 + 5, -8, s * 5 + 6, 2); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = sang ? '#fffbe0' : '#fff2b0'; c.beginPath(); c.ellipse(0, -7, 3.4, (6 + Math.sin(t * 9 + i)) * (sang ? 1.15 : 1), 0, 0, 7); c.fill(); c.restore(); }
  c.globalAlpha = 1;
}
/* đèn bão treo ở đầu hồi nhà: ban ngày tắt, ban đêm sáng */
function denBao() {
  const a = vien.dem || 0, x = NX(DEN.x), y = NY(DEN.y), x0 = NX(DEN.x0), tr = NY(DEN.tr), b = DEN.ben; c.save(); c.lineCap = 'round';
  c.strokeStyle = '#4a2c14'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, tr + 26); c.lineTo(x0 + 26 * b, tr + 2); c.moveTo(x0 - 4 * b, tr + 4); c.lineTo(x + 6 * b, tr - 2); c.stroke();
  c.translate(x, tr); c.rotate(Math.sin(T * 1.1) * .05); c.translate(0, y - tr);
  c.strokeStyle = '#3a2a1c'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, tr - y); c.lineTo(0, -24); c.stroke(); c.beginPath(); c.arc(0, -4, 17, PI * 1.05, PI * 1.95); c.stroke();
  c.fillStyle = a > .05 ? `rgb(255,${200 + 40 * a | 0},${120 + 40 * a | 0})` : '#cfe0d8'; c.beginPath(); c.ellipse(0, 0, 11, 14, 0, 0, 7); c.fill(); c.lineWidth = 2; c.stroke();
  c.fillStyle = '#6b4a2a'; vuong(-10, -20, 20, 8, 3); vuong(-13, 12, 26, 9, 3); c.restore();
}
/* mặt nước: một hàng cột nước nối nhau, chỗ nào bị đập thì gợn lên rồi lan ra hai bên. mua, bao làm sóng to hơn */
const COT = 10; let song = new Float32Array(260), vanToc = new Float32Array(260), sMua = 0, sBao = 0, duSong = 0;
const dapNuoc = (x, luc, rong) => { if (giam) return; const i0 = Math.round(x / COT); for (let j = -3 * rong; j <= 3 * rong; j++) { const i = i0 + j; if (i >= 0 && i < song.length) vanToc[i] += luc * Math.exp(-j * j / (rong * rong)); } };
const nuoc = x => { const q = Math.max(0, Math.min(song.length - 2, x / COT)), i = Math.floor(q), k = q - i; return L.MAT + Math.sin(x * .013 + T * 1.6) * (3.5 + 3 * sMua + 4 * sBao) + Math.sin(x * .031 - T * 2.4) * (2.4 * sMua + 3.5 * sBao) + song[i] * (1 - k) + song[i + 1] * k + (maAo === 'b12' && !giam ? songThac(x) : maAo === 'b20' && gNay ? -VS.bienCao(gNay, x) : 0) + haNuoc(); };
const haNuoc = () => maAo === 'b20' && gNay && VS ? VS.ha(gNay) : 0;   // nước ròng ở cửa sông thì mặt nước hạ xuống
const songThac = x => { const d = Math.abs(x - NX(1470)); return (1.4 + 4 * Math.exp(-d / 520)) * Math.sin(d * .034 - T * 5.2) * Math.min(1, d / 60); };   // sóng từ chân thác lan ra
const vienNuoc = (dy, buoc) => { for (let x = -20; x <= W + 30; x += buoc || 12) c.lineTo(x, nuoc(x) + dy); };
function vungNuoc(tren) { c.beginPath(); vienNuoc(0); const y = tren ? -20 : H + 20; c.lineTo(W + 30, y); c.lineTo(-20, y); c.closePath(); c.fill(); }   // tô phần trên hoặc phần dưới mặt nước
function buocSong(dt) {
  duSong = Math.min(.06, duSong + dt); const n = song.length, h = 1 / 60;
  while (duSong >= h) { duSong -= h; for (let i = 0; i < n; i++) vanToc[i] = (vanToc[i] + (900 * ((song[i - 1] || 0) + (song[i + 1] || 0) - 2 * song[i]) - 16 * song[i]) * h) * .965; for (let i = 0; i < n; i++) song[i] = Math.max(-16, Math.min(16, song[i] + vanToc[i] * h)); }
}
function veMatNuoc() { if (maAo === 'b20') { VS.matNuoc(); return denBao(); }                                   // co giãn nền theo sóng, để cả mặt ao nhấp nhô chứ không chỉ có cái vạch
  const b = nen(), M = L.MAT, r = W > 1600 ? b.width / W : b.width / 1600, x0 = W > 1600 ? 0 : (1600 - W) / 2, q = b.height / H, tren = 34, duoi = 120;
  for (let x = 0, w; x < W; x += w) { const y = nuoc(x + 6); w = 12; while (w < 48 && x + w < W && Math.abs(nuoc(x + w + 6) - y) < .8) w += 12;   // chỗ nước phẳng thì vẽ một mảnh rộng, chỗ gợn mới chia nhỏ, cho nhẹ máy
    const sx = (x + x0) * r, sw = Math.min(w * r + 1, b.width - sx); if (sw <= 0) break; c.drawImage(b, sx, (M - tren) * q, sw, tren * q, x, M - tren, w + 1, y - M + tren); c.drawImage(b, sx, M * q, sw, duoi * q, x, y, w + 1, M + duoi - y); }
}
function veMep(dt) {                                     // mép nước: dải sáng loang xuống, vạch bọt, ánh nước lấp lánh phía xa
  const h = haNuoc(), g = c.createLinearGradient(0, L.MAT - 6 + h, 0, L.MAT + 40 + h); g.addColorStop(0, `rgba(226,255,248,${.3 + .12 * sMua})`); g.addColorStop(1, 'rgba(226,255,248,0)'); c.fillStyle = g; c.beginPath(); vienNuoc(0); for (let x = W + 30; x >= -20; x -= 24) c.lineTo(x, nuoc(x) + 34 + Math.sin(x * .021 - T * 1.9) * 7); c.closePath(); c.fill();
  c.lineCap = 'round'; c.strokeStyle = `rgba(232,255,250,${.22 + .1 * sMua})`; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = (i * 173 + Math.sin(T * .5 + i) * 26) % W, y = 291 + h * .8 + (i * 7) % 20, w = (16 + (i * 11) % 26) * (.5 + .5 * Math.sin(T * 1.7 + i * 2.1)); if (w > 5) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 2.5 + 2 * sMua, x + w, y); c.stroke(); } }
  c.strokeStyle = 'rgba(240,255,251,.85)'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); vienNuoc(0, 8); c.stroke();
}
/* bảng gỗ mang tên chủ ao, cắm trên bờ cỏ giữa bụi tre và chòi lá */
let choBien = null, chanBien = 250, leBien = 9999;                                     // mép phải bảng tên được phép tới, để không chui xuống dưới cột nút (choi.js, nuoi.js báo)
function veBien() {
  const co = 27; c.font = `800 ${co}px Barlow, sans-serif`; const w = Math.max(150, c.measureText(tenAo).width + 38), x = Math.max(w / 2 + 20, Math.min(NX(CANH[maAo].bien[0]), Math.min(W - (W < 1600 && CANH[maAo].sen !== 0 ? 462 : 150), leBien) - w / 2)), be = CANH[maAo].be, lac_ = be ? (nuoc(x + 60) - nuoc(x - 60)) / 120 * .5 : 0, ch = be ? (nuoc(x - 90) + nuoc(x + 90)) / 2 - 16 : NY(CANH[maAo].bien[1]), y = Math.min(ch - 60, Math.max(W < 1600 ? 118 : 143, ch - 74));   // chân cắm trên bờ cỏ (ch), bảng nằm dưới hàng ô cá; màn hẹp thì đứng bên trái bụi sen để khỏi đè lên nhau
  choBien = [Math.round(x), Math.round(w)]; chanBien = be ? L.MAT + 26 : ch;
  c.save(); if (be) { c.translate(x, ch); c.rotate(lac_); c.translate(-x, -ch); const r = w + 190, h = r * A.be.height / A.be.width; c.drawImage(A.be, x - r / 2, ch + 30 - h, r, h); } if (!tenAo) { c.restore(); return; }
  c.fillStyle = '#5b3517'; vuong(x - w * .34 - 6, y + 36, 12, ch - y - 36, 3); vuong(x + w * .34 - 6, y + 36, 12, ch - y - 36, 3);
  vuong(x - w / 2 - 5, y - 5, w + 10, 54, 12); c.fillStyle = '#c08a4c'; vuong(x - w / 2, y, w, 44, 9);
  c.strokeStyle = 'rgba(91,53,23,.35)'; c.lineWidth = 3; for (const d of [13, 31]) { c.beginPath(); c.moveTo(x - w / 2 + 12, y + d); c.lineTo(x + w / 2 - 12, y + d + 2); c.stroke(); }
  chuVe(tenAo, x, y + 32, co, '#fff4d8');
  c.restore(); if (be) return; c.strokeStyle = '#5d8a35'; c.lineWidth = 3; c.lineCap = 'round';   // cỏ mọc quanh chân bảng
  for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) { const a = x + s * w * .34 + i * 5; c.beginPath(); c.moveTo(a, ch + 3); c.quadraticCurveTo(a + i, ch - 5, a + i * 2.4 + Math.sin(T * 1.3 + i) * 1.5, ch - 13 + Math.abs(i) * 2); c.stroke(); }
}
/* lá sen nhỏ nổi trên mặt nước cho ếch nhảy */
function veLa(x, rong, lat) {
  const cao = rong * .29, d = 60; c.save(); c.translate(x, nuoc(x) - 11); c.rotate((nuoc(x + d) - nuoc(x - d)) / d / 2 * .6 + Math.sin(T * .7 + x) * .012); if (lat) c.scale(-1, 1); c.drawImage(A.lasen, -rong / 2, -cao / 2, rong, cao); c.restore();
}
function cuong(ben, dt) {
  const im = A.b03, w = im.width, h = im.height, sx = ben ? w * .72 : 0, rg = ben ? .28 : .31, sw = w * rg, dx = ben ? W - 1600 * .28 : maAo === 'b20' ? gNay.trai - 150 : -142, n = 40, y0 = 212, dy0 = 195;
  const s0 = (y0 - dy0) / H * h, vung = h - s0; c.save();
  for (let i = 0; i < n; i++) { const u = i / n, lech = Math.sin(T * .8 + u * 2.6 + ben) * 7 * Math.sin(Math.min(1, u / .69) * PI); c.globalAlpha = i < 4 ? .85 : 1;
    const hh = vung / n, y = y0 + u * (vung / h * H); if (y > H) break; c.drawImage(im, sx, s0 + i * hh, sw, Math.min(hh + 1, h - s0 - i * hh), dx + lech, y, 1600 * rg, hh / h * H + 1); }
  c.restore();
}
function ve(g, dt) {
  don();
  gNay = g; if (!!g.song !== (maAo === 'b20') && (!g.song || VS && VS.duHinh())) vaoSong(!!g.song); const song_ = maAo === 'b20';
  T += dt; rung = Math.max(0, rung - dt * 28);
  c.setTransform(S, 0, 0, S, 0, 0); if (rung > 0 && !giam) c.translate((Math.random() - .5) * rung, (Math.random() - .5) * rung);
  nenTroi();
  const troi = L.troiGio(g), dem = mem('dem', +troi.dem, .9, dt), mua = mem('mua', +troi.mua, .6, dt), nang = mem('nang', +troi.nang, .9, dt); sMua = mua; sBao = mem('bao', troi.mua && g.m.xiet ? 1 : 0, .6, dt); buocSong(dt); veMatNuoc(); veCanh(); if (nang > .01) veNang(nang);
  g.sen = CANH[maAo].sen !== 0; if (tenAo || CANH[maAo].be) veBien(); g.bien = tenAo ? choBien : null; g.be = CANH[maAo].be && !g.sen ? [choBien[0], choBien[1] / 2 + 44] : null;   // sen: cảnh có lá sen, lá súng; be: bè tre mang bảng tên, ếch ngồi hai đầu bè
  // tia nắng lay động
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = W * (.2 + i * .15) + Math.sin(T * .25 + i * 2) * 50, a = (.035 + .025 * Math.sin(T * .6 + i * 1.7)) * (.5 + nang) * g.trong / 100; c.fillStyle = `rgba(220,255,190,${a})`; c.beginPath(); c.moveTo(x, L.MAT); c.lineTo(x + 70, L.MAT); c.lineTo(x + 260, 790); c.lineTo(x + 90, 790); c.fill(); }
  c.restore();
  // cống; ao riêng không có
  if (song_) VS.de(g, dt);
  if (!g.rieng && !g.song) {
  const mo = g.congMo > 0; c.save(); c.translate(g.congX, g.congY); c.scale(-1, 1); c.drawImage(A.b05, -118, -92, 236, 236 * A.b05.height / A.b05.width); c.restore();
  if (mo && Math.random() < .5) them(1, g.congX + 60, g.congY + 10, { v: 120, r: 9, s: 1 });
  if (g.cong > 0) vongCho(g.congX, g.congY - 6, 34, 1 - g.cong / 50, '#8fe6dc');
  else if (g.m.kep && !g.quai.some(k => k.loai === 'Q02' && k.tt === 'met')) chuVe(Dich('Cống kẹt'), g.congX, g.congY + 60, 28, '#ffd9c9');
  else { const p = .5 + .5 * Math.sin(T * 4), can = g.trong < 60 || g.quai.some(k => k.loai === 'Q02' && k.tt === 'met'); c.strokeStyle = can ? `rgba(255,226,122,${.5 + p * .5})` : 'rgba(255,244,216,.5)'; c.lineWidth = can ? 7 : 3; c.beginPath(); c.arc(g.congX, g.congY - 6, can ? 98 + p * 8 : 96, 0, 7); c.stroke(); }
  }

  if (g.sen && !song_) { cuong(0, dt); cuong(1, dt); }   // hai bụi sen sát hai bên, gốc mọc từ nền đất phía trước cửa cống
  for (const b of g.ban) if (b.loai !== 'E17' && b.loai !== 'E02') veBan(b, dt);
  if (song_) { if (g.sen) cuong(0, dt); VS.xoayNuoc(g, dt); VS.bienCa(g, dt); }
  if (g.sen && g.ban.some(b => b.loai === 'E02')) L.laEch(g).forEach((x, i, ds) => { if (i && (song_ || i < ds.length - 1 || Math.abs(x - W + 282) > 40)) veLa(x, 150, i & 1); });   // lá sen nhỏ cho ếch nhảy
  for (const b of g.ban) if (b.loai === 'E17' || b.loai === 'E02') veBan(b, dt);
  for (const e of g.trung) { const p = e.t / 7, s = 50 + p * 12, l = p > .7 ? Math.sin(T * 26) * .14 : e.lac ? Math.sin(T * 40) * .25 : Math.sin(T * 2 + e.id) * .05; if (e.nhanh) { c.fillStyle = 'rgba(180,255,190,.28)'; c.beginPath(); c.arc(e.x, e.y, s * .72, 0, 7); c.fill(); } tinh(A.f10, e.x, e.y, s, 1, l); }
  for (const q of g.cam) { const im = A[L.AN.moi[q.lv].anh]; const thiu = q.day > 5; if (q.du && Math.random() < .02) them(1, q.x, q.y, { v: 14, k: 'bun', r: 9, len: 16, s: 1.5 }); if (thiu) c.globalAlpha = .55 + .2 * Math.sin(T * 9); tinh(im, q.x, q.y, 56 * NHO_AN, 1, Math.sin(q.t * 2 + q.id) * .4); c.globalAlpha = 1; }

  // cá chết đói: lật ngửa bụng, mắt chữ X, nổi dần lên mặt nước rồi mờ đi
  for (let i = xac.length - 1; i >= 0; i--) { const q = xac[i]; q.t += dt; if (q.t > 7) { xac.splice(i, 1); continue; }
    if (q.t > .5) q.y = Math.max(L.MAT + 16, q.y - 85 * dt); c.globalAlpha = Math.min(1, (7 - q.t) / 2); const lat = Math.cos(Math.min(1, q.t / .5) * PI);
    tinh(A[q.im + (lat > 0 ? '_doi' : '_chet')], q.x, q.y + Math.sin(T * 2 + q.x) * 3, q.co, q.h, Math.sin(T * 1.3 + q.x) * .08, 1, Math.max(.06, Math.abs(lat))); c.globalAlpha = 1; }
  // cá: con ở xa vẽ trước, nhỏ và mờ hơn; con ở gần vẽ sau
  const dan = [], kieuKhoi = Ca3D.co('C00_lon'); khoiMoi = 0;
  if (g.rieng) for (const f of g.ca) {
    const ao = napMac(f.mac), ten = ao || hinhRieng(f.loai, f.lon, f.h, f.m); if (!ten) continue; const rong = ao ? f.mac.rong ? TiemCa.RONG : 1 : /_h/.test(ten) ? CaHiem.RONG : 1, co = mem('c' + f.id, f.to * NHO, 3, dt), y = f.y + Math.sin(T * 1.7 + f.id) * 4, d = dang(f.id, f, dt, co, y - f.y);
    d.sau = mem('s' + f.id, f.chon ? 1 : .5 + .5 * Math.sin(f.id * 2.4 + T * .11), 1.5, dt); d.co *= .86 + .22 * d.sau; d.ten = ten; d.f = f; d.mac = f.mac; d.nhai = f.nhai > 0 ? Math.sin(f.nhai * 28) : 0; d.xa = (1 - d.sau) * .26; d.cao = d.co; dan.push(d);
    d.gx = d.x; if (rong > 1) { d.co *= rong; d.x -= Math.cos(d.quay) * (ao ? TiemCa.LECH : CaHiem.LECH) * d.co; }
    if (dt > 0 && f.h && Math.random() < dt * (f.h === 6 ? 5 : 1.6)) them(1, f.x + (Math.random() - .5) * co, y + (Math.random() - .5) * co * .6, { v: 14, len: 26, k: 'sao', r: f.h === 6 ? 8 : 6, s: .9 });
  } else
  for (const f of g.ca) {
    const co = mem('c' + f.id, coVe(f), 5, dt), y = f.y + Math.sin(T * 1.7 + f.id) * 4, d = dang(f.id, f, dt, co * (1 + f.lo * .25), y - f.y);
    d.sau = mem('s' + f.id, f.doi > L.DOI ? 1 : .5 + .5 * Math.sin(f.id * 2.4 + T * .11), 1.5, dt);   // cá đói bơi ra gần cho dễ thấy
    d.co *= .86 + .22 * d.sau; d.cao = d.co; d.gx = d.x; d.mac = f.h && f.co && window.TiemCa ? TiemCa.macMan(f) : null; [d.ten, d.x, d.co] = hinhCa(f, d.x, d.co, Math.cos(d.quay)); d.f = f; d.nhai = f.nhai ? Math.sin(f.nhai * 28) : 0; d.xa = (1 - d.sau) * .26; d.sac = f.doi > L.DOI ? DOI_ : null; dan.push(d);
    if (dt > 0 && f.h && f.co && Math.random() < dt * (f.h === 6 ? 4 : 1.4)) them(1, f.x + (Math.random() - .5) * d.cao, y + (Math.random() - .5) * d.cao * .6, { v: 14, len: 26, k: 'sao', r: f.h === 6 ? 8 : 6, s: .9 });
    if (dt > 0 && (f.loai === 'C09' || f.loai === 'C00' && f.co === 2 && f.tuoi > L.HOA_RONG - 45) && Math.random() < dt * 2.2) them(1, f.x + (Math.random() - .5) * 130, y + (Math.random() - .5) * 90, { v: 14, len: 26, k: 'sao', r: 6, s: .9 });   // cá rồng, và cá vàng sắp hoá rồng, có ánh vàng lấp lánh
  }
  dan.sort((a, b) => a.sau - b.sau);
  if (dem > .01) veDemNen(dem, g.trong / 100, 1 - .35 * mua);
  for (const d of dan) bong(d.f.x, d.y, d.cao * .8);
  for (const k of g.quai) if (k.tt !== 'di' && !k.song) bong(k.x, k.y, NHO * (k.loai === 'Q02' || k.loai === 'R01' ? 330 : 200));
  doiThan(dan); for (const d of dan) hatMac(d, 'sau');
  if (kieuKhoi) {
    Ca3D.moKhung(W, H, cv.width, cv.height, T);
    const o = c.getTransform(), trong = g.trong / 100;
    for (const b of g.ban) if (Khop.co(b.loai) && !b.bam) veBanKhoi(b, dt, trong);
    for (const b of g.ban) if (b.dan) veDan(b, dt, trong); else if (KHOI.test(b.loai)) { const q = vien['v' + b.id] || (vien['v' + b.id] = { x: b.x, y: b.y }), s = dt > 0 ? 1 / dt : 0, me = b.loai === 'E00'; const d = Object.assign(dang(b.id, { x: b.x, y: b.y, vx: (b.x - q.x) * s, vy: (b.y - q.y) * s, huong: b.huong }, dt, NHO * (me ? 225 : b.loai === 'E07' ? 205 : 150)), { trong }); q.x = b.x; q.y = b.y; if (b.loai === 'E07') { d.chui *= .5; if (b.lam > 0) d.sac = [1, .95, .45, .25 + .25 * Math.sin(T * 40)]; } if (me && b.lam > 0) d.nhai = Math.sin(b.lam * 20); veXoay(b.loai, d); }
    for (const d of dan) { d.trong = trong; const l = Lac.co(d.ten) && lacCua(d, dt); veXoay(d.ten, d, l && (p => Lac.ve(d.ten, p, l))); }
    for (const k of g.quai) if (Khop.co(k.loai)) {
      const met = k.tt === 'met', R = k.loai === 'R01', d = Khop.dang(k.loai, k.id, k, k.te > 0 ? 0 : dt, dongHo(k), k.nuot > 0, TO[k.loai]); if (k.te > 0) teCung(d);
      if (k.dau > 0) { d.x += (Math.random() - .5) * 10; d.sac = k.dau > .16 ? TRANG : null; } d.chui += met ? Math.sin(T * 3) * .22 : k.choang > 0 ? Math.sin(T * 16) * .1 : 0; d.trong = trong;
      const om = t => veMoi(k, d, dt, trong, t); if (k.loai === 'Q08') veChum(d, om); else { om(0); veXoay(k.loai, d); om(1); }
    }
    for (const k of g.quai) if (KHOI.test(k.loai)) { const giat = k.dau > 0 ? (Math.random() - .5) * 10 : 0, te = k.te > 0, d = dang(k.id, k, te ? 0 : dt, TO[k.loai]); d.x += giat; d.trong = trong; d.nhai = k.hut ? 1.2 : k.nhai ? 1 : 0; Khop.ham(k.loai, k.id, k, te ? 0 : dt, d); d.sac = k.dau > .16 ? TRANG : null; if (te) teCung(d); veMoi(k, d, dt, trong, 0); veXoay(k.loai, d); veMoi(k, d, dt, trong, 1); }
    for (const b of g.ban) if (b.bam && Khop.co(b.loai)) veBanKhoi(b, dt, trong);   // cua đang bám cạp thì nằm trước quái
    c.setTransform(1, 0, 0, 1, o.e, o.f); c.drawImage(Ca3D.canvas, 0, 0); c.setTransform(o);
  } else for (const d of dan) { const h = mem('h' + d.f.id, d.f.huong, 15, dt), hh = Math.abs(h) < .42 ? (h < 0 ? -.42 : .42) : h; uon(d.sac ? xanhDoi(d.ten) : A[d.ten], d.x, d.y, d.co, hh, d.pha, d.bien, d.chui * .6 * (hh > 0 ? 1 : -1), d.nhai); }
  for (const d of dan) hatMac(d, 'truoc');
  for (const { f, y, cao: co } of dan) if (f.doi > L.DOI) {
    const con = Math.max(0, L.conSong(f, g)), gap = con < 8, bx = f.x + 10, by = y - co * .48; bongNoi(bx, by, f.loai === 'C15' && f.co === 2 ? A.C00_bot : A[anhAn(g)], gap);
    vongCho(bx, by - 22, 29, con / L.HAN[L.CO[f.co]], gap ? '#e8543a' : '#ffb84a'); chuVe(Math.ceil(con) + '', bx + 46, by - 10, gap ? 40 : 32, gap ? '#ff9a80' : '#ffe27a');
  }
  if (song_) VS.benh(g, dan);
  if (g.rieng) for (const d of dan) {                   // con đang xem có vòng sáng; đồng bạc trên lưng: bán được rồi, đồng vàng: đã đủ ký
    const f = d.f; if (f.chon) { c.strokeStyle = `rgba(255,226,122,${.7 + .3 * Math.sin(T * 5)})`; c.lineWidth = 5; c.beginPath(); c.ellipse(f.x, d.y, d.cao * .62, d.cao * .5, 0, 0, 7); c.stroke(); }
    if (f.ban) tinh(A[f.ban > 1 ? 'f09' : 'f08'], f.x, d.y - d.cao * .4 + Math.sin(T * 2.4 + f.id) * 3, 34);
  }
  for (const k of g.quai) if (k.song) { if (song_) VS.quai(g, k, dt); } else veKhach(g, k, dt);
  if (song_) { VS.bay(g, dt); VS.muc(g, dt); VS.giaDe(g); }
  if (dem > .01) veDem(dem, g.trong / 100, 1 - .35 * mua);
  for (const h of g.hop) { const p = .5 + .5 * Math.sin(T * 4 + h.id), y = h.y + Math.sin(T * 1.6 + h.id) * 8; c.fillStyle = `rgba(255,226,122,${.18 + p * .16})`; c.beginPath(); c.arc(h.x, y, 62 + p * 7, 0, 7); c.fill(); tinh(A.f16, h.x, y, 92, 1, Math.sin(T * 2.4 + h.id) * .09); }
  for (const b of g.bot) { const s = 74 + Math.sin(T * 4 + b.id) * 3, sap = b.noi > 5.5; if (sap) c.globalAlpha = .55 + .45 * Math.sin(T * 16); tinh(A[b.anh], b.x, b.y, 48, 1, Math.sin(T * 1.5 + b.id) * .2); tinh(A.bot, b.x, b.y, s); c.globalAlpha = 1;
    if (b.anh === 'f14') for (let i = 0; i < 4; i++) { const p = (T * .9 + i * .27 + b.id * .13) % 1, a = b.id + i * 2.4 + Math.floor(T * .9 + i * .27 + b.id * .13) * 1.9; sao(b.x + Math.cos(a) * 30, b.y + Math.sin(a) * 24, 13 * Math.sin(p * PI), i % 2 ? '#fffbe0' : '#ffe27a'); } }   // vàng thỏi lấp lánh

  for (let i = dien.length - 1; i >= 0; i--) { const q = dien[i]; q.t += dt; if (q.t > .45) { dien.splice(i, 1); continue; } c.globalAlpha = 1 - q.t / .6; tiaDien(q.x, q.y, q.x2, q.y2, 54, 5); tiaDien(q.x, q.y, q.x2, q.y2, 80, 3); c.globalAlpha = 1; }
  for (const k of g.quai) if (k.te > 0 && !k.song) for (let i = 0; i < 3; i++) { const a = i * 2.1 + Math.floor(T * 9) * 1.3, r = k.loai === 'R01' || k.loai === 'Q02' ? 156 : 86; tiaDien(k.x + Math.cos(a) * r, k.y + Math.sin(a) * r * .7, k.x + Math.cos(a + .9) * r, k.y + Math.sin(a + .9) * r * .7, 26, 3); }
  for (let i = luoi.length - 1; i >= 0; i--) { const q = luoi[i]; q.t += dt; const p = q.t / .32; if (p > 1) { luoi.splice(i, 1); continue; } const k = Math.sin(p * PI), x = q.x + (q.x2 > q.x ? 38 : -38), y = q.y - 8; c.strokeStyle = '#e8717c'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (q.x2 - x) * k, y + (q.y2 - y) * k); c.stroke(); c.fillStyle = '#f0929b'; c.beginPath(); c.arc(x + (q.x2 - x) * k, y + (q.y2 - y) * k, 13, 0, 7); c.fill(); }
  // tia nước
  for (let i = tia.length - 1; i >= 0; i--) { const t = tia[i]; t.t += dt;
    if (t.cot) { const p = t.t / .9; if (p > 1) { tia.splice(i, 1); continue; } const gr = c.createLinearGradient(0, t.y, 0, 480); gr.addColorStop(0, `rgba(200,250,255,${.75 * (1 - p)})`); gr.addColorStop(1, 'rgba(200,250,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(t.x - 34, t.y - 40); c.lineTo(t.x + 34, t.y - 40); c.lineTo(t.x + 190, 480); c.lineTo(t.x - 190, 480); c.fill(); if (Math.random() < .7) them(2, t.x, t.y - 60, { v: 160, len: 300, r: 9, s: .8 }); continue; }
    const p = t.t / .3; if (p > 1) { tia.splice(i, 1); continue; } c.globalAlpha = 1 - p * p; tinh(A['w0' + (t.lv + 1)], t.x, t.y, NHO_SUNG * (120 + t.lv * 26) * (.55 + p * .7), 1, t.a + p * .6); c.globalAlpha = 1; }
  veHat(dt);
  // nước đục phủ lên phần dưới nước
  const duc = mem('duc', Math.max(0, 1 - g.trong / 85), 2, dt);
  if (duc > .01) { const gr = c.createLinearGradient(0, L.MAT, 0, H); gr.addColorStop(0, `rgba(122,112,48,${duc * .38})`); gr.addColorStop(1, `rgba(92,74,30,${duc * .72})`); c.fillStyle = gr; if (song_) VS.trongAo(() => vungNuoc()); else vungNuoc(); }
  // chổi quét qua lại, kéo theo một vệt nước trong
  for (let i = choi.length - 1; i >= 0; i--) { const q = choi[i]; q.t += dt; const p = q.t / .5; if (p > 1) { choi.splice(i, 1); continue; }
    c.globalAlpha = (1 - p) * .5; c.strokeStyle = '#d8fff4'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.arc(q.x, q.y - 60, 130, PI * .75, PI * (.75 - .5 * p), true); c.stroke();
    c.globalAlpha = Math.min(1, (1 - p) * 4); tinh(A.f15, q.x + Math.cos(p * PI) * -90, q.y - 40, 190, 1, Math.cos(p * PI) * .5); c.globalAlpha = 1; }
  // mép nước
  if (song_) VS.kep(() => veMep(dt)); else veMep(dt);
  if (mua > .01) veMua(sBao, mua, g.trong / 100);
  if (g.bao) { if (g.song) { if (song_) VS.bao(g); } else veBao(g); }
  for (let i = chu.length - 1; i >= 0; i--) { const q = chu[i]; q.t += dt; const d = q.lau ? 2.4 : 1.1; if (q.t > d) { chu.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (d - q.t) * 3); chuVe(q.s, Math.max(180, Math.min(W - (q.co && q.lau ? 270 : 180), q.x)), q.y - q.t * 46, 34 * (q.co || 1), q.m); c.globalAlpha = 1; }
}
/* trời nắng: mặt trời nhỏ ở xa trên cao toả sáng, cả bờ ao ấm lên */
function veNang(a) {
  const x = TROI_X(), y = TROI_Y(), g = c.createRadialGradient(x, y, 14, x, y, 420); g.addColorStop(0, `rgba(255,236,150,${.75 * a})`); g.addColorStop(.25, `rgba(255,214,110,${.3 * a})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(x - 420, 0, 840, L.MAT);
  c.strokeStyle = `rgba(255,226,122,${.8 * a})`; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 10; i++) { const k = i * PI / 5 + T * .15, d = 31 + Math.sin(T * 2 + i) * 2.5; c.moveTo(x + Math.cos(k) * d, y + Math.sin(k) * d); c.lineTo(x + Math.cos(k) * (d + 9), y + Math.sin(k) * (d + 9)); } c.stroke();
  c.fillStyle = `rgba(255,232,130,${a})`; c.beginPath(); c.arc(x, y, 23, 0, 7); c.fill();
}
/* ban đêm: phủ xanh nhẹ lên cảnh nền chứ không phủ lên cá, rồi thắp đèn nhà vàng ấm và cho trăng rọi từng vệt xuống nước */
const vetSang = m => may1(256, 512, o => { for (let y = 0; y < 512; y += 2) { const r = 26 + 92 * y / 512, a = Math.min(1, y / 26) * Math.pow(1 - y / 512, 1.25), g = o.createLinearGradient(128 - r, 0, 128 + r, 0); g.addColorStop(0, `rgba(${m},0)`); g.addColorStop(.3, `rgba(${m},${.5 * a})`); g.addColorStop(.5, `rgba(${m},${a})`); g.addColorStop(.7, `rgba(${m},${.5 * a})`); g.addColorStop(1, `rgba(${m},0)`); o.fillStyle = g; o.fillRect(128 - r, y, r * 2, 2); } });
const quang = m => may1(256, 256, o => { const g = o.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${m},1)`); g.addColorStop(.25, `rgba(${m},.5)`); g.addColorStop(.6, `rgba(${m},.13)`); g.addColorStop(1, `rgba(${m},0)`); o.fillStyle = g; o.fillRect(0, 0, 256, 256); });
let AM, LANH, QAM, QLANH, QCAM, gon = false;   // gon: đang bật Tiết kiệm pin, đêm và mưa bớt lớp
function vet(im, x, y, rong, cao, lech, a) { if (a < .005) return; c.save(); c.globalAlpha = Math.min(1, a); c.transform(rong / 256, 0, lech / 512, cao / 512, x - rong / 2, y); c.drawImage(im, 0, 0); c.restore(); }
function toa(im, x, y, rx, ry, a) { c.globalAlpha = Math.min(1, a); c.drawImage(im, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
const TROI_X = () => NX(CANH[maAo].troi[0]), TROI_Y = () => CANH[maAo].troi[1];
function vetNuoc(a, trong, sangTrang) {                // các vệt sáng xuyên nước: vàng từ đèn nhà, xanh bạc từ trăng
  const M = L.MAT - 4, xd = NX(DEN.x), mx = TROI_X(), s = a * (.35 + .65 * trong);
  for (let i = 0; i < 4; i++) vet(AM, xd + DEN.ben * (i * 105 - 30) + Math.sin(T * .3 + i * 1.7) * 14, M, 190 + i % 2 * 70, 500 - i * 35, DEN.ben * (60 + i * 62), s * (.5 - i * .07) * (.82 + .18 * Math.sin(T * .8 + i * 2.1)));
  for (let i = 0; i < 6; i++) { const lx = 60 + i * W * .083; vet(LANH, mx + lx + Math.sin(T * .22 + i * 2.3) * 18, M, 130 + i * 53 % 90, 540 - i * 24, 30 + lx * .42, s * sangTrang * (.52 - i * .035) * (.75 + .25 * Math.sin(T * .55 + i * 1.6))); }
}
/* đèn trong nhà và đèn bão rọi xuống ao; lúc mưa được thắp thêm một lần trước lớp mây xám nên vẫn sáng */
function denNha(a, trong, run) {
  const M = L.MAT, xd = NX(DEN.x), yd = NY(DEN.y);
  // cửa nhà, cửa sổ và chòi lá sáng đèn
  for (const [x, y, w, h, k] of CANH[maAo].cua) { const X = NX(x), Y = NY(y), ww = NX(x + w) - X, hh = h / 1.2; c.fillStyle = `rgba(255,178,72,${k * a * run})`; c.fillRect(X, Y, ww, hh); toa(QAM, X + ww / 2, Y + hh / 2, 90, 78, .42 * a * run); }
  for (const [x, y] of CANH[maAo].long || []) toa(QAM, NX(x), NY(y), 40, 40, .85 * a * (.9 + .1 * Math.sin(T * 3 + x)));   // dãy đèn lồng
  if (maAo === 'b14' && !giam) { hoaDang(T, a); }
  // đèn bão: quầng sáng, chùm sáng rọi chéo xuống mặt ao
  toa(QAM, xd, yd, 170, 160, .5 * a * run); toa(QAM, xd, yd, 40, 40, .8 * a);
  for (let i = 0; i < 3; i++) vet(AM, xd, yd + 6, 200 + i * 50, 330, DEN.ben * (70 + i * 150), .2 * a * run);
  toa(QAM, xd + 170 * DEN.ben, M - 4, 400, 50, .38 * a * run); toa(QAM, xd + 190 * DEN.ben, M + 90, 460, 260, .3 * a * (.4 + .6 * trong));
}
/* đồ của cá ở ao riêng (tiemca.js). Bộ bậc 1 có thân chuyển màu: mỗi khung hình vẽ lại nhiều nhất một con, mỗi con chừng 12 lần một giây */
function napMac(m) { if (!m || !m.ten) return ''; if (!m.hu) return napCa(m.ten); dung(m.ten); if (A[m.ten]) return m.ten; if (!TiemCa.sanHu(m.hu) || khoiMoi) return ''; khoiMoi = 1; const o = TiemCa.thanHu(m.hu, T); if (!o) return ''; A[m.ten] = o; o.luc = T; dungCa(m.ten, o); return m.ten; }
/* phụ kiện của một con đang lắc tới đâu */
function lacCua(d, dt) { const f = d.f, k = 'l' + f.id, s = vien[k] || (vien[k] = { q: d.quay }), w = dt > 0 ? (d.quay - s.q) / dt : 0; s.q = d.quay; return Lac.buoc(s, d.ten, f.id, dt, T, Math.hypot(f.vx || 0, f.vy || 0) / d.cao, w, (f.vy || 0) / d.cao); }
function doiThan(dan) { let cu = null; for (const d of dan) { const m = d.mac, o = m && m.hu && d.ten === m.ten && A[m.ten]; if (o && o.dong && T - o.luc > .08 && (!cu || o.luc < cu[0].luc)) cu = [o, m]; } if (cu) { TiemCa.thanHu(cu[1].hu, T); cu[0].luc = T; Ca3D.thay(cu[1].ten, Lac.than(cu[1].ten, cu[0])); } }
function hatMac(d, phan) { const m = d.mac; if (m && m.hat && (m.hat.con || d.ten === m.ten)) TiemCa.veHat(c, m.hat, T, d.gx, d.y, d.cao, Math.cos(d.quay), d.chui, phan); }
const napSang = () => { if (!AM) { AM = vetSang('255,206,120'); LANH = vetSang('190,222,255'); QAM = quang('255,196,104'); QCAM = quang('255,122,40'); QLANH = quang('206,226,255'); } };
function veDemNen(a, trong, sangTrang) {
  napSang();
  const M = L.MAT, xd = NX(DEN.x), yd = NY(DEN.y), mx = TROI_X(), run = 1 + .04 * Math.sin(T * 7) + .03 * Math.sin(T * 11.3);
  c.fillStyle = `rgba(14,26,84,${.5 * a})`; vungNuoc(1);
  const n = c.createLinearGradient(0, M, 0, H); n.addColorStop(0, `rgba(12,44,104,${.26 * a})`); n.addColorStop(1, `rgba(8,20,66,${.4 * a})`); c.fillStyle = n; vungNuoc();
  c.fillStyle = `rgba(255,248,216,${a * (.35 + .65 * sangTrang)})`; c.beginPath(); c.arc(mx, TROI_Y(), 23, 0, 7); c.fill(); c.fillStyle = `rgba(222,210,170,${.7 * a * sangTrang})`; for (const [p, q, k] of [[-7, -5, 4.5], [8, 3, 3.2], [-3, 10, 2.6]]) { c.beginPath(); c.arc(mx + p, TROI_Y() + q, k, 0, 7); c.fill(); }
  c.save(); c.globalCompositeOperation = 'lighter';
  toa(QLANH, mx, TROI_Y(), 230, 200, .5 * a * sangTrang);
  denNha(a, trong, run);
  toa(QLANH, mx + 210, M - 4, 380, 40, .42 * a * sangTrang);
  // ánh đèn, ánh trăng lấp loáng trên mặt nước
  c.lineWidth = 2.6; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const am = i < 9, x = (am ? xd + DEN.ben * ((i * 97) % 380 - 40) : mx + 60 + (i * 131) % 420) + Math.sin(T * .7 + i) * 14, y = 284 + (i * 11) % 27, w = (6 + (i * 13) % 13) * (.6 + .4 * Math.sin(T * 1.3 + i)), k = Math.max(0, Math.sin(T * 1.9 + i * 1.7)); c.strokeStyle = am ? `rgba(255,206,120,${.75 * k * a})` : `rgba(214,232,255,${.7 * k * a * sangTrang})`; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); }
  vetNuoc(a, trong, sangTrang); c.restore();
}
/* lớp trước mặt cá: vài vệt sáng mỏng lướt qua mình cá, đom đóm bay trên bờ */
function veDem(a, trong, sangTrang) {
  c.fillStyle = `rgba(16,36,100,${.1 * a})`; vungNuoc();
  if (!gon) { c.save(); c.globalCompositeOperation = 'lighter'; vetNuoc(a * .3, trong, sangTrang); c.restore(); }
  for (let i = 0; i < 14; i++) { const x = (i * 173 + Math.sin(T * .4 + i) * 60) % W, y = 190 + (i * 47) % 110 + Math.sin(T * .7 + i * 2) * 16, s = a * Math.max(0, Math.sin(T * 1.6 + i * 1.9)); c.fillStyle = `rgba(230,255,140,${s * .25})`; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.fillStyle = `rgba(240,255,170,${s})`; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
}
/* trời mưa: mây xám kéo tới, ba lớp hạt xa gần, giọt chạm mặt nước thì bắn tia và loang vòng */
const may1 = (w, h, ve) => { const o = document.createElement('canvas'); o.width = w; o.height = h; ve(o.getContext('2d')); return o; };
const HAT = may1(8, 128, o => { const g = o.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(226,240,250,0)'); g.addColorStop(.75, 'rgba(232,244,252,.6)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); o.fillStyle = g; o.beginPath(); o.moveTo(4, 0); o.lineTo(6.4, 122); o.arc(4, 124, 2.6, 0, PI); o.lineTo(1.6, 122); o.fill(); });
const MAY = may1(640, 260, o => { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt(i / 34), x = 320 + Math.cos(a) * d * 205, y = 125 + Math.sin(a) * d * 48, r = 58 + (i * 37) % 34, s = y < 120 ? '128,143,158' : '88,103,121', g = o.createRadialGradient(x, y - 8, 4, x, y, r); g.addColorStop(0, `rgba(${s},.34)`); g.addColorStop(.6, `rgba(${s},.16)`); g.addColorStop(1, `rgba(${s},0)`); o.fillStyle = g; o.fillRect(x - r, y - r - 8, r * 2, r * 2 + 8); } });
const LOP = [[120, 30, 3, 560, .5], [80, 66, 4.6, 880, .75], [26, 120, 7, 1300, .62]], giotCu = [];   // mỗi lớp: số hạt, dài, rộng, tốc độ, độ đậm
const ngau = (i, n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
function veMua(bao, a, trong) {
  const M = L.MAT, k = .09 + .25 * bao + Math.sin(T * .35) * .035, dem = vien.dem || 0, phu = a * (1 - .65 * dem);   // đêm đã tối sẵn thì mây mưa chỉ phủ nhẹ
  let g = c.createLinearGradient(0, 0, 0, M); g.addColorStop(0, `rgba(58,74,94,${.62 * phu})`); g.addColorStop(1, `rgba(96,114,128,${.26 * phu})`); c.fillStyle = g; vungNuoc(1);
  g = c.createLinearGradient(0, M, 0, H); g.addColorStop(0, `rgba(48,72,88,${.24 * phu})`); g.addColorStop(1, `rgba(30,50,66,${.12 * phu})`); c.fillStyle = g; vungNuoc();
  for (let i = 0; i < 7; i += gon ? 2 : 1) { const r = 620 + i % 3 * 130, x = (i * 330 + T * (9 + i % 3 * 5)) % (W + r) - r; c.globalAlpha = a * (1 - .45 * dem); c.drawImage(MAY, x, -110 + (i * 53) % 60, r, r * .4); }
  g = c.createLinearGradient(0, M - 90, 0, M - 20); g.addColorStop(0, 'rgba(206,222,230,0)'); g.addColorStop(.7, 'rgba(206,222,230,.26)'); g.addColorStop(1, 'rgba(206,222,230,.06)'); c.globalAlpha = a * (1 - .5 * dem); c.fillStyle = g; c.fillRect(-20, M - 90, W + 40, 70);   // hơi nước là là trên mặt ao
  if (dem > .01) { c.save(); c.globalCompositeOperation = 'lighter'; denNha(dem * a * .55, trong, 1 + .04 * Math.sin(T * 7)); c.restore(); }
  LOP.forEach(([so, dai, rong, v, dam], l) => {
    const n = Math.round(so * (gon ? .35 : .5) * (1 + .4 * bao) * W / 1600), vong = [];
    c.save(); c.transform(1, 0, -k, 1, 0, 0);
    for (let i = 0; i < n; i++) {
      const id = i + l * 500, xa = l ? ngau(id, 9) : ngau(id, 9) * .5, yd = M - 27 + xa * 30, D = yd + dai, vv = v * (.88 + ngau(id, 3) * .24), q = T * vv / D + ngau(id, 1), s = Math.floor(q), y = (q - s) * D, con = Math.min(1, (dai - y + yd) / dai);
      c.globalAlpha = a * dam * (.6 + .4 * ngau(id, 7)); if (con > .02) c.drawImage(HAT, 0, 0, 8, 128 * con, ngau(id, s) * (W + 240) - 20 + k * yd - rong / 2, y - dai, rong, dai * con);
      if (l) { const x = ngau(id, s - 1) * (W + 240) - 20; vong.push([x, yd, (q - s) * D / vv, .55 + .55 * xa, xa]); if (giotCu[id] !== s) { if (giotCu[id] === s - 1 && xa > .45) dapNuoc(x, (l === 2 ? 150 : 75) * a, 1); giotCu[id] = s; } }
    }
    c.restore();
    for (const [x, yd, t, co, xa] of vong) {             // chỗ giọt vừa rơi: vòng loang dẹt, càng gần càng to, và ba tia nước bắn lên
      const y = xa > .8 ? nuoc(x) : yd, to = co * (l === 2 ? 1.6 : 1.15), p = t / .7, b = t / .32;
      if (p < 1) { c.globalAlpha = a * .62 * (1 - p) * (1 - p); c.strokeStyle = '#f0fbff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, (4 + p * 24) * to, (1 + p * 4.4) * to, 0, 0, 7); c.stroke(); }
      if (b < 1) { c.globalAlpha = a * .7 * (1 - b); c.fillStyle = '#eef9fd'; for (let j = -1; j < 2; j++) { c.beginPath(); c.arc(x + j * b * 13 * to, y - Math.sin(b * PI) * (j ? 11 : 20) * to, (1.8 - b * .8) * to, 0, 7); c.fill(); } }
    }
  });
  c.globalAlpha = 1;
}
function chuVe(s, x, y, co, m) { c.font = `800 ${co}px Barlow, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = 'rgba(74,42,18,.9)'; c.strokeText(s, x, y); c.fillStyle = m || '#fff'; c.fillText(s, x, y); }
function bongNoi(x, y, im, gap) { const n = gap ? Math.sin(T * 12) * 4 : 0; c.fillStyle = gap ? 'rgba(255,214,190,.95)' : 'rgba(255,250,235,.92)'; c.beginPath(); c.arc(x, y - 22 + n, 25, 0, 7); c.fill(); c.beginPath(); c.arc(x - 12, y + 6 + n, 6, 0, 7); c.fill(); tinh(im, x, y - 22 + n, 38); }
function vongCho(x, y, r, p, m) { c.lineWidth = 11; c.strokeStyle = 'rgba(40,24,10,.6)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.strokeStyle = m; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + p * PI * 2); c.stroke(); }
/* bạn hỗ trợ kiểu khối có khớp: chỗ đứng lệch bao nhiêu so với chân, cỡ hình */
const DUNG = { E01: [46, 140], E02: [0, 122], E03: [38, 122], E04: [44, 130], E06: [0, 136], E09: [36, 170], E17: [0, 116], E18: [38, 126] }; for (const k in DUNG) DUNG[k] = DUNG[k].map(v => v * NHO); DUNG.E02[0] = -9; DUNG.E06[0] = -7;   // ếch và vịt hạ xuống chút cho chân vẫn chạm lá, bụng vẫn chạm nước
const dongHo = k => { const m = 'te' + k.id; if (!(k.te > 0)) { vien[m] = undefined; return T; } return vien[m] === undefined ? vien[m] = T : vien[m]; };   // quái bị điện giật thì đồng hồ hoạt ảnh của nó dừng lại
const teCung = d => { d.x += (Math.random() - .5) * 5; d.sac = d.sac || [1, .95, .5, .16 + .14 * Math.sin(T * 30)]; };
/* bạch tuộc trong chum: đầu nằm sau miệng chum, xúc tu vắt ra trước; chum tròn đều nên không cần xoay theo */
function veChum(d, om) {
  if (coGoc('Q08') && Math.sin(d.quay) > .479) { om(0); veXoay('Q08', d, p => { Ca3D.ve('Q08a', { ...p, y: p.y + p.nhom * NHO, khop: p.dau, nx: 1, ny: 1 }); Ca3D.ve('Q08b', { ...p, quay: .12, khop: [], nx: 1, ny: 1 }); Ca3D.ve('Q08c', { ...p, nx: 1, ny: 1 }); }); return om(1); }   // đang xoay người
  om(0); Ca3D.ve('Q08a', { ...d, y: d.y + d.nhom * NHO, khop: d.dau, nx: 1, ny: 1 }); Ca3D.ve('Q08b', { ...d, quay: .12, khop: [], nx: 1, ny: 1 }); om(1); Ca3D.ve('Q08c', { ...d, nx: 1, ny: 1 });
}
/* đàn cá lìm kìm: từng con bơi riêng, lúc đâm thì vươn mỏ tới trước */
function veDan(b, dt, trong) {
  b.dan.forEach((t, i) => {
    const id = 1e6 + b.id * 10 + i, q = vien['v' + id] || (vien['v' + id] = { x: t.x, y: t.y }), s = dt > 0 ? 1 / dt : 0;
    const d = dang(id, { x: t.x, y: t.y, vx: (t.x - q.x) * s, vy: (t.y - q.y) * s, huong: t.huong }, dt, 122 * NHO); q.x = t.x; q.y = t.y; d.trong = trong; d.xa = (i % 3) * .06; if (t.lam > 0) d.x += t.huong * 16 * Math.sin(t.lam / .3 * PI); veXoay('E20', d);
  });
}
/* chuồn chuồn bay trên mặt nước: thân đứng yên, cánh vỗ quanh gốc cánh */
function veChuon(b, dt) {
  const q = vien['v' + b.id] || (vien['v' + b.id] = { x: b.x, y: b.y }), v = dt > 0 ? (b.x - q.x) / dt : 0; q.x = b.x; q.y = b.y;
  const h = mem('b' + b.id, b.huong, 9, dt), ng = mem('n' + b.id, Math.max(-.22, Math.min(.22, v / 900)), 5, dt), co = 150 * NHO, canh = (p, mo) => { c.save(); c.globalAlpha *= mo; c.translate(co * .15, co * .05); c.scale(1, .62 + .42 * Math.sin(T * 46 + p)); c.drawImage(A.E19b, -co * .65, -co * .55, co, co); c.restore(); };
  c.save(); c.translate(b.x, b.y + Math.sin(T * 3.1) * 5 - (b.lam > 0 ? 6 : 0)); c.rotate(ng + (b.lam > 0 ? .16 * Math.sign(h) : 0)); vePhang('E19', gocPhang('c' + b.id, b.huong, dt), GOC.E19 * co, co, k => { c.scale(k, 1); canh(2.2, .4); c.drawImage(A.E19a, -co / 2, -co / 2, co, co); canh(0, .92); }); c.restore();
}
/* xoay người cho con vẽ phẳng (chuồn chuồn, quái cửa sông): nhìn ngang -> chéo (_x1) -> chính diện (_x2) -> chéo -> ngang. Trả về góc: 0 là nhìn sang phải, PI là nhìn sang trái */
function gocPhang(id, huong, dt) { const d = vien['x' + id] || (vien['x' + id] = { h: huong, p: 1 }); if (d.h !== huong) { d.h = huong; d.p = 1 - d.p; } d.p = Math.min(1, d.p + Math.min(dt, .05) / .48); const e = doi_(d.p, 0, 1); return PI * (d.h > 0 ? 1 - e : e); }
const tamPhang = k => { let i = A[k]; if (!i) { i = A[k] = new Image(); i.onerror = () => setTimeout(() => { if (A[k] === i) delete A[k]; }, 4000); i.src = hinh(k); } return i.width ? i : null; };
/* gốc toạ độ đã dời tới giữa con đó; lech: trục xoay lệch bao nhiêu; cao: cỡ hình xoay; ngang(h): vẽ hình nhìn ngang, h có dấu là hướng */
function vePhang(ma, goc, lech, cao, ngang) {
  const g = Math.min(goc, PI - goc), C = Math.cos(goc), s = C < 0 ? -1 : 1, a = tamPhang(ma + '_x1'), b = tamPhang(ma + '_x2');
  if (!a || !b) return ngang(s * Math.max(.34, Math.abs(C))); if (g < .45) return ngang(s * (1 - .5 * (1 - Math.cos(g))));
  const h = g < .8 ? doi_(g, .45, .66) : doi_(g, 1.04, 1.24), mo = (v, f) => { if (v < .01) return; c.save(); c.globalAlpha *= v; f(); c.restore(); }, duoi = Math.min(1, 2 - 2 * h), tren = Math.min(1, 2 * h);
  const tam = i => () => { const w = cao * i.width / i.height; c.translate(lech * C, 0); c.scale(s, 1); c.drawImage(i, -w / 2, -cao / 2, w, cao); };
  if (g < .8) { mo(duoi, () => ngang(s * .95)); mo(tren, tam(a)); } else { mo(duoi, tam(a)); mo(tren, tam(b)); }
}
/* tia điện: đường gãy khúc, mỗi khung hình một khác */
function tiaDien(x, y, x2, y2, lech, day) {
  const n = 7, d = [[x, y]]; for (let i = 1; i < n; i++) d.push([x + (x2 - x) * i / n + (Math.random() - .5) * lech, y + (y2 - y) * i / n + (Math.random() - .5) * lech]); d.push([x2, y2]);
  c.lineCap = c.lineJoin = 'round'; for (const [r, m] of [[day * 3, 'rgba(255,238,120,.35)'], [day, '#fffbe0']]) { c.lineWidth = r; c.strokeStyle = m; c.beginPath(); d.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
}
function veBanKhoi(b, dt, trong) {
  const m = b.loai, q = vien['v' + b.id] || (vien['v' + b.id] = { x: b.x, y: b.y }), s = dt > 0 ? 1 / dt : 0, [cao, co] = DUNG[m];
  const o = { x: b.x, y: b.y - cao, vx: (b.x - q.x) * s, vy: (b.y - q.y) * s, huong: b.huong }; q.x = b.x; q.y = b.y; if (b.p !== undefined) o.nhay = b;
  const day = !gNay.sen && !gNay.be, bay = b.p > 0; if (bay !== !!q.bay && b.p !== undefined) {   // vừa bật lên hoặc vừa đáp xuống: ếch làm mặt nước rung và lá sen nhún theo, trai dộp hất bùn
    if (m === 'E02' && !day) { dapNuoc(b.x, bay ? 60 : 120, 2); if (!bay) them(5, b.x, L.MAT - 4, { v: 70, len: 90, g: 420, k: 'giot', r: 5 }); } else them(bay ? 3 : 5, b.x, b.y - 6, bay ? { v: 40, len: 30, r: 6 } : { v: 55, k: 'bun', r: 9, len: 12, s: .9 }); q.bay = bay; }
  if (m === 'E02' && !day) o.y += haNuoc() + (gNay.be && !bay ? nuoc(b.x) - L.MAT : 0); if (m === 'E06') { o.y += nuoc(b.x) - L.MAT; o.vy = 0; } else if (m === 'E02' && !bay && gNay.sen) o.y += Math.sin(T * .8 + .9) * 3; else if (m === 'E17' && gNay.sen) { o.x += b.ben ? 14 : -14; o.huong = b.ben ? -1 : 1; }
  const d = Khop.dang(m, b.id, o, dt, T, b.lam > 0, co); d.trong = trong;
  if (m === 'E06') d.chui += (nuoc(b.x + 40) - nuoc(b.x - 40)) / 90 * b.huong; else if (m === 'E17') d.chui += mem('oc' + b.id, b.di || !gNay.sen ? 0 : -1.25, 4, dt);
  (b.than || []).forEach((t, i) => {
    const k = 't' + b.id + '_' + i, r = vien[k] || (vien[k] = { x: t.x, y: t.y }), e = Khop.dang(m, b.id + '_' + i, { x: t.x, y: t.y - cao, vx: (t.x - r.x) * s, vy: (t.y - r.y) * s, huong: t.huong }, dt, T, t.lam > 0, 132 * NHO);
    r.x = t.x; r.y = t.y; e.mo = b.pt < 2 ? .35 + .3 * Math.abs(Math.sin(T * 9)) : .74; e.sac = [.72, .97, 1, .3]; e.trong = trong; veXoay(m, e);
  });
  const mo2 = m === 'E02' && napGoc('E02_nhay') ? mem('nh' + b.id, bay ? 1 : 0, 26, dt) : 0;   // ếch đang bay thì dùng hình duỗi chân
  if (mo2 < .98) veXoay(m, mo2 > .02 ? { ...d, mo: Math.min(1, 2 - 2 * mo2) } : d);
  if (mo2 > .02) Ca3D.ve('E02_nhay', { ...d, co: d.co * 1.9, khop: [], quay: b.huong > 0 ? .2 : PI - .2, chui: Math.max(-.5, Math.min(.5, Math.atan2(o.vy, Math.abs(o.vx) + 60) * .55 + .1)), mo: Math.min(1, 2 * mo2) });
}
/* cá bị bắt: không con nào nuốt cá. Quái cá kẹp cá dưới vây, bạch tuộc quàng xúc tu, cua kẹp bằng càng, Bông Gòn giấu trong bông, Tí Tách và rô-bốt nhốt trong bình kính.
   Gọi hai lần mỗi khung hình: truoc = 0 vẽ mấy con ló ra sau thân, truoc = 1 vẽ mấy con nằm trước thân rồi vẽ cánh tay đè lên */
function veMoi(k, q, dt, trong, truoc) {
  const n = k.bung.length, ma = 'k' + k.id, bay = cuop[ma]; if (bay && truoc) bay.t += dt;
  const ca = (f, x0, y, co0, quay, chui, bien) => { const [ten, x, co] = hinhCa(f, x0, co0, Math.cos(quay)); veXoay(ten, { x, y, co, quay, chui, pha: T * (bien > .12 ? 15 : 6) + f.id, bien, trong, nhai: 0 }); }, em = p => p * p * (3 - 2 * p);
  const ve = m => { if (truoc && dt > 0) m.bay = Math.min(1, (m.bay || 0) + dt / .55); return m.bay || 0; };      // lúc quái bỏ đi: cá bay về tay nó
  if (k.loai === 'R01') {
    if (!truoc) return; const kep_ = Khop.diem(q, .95, .42, 0), S_ = Math.sin(q.quay), C_ = Math.cos(q.quay), binh = i => {   // cái bình nằm bên hông, xoay người thì trôi theo thân
      const a = Math.cos(T * 1.1 + i * 2.1) * .05, b = .61 + Math.sin(T * 1.7 + i * 2.1) * .045; if (S_ < .4 || !coGoc('R01')) return Khop.diem(q, .47 + a, b, .17);
      const u = doi_(S_, .4, .63), w = doi_(S_, .87, .97), n = Khop.diem(q, .47 + a, b, .17); return { x: n.x * (1 - u) + u * (q.x + q.co * (a * .8 + (C_ < 0 ? -1 : 1) * .09 * (1 - w))), y: n.y }; };
    k.bung.forEach((m, i) => {
      const f = m.ca, b = binh(i), to = coVe(f), nho = 74 * NHO, xoay = Math.sin(T * 1.1 + i * 2.1) > 0 ? PI - .3 : .3;
      if (m.x0 !== undefined) { const e = em(ve(m)); return ca(f, m.x0 + (b.x - m.x0) * e, m.y0 + (b.y - m.y0) * e - Math.sin(e * PI) * 50, to + (nho - to) * e, xoay, 0, .1); }
      const cuoi = bay && i === n - 1, p = cuoi ? Math.min(1, bay.t / .24) : 1, e = em(p);
      if (p < 1) return ca(f, bay.x + (kep_.x - bay.x) * e, bay.y + (kep_.y - bay.y) * e, to + (nho - to) * e, q.quay + PI, Math.sin(T * 30) * .3, .14);
      const s = cuoi ? Math.min(1, (bay.t - .24) / .55) : 1, g = em(s); ca(f, kep_.x + (b.x - kep_.x) * g, kep_.y + (b.y - kep_.y) * g - Math.sin(g * PI) * 60, nho, s < 1 ? q.quay + PI : xoay, s < 1 ? .5 : 0, .1);
    }); return;
  }
  const O = OM[k.loai], cho = vien['o' + k.id] || (vien['o' + k.id] = {}); let om = 0;
  for (const id in cho) if (!k.bung.some(m => m.ca.id == id)) delete cho[id];
  k.bung.forEach((m, i) => {
    const f = m.ca; if (cho[f.id] === undefined) { const co = Object.values(cho); let s = 0; while (co.includes(s)) s++; cho[f.id] = s; }
    const o = O.cho[cho[f.id]]; if (!o) return;        // hết tay: con thứ tư trở đi chỉ hiện trên vòng đếm giờ
    const roi = m.x0 !== undefined, p = roi ? ve(m) : bay && i === n - 1 ? Math.min(1, bay.t / .45) : 1, e = em(p), to = coVe(f), nho = Math.min(O.co * NHO, to * .85), nhot = k.loai === 'Q01';
    if (p < 1 ? !truoc : o[4] !== truoc) return; if (o[4] && p > .55) om = 1;
    const d = Khop.diem(q, o[0] + (nhot ? Math.cos(T * 1.2 + i * 2.1) * .04 : 0), o[1] + (nhot ? Math.sin(T * 1.7 + i * 2.1) * .03 : 0), o[2]), x0 = roi ? m.x0 : p < 1 ? bay.x : d.x, y0 = roi ? m.y0 : p < 1 ? bay.y : d.y;
    ca(f, x0 + (d.x - x0) * e, y0 + (d.y - y0) * e - Math.sin(e * PI) * 46, to + (nho - to) * e, q.quay, o[3] * e + Math.sin(T * (p < 1 ? 26 : 3.2) + f.id) * (p < 1 ? .25 : .06), p < 1 ? .14 : .07);
  });
  if (truoc && TAY[k.loai]) { const mo = mem('tay' + k.id, om, 16, dt); const ngang = coGoc(k.loai) ? 1 - doi_(Math.sin(q.quay), .4, .6) : 1; if (mo * ngang > .02) Ca3D.ve(k.loai + '_tay', { ...q, mo: mo * ngang }); }
}
function veBan(b, dt) {
  if (VS && L.song.BAN[b.loai]) return VS.ban(b, dt);
  if (b.loai === 'E19') return veChuon(b, dt);
  if (b.dan) { for (const t of b.dan) { bong(t.x, t.y, 70 * NHO); if (!Ca3D.co('E20')) uon(A.E20, t.x, t.y, 112 * NHO, t.huong, T * 9 + t.kep, .06, 0); } return; }
  if (Khop.co(b.loai) && Ca3D.co(b.loai)) {            // thân vẽ chung với đàn cá, ở đây chỉ vẽ quầng sáng và bọt
    if (b.loai !== 'E02' && b.loai !== 'E06' && b.loai !== 'E17') bong(b.x, b.y - 30, 120 * NHO);
    for (const t of b.than || []) { const r = 74 + Math.sin(T * 6 + t.x * .02) * 5, y = t.y - 38, q = c.createRadialGradient(t.x, y, 8, t.x, y, r); q.addColorStop(0, 'rgba(150,240,255,.55)'); q.addColorStop(1, 'rgba(150,240,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(t.x, y, r, 0, 7); c.fill(); if (Math.random() < .12) them(1, t.x, y, { v: 30, r: 5, len: 20 }); }
    if (b.loai === 'E03' && Math.random() < .06) them(1, b.x + 40 * b.huong, b.y - 50, { v: 20, len: 50, r: 7, s: 1.4 });
    return;
  }
  const h = mem('b' + b.id, b.huong, 8, dt), lam = b.lam > 0; c.save(); if (b.loai !== 'E01') { c.translate(b.x, b.y); c.scale(NHO, NHO); c.translate(-b.x, -b.y); }   // máy không có WebGL
  if (b.loai === 'E03') tinh(A.E03, b.x, b.y - 38, 118, h || 1, 0, 1 + Math.sin(T * 2) * .02, 1 + Math.sin(T * 2 + 1) * .04);
  else if (b.loai === 'E01') {
    const boi = b.y < L.DAY - 20;
    (b.than || []).forEach((t, i) => {                 // phân thân: bóng xanh trong veo, có quầng sáng
      const y = t.y - 46, r = 84 + Math.sin(T * 6 + i * 2) * 5, q = c.createRadialGradient(t.x, y, 8, t.x, y, r); q.addColorStop(0, 'rgba(150,240,255,.55)'); q.addColorStop(1, 'rgba(150,240,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(t.x, y, r, 0, 7); c.fill();
      c.save(); c.globalAlpha = b.pt < 2 ? .35 + .3 * Math.abs(Math.sin(T * 9)) : .72; uon(A.E01, t.x, y, 128, mem('b' + b.id + 't' + i, t.huong, 8, dt), T * 9 + i, .05, t.lam > 0 ? -.4 : -.08); c.restore();
      if (Math.random() < .12) them(1, t.x, y, { v: 30, r: 5, len: 20 });
    });
    uon(A.E01, b.x, b.y - 46 - (lam && !boi ? 22 : 0), 136, h, T * (boi ? 9 : 6), boi ? .05 : .03, lam ? (boi ? -.4 : -.25) : 0);
  }
  else if (b.loai === 'E18') tinh(A.E18, b.x, b.y - 38, 122, h || 1, 0, lam ? 1.12 : 1, lam ? .88 : 1 + Math.sin(T * 2.2) * .03);
  else if (b.loai === 'E04') uon(A.E04, b.x, b.y - 44 - (lam ? 12 : 0), 126, h, T * 5, .02, lam ? .18 : 0);
  else if (b.loai === 'E06') tinh(A.E06, b.x, b.y + nuoc(b.x) - L.MAT, 132, h || 1, lam ? .3 * h : (nuoc(b.x + 40) - nuoc(b.x - 40)) / 90);
  else if (b.loai === 'E07') Ca3D.co('E07') || uon(A.E07, b.x, b.y, 205, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 5, .07, 0);
  else if (b.loai === 'E08') Ca3D.co('E08') || uon(A.E08, b.x, b.y, 140, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 7, .08, Math.sin(T * 2) * .12);
  else if (b.loai === 'E00') Ca3D.co('E00') || uon(A.E00, b.x, b.y, 225, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 5, .07, 0, lam ? 1 : 0);
  else if (b.loai === 'E02' && tamPhang('E02_nhay') && b.p > 0) tinh(A.E02_nhay, b.x, b.y, 118 * 1.9, b.huong || 1);
  else if (b.loai === 'E02') tinh(A.E02, b.x, b.y + Math.sin(T * .8 + .9) * 3, 118, b.huong || 1, 0, lam ? 1.06 : 1, lam ? .94 : 1 + Math.sin(T * 2.4) * .025);
  else if (b.loai === 'E09') tinh(A.E09, b.x, b.y - 34, 165, h || 1, Math.sin(T * 5) * .04, lam ? 1.12 : 1);
  else tinh(A.E17, b.x + (b.ben ? 14 : -14), b.y, 112, b.ben ? -1 : 1, b.di ? 0 : (b.ben ? 1 : -1) * 1.25, 1 + Math.sin(T * 3) * .03, 1);
  c.restore();
  if (b.loai === 'E03' && Math.random() < .06) them(1, b.x + 40, b.y - 50, { v: 20, len: 50, r: 7, s: 1.4 });
}
function veKhach(g, k, dt) {
  const met = k.tt === 'met', im = A[k.loai + (k.dau > .16 ? '_dau' : '')], h = mem('khach' + k.id, k.huong, 7, dt), giat = k.dau > 0 ? (Math.random() - .5) * 10 : 0;
  if (k.loai === 'Q01') { const s = 190 * NHO; Ca3D.co('Q01') || tinh(im, k.x + giat, k.y, s, h > 0 ? 1 : -1, met ? Math.sin(T * 3) * .22 : Math.sin(T * 4) * .07); }
  else if (k.loai === 'R01') {                         // rô-bốt: lắc lư, lúc tẩu thoát thì phụt bọt đẩy lên
    const hh = Math.abs(h) < .35 ? (h < 0 ? -.35 : .35) : h; Ca3D.co('R01') || tinh(im, k.x + giat, k.y + Math.sin(T * 2.2) * 7, 570 * NHO, hh, (k.choang > 0 ? Math.sin(T * 16) * .1 : Math.sin(T * 1.7) * .05) * Math.sign(h), 1, 1 + Math.sin(T * 5) * .012);
    if (k.tau || k.tt === 'di') them(2, k.x + (Math.random() - .5) * 150, k.y + 130, { v: 90, len: -160, r: 12, s: .9 });
    if (k.choang > 0) for (let i = 0; i < 4; i++) { const a = T * 4 + i * 1.6; sao(k.x + Math.cos(a) * 110, k.y - 165 + Math.sin(a) * 20, 15, '#ffe27a'); }
  }
  else if (Khop.co(k.loai)) Ca3D.co(k.loai) || tinh(im, k.x + giat, k.y, TO[k.loai], Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, Math.sin(T * 3) * .06);
  else if (k.loai !== 'Q02') Ca3D.co(k.loai) || uon(im, k.x + giat, k.y, TO[k.loai], Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (8 + Math.abs(k.vx) * .03), .07, k.vy * .002 * Math.sign(h));
  else { Ca3D.co(k.loai) || uon(im, k.x + giat, k.y, 380 * NHO, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (met ? 2 : 4), .045, met ? Math.sin(T * 2) * .05 : 0, k.hut ? 1 : k.nhai ? .8 : 0);
    if (k.hut && k.tt !== 'met') { c.strokeStyle = 'rgba(235,255,250,.5)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const p = (T * 1.4 + i / 4) % 1; c.globalAlpha = p; c.beginPath(); c.arc(k.x + k.huong * 74, k.y, 40 + (1 - p) * 330, k.huong > 0 ? -.6 : PI - .6, k.huong > 0 ? .6 : PI + .6); c.stroke(); } c.globalAlpha = 1; } }
  if (k.tt === 'di') return;
  const y = Math.max(k.loai === 'R01' ? 210 : -999, k.y - NHO * (k.loai === 'R01' ? 222 : { Q02: 150, D01: 88, Q10: 72, Q07: 140, D04: 112 }[k.loai] || 122) - 4), w = k.loai === 'R01' ? 240 : 112;
  if (!met && !L.duoiNuoc(k)) return;                  // chưa chạm nước thì chưa hiện thanh máu, chưa bắn được
  if (!met) { thanhMau(k, k.x, y, w, '#e8543a', dt); }
  else { const p = .5 + .5 * Math.sin(T * 7); if (k.loai === 'Q01') { c.strokeStyle = `rgba(255,226,122,${.6 + p * .4})`; c.lineWidth = 8; c.beginPath(); c.arc(k.x, k.y, 92 + p * 12, 0, 7); c.stroke(); chuVe(Dich('Chạm ') + (3 - k.cham), k.x, y, 40, '#ffe27a'); } else { chuVe(Math.abs(k.x - g.congX) < 270 ? Dich('Mở cống!') : Dich('Rải cám về phía cống'), k.x, y, 38, '#ffe27a'); } for (let i = 0; i < 3; i++) { const a = T * 3 + i * 2.1; sao(k.x + Math.cos(a) * 62, k.y - (k.loai === 'Q02' ? 100 : 78) + Math.sin(a) * 14, 11, '#ffe27a'); } }
  if (k.tau) chuVe(Dich('Bắn mau, nó chạy kìa!'), k.x, y - 86, 38, '#ffe27a');
  if (k.loai !== 'R01' || !Ca3D.co('R01')) k.bung.forEach((m, i) => { const x = k.x + (i - (k.bung.length - 1) / 2) * 66, yy = y - (met ? 74 : 46); c.fillStyle = 'rgba(255,250,235,.95)'; c.beginPath(); c.arc(x, yy, 28, 0, 7); c.fill(); const [ten, xx, co] = hinhCa(m.ca, x, 48, 1); tinh(A[ten], xx, yy, co); vongCho(x, yy, 29, Math.min(1, Math.max(0, m.t / L.CUU)), '#ff8a5c'); });
}
/* dấu đếm ngược: mâm tre lót đỏ và số gỗ, cỡ bằng vòng tròn cũ; sang số mới thì nảy nhẹ một cái */
let canhTo = null;
function demNguoc(t, x, y) {
  if (!canhTo) canhTo = document.getElementById('canh'); if (canhTo && !canhTo.hidden) return;   // dấu ! lớn đang hiện thì khoan hiện số, khỏi chồng lên nhau
  const n = Math.max(1, Math.min(5, Math.ceil(t))), q = n - t, s = giam ? 1 : 1 + .08 * Math.max(0, 1 - q * 5), r = 68 * s, h = 98 * s;
  if (!A.mam || !A.mam.width || !A.so || !A.so.width) { c.fillStyle = '#c8361f'; c.beginPath(); c.arc(x, y, 62, 0, 7); c.fill(); return chuVe(n + '', x, y + 32, 92, '#fff4d8'); }
  c.drawImage(A.mam, x - r, y - r, r * 2, r * 2); c.drawImage(A.so, (n - 1) * 160, 0, 160, 220, x - h * 8 / 22, y - h / 2, h * 16 / 22, h);
}
function veBao(g) { demNguoc(g.bao.t, W / 2, 400); }
/* thanh máu: phần đỏ trượt xuống, phần vừa mất còn vàng lại một chút rồi mới rút theo cho dễ thấy */
function thanhMau(k, x, y, w, mau, dt) {
  const p = Math.max(0, k.mau / k.max), do_ = mem('mau' + k.id, p, 16, dt), vang = mem('mat' + k.id, p, 3.2, dt);
  c.fillStyle = '#4a2a12'; vuong(x - w / 2 - 5, y - 5, w + 10, 24, 12); c.fillStyle = '#fff4d8'; vuong(x - w / 2, y, w, 14, 7);
  if (vang > do_ + .004) { c.fillStyle = '#ffc24a'; vuong(x - w / 2, y, Math.max(8, w * vang), 14, 7); }
  c.fillStyle = mau; vuong(x - w / 2, y, Math.max(8, w * do_), 14, 7);
}
function vuong(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
function sao(x, y, r, m) { c.fillStyle = m; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * .38 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); }
function veHat(dt) {
  for (let i = hat.length - 1; i >= 0; i--) { const p = hat[i]; p.t += dt; if (p.t > p.s) { hat.splice(i, 1); continue; } p.vy += p.g * dt; if (!p.g) { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; if (p.k === 'bot') p.vy -= 60 * dt; } p.x += p.vx * dt; p.y += p.vy * dt;
    c.globalAlpha = Math.min(1, (1 - p.t / p.s) * 2); if (p.k === 'bot') c.drawImage(A.bot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); else if (p.k === 'sao') sao(p.x, p.y, p.r, '#ffe27a'); else { c.fillStyle = p.k === 'bun' ? 'rgba(104,82,36,.6)' : 'rgba(215,248,250,.9)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
window.Ve = { get chanBien() { return chanBien; }, noi(x, y, s, m, co) { chu.push({ x, y, s, m, co, t: 0, lau: 1 }); }, toe(x, y, n) { them(n || 10, x, y, { v: 130, r: 9, s: .9, k: 'sao' }); }, song(x) { dapNuoc(x, 90, 3); }, hinhMac(m) { khoiMoi = 0; const k = napMac(m); return k && A[k]; }, hinhRieng(l, lon, h, m) { khoiMoi = 0; const t = hinhRieng(l, lon, h, m); return t && A[t]; }, hinh, datTen(t) { tenAo = t; }, gon(v) { if (gon !== !!v) { gon = !!v; doiGon(); } }, leBien(x) { leBien = x; }, datAo, nap, datCo, ve, suKien, xoaHet() { hat = []; chu = []; tia = []; xac = []; choi = []; luoi = []; dien = []; vien = {}; cuop = {}; rung = 0; gNay = null; if (VS) VS.xoa(); Khop.xoa(); },
  gan(f) { VS = f({ A, tinh, uon, mem, them, chuVe, demNguoc, vongCho, vuong, thanhMau, sao, bong, bongNoi, dapNuoc, nuoc, coVe, hinhCa, hinh, gocPhang, vePhang, tamPhang, get chu() { return chu; }, get tia() { return tia; }, get c() { return c; }, get g() { return gNay; }, get W() { return W; }, get T() { return T; }, NHO, set rung(v) { rung = Math.max(rung, v); } }); window.Ve.song_ = VS; } };
})();
