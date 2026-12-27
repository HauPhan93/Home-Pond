/* Ao Nhà - phần vẽ. Cá và quái vẽ bằng khối (ca3d.js); máy không có WebGL thì uốn hình phẳng bằng cách cắt thành dải. */
(function () {
'use strict';
const L = window.Luat, A = {}, PI = Math.PI;
const TEN = ['b01', 'b02', 'b03', 'b05', 'C00_bot', 'C00_giong', 'C00_lon', 'C01_con', 'C01_lon', 'C02_con', 'C02_lon', 'C03_con', 'C03_lon', 'C15_con', 'C15_lon', 'C05_con', 'C05_lon', 'C06_con', 'C06_lon', 'C09_lon', 'D01', 'D03', 'Q01', 'Q02', 'Q09', 'R01', 'E00', 'E01', 'E02', 'E03', 'E04', 'E06', 'E08', 'E09', 'E17', 'E18',
  'f01', 'f04', 'f05', 'f06', 'f07', 'f08', 'f09', 'f10', 'f13', 'f14', 'f15', 'f16', 'f18', 'f20', 'f22', 'w01', 'w02', 'w03', 'w04', 'w05', 'w06'];
for (const t of TEN.filter(t => /^C/.test(t))) TEN.push(t + '_chet');
const KHOI = /^(C\d\d_[a-z]+$|D01|Q02|Q09|E08|E00)/, DOI_ = [.62, .69, .54, .5], TRANG = [1, 1, 1, .6];
let cv, c, S = 1, W = 1600, H = 900, T = 0, hat = [], chu = [], tia = [], xac = [], choi = [], luoi = [], rung = 0, vien = {}, tenAo = '';
const giam = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
function nap(xong, tien) {
  let n = 0; const all = TEN.length;
  TEN.forEach(t => { const im = new Image(); im.onload = im.onerror = () => { n++; tien(n / all); if (n === all) { chuanBi(); xong(); } }; im.src = 'hinh/' + t + '.webp'; A[t] = im; });
}
function to(im, mau, a) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = mau; x.fillRect(0, 0, k.width, k.height); return k; }
function chuanBi() {
  for (const t of TEN) if (/^(C|D|Q|R)/.test(t) && !/_chet/.test(t) && A[t].width) { A[t + '_doi'] = to(A[t], '#9fb08a', .5); if (/^(D|Q|R)/.test(t)) A[t + '_dau'] = to(A[t], '#ffffff', .6); }
  for (const t of TEN) if (KHOI.test(t)) Ca3D.dungKhoi(t, A[t]);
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
  switch (e.loai) {
    case 'moi': if (e.y < L.MAT + 12) dapNuoc(e.x, 90, 2); if (e.y < L.MAT + 12) them(3, e.x, L.MAT, { v: 50, len: 70, g: 260, k: 'giot', r: 4 }); break;
    case 'tha': dapNuoc(e.x, 260, 3); them(12, e.x, L.MAT, { v: 110, len: 150, g: 420, k: 'giot', r: 7 }); break;
    case 'an': them(4, e.x, e.y, { v: 40, r: 5, len: 30 }); break;
    case 'lon': them(16, e.x, e.y, { v: 130, k: 'sao', r: 10, s: .9 }); break;
    case 'de': them(6, e.x, e.y, { v: 50, k: 'sao', r: 6 }); break;
    case 'no': them(8, e.x, e.y, { v: 70, r: 6 }); break;
    case 'hong': them(8, e.x, e.y, { v: 40, k: 'bun', r: 8 }); chu.push({ x: e.x, y: e.y, s: 'Nước đục quá', t: 0, m: '#ffe0c2' }); break;
    case 'thoi': them(9, e.x, e.y - 8, { v: 45, k: 'bun', r: 13, len: 30, s: 1.6 }); break;
    case 'nhat': them(7, e.x, e.y, { v: 110, k: 'sao', r: 7 }); chu.push({ x: e.x, y: e.y - 24, s: '+' + e.gia, t: 0, m: '#ffe27a' }); break;
    case 'vo': them(8, e.x, e.y, { v: 90, k: 'giot', r: 5, g: 200 }); break;
    case 'trung': tia.push({ x: e.x, y: e.y, t: 0, lv: e.lv, a: Math.random() * 6 }); them(4 + e.lv * 3, e.x, e.y, { v: 170 + e.lv * 45, k: 'giot', r: 6 + e.lv }); chu.push({ x: e.x + (Math.random() - .5) * 70, y: e.y - 50, s: '-' + e.st, t: .35, m: '#bff6ff' }); rung = Math.max(rung, 3 + e.lv * 1.6); break;
    case 'chamBau': tia.push({ x: e.x, y: e.y, t: 0, lv: 0, a: 0 }); chu.push({ x: e.x, y: e.y - 100, s: e.n + '/3', t: 0, m: '#fff' }); break;
    case 'nuot': them(12, e.x, e.y, { v: 90, r: 8 }); break;
    case 'san': them(14, e.x, e.y, { v: 100, r: 8 }); break;
    case 'ngoc': if (e.ma === 'f14') them(18, e.x, e.y, { v: 140, k: 'sao', r: 11, s: .9 }); break;
    case 'qua': them(20, e.x, e.y, { v: 170, k: 'sao', r: 11, s: 1 }); chu.push({ x: e.x, y: e.y - 70, s: 'Quà ' + e.gia + ' xu', t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'giuc': them(3, e.x, e.y, { v: 60, k: 'sao', r: 6 }); break;
    case 'quet': choi.push({ x: e.x, y: e.y, t: 0 }); them(14, e.x, e.y + 50, { v: 150, r: 8, s: .9 }); break;
    case 'cuu': them(12, e.x, e.y, { v: 120, k: 'sao', r: 9 }); break;
    case 'duoi': tia.push({ x: e.x, y: e.y, t: 0, lv: 5, a: 0 }); rung = 9; break;
    case 'phut': tia.push({ x: e.x, y: e.y, t: 0, cot: 1 }); rung = 6; break;
    case 'gap': them(4, e.x, e.y, { v: 40, r: 5, len: 30 }); break;
    case 'huc': tia.push({ x: e.x, y: e.y, t: 0, lv: 2, a: 0 }); them(12, e.x, e.y, { v: 160, r: 8 }); rung = 7; break;
    case 'deCa': them(16, e.x, e.y, { v: 110, k: 'sao', r: 9, s: 1 }); chu.push({ x: e.x, y: e.y - 40, s: 'Cá con!', t: 0, m: '#ffe27a' }); break;
    case 'deHop': them(12, e.x, e.y, { v: 90, k: 'sao', r: 9 }); break;
    case 'nhaTien': them(9, e.x, e.y, { v: 90, len: 60, r: 8 }); break;
    case 'luoi': luoi.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0 }); break;
    case 'moHop': them(26, e.x, e.y, { v: 190, k: 'sao', r: 11, s: 1 }); chu.push({ x: e.x, y: e.y - 60, s: { tien: 'Có tiền!', nuoc: 'Nước trong hơn!', an: 'Bữa ăn miễn phí!', ca: 'Có cá con!' }[e.co], t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'hoaRong': them(34, e.x, e.y, { v: 220, k: 'sao', r: 14, s: 1.5 }); them(14, e.x, e.y, { v: 130, r: 13, s: 1.2 }); tia.push({ cot: 1, x: e.x, y: Math.max(L.MAT + 60, e.y - 40), t: 0 }); chu.push({ x: e.x, y: e.y - 90, s: 'Cá chép hoá rồng!', t: 0, m: '#ffe27a', lau: 1 }); break;
    case 'thuoc': for (let i = 0; i < 26; i++) them(1, W * (.08 + i * .031), L.MAT + 30 + Math.random() * 300, { v: 50, len: -60, k: e.ma === 'tien' ? 'sao' : undefined, r: 11, s: 1.6 }); break;
    case 'robotRoi': them(30, e.x, e.y, { v: 230, k: 'sao', r: 13, s: 1.1 }); chu.push({ x: e.x, y: e.y - 60, s: 'Rơi hết cá rồi!', t: 0, m: '#ffe27a', lau: 1 }); rung = 12; break;
    case 'hat': them(5, e.x, e.y - 40, { v: 70, len: 90 }); break;
    case 'chetDoi': xac.push({ im: ANHCA(e.ca), x: e.x, y: e.y, co: L.CA[e.ca.loai].co[e.ca.co], h: e.ca.huong, t: 0 }); chu.push({ x: e.x, y: e.y - 30, s: e.ten + ' chết đói', t: 0, m: '#ffd9c9', lau: 1 }); them(8, e.x, e.y, { v: 60 }); break;
    case 'vao': dapNuoc(e.x, e.ma === 'R01' ? 420 : 200, 5); if (e.ma === 'Q01' || e.ma === 'R01') them(16, e.x, L.MAT, { v: 150, len: 170, g: 420, k: 'giot', r: 8 }); break;
  }
}
const anhAn = g => L.AN.moi[g.anLv.moi].anh;
const ANHCA = (f) => f.loai + '_' + (f.loai === 'C00' ? L.CO[f.co] : f.co === 2 ? 'lon' : 'con');

function nenTroi() {
  const b = A.b01, tl = Math.max(W / 1600, 1);             // iPad: cắt hai bên; điện thoại dài: kéo ngang nhẹ
  if (tl > 1) c.drawImage(b, 0, 0, b.width, b.height, 0, 0, W, H); else c.drawImage(b, (1600 - W) / 2 / 1600 * b.width, 0, W / 1600 * b.width, b.height, 0, 0, W, H);
  const x = W > 1600 ? 1741 / 1920 * W : 1451 - (1600 - W) / 2, w = 200; c.drawImage(A.b02, x - w / 2, 662, w, w * A.b02.height / A.b02.width);   // chum sành nằm nghiêng dưới đáy
}
/* mặt nước: một hàng cột nước nối nhau, chỗ nào bị đập thì gợn lên rồi lan ra hai bên. mua, bao làm sóng to hơn */
const COT = 10; let song = new Float32Array(260), vanToc = new Float32Array(260), sMua = 0, sBao = 0, duSong = 0;
const dapNuoc = (x, luc, rong) => { if (giam) return; const i0 = Math.round(x / COT); for (let j = -3 * rong; j <= 3 * rong; j++) { const i = i0 + j; if (i >= 0 && i < song.length) vanToc[i] += luc * Math.exp(-j * j / (rong * rong)); } };
const nuoc = x => { const q = Math.max(0, Math.min(song.length - 2, x / COT)), i = Math.floor(q), k = q - i; return L.MAT + Math.sin(x * .013 + T * 1.6) * (3.5 + 3 * sMua + 4 * sBao) + Math.sin(x * .031 - T * 2.4) * (2.4 * sMua + 3.5 * sBao) + song[i] * (1 - k) + song[i + 1] * k; };
const vienNuoc = (dy, buoc) => { for (let x = -20; x <= W + 30; x += buoc || 12) c.lineTo(x, nuoc(x) + dy); };
function vungNuoc(tren) { c.beginPath(); vienNuoc(0); const y = tren ? -20 : H + 20; c.lineTo(W + 30, y); c.lineTo(-20, y); c.closePath(); c.fill(); }   // tô phần trên hoặc phần dưới mặt nước
function buocSong(dt) {
  duSong = Math.min(.06, duSong + dt); const n = song.length, h = 1 / 60;
  while (duSong >= h) { duSong -= h; for (let i = 0; i < n; i++) vanToc[i] = (vanToc[i] + (900 * ((song[i - 1] || 0) + (song[i + 1] || 0) - 2 * song[i]) - 16 * song[i]) * h) * .965; for (let i = 0; i < n; i++) song[i] = Math.max(-16, Math.min(16, song[i] + vanToc[i] * h)); }
}
function veMatNuoc() {                                   // co giãn nền theo sóng, để cả mặt ao nhấp nhô chứ không chỉ có cái vạch
  const b = A.b01, M = L.MAT, r = W > 1600 ? b.width / W : b.width / 1600, x0 = W > 1600 ? 0 : (1600 - W) / 2, q = b.height / H, tren = 34, duoi = 120, w = 12;
  for (let x = 0; x < W; x += w) { const y = nuoc(x + w / 2), sx = (x + x0) * r, sw = Math.min(w * r + 1, b.width - sx); if (sw <= 0) break; c.drawImage(b, sx, (M - tren) * q, sw, tren * q, x, M - tren, w + 1, y - M + tren); c.drawImage(b, sx, M * q, sw, duoi * q, x, y, w + 1, M + duoi - y); }
}
function veMep(dt) {                                     // mép nước: dải sáng loang xuống, vạch bọt, ánh nước lấp lánh phía xa
  const g = c.createLinearGradient(0, L.MAT - 6, 0, L.MAT + 40); g.addColorStop(0, `rgba(226,255,248,${.3 + .12 * sMua})`); g.addColorStop(1, 'rgba(226,255,248,0)'); c.fillStyle = g; c.beginPath(); vienNuoc(0); for (let x = W + 30; x >= -20; x -= 24) c.lineTo(x, nuoc(x) + 34 + Math.sin(x * .021 - T * 1.9) * 7); c.closePath(); c.fill();
  c.lineCap = 'round'; c.strokeStyle = `rgba(232,255,250,${.22 + .1 * sMua})`; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = (i * 173 + Math.sin(T * .5 + i) * 26) % W, y = 291 + (i * 7) % 20, w = (16 + (i * 11) % 26) * (.5 + .5 * Math.sin(T * 1.7 + i * 2.1)); if (w > 5) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 2.5 + 2 * sMua, x + w, y); c.stroke(); } }
  c.strokeStyle = 'rgba(240,255,251,.85)'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); vienNuoc(0, 8); c.stroke();
}
/* bảng gỗ mang tên chủ ao, cắm trên bờ */
function veBien() {
  let co = 32; c.font = `800 ${co}px Baloo, sans-serif`; const w = Math.max(190, c.measureText(tenAo).width + 48), x = W / 2, y = 232;
  c.fillStyle = '#5b3517'; vuong(x - w * .34 - 7, y + 40, 14, 62, 4); vuong(x + w * .34 - 7, y + 40, 14, 62, 4);
  vuong(x - w / 2 - 6, y - 6, w + 12, 66, 14); c.fillStyle = '#c08a4c'; vuong(x - w / 2, y, w, 54, 10);
  c.strokeStyle = 'rgba(91,53,23,.35)'; c.lineWidth = 3; for (const d of [16, 38]) { c.beginPath(); c.moveTo(x - w / 2 + 12, y + d); c.lineTo(x + w / 2 - 12, y + d + 2); c.stroke(); }
  chuVe(tenAo, x, y + 39, co, '#fff4d8');
}
function cuong(ben, dt) {
  const im = A.b03, w = im.width, h = im.height, sx = ben ? w * .72 : 0, sw = w * .28, dx = ben ? W - 1600 * .28 - 75 : 0, n = 12, y0 = 212, dy0 = 195;
  const s0 = (y0 - dy0) / H * h, vung = h - s0; c.save();
  for (let i = 0; i < n; i++) { const u = i / n, lech = Math.sin(T * .8 + u * 2.6 + ben) * 7 * Math.sin(u * PI); c.globalAlpha = i === 0 ? .85 : 1;
    const hh = vung / n, y = y0 + u * (vung / h * H); if (y > H) break; c.drawImage(im, sx, s0 + i * hh, sw, Math.min(hh + 1, h - s0 - i * hh), dx + lech, y, 1600 * .28, hh / h * H + 1); }
  c.restore();
}
function ve(g, dt) {
  T += dt; rung = Math.max(0, rung - dt * 28);
  c.setTransform(S, 0, 0, S, 0, 0); if (rung > 0 && !giam) c.translate((Math.random() - .5) * rung, (Math.random() - .5) * rung);
  nenTroi();
  const troi = L.troiGio(g), dem = mem('dem', +troi.dem, .9, dt), mua = mem('mua', +troi.mua, .6, dt), nang = mem('nang', +troi.nang, .9, dt); sMua = mua; sBao = mem('bao', troi.mua && g.m.xiet ? 1 : 0, .6, dt); buocSong(dt); veMatNuoc(); if (nang > .01) veNang(nang);
  if (tenAo) veBien();
  // tia nắng lay động
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = W * (.2 + i * .15) + Math.sin(T * .25 + i * 2) * 50, a = (.035 + .025 * Math.sin(T * .6 + i * 1.7)) * (.5 + nang) * g.trong / 100; c.fillStyle = `rgba(220,255,190,${a})`; c.beginPath(); c.moveTo(x, L.MAT); c.lineTo(x + 70, L.MAT); c.lineTo(x + 260, 790); c.lineTo(x + 90, 790); c.fill(); }
  c.restore();
  // cống
  const mo = g.congMo > 0; c.save(); c.translate(g.congX, g.congY); c.scale(-1, 1); c.drawImage(A.b05, -118, -92, 236, 236 * A.b05.height / A.b05.width); c.restore();
  if (mo && Math.random() < .5) them(1, g.congX + 60, g.congY + 10, { v: 120, r: 9, s: 1 });
  if (g.cong > 0) vongCho(g.congX, g.congY - 6, 34, 1 - g.cong / 50, '#8fe6dc');
  else if (g.m.kep && !g.quai.some(k => k.loai === 'Q02' && k.tt === 'met')) chuVe('Cống kẹt', g.congX, g.congY + 60, 28, '#ffd9c9');
  else { const p = .5 + .5 * Math.sin(T * 4), can = g.trong < 60 || g.quai.some(k => k.loai === 'Q02' && k.tt === 'met'); c.strokeStyle = can ? `rgba(255,226,122,${.5 + p * .5})` : 'rgba(255,244,216,.5)'; c.lineWidth = can ? 7 : 3; c.beginPath(); c.arc(g.congX, g.congY - 6, can ? 98 + p * 8 : 96, 0, 7); c.stroke(); }

  for (const b of g.ban) if (b.loai !== 'E17' && b.loai !== 'E02') veBan(b, dt);
  cuong(0, dt); cuong(1, dt);
  for (const b of g.ban) if (b.loai === 'E17' || b.loai === 'E02') veBan(b, dt);
  for (const e of g.trung) { const p = e.t / 7, s = 50 + p * 12, l = p > .7 ? Math.sin(T * 26) * .14 : e.lac ? Math.sin(T * 40) * .25 : Math.sin(T * 2 + e.id) * .05; if (e.nhanh) { c.fillStyle = 'rgba(180,255,190,.28)'; c.beginPath(); c.arc(e.x, e.y, s * .72, 0, 7); c.fill(); } tinh(A.f10, e.x, e.y, s, 1, l); }
  for (const q of g.cam) { const im = A[L.AN.moi[q.lv].anh]; const thiu = q.day > 5; if (thiu) c.globalAlpha = .55 + .2 * Math.sin(T * 9); tinh(im, q.x, q.y - 8, 56, 1, Math.sin(q.t * 2 + q.id) * .4); c.globalAlpha = 1; }

  // cá chết đói: lật ngửa bụng, mắt chữ X, nổi dần lên mặt nước rồi mờ đi
  for (let i = xac.length - 1; i >= 0; i--) { const q = xac[i]; q.t += dt; if (q.t > 7) { xac.splice(i, 1); continue; }
    if (q.t > .5) q.y = Math.max(L.MAT + 16, q.y - 85 * dt); c.globalAlpha = Math.min(1, (7 - q.t) / 2); const lat = Math.cos(Math.min(1, q.t / .5) * PI);
    tinh(A[q.im + (lat > 0 ? '_doi' : '_chet')], q.x, q.y + Math.sin(T * 2 + q.x) * 3, q.co, q.h, Math.sin(T * 1.3 + q.x) * .08, 1, Math.max(.06, Math.abs(lat))); c.globalAlpha = 1; }
  // cá: con ở xa vẽ trước, nhỏ và mờ hơn; con ở gần vẽ sau
  const dan = [], kieuKhoi = Ca3D.co('C00_lon');
  for (const f of g.ca) {
    const k = L.CA[f.loai], co = mem('c' + f.id, k.co[f.co], 5, dt), y = f.y + Math.sin(T * 1.7 + f.id) * 4, d = dang(f.id, f, dt, co * (1 + f.lo * .25), y - f.y);
    d.sau = mem('s' + f.id, f.doi > L.DOI ? 1 : .5 + .5 * Math.sin(f.id * 2.4 + T * .11), 1.5, dt);   // cá đói bơi ra gần cho dễ thấy
    d.co *= .86 + .22 * d.sau; d.ten = ANHCA(f); d.f = f; d.nhai = f.nhai ? Math.sin(f.nhai * 28) : 0; d.xa = (1 - d.sau) * .26; d.sac = f.doi > L.DOI ? DOI_ : null; dan.push(d);
    if (dt > 0 && (f.loai === 'C09' || f.loai === 'C00' && f.co === 2 && f.tuoi > L.HOA_RONG - 45) && Math.random() < dt * 2.2) them(1, f.x + (Math.random() - .5) * 130, y + (Math.random() - .5) * 90, { v: 14, len: 26, k: 'sao', r: 6, s: .9 });   // cá rồng, và cá vàng sắp hoá rồng, có ánh vàng lấp lánh
  }
  dan.sort((a, b) => a.sau - b.sau);
  for (const d of dan) bong(d.x, d.y, d.co * .8);
  for (const k of g.quai) if (k.tt !== 'di') bong(k.x, k.y, k.loai === 'Q02' || k.loai === 'R01' ? 330 : 200);
  if (kieuKhoi) {
    Ca3D.moKhung(W, H, cv.width, cv.height, T);
    const o = c.getTransform(), trong = g.trong / 100;
    for (const b of g.ban) if (KHOI.test(b.loai)) { const q = vien['v' + b.id] || (vien['v' + b.id] = { x: b.x, y: b.y }), s = dt > 0 ? 1 / dt : 0, me = b.loai === 'E00'; const d = Object.assign(dang(b.id, { x: b.x, y: b.y, vx: (b.x - q.x) * s, vy: (b.y - q.y) * s, huong: b.huong }, dt, me ? 225 : 150), { trong }); q.x = b.x; q.y = b.y; if (me && b.lam > 0) d.nhai = Math.sin(b.lam * 20); Ca3D.ve(b.loai, d); }
    for (const d of dan) { d.trong = trong; Ca3D.ve(d.ten, d); }
    for (const k of g.quai) if (KHOI.test(k.loai)) { const giat = k.dau > 0 ? (Math.random() - .5) * 10 : 0, d = dang(k.id, k, dt, { D01: 250, Q09: 250, Q02: 380 }[k.loai]); d.x += giat; d.trong = trong; d.nhai = k.hut ? 1.6 : k.nhai ? 1 : 0; d.bien *= k.tt === 'met' ? .5 : 1; d.sac = k.dau > .16 ? TRANG : null; Ca3D.ve(k.loai, d); }
    c.setTransform(1, 0, 0, 1, o.e, o.f); c.drawImage(Ca3D.canvas, 0, 0); c.setTransform(o);
  } else for (const d of dan) { const h = mem('h' + d.f.id, d.f.huong, 15, dt), hh = Math.abs(h) < .42 ? (h < 0 ? -.42 : .42) : h; uon(A[d.ten + (d.sac ? '_doi' : '')], d.x, d.y, d.co, hh, d.pha, d.bien, d.chui * .6 * (hh > 0 ? 1 : -1), d.nhai); }
  for (const { f, y, co } of dan) if (f.doi > L.DOI) {
    const con = Math.max(0, L.conSong(f, g)), gap = con < 8, bx = f.x + 10, by = y - co * .48; bongNoi(bx, by, f.loai === 'C15' && f.co === 2 ? A.C00_bot : A[anhAn(g)], gap);
    vongCho(bx, by - 22, 29, con / L.HAN[L.CO[f.co]], gap ? '#e8543a' : '#ffb84a'); chuVe(Math.ceil(con) + '', bx + 46, by - 10, gap ? 40 : 32, gap ? '#ff9a80' : '#ffe27a');
  }
  for (const k of g.quai) veKhach(g, k, dt);
  if (dem > .01) veDem(dem);
  for (const h of g.hop) { const p = .5 + .5 * Math.sin(T * 4 + h.id), y = h.y + Math.sin(T * 1.6 + h.id) * 8; c.fillStyle = `rgba(255,226,122,${.18 + p * .16})`; c.beginPath(); c.arc(h.x, y, 62 + p * 7, 0, 7); c.fill(); tinh(A.f16, h.x, y, 92, 1, Math.sin(T * 2.4 + h.id) * .09); }
  for (const b of g.bot) { const s = 74 + Math.sin(T * 4 + b.id) * 3, sap = b.noi > 5.5; if (sap) c.globalAlpha = .55 + .45 * Math.sin(T * 16); tinh(A[b.anh], b.x, b.y, 48, 1, Math.sin(T * 1.5 + b.id) * .2); tinh(A.bot, b.x, b.y, s); c.globalAlpha = 1; }

  for (let i = luoi.length - 1; i >= 0; i--) { const q = luoi[i]; q.t += dt; const p = q.t / .32; if (p > 1) { luoi.splice(i, 1); continue; } const k = Math.sin(p * PI), x = q.x + (q.x2 > q.x ? 38 : -38), y = q.y - 8; c.strokeStyle = '#e8717c'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (q.x2 - x) * k, y + (q.y2 - y) * k); c.stroke(); c.fillStyle = '#f0929b'; c.beginPath(); c.arc(x + (q.x2 - x) * k, y + (q.y2 - y) * k, 13, 0, 7); c.fill(); }
  // tia nước
  for (let i = tia.length - 1; i >= 0; i--) { const t = tia[i]; t.t += dt;
    if (t.cot) { const p = t.t / .9; if (p > 1) { tia.splice(i, 1); continue; } const gr = c.createLinearGradient(0, t.y, 0, 480); gr.addColorStop(0, `rgba(200,250,255,${.75 * (1 - p)})`); gr.addColorStop(1, 'rgba(200,250,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(t.x - 34, t.y - 40); c.lineTo(t.x + 34, t.y - 40); c.lineTo(t.x + 190, 480); c.lineTo(t.x - 190, 480); c.fill(); if (Math.random() < .7) them(2, t.x, t.y - 60, { v: 160, len: 300, r: 9, s: .8 }); continue; }
    const p = t.t / .3; if (p > 1) { tia.splice(i, 1); continue; } c.globalAlpha = 1 - p * p; tinh(A['w0' + (t.lv + 1)], t.x, t.y, (120 + t.lv * 26) * (.55 + p * .7), 1, t.a + p * .6); c.globalAlpha = 1; }
  veHat(dt);
  // nước đục phủ lên phần dưới nước
  const duc = mem('duc', Math.max(0, 1 - g.trong / 85), 2, dt);
  if (duc > .01) { const gr = c.createLinearGradient(0, L.MAT, 0, H); gr.addColorStop(0, `rgba(122,112,48,${duc * .38})`); gr.addColorStop(1, `rgba(92,74,30,${duc * .72})`); c.fillStyle = gr; vungNuoc(); }
  // chổi quét qua lại, kéo theo một vệt nước trong
  for (let i = choi.length - 1; i >= 0; i--) { const q = choi[i]; q.t += dt; const p = q.t / .5; if (p > 1) { choi.splice(i, 1); continue; }
    c.globalAlpha = (1 - p) * .5; c.strokeStyle = '#d8fff4'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.arc(q.x, q.y - 60, 130, PI * .75, PI * (.75 - .5 * p), true); c.stroke();
    c.globalAlpha = Math.min(1, (1 - p) * 4); tinh(A.f15, q.x + Math.cos(p * PI) * -90, q.y - 40, 190, 1, Math.cos(p * PI) * .5); c.globalAlpha = 1; }
  // mép nước
  veMep(dt);
  if (mua > .01) veMua(sBao, mua);
  if (g.bao) veBao(g);
  for (let i = chu.length - 1; i >= 0; i--) { const q = chu[i]; q.t += dt; const d = q.lau ? 2.4 : 1.1; if (q.t > d) { chu.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (d - q.t) * 3); chuVe(q.s, Math.max(180, Math.min(W - 180, q.x)), q.y - q.t * 46, 34, q.m); c.globalAlpha = 1; }
}
/* trời nắng: mặt trời toả sáng, cả bờ ao ấm lên */
function veNang(a) {
  const x = W * .47, y = 178, g = c.createRadialGradient(x, y, 20, x, y, 460); g.addColorStop(0, `rgba(255,236,150,${.75 * a})`); g.addColorStop(.25, `rgba(255,214,110,${.3 * a})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, L.MAT);
  c.strokeStyle = `rgba(255,226,122,${.8 * a})`; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 10; i++) { const k = i * PI / 5 + T * .15, d = 48 + Math.sin(T * 2 + i) * 4; c.moveTo(x + Math.cos(k) * d, y + Math.sin(k) * d); c.lineTo(x + Math.cos(k) * (d + 16), y + Math.sin(k) * (d + 16)); } c.stroke();
  c.fillStyle = `rgba(255,232,130,${a})`; c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill();
}
/* trời tối: phủ màu đêm, trăng lên, vài con đom đóm bay trên bờ */
function veDem(a) {
  c.fillStyle = `rgba(10,18,58,${.48 * a})`; c.fillRect(-20, -20, W + 40, H + 40); const x = W * .47, y = 178;
  c.fillStyle = `rgba(255,246,207,${.16 * a})`; c.beginPath(); c.arc(x, y, 58, 0, 7); c.fill(); c.fillStyle = `rgba(255,246,207,${a})`; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); c.fillStyle = `rgba(222,208,160,${.7 * a})`; for (const [p, q, r] of [[-10, -8, 7], [12, 4, 5], [-4, 14, 4]]) { c.beginPath(); c.arc(x + p, y + q, r, 0, 7); c.fill(); }
  for (let i = 0; i < 14; i++) { const x = (i * 173 + Math.sin(T * .4 + i) * 60) % W, y = 190 + (i * 47) % 110 + Math.sin(T * .7 + i * 2) * 16, s = a * Math.max(0, Math.sin(T * 1.6 + i * 1.9)); c.fillStyle = `rgba(230,255,140,${s * .25})`; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.fillStyle = `rgba(240,255,170,${s})`; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
}
/* trời mưa: mây xám kéo tới, ba lớp hạt xa gần, giọt chạm mặt nước thì bắn tia và loang vòng */
const may1 = (w, h, ve) => { const o = document.createElement('canvas'); o.width = w; o.height = h; ve(o.getContext('2d')); return o; };
const HAT = may1(8, 128, o => { const g = o.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(226,240,250,0)'); g.addColorStop(.75, 'rgba(232,244,252,.6)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); o.fillStyle = g; o.beginPath(); o.moveTo(4, 0); o.lineTo(6.4, 122); o.arc(4, 124, 2.6, 0, PI); o.lineTo(1.6, 122); o.fill(); });
const MAY = may1(640, 260, o => { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt(i / 34), x = 320 + Math.cos(a) * d * 205, y = 125 + Math.sin(a) * d * 48, r = 58 + (i * 37) % 34, s = y < 120 ? '128,143,158' : '88,103,121', g = o.createRadialGradient(x, y - 8, 4, x, y, r); g.addColorStop(0, `rgba(${s},.34)`); g.addColorStop(.6, `rgba(${s},.16)`); g.addColorStop(1, `rgba(${s},0)`); o.fillStyle = g; o.fillRect(x - r, y - r - 8, r * 2, r * 2 + 8); } });
const LOP = [[120, 30, 3, 560, .5], [80, 66, 4.6, 880, .75], [26, 120, 7, 1300, .62]], giotCu = [];   // mỗi lớp: số hạt, dài, rộng, tốc độ, độ đậm
const ngau = (i, n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
function veMua(bao, a) {
  const M = L.MAT, k = .09 + .25 * bao + Math.sin(T * .35) * .035, dem = vien.dem || 0;
  let g = c.createLinearGradient(0, 0, 0, M); g.addColorStop(0, `rgba(58,74,94,${.62 * a})`); g.addColorStop(1, `rgba(96,114,128,${.26 * a})`); c.fillStyle = g; vungNuoc(1);
  g = c.createLinearGradient(0, M, 0, H); g.addColorStop(0, `rgba(48,72,88,${.24 * a})`); g.addColorStop(1, `rgba(30,50,66,${.12 * a})`); c.fillStyle = g; vungNuoc();
  for (let i = 0; i < 7; i++) { const r = 620 + i % 3 * 130, x = (i * 330 + T * (9 + i % 3 * 5)) % (W + r) - r; c.globalAlpha = a * (1 - .45 * dem); c.drawImage(MAY, x, -110 + (i * 53) % 60, r, r * .4); }
  g = c.createLinearGradient(0, M - 90, 0, M - 20); g.addColorStop(0, 'rgba(206,222,230,0)'); g.addColorStop(.7, 'rgba(206,222,230,.26)'); g.addColorStop(1, 'rgba(206,222,230,.06)'); c.globalAlpha = a * (1 - .5 * dem); c.fillStyle = g; c.fillRect(-20, M - 90, W + 40, 70);   // hơi nước là là trên mặt ao
  LOP.forEach(([so, dai, rong, v, dam], l) => {
    const n = Math.round(so * (1 + .4 * bao) * W / 1600), vong = [];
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
function chuVe(s, x, y, co, m) { c.font = `800 ${co}px Baloo, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = 'rgba(74,42,18,.9)'; c.strokeText(s, x, y); c.fillStyle = m || '#fff'; c.fillText(s, x, y); }
function bongNoi(x, y, im, gap) { const n = gap ? Math.sin(T * 12) * 4 : 0; c.fillStyle = gap ? 'rgba(255,214,190,.95)' : 'rgba(255,250,235,.92)'; c.beginPath(); c.arc(x, y - 22 + n, 25, 0, 7); c.fill(); c.beginPath(); c.arc(x - 12, y + 6 + n, 6, 0, 7); c.fill(); tinh(im, x, y - 22 + n, 38); }
function vongCho(x, y, r, p, m) { c.lineWidth = 11; c.strokeStyle = 'rgba(40,24,10,.6)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.strokeStyle = m; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + p * PI * 2); c.stroke(); }
function veBan(b, dt) {
  const h = mem('b' + b.id, b.huong, 8, dt), lam = b.lam > 0;
  if (b.loai === 'E03') tinh(A.E03, b.x, b.y - 38, 118, 1, 0, 1 + Math.sin(T * 2) * .02, 1 + Math.sin(T * 2 + 1) * .04);
  else if (b.loai === 'E01') uon(A.E01, b.x, b.y - 46 - (lam ? 22 : 0), 136, h, T * 6, .03, lam ? -.25 : 0);
  else if (b.loai === 'E18') tinh(A.E18, b.x, b.y - 38, 122, h || 1, 0, lam ? 1.12 : 1, lam ? .88 : 1 + Math.sin(T * 2.2) * .03);
  else if (b.loai === 'E04') uon(A.E04, b.x, b.y - 44 - (lam ? 12 : 0), 126, h, T * 5, .02, lam ? .18 : 0);
  else if (b.loai === 'E06') tinh(A.E06, b.x, b.y + nuoc(b.x) - L.MAT, 132, h || 1, lam ? .3 * h : (nuoc(b.x + 40) - nuoc(b.x - 40)) / 90);
  else if (b.loai === 'E08') Ca3D.co('E08') || uon(A.E08, b.x, b.y, 140, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 7, .08, Math.sin(T * 2) * .12);
  else if (b.loai === 'E00') Ca3D.co('E00') || uon(A.E00, b.x, b.y, 225, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 5, .07, 0, lam ? 1 : 0);
  else if (b.loai === 'E02') tinh(A.E02, b.x, b.y + Math.sin(T * .8 + .9) * 3, 118, b.huong || 1, 0, lam ? 1.06 : 1, lam ? .94 : 1 + Math.sin(T * 2.4) * .025);
  else if (b.loai === 'E09') tinh(A.E09, b.x, b.y - 34, 165, h || 1, Math.sin(T * 5) * .04, lam ? 1.12 : 1);
  else tinh(A.E17, b.x + (b.ben ? 14 : -14), b.y, 112, b.ben ? -1 : 1, b.di ? 0 : (b.ben ? 1 : -1) * 1.25, 1 + Math.sin(T * 3) * .03, 1);
  if (b.loai === 'E03' && Math.random() < .06) them(1, b.x + 40, b.y - 50, { v: 20, len: 50, r: 7, s: 1.4 });
}
function veKhach(g, k, dt) {
  const met = k.tt === 'met', im = A[k.loai + (k.dau > .16 ? '_dau' : '')], h = mem('khach' + k.id, k.huong, 7, dt), giat = k.dau > 0 ? (Math.random() - .5) * 10 : 0;
  if (k.loai === 'Q01') { const s = 190; tinh(im, k.x + giat, k.y, s, h > 0 ? 1 : -1, met ? Math.sin(T * 3) * .22 : Math.sin(T * 4) * .07); }
  else if (k.loai === 'R01') {                         // rô-bốt: lắc lư, lúc tẩu thoát thì phụt bọt đẩy lên
    const hh = Math.abs(h) < .35 ? (h < 0 ? -.35 : .35) : h; tinh(im, k.x + giat, k.y + Math.sin(T * 2.2) * 7, 570, hh, (k.choang > 0 ? Math.sin(T * 16) * .1 : Math.sin(T * 1.7) * .05) * Math.sign(h), 1, 1 + Math.sin(T * 5) * .012);
    if (k.tau || k.tt === 'di') them(2, k.x + (Math.random() - .5) * 150, k.y + 130, { v: 90, len: -160, r: 12, s: .9 });
    if (k.choang > 0) for (let i = 0; i < 4; i++) { const a = T * 4 + i * 1.6; sao(k.x + Math.cos(a) * 110, k.y - 165 + Math.sin(a) * 20, 15, '#ffe27a'); }
  }
  else if (k.loai === 'D03') tinh(im, k.x + giat, k.y, 215, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, Math.sin(T * 6) * .1, 1 + Math.sin(T * 9) * .05, 1 - Math.sin(T * 9) * .05);
  else if (k.loai === 'D01' || k.loai === 'Q09') Ca3D.co(k.loai) || uon(im, k.x + giat, k.y, 250, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (8 + Math.abs(k.vx) * .03), .07, k.vy * .002 * Math.sign(h));
  else { Ca3D.co(k.loai) || uon(im, k.x + giat, k.y, 380, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (met ? 2 : 4), .045, met ? Math.sin(T * 2) * .05 : 0, k.hut ? 1 : k.nhai ? .8 : 0);
    if (k.hut && k.tt !== 'met') { c.strokeStyle = 'rgba(235,255,250,.5)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const p = (T * 1.4 + i / 4) % 1; c.globalAlpha = p; c.beginPath(); c.arc(k.x + k.huong * 90, k.y, 40 + (1 - p) * 330, k.huong > 0 ? -.6 : PI - .6, k.huong > 0 ? .6 : PI + .6); c.stroke(); } c.globalAlpha = 1; } }
  if (k.tt === 'di') return;
  const y = Math.max(k.loai === 'R01' ? 210 : -999, k.y - (k.loai === 'R01' ? 222 : k.loai === 'Q02' ? 150 : k.loai === 'D01' ? 88 : 122)), w = k.loai === 'R01' ? 290 : 130;
  if (!met && !L.duoiNuoc(k)) return;                  // chưa chạm nước thì chưa hiện thanh máu, chưa bắn được
  if (!met) { c.fillStyle = '#4a2a12'; vuong(k.x - w / 2 - 5, y - 5, w + 10, 24, 12); c.fillStyle = '#fff4d8'; vuong(k.x - w / 2, y, w, 14, 7); c.fillStyle = '#e8543a'; vuong(k.x - w / 2, y, Math.max(8, w * k.mau / k.max), 14, 7); }
  else { const p = .5 + .5 * Math.sin(T * 7); if (k.loai === 'Q01') { c.strokeStyle = `rgba(255,226,122,${.6 + p * .4})`; c.lineWidth = 8; c.beginPath(); c.arc(k.x, k.y, 108 + p * 12, 0, 7); c.stroke(); chuVe('Chạm ' + (3 - k.cham), k.x, y, 40, '#ffe27a'); } else { chuVe(Math.abs(k.x - g.congX) < 270 ? 'Mở cống!' : 'Rải cám về phía cống', k.x, y, 38, '#ffe27a'); } for (let i = 0; i < 3; i++) { const a = T * 3 + i * 2.1; sao(k.x + Math.cos(a) * 62, k.y - (k.loai === 'Q02' ? 100 : 78) + Math.sin(a) * 14, 11, '#ffe27a'); } }
  if (k.tau) chuVe('Bắn mau, nó chạy kìa!', k.x, y - 86, 38, '#ffe27a');
  k.bung.forEach((m, i) => { const x = k.x + (i - (k.bung.length - 1) / 2) * 66, yy = y - (met ? 74 : 46); c.fillStyle = 'rgba(255,250,235,.95)'; c.beginPath(); c.arc(x, yy, 28, 0, 7); c.fill(); tinh(A[ANHCA(m.ca)], x, yy, 48); vongCho(x, yy, 29, Math.min(1, Math.max(0, m.t / L.CUU)), '#ff8a5c'); });
}
function veBao(g) {
  const b = g.bao, p = .5 + .5 * Math.sin(T * 9), x = W / 2, y = 400;   // cùng một chỗ, cùng một dấu cho mọi quái, để không đoán trước được
  c.fillStyle = `rgba(200,54,31,${.75 + p * .25})`; c.beginPath(); c.arc(x, y, 62 + p * 6, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff4d8'; c.stroke(); chuVe('!', x, y + 32, 92, '#fff4d8'); chuVe(Math.ceil(b.t) + '', x + 52, y + 58, 44, '#ffe27a');
}
function vuong(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
function sao(x, y, r, m) { c.fillStyle = m; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * .38 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); }
function veHat(dt) {
  for (let i = hat.length - 1; i >= 0; i--) { const p = hat[i]; p.t += dt; if (p.t > p.s) { hat.splice(i, 1); continue; } p.vy += p.g * dt; if (!p.g) { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; if (p.k === 'bot') p.vy -= 60 * dt; } p.x += p.vx * dt; p.y += p.vy * dt;
    c.globalAlpha = Math.min(1, (1 - p.t / p.s) * 2); if (p.k === 'bot') c.drawImage(A.bot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); else if (p.k === 'sao') sao(p.x, p.y, p.r, '#ffe27a'); else { c.fillStyle = p.k === 'bun' ? 'rgba(104,82,36,.6)' : 'rgba(215,248,250,.9)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
window.Ve = { datTen(t) { tenAo = t; }, nap, datCo, ve, suKien, xoaHet() { hat = []; chu = []; tia = []; xac = []; choi = []; luoi = []; vien = {}; rung = 0; } };
})();
