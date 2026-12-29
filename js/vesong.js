/* Ao Nhà - phần vẽ Cuộc Chiến Cửa Sông: bờ đê, biển lên xuống, xoáy nước, lỗ hổng, lồng tre, quái và bạn mới. Mượn cọ của ve.js qua Ve.gan().
   Hình cửa sông chỉ tải khi mở bảng màn cửa sông (Ve.napSong), nên người chơi ao nhà không phải tải thêm gì */
(function () {
'use strict';
const L = window.Luat, SG = L.song, PI = Math.PI; if (!SG || !window.Ve || !Ve.gan) return;
Ve.gan(K => {
const { A, tinh, uon, mem, them, chuVe, vongCho, vuong, thanhMau, sao, bong, bongNoi, dapNuoc, nuoc, coVe, hinhCa, hinh, NHO, gocPhang, vePhang, tamPhang } = K;
const TEN = 'b20 Q06b Q06c E12 E12b E12c E05 E05b E05c E13 E13b E15 E15b E15c Q11 Q11b D06 D06b E16b E16c E22 E22b E14b E21 E11 E11b E11c E11d E23 E23b E25 E25b E25c E25d E25e E10 E10b E24 E24b Q03b Q12 Q12b Q13 Q13b Q14 Q14b Q15 C16b f30 f31 de1 de2 de3 f33 f35 f36 f38 f39 f40 f42 t03 t04 t05'.split(' ');
const LO = [0, 'de1', 'de2', 'de3'], THUOC = { dom: 't03', hat: 't04', ngu: 't05' };
/* mặt của từng con ở bảng màn, vòng tim, bảng chọn bạn */
const MAT = { coDai: 'Q06b', ghe: 'E12', gongVo: 'E05b', caNgua: 'E13', caNoc: 'E15', luong: 'Q11', raiCa: 'D06', hau: 'E16b', tomTich: 'E22', saoBien: 'E14b', sua: 'E21', muc: 'E11', duoi: 'E23', bot: 'E25', caCuong: 'E10', oc: 'E24', dua: 'Q03b', vuaRong: 'Q12', bua: 'Q14', duoiDai: 'Q15', daiCa: 'Q13' };
const CAO = { coDai: 165, ghe: 140, gongVo: 165, caNgua: 140, caNoc: 175, luong: 285, raiCa: 150, hau: 170, tomTich: 140, saoBien: 105, sua: 185, muc: 160, duoi: 125, bot: 300, caCuong: 225, oc: 135, dua: 215, vuaRong: 290, bua: 165, duoiDai: 175, daiCa: 240 }; for (const k in CAO) CAO[k] *= NHO;
/* con nào có hình để xoay người (js/gocsong.js), và những dáng đủ giống dáng đứng để xoay được */
const GS = window.GOC_SONG || {}, GOCQ = Object.assign({}, MAT, { gongVo: 'E05' }), XOAY_DUOC = /^(D06b|E13b|E15b|E23b|E24b|Q13b|E10b|E11d|E12c|E22b|E25b|E25e|Q11b|Q12b|Q14b)$/, DUA = GS.Q03b || [0, 1, 0, 1]; CAO.dua *= DUA[3];
const ANHBAN = { C16b: 'C16b' }, CU = {}; for (const c in SG.CON) { const b = SG.CON[c].ban; ANHBAN[b] = b; CU[b] = MAT[c]; }   // dáng hiền lành của từng con, nam đội mũ quấn khăn, nữ cài hoa
const CAOBAN = { C16b: 118, Q06h: 128, E12h: 92, E05h: 124, E13h: 116, E15h: 100, Q11h: 150, D06h: 100, E16h: 96, E22h: 92, E14h: 96, E21h: 118, E11h: 92, E23h: 74, E25h: 128, E10h: 116, E24h: 92, Q03h: 116, Q12h: 142, Q13h: 118, Q14h: 98, Q15h: 108 }; for (const k in CAOBAN) CAOBAN[k] *= NHO;
const anh = t => { let i = A[t]; if (!i) { i = A[t] = new Image(); i.onerror = () => setTimeout(() => { if (A[t] === i) delete A[t]; }, 2500); i.src = hinh(t); } return i.width ? i : null; };
function nap(xong, tien) { let con = TEN.length; const het = () => { if (tien) tien(1 - con / TEN.length); if (!con && xong) { const f = xong; xong = null; f(); } }; for (const t of TEN) { const i = A[t] || (anh(t), A[t]); if (i.complete && i.width) { con--; continue; } const x = () => { con--; het(); }; i.addEventListener('load', x, { once: true }); i.addEventListener('error', x, { once: true }); } for (const b in CU) anh(b); anh('b20r'); anh('b20t'); het(); }
const duHinh = () => TEN.every(t => A[t] && A[t].width);
const em = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }, nay = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
/* vẽ hình theo chiều cao, h: quay mặt 1 phải, -1 trái (số lẻ là đang quay) */
function ho(t, x, y, cao, h, xoay, sx, sy) { const i = typeof t === 'string' ? anh(t) : t; if (!i) return; const c = K.c, w = cao * i.width / i.height; c.save(); c.translate(x, y); if (xoay) c.rotate(xoay); c.scale((h === undefined ? 1 : h) * (sx || 1), sy || 1); c.drawImage(i, -w / 2, -cao / 2, w, cao); c.restore(); }
const itDong = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
let xoays = [], bays = [], vas = [], dats = [], giat = [0, 0, 0], ngam = 0;
function xoa() { xoays = []; bays = []; vas = []; dats = []; giat = [0, 0, 0]; ngam = 0; }

/* ---------- cảnh nền ---------- */
let CN = null, CNW = 0; const canh = () => { if (CNW !== K.W) { CNW = K.W; CN = SG.canh(CNW); } return CN; };
const bien0 = () => canh().X(1640), de0 = () => canh().X(1549), KY = (900 - L.MAT) / (1080 - 436);
/* nước ròng: cảnh b20r vẽ y chang b20 nhưng nước cạn, cục đất đê sụt thấp. Hết nước ròng thì qua cảnh b20t: biển dâng lại, tràn qua đê vào ao, giữ tới hết màn. Hai cảnh hiện dần chồng lên nhau; chưa tải kịp thì chỉ hạ mặt nước */
const HA_R = 27.5;                                       // trong b20r mép nước thấp hơn b20 bấy nhiêu điểm
const ha = g => SG.SONG.rongHa * em(g.rongN || 0), mo = () => K.g && K.g.rongN > 0 && anh('b20r') ? em(K.g.rongN) : 0;
const tranh = () => K.g && K.g.tran && anh('b20t') ? A.b20t : null, tran = () => tranh() ? 1 - em(K.g.rongN) : 0;   // đang tràn cỡ nào, 0 tới 1
/* mực nước biển ở chỗ x. Bình thường thì đê chặn, ao với biển hai mực khác nhau; đã tràn thì mặt nước dốc xuôi từ biển qua đê vào ao */
const bienCao = (g, x) => { if (tranh()) return trieu(g) * em((x - de0() + 150) / (bien0() - de0() + 170)); return x > bien0() ? trieu(g) : 0; };
function nen() { if (mo() >= 1) nen1(K.c, A.b20r); else nen1(K.c, tranh() || A.b20); }
let lop = null;                                          // lúc hai cảnh đang chuyển: vẽ trọn cảnh nước ròng ra tờ riêng rồi mới phủ mờ lên, cho khỏi lộ mép
function matNuoc() {
  const m = mo(), c = K.c; if (m >= 1) return matNuoc1(c, A.b20r, HA_R); matNuoc1(c, tranh() || A.b20, 0); if (m <= 0) { lop = null; return; }
  const v = c.canvas; lop = lop || document.createElement('canvas'); if (lop.width !== v.width || lop.height !== v.height) { lop.width = v.width; lop.height = v.height; }
  const d = lop.getContext('2d'); d.setTransform(c.getTransform()); nen1(d, A.b20r); matNuoc1(d, A.b20r, HA_R); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = m; c.drawImage(lop, 0, 0); c.restore();
}
function nen1(c, b) { const q = canh(), s = b.width / 1920, u0 = Math.max(0, -q.x0 / q.k); c.drawImage(b, u0 * s, 0, (1920 - u0) * s, b.height, q.X(u0), q.Y(0), (1920 - u0) * q.k, 1080 * KY); }
function matNuoc1(c, b, thap) {                             // mặt ao nhấp nhô; mặt biển còn dâng lên, rút xuống theo triều. Khúc đê đứng yên
  const q = canh(), s = b.width / 1920, M = L.MAT + thap * KY, W = K.W, tr = b === A.b20t, hd = tr ? canh().X(1420) : de0(), hb = tr ? hd : bien0() + 4;
  for (let x = 0, w; x < W; x += w) { w = 12; const bi = x + w > hb; if (!bi && x + w > hd) continue; const y = nuoc(x + 6); if (!bi || x >= hb) while (w < 48 && x + w + 12 <= (bi ? W : hd) && Math.abs(nuoc(x + w + 6) - y) < .8) w += 12;   // chỗ nước phẳng vẽ mảnh rộng cho nhẹ máy
    const x1 = bi ? Math.max(x, hb) : x, ww = Math.min(w, W - x1) + 1, tren = bi || tr ? 74 : 34, duoi = 120, sx = (x1 - q.x0) / q.k * s, sw = Math.min(ww / q.k * s, b.width - sx); if (sw <= 0) break;
    c.drawImage(b, sx, (436 + thap - tren / KY) * s, sw, tren / KY * s, x1, M - tren, ww, y - M + tren); c.drawImage(b, sx, (436 + thap) * s, sw, duoi / KY * s, x1, y, ww, M + duoi - y); }
}
const trieu = g => 26 * (g.nuocBien || 0);
function kep(ve) { const c = K.c; if (tran() > .55) return ve(); c.save(); c.beginPath(); c.rect(-20, -20, de0() + 20, 940); c.rect(bien0(), -20, K.W, 940); c.clip(); ve(); c.restore(); }   // mép nước không vẽ đè lên bờ đê
function trongAo(ve) { const c = K.c; c.save(); c.beginPath(); c.rect(-20, 0, canh().X(1452) + 20, 920); c.clip(); ve(); c.restore(); }

/* ---------- bờ đê, biển, lồng tre ---------- */
function gia(x, y, s, tot, d) { const c = K.c, w = 92; c.save(); c.translate(x, y); const k = 1 + (d >= 2 ? .06 * Math.sin(K.T * 7) : 0); c.scale(k, k); c.globalAlpha = tot ? 1 : .72; c.fillStyle = '#4a2a12'; vuong(-w / 2 - 4, -22, w + 8, 44, 22); c.fillStyle = tot ? '#fff4d8' : '#d9cba6'; vuong(-w / 2, -18, w, 36, 18); c.drawImage(A.f09, -w / 2 + 5, -14, 28, 28); c.font = '800 29px Barlow, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#4a2a12'; c.fillText(s, 14, 10); c.restore(); }
function de(g, dt) {
  const c = K.c, x = SG.loX(g), T = K.T;
  for (let i = 0; i < 3; i++) { giat[i] = Math.max(0, giat[i] - dt * 3); const y = SG.LO_Y[i], d = g.de[i];
    if (d) { const r = giat[i], h = anh(LO[d]), q = canh(), rw = (r ? (Math.random() - .5) * 8 * r : 0); if (h) c.drawImage(h, i * h.width / 3, 0, h.width / 3, h.height, q.X(1420) + rw, y - 165 * KY, 280 * q.k, 310 * KY); if (d >= 2 && Math.random() < dt * (d * 5)) them(1, q.X(d > 2 ? 1460 : 1478), y - 15 + (Math.random() - .5) * 40, { v: 60, r: 7, s: 1 }); } }   // biển khoét từ mép ngoài vào: mẻ mép, ăn sâu, rồi thủng qua ao. Cắt ra từ chính cảnh nền. Mỗi hình ba khúc, khúc i cho chỗ nứt thứ i
  for (let i = vas.length - 1; i >= 0; i--) { const v = vas[i]; v.t += dt; if (v.t > 1.8) { vas.splice(i, 1); continue; } c.globalAlpha = 1 - em((v.t - 1.1) / .7); ho('f38', x, v.y, 118 * nay(v.t / .35), 1, -.06); c.globalAlpha = 1; }
  for (let i = dats.length - 1; i >= 0; i--) { const v = dats[i]; v.t += dt; if (v.t > 1.5) { dats.splice(i, 1); continue; } v.vy += 420 * dt; v.x += v.vx * dt; v.y += v.vy * dt; c.globalAlpha = Math.min(1, (1.5 - v.t) * 2); c.fillStyle = v.m; c.beginPath(); c.arc(v.x, v.y, v.r, 0, 7); c.fill(); c.globalAlpha = 1; }
}
function giaDe(g) { const x = canh().X(1605); for (let i = 0; i < 3; i++) if (g.de[i]) { const p = SG.SONG.va[g.de[i] - 1]; gia(x, SG.LO_Y[i] + [0, 8, 58][i], p, g.tien >= p, g.de[i]); } }
function dauHoi(x, y, r, a) { const c = K.c; if (a <= 0 || r <= 1) return; c.save(); c.globalAlpha = Math.min(1, a); c.drawImage(A.bot, x - r, y - r, r * 2, r * 2); c.fillStyle = 'rgba(16,52,66,.45)'; c.beginPath(); c.arc(x, y, r * .82, 0, 7); c.fill(); chuVe('?', x, y + r * .5, r * 1.45, '#ffe9a8'); c.restore(); }
function bienCa(g, dt) {
  const c = K.c, T = K.T, q = canh(), a = bien0(), W = K.W, bx = (a + W) / 2, n = [];
  if (g.bao) g.bao.loai.forEach((m, i) => { if (SG.CON[m].cua !== 'nhay' || g.bao.t > 1) n.push([Math.min(1, (4 - g.bao.t) / 1.4), i]); }); let i0 = n.length; for (const k of g.quai) if (!k.thu && (k.tt === 'cho' || k.tt === 'cua' && k.cua === 'lo')) n.push([1, i0++, k]);
  for (const [p, i, k] of n) { const den = k && k.tt === 'cua', p2 = den ? em(1 - k.cuaT / k.cuaD) : 0, r = Math.min(40, (W - a) * .17), y0 = 470 + (i % 3) * 78 + Math.sin(T * 1.6 + i * 2) * 12, x0 = W + 60 - (W + 60 - bx - (i % 2 ? 30 : -22)) * em(p); let x = x0, y = y0;
    if (den) { const huc = Math.max(0, Math.sin(p2 * PI * 5)) * 18; x = x0 + (a + r * .6 - x0) * Math.min(1, p2 * 2.4) - huc; y = y0 + (SG.LO_Y[k.lo] - y0) * Math.min(1, p2 * 2.4); } dauHoi(x, y, r, 1 - Math.max(0, p2 - .85) * 6); }
  // vòi xoáy ngoài biển lúc triều lên
  let m = 0; for (const v of xoays) if (v.vao && v.t < v.d) m = Math.max(m, em(v.t / .7) * (1 - em((v.t - v.d + .5) / .5))); if (m > .01) { const i = anh('f31'), h = 330 * m, w = Math.min(150, W - a); if (i) { c.save(); c.globalAlpha = .9 * m; for (let k = 0; k < 22; k++) { const f = k / 22, dx = Math.sin(T * 7 - f * 7) * (4 + 12 * f); c.drawImage(i, 0, f * i.height, i.width, i.height / 22 + 1, bx - w / 2 + dx, L.MAT + 14 + f * h, w, h / 22 + 1); } c.restore(); } }
  // lồng tre: triều xuống mới với tay tới được
  const l = SG.longO(g), rong = Math.min(150, (W - a) * .84), cao = rong * 1.17, moc = l.y - cao * .5, so = g.long.length, duoc = g.cuuLong && so && g.trieu[g.luot - 1] === 'X', dl = Math.sin(T * 1.1) * .035;
  c.save(); c.strokeStyle = '#6b4a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(l.x, L.MAT - 30); c.lineTo(l.x, moc + 8); c.stroke(); c.translate(l.x, moc); c.rotate(dl);
  if (duoc) { c.fillStyle = `rgba(255,226,122,${.24 + .16 * Math.sin(T * 5)})`; c.beginPath(); c.arc(0, cao * .55, rong * .68, 0, 7); c.fill(); }
  for (let i = 0; i < Math.min(5, so); i++) { const f = g.long[i], hh = Math.sin(T * .7 + i * 1.7) > 0 ? 1 : -1, [ten, x, co] = hinhCa(f, (i % 2 ? 1 : -1) * rong * (.1 + .07 * (i % 3)) + Math.sin(T * 1.3 + i * 2) * 8, rong * .42, hh), im = A[ten], y = cao * (.44 + .1 * i) + Math.sin(T * 1.8 + i) * 4; if (im && im.width) uon(im, x, y, co, hh, T * 6 + i, .06, 0); }
  ho('f33', 0, cao * .5, cao, 1); c.restore();
  if (so) chuVe(so + '', l.x, l.y + cao * .5 + 26, 34, '#fff4d8'); if (duoc) { const p = .5 + .5 * Math.sin(T * 5); c.strokeStyle = `rgba(255,226,122,${.5 + .5 * p})`; c.lineWidth = 6; c.beginPath(); c.arc(l.x, l.y, rong * .62 + p * 6, 0, 7); c.stroke(); chuVe(Dich('Cứu!'), l.x, l.y - cao * .56, 34, '#ffe27a'); }
}
/* ---------- xoáy nước ---------- */
function moXoay(x, y, d, o) { xoays.push(Object.assign({ x, y, t: 0, d, to: 1, g: 0 }, o)); }
/* nước ròng: vệt nước chảy về phía biển, để nhìn vô là biết quái đang bơi lẹ */
let chay = 0;
function dongRong(g, dt) {
  chay = Math.max(0, Math.min(1, chay + (SG.nuocRong(g) > 1 ? dt : -dt) * .8)); if (chay <= 0) return; const c = K.c, T = itDong ? 0 : K.T, a = g.trai, b = canh().X(1440) - a; c.save(); c.lineCap = 'round'; c.strokeStyle = '#e8fbff';
  for (let i = 0; i < 16; i++) { const p = (i * .381 + T * (.1 + .012 * (i % 4))) % 1, x = a + p * b, y = L.MAT + 70 + (i * 137) % 470, d = 70 + i % 5 * 22; c.globalAlpha = .34 * chay * Math.sin(p * PI); c.lineWidth = 3 + i % 3; c.beginPath(); c.moveTo(x - d, y); c.quadraticCurveTo(x - d / 2, y - 9, x, y); c.stroke(); }
  c.restore();
}
function xoayNuoc(g, dt) {
  dongRong(g, dt); if (tran() > .5 && g.nuocBien > .2 && Math.random() < dt * 14) { const x = canh().X(1440 + Math.random() * 190); them(1, x, nuoc(x) + 8 + Math.random() * 26, { v: 46, r: 8, s: 1 }); } const c = K.c, T = K.T, im = anh('f30'); if (!im) return;
  for (const k of g.quai) if (k.ve && k.cua === 'xoay' && k.raX) { let v = xoays.find(v => v.id === k.id); if (!v) { v = { id: k.id, x: k.raX, y: SG.XOAY_Y, t: 0, d: 1e9, to: .62, g: 0 }; xoays.push(v); } v.x = k.raX; v.con = T; }
  for (let i = xoays.length - 1; i >= 0; i--) { const v = xoays[i]; v.t += dt; v.g += dt * 4.2; if (v.id && T - v.con > .1 && v.d > 1e8) v.d = v.t; const a = em(v.t / .8) * (1 - em((v.t - v.d - .35) / .7)); if (v.t > v.d + 1.1) { xoays.splice(i, 1); continue; } if (a <= 0) continue;
    const R = 165 * v.to * (.35 + .65 * a) * (v.chan ? .75 : 1); c.save(); c.globalAlpha = a * (v.gia ? .72 : .94); c.translate(v.x, v.y); c.scale(1, .94); c.rotate(v.g * (v.chan ? -1 : 1)); c.drawImage(im, -R, -R, 2 * R, 2 * R); c.globalAlpha *= .45; c.rotate(v.g * .7); c.drawImage(im, -R * .6, -R * .6, R * 1.2, R * 1.2); c.restore();
    if (Math.random() < dt * 26) { const q = Math.random() * 7; them(1, v.x + Math.cos(q) * R, v.y + Math.sin(q) * R * .9, { v: 50, r: 7, s: .8 }); }
    if (v.vao && !v.chan && v.t < v.d) { const p = .5 + .5 * Math.sin(T * 9); c.strokeStyle = `rgba(255,226,122,${a * (.55 + .45 * p)})`; c.lineWidth = 7; c.setLineDash([22, 15]); c.lineDashOffset = -T * 60; c.beginPath(); c.arc(v.x, v.y, 74 + p * 10, 0, 7); c.stroke(); c.setLineDash([]); if (v.t > v.d - 1.2) dauHoi(v.x, v.y, 44 * nay((v.t - v.d + 1.2) * 3), .95); } }
  // cờ của Thòi Lòi: cắm sẵn chỗ sắp có xoáy
  if (g.ban.some(b => b.loai === 'C16b')) { const cho = []; if (g.bao) for (const x of g.bao.xx) if (x) cho.push(x); for (const k of g.quai) if (!k.thu && k.cua === 'xoay' && (k.tt === 'cho' || k.tt === 'cua') && k.xx) cho.push(k.xx); for (const x of cho) { ho('f42', x + 20, 768, 118, 1, Math.sin(T * 3 + x) * .05); c.strokeStyle = 'rgba(255,226,122,.55)'; c.lineWidth = 4; c.setLineDash([10, 12]); c.beginPath(); c.arc(x, SG.XOAY_Y, 60, 0, 7); c.stroke(); c.setLineDash([]); } }
}

/* ---------- quái ---------- */
const OM = [[.12, .3, .5, 1], [-.22, .34, .46, 0], [-.1, -.3, .44, 0], [.3, -.1, .42, 1]];
const DANG = {
  coDai: k => k.ngoi ? ['Q06c', 1.36, [.24, .14, .5, 0]] : k.bung.length ? ['Q06c', 1.3, [.24, .14, .5, 0]] : ['Q06b', 1],
  ghe: k => k.te > 0 && k.lat ? ['E12b', 1.05] : k.bung.length ? ['E12c', 1.05, [.42, .14, .62, 0]] : ['E12', 1],
  gongVo: k => k.leo ? ['E05c', 1, [.3, -.1, .55, 1]] : k.bung.length ? ['E05b', 1.05, [.06, -.6, .7, 1]] : ['E05', 1],
  caNgua: k => k.bung.length ? ['E13b', 1, [.3, .1, .55, 0]] : ['E13', 1],
  caNoc: k => k.ph > 0 ? ['E15b', 1.42] : k.xepT > 0 ? ['E15c', .74] : ['E15', 1],
  luong: k => k.bung.length ? ['Q11b', 1, [.3, .1, .34, 1]] : ['Q11', 1], muc: k => k.phong ? ['E11b', 1.25] : k.phunT > 0 ? ['E11c', 1.1] : k.bung.length ? ['E11d', 1.1, [.4, .2, .56, 0]] : ['E11', .92],
  raiCa: (k, g) => g.bot.length || k.vung > 0 ? ['D06b', 1.08] : ['D06', 1], hau: k => k.dem - k.t < 2.2 || k.vung > 0 ? ['E16b', 1, [0, .2, .36, 1]] : ['E16c', .84, [0, -.1, .34, 1]], tomTich: k => k.vung > 0 ? ['E22b', 1.08] : ['E22', 1], saoBien: () => ['E14b', 1], sua: () => ['E21', 1],
  duoi: k => k.bung.length ? ['E23b', 1.4, [.28, .24, .52, 0]] : ['E23', 1], bot: k => k.hatT > 0 ? ['E25c', 1.02] : k.chuKy > 8.7 ? ['E25b', 1.06] : k.mau < k.max * .22 ? ['E25d', .78] : k.bung.length ? ['E25e', 1, [.16, .16, .3, 1]] : ['E25', 1],
  caCuong: k => k.bung.length ? ['E10b', 1, [.14, .26, .46, 0]] : ['E10', 1], oc: k => k.bung.length ? ['E24b', 1.02, [.46, .22, .6, 0]] : ['E24', 1], dua: () => ['Q03b', 1, [-.2 / DUA[3], -.26 / DUA[3], .3 / DUA[3], 0]], vuaRong: k => k.bung.length ? ['Q12b', 1, [.28, .16, .34, 1]] : ['Q12', 1],
  bua: k => k.bung.length ? ['Q14b', 1, [.12, .34, .58, 1]] : ['Q14', 1], duoiDai: () => ['Q15', 1, [.06, .4, .54, 1]], daiCa: k => k.hut9 || k.bung.length ? ['Q13b', 1.05, [.33, .26, .36, 0]] : ['Q13', 1] };
const coCon = (g, k) => CAO[k.loai] * (.8 + .2 * Math.min(1, (g.W - g.le - g.trai) / 1380));
function moiCa(k, i, x, y, H, h, p2, dt) {               // một con cá đang bị ôm: bay từ chỗ nó bơi về tay con quái
  const m = k.bung[i], f = m.ca, o = i === 0 && p2 ? p2 : OM[(i + (p2 ? 0 : 0)) % OM.length]; m.v = Math.min(1, (m.v || 0) + dt / .45); const e = em(m.v), tx = x + o[0] * H * h, ty = y + o[1] * H + Math.sin(K.T * 3 + i) * 3, to = coVe(f), nho = Math.min(to * .85, o[2] * H * 1.75), co = to + (nho - to) * e, px = f.x + (tx - f.x) * e, py = f.y + (ty - f.y) * e - Math.sin(e * PI) * 46;
  const hh = h < 0 ? -1 : 1, [ten, vx, vco] = hinhCa(f, px, co, hh); uon(A[ten], vx, py, vco, hh, K.T * (e < 1 ? 22 : 6) + i, e < 1 ? .13 : .06, Math.sin(K.T * 3 + i) * .06); return [px, py, co];
}
/* chui qua khe tét: hiện ra ngay ở khe rồi mới lướt vào ao */
function quai(g, k, dt) { const c = K.c, l = k.cua === 'lo' && k.tt === 'san' && k.t < .5 ? (SG.loX(g) - k.x) * (1 - em(k.t / .5)) : 0; if (l < 1) return quai1(g, k, dt); c.save(); c.translate(l, 0); quai1(g, k, dt); c.restore(); }
function quai1(g, k, dt) {
  const c = K.c, T = K.T, ma = GOCQ[k.loai], G = GS[ma]; if (G) { tamPhang(ma + '_x1'); tamPhang(ma + '_x2'); } if (k.tt === 'cho' || k.tt === 'di') return;   // tải sẵn hình xoay lúc quái chưa vào
  if (k.tt === 'cua') { if (k.cua === 'nhay' && k.cuaT < .95) { const p = 1 - k.cuaT / .95, x0 = SG.bien(g), x = x0 + (k.xx - x0) * p, y0 = L.MAT + 70, y = y0 - 4 * 250 * p * (1 - p) + 10 * p; if (!k.nuocA) { k.nuocA = 1; dapNuoc(x0, 220, 3); them(10, x0, L.MAT, { v: 130, len: 160, g: 420, k: 'giot', r: 7 }); } ho('Q06c', x, y, coCon(g, k) * 1.25, -1, .5 - p * 1.1); } return; }
  const H0 = coCon(g, k), vao = nay(k.t / .45), h1 = mem('k' + k.id, k.huong, 7, dt), h = Math.abs(h1) < .34 ? (h1 < 0 ? -.34 : .34) : h1;
  if (k.tt === 'giau') {
    if (k.loai === 'sua') { if (Math.random() < dt * .7) them(1, k.x + (Math.random() - .5) * 50, k.y, { v: 12, len: 40, r: 8, s: 1.6 }); return; }   // vô hình, chỉ lâu lâu sủi bọt
    if (k.loai === 'oc') { const i = anh('E24'); if (!i) return; const hh = H0 * .92, w = hh * i.width / i.height, u = .62; bong(k.x, k.y, 60); c.save(); c.translate(k.x, k.y); c.rotate(Math.sin(T * 1.2) * .1); c.beginPath(); c.rect(-w / 2, -hh / 2, w * u, hh * .82); c.clip(); c.drawImage(i, -w / 2, -hh / 2, w, hh); c.restore(); const p = (T * .8) % 1; sao(k.x - w * .2 + Math.cos(Math.floor(T * .8) * 2.4) * 30, k.y - 20, 16 * Math.sin(p * PI), '#fff3b0'); return; }
    ho('f40', k.x, 772 + Math.sin(T * 5) * 1.5, 62, 1, 0, 1 + .03 * Math.sin(T * 5)); c.fillStyle = '#3a2412'; for (const d of [-12, 14]) { c.beginPath(); c.arc(k.x + d, 752, 4.5, 0, 7); c.fill(); } if (Math.random() < dt * 2) them(1, k.x, 745, { v: 10, len: 40, r: 6, s: 1.2 }); return;
  }
  const [t, to, p2] = DANG[k.loai](k, g), goc = gocPhang('s' + k.id, k.huong, dt), xoay = G && (t === ma || XOAY_DUOC.test(t)), cg = Math.cos(goc), te = k.te > 0 || k.ket > 0, H = H0 * to, rung = k.dau > .1 ? (Math.random() - .5) * 10 : 0, bo = k.loai === 'dua' ? 8 : 4, x = k.x + rung + (k.vung > 0 ? k.huong * 14 * Math.sin(k.vung * 12) : 0), y = k.y + (te ? 0 : Math.sin(T * 2.2 + k.id) * bo), ng = Math.max(-.35, Math.min(.35, k.vy * .0022)) * (xoay ? cg : Math.sign(h)) + Math.sin(T * (te ? 14 : 3) + k.id) * (te ? .07 : .035), ngoi = k.ngoi ? 1 - .13 * Math.abs(Math.sin(T * 9)) : 1;
  bong(x, y, H * .8);
  if (k.loai === 'dua') dua(g, k, x, y, H * (1 - 2 * DUA[2]), dt);
  const s = xoay ? cg : Math.sign(h), sau = [], truoc = []; k.bung.forEach((m, i) => { const o = i === 0 && p2 ? p2 : OM[i % OM.length]; (o[3] || (m.v || 0) < .9 ? truoc : sau).push(i); }); const vt = [];
  for (const i of sau) vt.push(moiCa(k, i, x, y, H, s, p2, dt));
  if (k.loai === 'vuaRong' || k.loai === 'daiCa' && k.hut9) hutNuoc(k, x, y, H);
  const nayMau = k.dau > .16, than = (sx, sy) => { if (!xoay) return ho(t, x, y, H * vao, h, ng, sx, sy); const cao = H0 * (ma === 'E11' ? .92 : t === 'E15b' ? to : 1) * vao; c.save(); c.translate(x, y); c.rotate(ng); c.scale(sx, sy); vePhang(ma, goc, G[0] * cao, cao * G[1], q => ho(t, 0, H * vao * (G[2] || 0), H * vao, q)); c.restore(); };
  than(1 + .02 * Math.sin(T * 3 + k.id), ngoi * (1 + .02 * Math.sin(T * 3 + k.id + 1.5))); if (nayMau) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4; than(1, 1); c.restore(); }
  for (const i of truoc) vt.push(moiCa(k, i, x, y, H, s, p2, dt));
  if (k.loai === 'vuaRong') for (const [a, b, co] of vt) ho('f39', a, b, co * .62, 1, Math.sin(T * 2 + a) * .06);
  if (k.loai === 'bua' && k.ket > 0) chuVe(Dich('Kẹt đầu!'), x, y - H * .5 - 50, 36, '#ffe27a');
  if (te) for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; sao(x + Math.cos(a) * H * .32, y - H * .46 + Math.sin(a) * 12, 13, '#ffe27a'); }
  if (k.loai === 'saoBien' && k.bom) for (let i = 0; i < 2; i++) { const p = (T * .8 + i * .5) % 1; chuVe('+', x + (i ? 34 : -30), y - 30 - p * 60, 40 * (1 - p * .5), '#a8f08a'); }
  if (k.loai === 'caCuong') for (let i = 0; i < 3; i++) { const p = (T * .5 + i / 3) % 1; c.globalAlpha = .5 * (1 - p); c.strokeStyle = '#ffd98a'; c.lineWidth = 4; c.beginPath(); c.arc(x + 50 * s, y + 20, 30 + p * 190, 0, 7); c.stroke(); c.globalAlpha = 1; }
  if (k.phong) { const p = .5 + .5 * Math.sin(T * 14); c.strokeStyle = `rgba(70,50,110,${.5 + .5 * p})`; c.lineWidth = 6; c.beginPath(); c.arc(x, y, H * .72 + p * 8, 0, 7); c.stroke(); }
  // thanh máu
  const yb = y - H * .5 - 24, w = SG.CON[k.loai].trum ? 210 : 116; if (k.loai === 'dua') return;
  if (k.loai === 'vuaRong' && k.bung.length >= 3) { chuVe(Dich('Chạm gỡ rong!'), x, yb - 6, 40, '#ffe27a'); return; }
  thanhMau(k, x, yb, w, k.ph > 0 ? '#8fa8b8' : '#e8543a', dt);
  if (k.tui) { c.drawImage(A.f09, x - 40, yb - 44, 32, 32); chuVe(k.tui + '', x + 18, yb - 16, 32, '#ffe27a'); }
}
function hutNuoc(k, x, y, H) { const c = K.c, T = K.T; c.strokeStyle = 'rgba(235,255,250,.4)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { const p = (T * 1.2 + i / 3) % 1; c.globalAlpha = p * .8; c.beginPath(); c.arc(x, y, H * .4 + (1 - p) * 210, 0, 7); c.stroke(); } c.globalAlpha = 1; }
/* Dưa Bay: ống hút thò xuống dưới, vuốt ngang để chém */
function dua(g, k, x, y, H, dt) {
  const c = K.c, T = K.T, [a, b] = SG.ongY(k), dy = y - k.y, i = anh('f35'), moi = g.t - (k.catT || -9), dai = (b - a) * (k.catT ? em((moi - .1) / .4) : em(k.t / .8)), lac = Math.sin(T * 2.4) * .05; if (!i) return;
  if (dai > 8) { c.save(); c.translate(x, a + dy - 20); c.rotate(lac); const w = 26; c.drawImage(i, 0, i.height * (1 - Math.min(1, (dai + 20) / 230)), i.width, i.height * Math.min(1, (dai + 20) / 230), -w / 2, 0, w, dai + 20); c.restore(); if (Math.random() < dt * 5) them(1, x, b + dy, { v: 40, len: 60, r: 6, s: .8 }); }
  if (moi < 1.5) { c.save(); c.globalAlpha = Math.min(1, (1.5 - moi) * 2); ho('f36', x + 60 * moi, a + 90 + 210 * moi * moi, 110, 1, moi * 3); c.restore(); }
  for (let j = 0; j < 3; j++) { c.fillStyle = '#4a2a12'; vuong(x - 63 + j * 42, y - H * .5 - 30, 40, 22, 9); c.fillStyle = j < k.mau ? '#e8543a' : '#fff4d8'; vuong(x - 59 + j * 42, y - H * .5 - 26, 32, 14, 6); }
  if (moi > 1.6 && k.t > 1) { const p = (T * .8) % 1, x0 = x - 95 + 190 * em(p), ym = (a + b) / 2 + dy + 14; c.globalAlpha = Math.sin(p * PI); c.strokeStyle = '#ffe27a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.max(x - 95, x0 - 70), ym); c.lineTo(x0, ym); c.stroke(); c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(x0 + 22, ym); c.lineTo(x0 - 4, ym - 15); c.lineTo(x0 - 4, ym + 15); c.fill(); c.globalAlpha = 1; }
}
/* con đang nhảy về biển, ôm cá qua đê, hoặc vừa bị hạ */
function bay(g, dt) {
  const c = K.c, T = K.T;
  for (let i = bays.length - 1; i >= 0; i--) { const b = bays[i]; b.t += dt; const p = b.t / b.d; if (p >= 1) { bays.splice(i, 1); if (b.xong) b.xong(); continue; }
    if (b.thua) { c.globalAlpha = 1 - em((p - .55) / .45); const y = b.y + 26 * p; ho(b.a, b.x + b.h * -40 * p, y, b.cao, b.h, Math.sin(T * 9) * .2 * (1 - p)); for (let j = 0; j < 3; j++) { const a = T * 6 + j * 2.1; sao(b.x + Math.cos(a) * b.cao * .32, y - b.cao * .5 + Math.sin(a) * 12, 13, '#ffe27a'); } c.globalAlpha = 1; continue; }
    const x = b.x + (b.x1 - b.x) * p, y = b.y + (b.y1 - b.y) * p - (b.cung || 0) * 4 * p * (1 - p); if (b.mo) c.globalAlpha = 1 - em((p - .6) / .4); ho(b.a, x, y, b.cao * (b.nho ? 1 - .6 * p : 1), 1, b.cung ? -.6 + p * 1.3 : 0); if (b.so) for (let j = 0; j < Math.min(3, b.so); j++) uon(A.C00_lon, x + 20 - j * 26, y + b.cao * .2 + j * 8, 54, 1, T * 8 + j, .08, 0); c.globalAlpha = 1; }
}
/* ---------- cá bệnh ---------- */
function benh(g, dan) {
  const c = K.c, T = K.T;
  for (const { f, y, cao: co } of dan) { if (!f.benh) continue; const x = f.x, r = co * .5;
    if (f.benh === 'dom') { c.fillStyle = 'rgba(120,70,40,.72)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + Math.cos(i * 2.2 + f.id) * r * (.18 + .08 * i % .4), y + Math.sin(i * 1.7 + f.id) * r * .22, 3.4 + i % 3, 0, 7); c.fill(); } }
    else if (f.benh === 'ngu') { for (let i = 0; i < 2; i++) { const p = (T * .5 + i * .5 + f.id * .1) % 1; c.globalAlpha = 1 - p; chuVe('z', x + 22 + p * 26, y - r * .4 - p * 44, 24 + p * 18, '#d9e8ff'); c.globalAlpha = 1; } }
    else { c.fillStyle = `rgba(232,90,70,${.5 + .2 * Math.sin(T * 5)})`; c.beginPath(); c.arc(x + f.huong * r * .62, y + r * .04, 7, 0, 7); c.fill(); if (Math.random() < .03) them(3, x + f.huong * r * .8, y, { v: 70, r: 4, k: 'giot', s: .5 }); }
    if (f.doi <= L.DOI) { const im = anh(THUOC[f.benh]); if (im) { const bx = x - 6, by = y - co * .42 + Math.sin(T * 3 + f.id) * 3; c.fillStyle = g.tien >= SG.SONG.thuoc ? 'rgba(255,250,235,.95)' : 'rgba(214,206,186,.85)'; c.beginPath(); c.arc(bx, by - 22, 27, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#4f9f3a'; c.stroke(); ho(im, bx, by - 22, 38); chuVe(SG.SONG.thuoc + '', bx + 40, by - 8, 24, '#fff4d8'); } }
  }
}
/* ---------- nước mực ---------- */
function muc(g, dt) {
  ngam += (Math.min(1, g.mucT / 1.5) - ngam) * (1 - Math.exp(-3 * dt)); if (ngam < .01) return; const c = K.c, T = K.T, w = canh().X(1452);
  c.save(); c.beginPath(); c.rect(0, L.MAT, w, 600); c.clip(); c.fillStyle = `rgba(28,22,48,${.46 * ngam})`; c.fillRect(0, L.MAT, w, 600);
  for (let i = 0; i < 9; i++) { const x = (i * 211 + T * (12 + i % 3 * 6)) % (w + 260) - 130, y = 400 + (i * 137) % 380, r = 130 + i % 3 * 50, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(20,14,40,${.42 * ngam})`); q.addColorStop(1, 'rgba(20,14,40,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
}
/* ---------- bạn mới ---------- */
function banMoi(b, dt) {
  const c = K.c, T = K.T, t = b.loai === 'C16b' || anh(b.loai) ? b.loai : CU[b.loai], H = CAOBAN[b.loai] || 100, duoi = SG.NEN[b.loai], y = b.y - (duoi ? H * .42 : 0) + Math.sin(T * 2 + b.id) * (duoi ? 1.5 : 5), h1 = mem('b' + b.id, b.huong || 1, 8, dt), h = Math.abs(h1) < .34 ? (h1 < 0 ? -.34 : .34) : h1, lam = b.lam > 0;
  const G = GS[t], goc = gocPhang('b' + b.id, b.huong || 1, dt);
  if (duoi) bong(b.x, b.y - 24, H * .8); else bong(b.x, y, H * .7); const q = c.createRadialGradient(b.x, y, 10, b.x, y, H * .75); q.addColorStop(0, `rgba(255,236,160,${lam ? .5 : .24})`); q.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = q; c.beginPath(); c.arc(b.x, y, H * .75, 0, 7); c.fill();
  if (G && !(b.phong > 0)) { const cao = H * (lam ? 1.1 : 1); c.save(); c.translate(b.x, y - (lam ? 8 : 0)); c.rotate(Math.sin(T * 3 + b.id) * .04); vePhang(t, goc, G[0] * cao, cao * G[1], q => ho(t, 0, cao * (G[2] || 0), cao, q)); c.restore(); }   // có hình xoay người thì quay mặt, khỏi dẹp lép
  else ho(t, b.x, y - (lam ? 8 : 0), H * (b.loai === 'E15h' && b.phong > 0 ? 1.55 : lam ? 1.1 : 1), h, b.loai === 'E15h' && b.phong > 0 ? T * 9 % (PI * 2) : Math.sin(T * 3 + b.id) * .04); if (b.loai !== 'C16b') { const k = .9 + .1 * Math.sin(T * 4 + b.id); tim(b.x, y - H * .62, 11 * k); }
}
function tim(x, y, r) { const c = K.c; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 2, -r * .4, -r * .9, -r * 1.5, 0, -r * .5); c.bezierCurveTo(r * .9, -r * 1.5, r * 2, -r * .4, 0, r); c.fillStyle = '#ef6a78'; c.strokeStyle = '#7a2430'; c.lineWidth = 3; c.stroke(); c.fill(); c.restore(); }
function bao(g) {
  const c = K.c, T = K.T, b = g.bao, p = .5 + .5 * Math.sin(T * 9), x = (g.trai + g.W - g.le) / 2, y = 420, len = g.trieu[g.luot - 1] === 'L';
  c.fillStyle = `rgba(200,54,31,${.75 + p * .25})`; c.beginPath(); c.arc(x, y, 62 + p * 6, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff4d8'; c.stroke(); chuVe(Math.ceil(b.t) + '', x, y + 32, 92, '#fff4d8'); chuVe(len ? Dich('Triều lên') : b.rong ? Dich('Nước ròng!') : Dich('Triều xuống'), x, y + 118, b.rong ? 58 : 46, len ? '#9fe8ff' : '#ffe0a8'); if (b.rong) chuVe(Dich('Quái bơi lẹ hơn, nhanh tay lên!'), x, y + 164, 36, '#fff4d8');
}
/* ---------- sự kiện ---------- */
const bun = (x, y, n) => { for (let i = 0; i < n; i++) dats.push({ x: x - 20 + Math.random() * 40, y: y + (Math.random() - .5) * 60, vx: -40 - Math.random() * 200, vy: -140 * Math.random(), t: 0, r: 4 + Math.random() * 8, m: ['#6b4423', '#8a5a30', '#4f3018'][i % 3] }); };
const noi = (x, y, s, m) => K.chu.push({ x, y, s, m: m || '#fff4d8', t: 0, lau: 1 });
function suKien(e, g) {
  switch (e.loai) {
    case 'sXoay': { const d = 2.2 / (g ? g.cham15 : 1); moXoay(e.x, e.y, d, { vao: 1 }); if (e.gia) moXoay(e.gia, e.y, d, { vao: 1, gia: 1 }); break; }
    case 'sGia': { const v = xoays.find(v => v.gia && Math.abs(v.x - e.x) < 160); if (v) { v.d = v.t; } noi(e.x, e.y - 60, Dich('Xoáy giả!')); break; }
    case 'sChan': { const v = xoays.filter(v => v.vao && !v.gia).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (v) { v.chan = 1; v.d = Math.max(v.t, v.d - .4); } them(20, e.x, e.y, { v: 190, k: 'sao', r: 11, s: .9 }); noi(e.x, e.y - 80, Dich('Trúng tâm xoáy!'), '#ffe27a'); K.rung = 6; break; }
    case 'sHuc': giat[SG.LO_Y.indexOf(e.y)] = 1; bun(e.x, e.y, e.muc >= 2 ? 22 : 9); K.rung = e.muc >= 2 ? 9 : 5; if (e.muc >= 2) them(12, e.x - 30, e.y, { v: 150, r: 8 }); break;
    case 'sVa': vas.push({ y: e.y, t: 0 }); bun(e.x, e.y, 6); them(8, e.x, e.y, { v: 110, k: 'sao', r: 9 }); break;
    case 'sNhay': break;
    case 'sVao': if (!e.giau) { them(14, e.x, e.y, { v: 150, r: 8 }); if (e.ma === 'coDai') { dapNuoc(e.x, 320, 4); them(14, e.x, L.MAT, { v: 140, len: 170, g: 420, k: 'giot', r: 8 }); K.rung = 7; } } break;
    case 'sVe': { const l = SG.longO(g), a = MAT[e.ma], cao = CAO[e.ma] * .8, nhay = e.ma === 'coDai' || e.ma === 'gongVo'; bays.push({ a: e.ma === 'coDai' ? 'Q06c' : e.ma === 'gongVo' ? 'E05b' : a, x: nhay ? e.x : SG.bien(g), y: nhay ? e.y : 560, x1: nhay ? SG.bien(g) : g.W + 90, y1: nhay ? L.MAT + 40 : 600, cung: nhay ? 210 : 0, cao, d: nhay ? 1.1 : 1.6, so: e.so, t: 0, nho: nhay, mo: !nhay, xong: nhay ? () => { dapNuoc(SG.bien(g), 240, 3); them(12, SG.bien(g), L.MAT, { v: 120, len: 150, g: 420, k: 'giot', r: 7 }); } : 0 }); if (e.so) noi(l.x, l.y - 120, Dich`Mất ${e.so} cá`, '#ffb8a0'); them(8, e.x, e.y, { v: 90, r: 7 }); break; }
    case 'sHa': { const k = e.con; bays.push({ thua: 1, a: { coDai: 'Q06b', ghe: 'E12b', bot: 'E25d', caNoc: 'E15c', hau: 'E16c' }[k] || MAT[k], x: e.x, y: e.y, cao: CAO[k] * (k === 'caNoc' ? .7 : .9), h: e.huong < 0 ? -1 : 1, t: 0, d: 1.4 }); break; }
    case 'sCuu': them(20, e.x, e.y, { v: 170, k: 'sao', r: 11, s: 1 }); noi(e.x, e.y - 30, e.tu ? Dich('Cả lồng cá về rồi!') : Dich('Cứu được cá!'), '#ffe27a'); { const l = SG.longO(g); them(12, l.x, l.y, { v: 120, k: 'sao', r: 9 }); } break;
    case 'sBenh': noi(e.x, e.y - 40, { dom: Dich('Nổi đốm!'), hat: Dich('Hắt xì!'), ngu: Dich('Buồn ngủ...') }[e.b], '#ffd9c9'); them(6, e.x, e.y, { v: 60, k: e.b === 'dom' ? 'bun' : 'giot', r: 6 }); break;
    case 'sThuoc': them(16, e.x, e.y, { v: 120, k: 'sao', r: 9, s: 1 }); noi(e.x, e.y - 40, Dich('Khỏi bệnh rồi!'), '#c9f7ad'); break;
    case 'sNam': noi(e.x, e.y - 20, '-' + e.gia, '#ff9a80'); them(8, e.x, e.y, { v: 70, k: 'bun', r: 8 }); break;
    case 'sHien': noi(e.x, e.y - 60, '!', '#ffe27a'); them(16, e.x, e.y, { v: 150, r: 9 }); K.tia.push({ x: e.x, y: e.y, t: 0, lv: 2, a: 0 }); break;
    case 'sBien': them(12, e.x, e.y, { v: 60, r: 9 }); break;
    case 'sDoi': noi(e.x, e.y - 60, e.dua ? Dich('Vỏ cứng! Chém ống hút') : Dich('Cứng quá!'), '#e6f2f5'); them(4, e.x, e.y, { v: 120, k: 'giot', r: 5 }); break;
    case 'sPhong': them(10, e.x, e.y, { v: 130, r: 9 }); noi(e.x, e.y - 90, Dich('Phồng lên!')); break;
    case 'sXi': case 'sHat': them(26, e.x, e.y, { v: 260, r: 9, s: 1 }); noi(e.x, e.y - 130, Dich('Hắt xì!'), '#e6f2f5'); K.rung = 8; break;
    case 'sGoiBang': noi(e.x, e.y - 140, Dich('Hai em ơi!'), '#ffd9c9'); K.rung = 10; break;
    case 'sCat': them(18, e.x, e.y, { v: 200, k: 'sao', r: 10 }); noi(e.x, e.y - 40, Dich('Đứt!'), '#ffe27a'); K.rung = 5; break;
    case 'sGo': case 'sChe': them(16, e.x, e.y, { v: 130, k: 'sao', r: 10 }); if (e.loai === 'sChe') noi(e.x, e.y - 60, Dich('Che được rồi!'), '#c9f7ad'); break;
    case 'sRong': them(16, e.x, e.y, { v: 170, k: 'bun', r: 7 }); break;
    case 'sVot': them(5, e.x, e.y, { v: 80, k: 'sao', r: 6 }); break;
    case 'sBun': them(24, e.x, 760, { v: 170, len: 60, k: 'bun', r: 11, s: 1.2 }); break;
    case 'sMuc': them(e.mo ? 30 : 10, e.x, e.y, { v: 220, k: 'bun', r: 14, s: 1.2 }); if (!e.mo) noi(e.x, e.y - 60, Dich('Phun xịt!'), '#c9f7ad'); break;
    case 'sLayDa': noi(e.x, e.y - 100, Dich('Lấy đà...')); break;
    case 'sLoc': them(8, e.x, e.y, { v: 90, k: 'sao', r: 7, s: 1 }); break;
    case 'sTran': if (anh('b20t')) { dapNuoc(e.x - 60, 330, 5); noi(e.x - 150, L.MAT + 120, Dich('Nước tràn vào ao!'), '#9fe8ff'); } break;
    case 'sSong': them(26, e.x, e.y, { v: 170, k: 'sao', r: 11, s: 1.3 }); noi(e.x, e.y - 50, Dich('Sống lại rồi!'), '#ffd9ee'); break;
    case 'sThom': them(26, e.x, e.y, { v: 210, k: 'sao', r: 9, s: 1.2 }); noi(e.x, e.y - 60, Dich('Thơm quá!'), '#ffe9a8'); break;
    case 'sTroi': them(14, e.x, e.y, { v: 90, k: 'sao', r: 8 }); break;
    case 'sBanMuc': them(24, e.x, e.y, { v: 200, k: 'bun', r: 12, s: 1.1 }); break;
    case 'sLongDoi': { const l = SG.longO(g); noi(l.x - 60, l.y - 130, e.het ? Dich('Triều sau nhé') : Dich('Chờ triều xuống')); break; }
  }
}
return { TEN, MAT, ANHBAN, nap, duHinh, anh, xoa, nen, matNuoc, trieu, bienCao, ha, kep, trongAo, de, giaDe, bienCa, xoayNuoc, quai, bay, benh, muc, ban: banMoi, bao, suKien, bien0 };
});
})();
