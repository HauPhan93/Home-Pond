/* Ao Nhà - phần vẽ. Uốn thân cá bằng cách cắt hình thành dải dọc rồi đưa đẩy từng dải. */
(function () {
'use strict';
const L = window.Luat, A = {}, PI = Math.PI;
const TEN = ['b01', 'b03', 'b05', 'C00_bot', 'C00_giong', 'C00_lon', 'C01_con', 'C01_lon', 'C02_con', 'C02_lon', 'C03_con', 'C03_lon', 'C15_con', 'C15_lon', 'C05_con', 'C05_lon', 'C06_con', 'C06_lon', 'D01', 'D03', 'Q01', 'Q02', 'Q09', 'E01', 'E03', 'E04', 'E06', 'E08', 'E09', 'E17', 'E18',
  'f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'f07', 'f08', 'f09', 'f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'w01', 'w02', 'w03', 'w04', 'w05', 'w06'];
let cv, c, S = 1, W = 1600, H = 900, T = 0, hat = [], chu = [], tia = [], xac = [], choi = [], rung = 0, vien = {}, tenAo = '';
const giam = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
function nap(xong, tien) {
  let n = 0; const all = TEN.length;
  TEN.forEach(t => { const im = new Image(); im.onload = im.onerror = () => { n++; tien(n / all); if (n === all) { chuanBi(); xong(); } }; im.src = 'hinh/' + t + '.webp'; A[t] = im; });
}
function to(im, mau, a) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = mau; x.fillRect(0, 0, k.width, k.height); return k; }
function chuanBi() {
  for (const t of TEN) if (/^(C|D|Q|E)/.test(t) && A[t].width) { A[t + '_doi'] = to(A[t], '#9fb08a', .5); if (/^(D|Q)/.test(t)) A[t + '_dau'] = to(A[t], '#ffffff', .6); }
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

function them(n, x, y, o) { for (let i = 0; i < n && hat.length < 220; i++) { const a = Math.random() * PI * 2, v = (o.v || 80) * (.4 + Math.random()); hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.len || 0), t: 0, s: (o.s || .7) * (.6 + Math.random() * .7), r: (o.r || 6) * (.5 + Math.random()), k: o.k || 'bot', g: o.g || 0, m: o.m }); } }
function suKien(e) {
  switch (e.loai) {
    case 'moi': if (e.y < L.MAT + 12) them(3, e.x, L.MAT, { v: 50, len: 70, g: 260, k: 'giot', r: 4 }); break;
    case 'tha': them(12, e.x, L.MAT, { v: 110, len: 150, g: 420, k: 'giot', r: 7 }); break;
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
    case 'hat': them(5, e.x, e.y - 40, { v: 70, len: 90 }); break;
    case 'chetDoi': xac.push({ im: ANHCA(e.ca) + '_doi', x: e.x, y: e.y, co: L.CA[e.ca.loai].co[e.ca.co], h: e.ca.huong, t: 0 }); chu.push({ x: e.x, y: e.y - 30, s: e.ten + ' chết đói', t: 0, m: '#ffd9c9', lau: 1 }); them(8, e.x, e.y, { v: 60 }); break;
    case 'vao': if (e.ma === 'Q01') them(16, e.x, L.MAT, { v: 150, len: 170, g: 420, k: 'giot', r: 8 }); break;
  }
}
const ANHCA = (f) => f.loai + '_' + (f.loai === 'C00' ? L.CO[f.co] : f.co === 2 ? 'lon' : 'con');

function nenTroi() {
  const b = A.b01, tl = Math.max(W / 1600, 1);             // iPad: cắt hai bên; điện thoại dài: kéo ngang nhẹ
  if (tl > 1) c.drawImage(b, 0, 0, b.width, b.height, 0, 0, W, H); else c.drawImage(b, (1600 - W) / 2 / 1600 * b.width, 0, W / 1600 * b.width, b.height, 0, 0, W, H);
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
  const im = A.b03, w = im.width, h = im.height, sx = ben ? w * .72 : 0, sw = w * .28, dx = ben ? W - 1600 * .28 : 0, n = 12, y0 = 212, dy0 = 195;
  const s0 = (y0 - dy0) / H * h, vung = h - s0; c.save();
  for (let i = 0; i < n; i++) { const u = i / n, lech = Math.sin(T * .8 + u * 2.6 + ben) * 7 * Math.sin(u * PI); c.globalAlpha = i === 0 ? .85 : 1;
    const hh = vung / n, y = y0 + u * (vung / h * H); if (y > H) break; c.drawImage(im, sx, s0 + i * hh, sw, Math.min(hh + 1, h - s0 - i * hh), dx + lech, y, 1600 * .28, hh / h * H + 1); }
  c.restore();
}
function ve(g, dt) {
  T += dt; rung = Math.max(0, rung - dt * 28);
  c.setTransform(S, 0, 0, S, 0, 0); if (rung > 0 && !giam) c.translate((Math.random() - .5) * rung, (Math.random() - .5) * rung);
  nenTroi();
  if (tenAo) veBien();
  // tia nắng lay động
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = W * (.2 + i * .15) + Math.sin(T * .25 + i * 2) * 50, a = (.035 + .025 * Math.sin(T * .6 + i * 1.7)) * g.trong / 100; c.fillStyle = `rgba(220,255,190,${a})`; c.beginPath(); c.moveTo(x, L.MAT); c.lineTo(x + 70, L.MAT); c.lineTo(x + 260, 790); c.lineTo(x + 90, 790); c.fill(); }
  c.restore();
  // cống
  const mo = g.congMo > 0; c.drawImage(A.b05, g.congX - 118, g.congY - 92, 236, 236 * A.b05.height / A.b05.width);
  if (mo && Math.random() < .5) them(1, g.congX - 60, g.congY + 10, { v: 120, r: 9, s: 1 });
  if (g.cong > 0) vongCho(g.congX, g.congY - 6, 34, 1 - g.cong / 50, '#8fe6dc');
  else { const p = .5 + .5 * Math.sin(T * 4), can = g.trong < 60 || g.quai.some(k => k.loai === 'Q02' && k.tt === 'met'); c.strokeStyle = can ? `rgba(255,226,122,${.5 + p * .5})` : 'rgba(255,244,216,.5)'; c.lineWidth = can ? 7 : 3; c.beginPath(); c.arc(g.congX, g.congY - 6, can ? 98 + p * 8 : 96, 0, 7); c.stroke(); }

  for (const b of g.ban) if (b.loai !== 'E17') veBan(b, dt);
  cuong(0, dt); cuong(1, dt);
  for (const b of g.ban) if (b.loai === 'E17') veBan(b, dt);
  for (const e of g.trung) { const p = e.t / 7, s = 50 + p * 12, l = p > .7 ? Math.sin(T * 26) * .14 : e.lac ? Math.sin(T * 40) * .25 : Math.sin(T * 2 + e.id) * .05; if (e.nhanh) { c.fillStyle = 'rgba(180,255,190,.28)'; c.beginPath(); c.arc(e.x, e.y, s * .72, 0, 7); c.fill(); } tinh(A.f10, e.x, e.y, s, 1, l); }
  for (const q of g.cam) { const im = q.loai === 'rau' ? A.f02 : q.loai === 'bot' ? A.f11 : A[L.CAM[q.lv].anh]; const thiu = q.day > 5; if (thiu) c.globalAlpha = .55 + .2 * Math.sin(T * 9); tinh(im, q.x, q.y - 8, q.loai === 'rau' ? 62 : q.loai === 'bot' ? 50 : 42, 1, Math.sin(q.t * 2 + q.id) * .4); c.globalAlpha = 1; }

  // cá chết đói: lật bụng, nổi dần lên mặt nước rồi mờ đi
  for (let i = xac.length - 1; i >= 0; i--) { const q = xac[i]; q.t += dt; if (q.t > 7) { xac.splice(i, 1); continue; } q.y = Math.max(L.MAT + 16, q.y - 85 * dt); c.globalAlpha = Math.min(1, (7 - q.t) / 2); tinh(A[q.im], q.x, q.y + Math.sin(T * 2 + q.x) * 3, q.co, q.h, Math.sin(T * 1.3 + q.x) * .08, 1, 1 - 2 * Math.min(1, q.t / .6)); c.globalAlpha = 1; }
  // cá: nhỏ vẽ sau để không bị che
  for (const f of [...g.ca].sort((a, b) => b.co - a.co)) {
    const k = L.CA[f.loai], h = mem('h' + f.id, f.huong, 15, dt), co = mem('c' + f.id, k.co[f.co], 5, dt), v = Math.hypot(f.vx, f.vy);
    vien['p' + f.id] = (vien['p' + f.id] || f.id) + dt * (4 + v * .055);
    const doi = f.doi > L.DOI, y = f.y + Math.sin(T * 1.7 + f.id) * 4, hh = Math.abs(h) < .42 ? (h < 0 ? -.42 : .42) : h;
    uon(A[ANHCA(f) + (doi ? '_doi' : '')], f.x, y, co * (1 + f.lo * .25), hh, vien['p' + f.id], .05 + Math.min(.05, v * .0004), Math.max(-.35, Math.min(.35, f.vy * .003)) * (hh > 0 ? 1 : -1), f.nhai ? Math.sin(f.nhai * 28) : 0);
    if (doi) { const con = Math.max(0, L.conSong(f, g)), gap = con < 8, bx = f.x + 10, by = y - co * .48; bongNoi(bx, by, f.loai === 'C15' && f.co === 2 ? A.C00_bot : f.loai === 'C03' ? A.f02 : f.co === 0 ? A.f11 : A.f01, gap);
      vongCho(bx, by - 22, 29, con / L.HAN[L.CO[f.co]], gap ? '#e8543a' : '#ffb84a'); chuVe(Math.ceil(con) + '', bx + 46, by - 10, gap ? 40 : 32, gap ? '#ff9a80' : '#ffe27a'); }
  }
  for (const k of g.quai) veKhach(g, k, dt);
  for (const b of g.bot) { const s = 74 + Math.sin(T * 4 + b.id) * 3, sap = b.noi > 5.5; if (sap) c.globalAlpha = .55 + .45 * Math.sin(T * 16); tinh(A[b.anh], b.x, b.y, 48, 1, Math.sin(T * 1.5 + b.id) * .2); tinh(A.bot, b.x, b.y, s); c.globalAlpha = 1; }

  // tia nước
  for (let i = tia.length - 1; i >= 0; i--) { const t = tia[i]; t.t += dt;
    if (t.cot) { const p = t.t / .9; if (p > 1) { tia.splice(i, 1); continue; } const gr = c.createLinearGradient(0, t.y, 0, 480); gr.addColorStop(0, `rgba(200,250,255,${.75 * (1 - p)})`); gr.addColorStop(1, 'rgba(200,250,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(t.x - 34, t.y - 40); c.lineTo(t.x + 34, t.y - 40); c.lineTo(t.x + 190, 480); c.lineTo(t.x - 190, 480); c.fill(); if (Math.random() < .7) them(2, t.x, t.y - 60, { v: 160, len: 300, r: 9, s: .8 }); continue; }
    const p = t.t / .3; if (p > 1) { tia.splice(i, 1); continue; } c.globalAlpha = 1 - p * p; tinh(A['w0' + (t.lv + 1)], t.x, t.y, (120 + t.lv * 26) * (.55 + p * .7), 1, t.a + p * .6); c.globalAlpha = 1; }
  veHat(dt);
  // nước đục phủ lên phần dưới nước
  const duc = mem('duc', Math.max(0, 1 - g.trong / 85), 2, dt);
  if (duc > .01) { const gr = c.createLinearGradient(0, L.MAT, 0, H); gr.addColorStop(0, `rgba(122,112,48,${duc * .38})`); gr.addColorStop(1, `rgba(92,74,30,${duc * .72})`); c.fillStyle = gr; c.fillRect(-10, L.MAT, W + 20, H); }
  // chổi quét qua lại, kéo theo một vệt nước trong
  for (let i = choi.length - 1; i >= 0; i--) { const q = choi[i]; q.t += dt; const p = q.t / .5; if (p > 1) { choi.splice(i, 1); continue; }
    c.globalAlpha = (1 - p) * .5; c.strokeStyle = '#d8fff4'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.arc(q.x, q.y - 60, 130, PI * .75, PI * (.75 - .5 * p), true); c.stroke();
    c.globalAlpha = Math.min(1, (1 - p) * 4); tinh(A.f15, q.x + Math.cos(p * PI) * -90, q.y - 40, 190, 1, Math.cos(p * PI) * .5); c.globalAlpha = 1; }
  // mép nước
  c.strokeStyle = 'rgba(235,255,250,.75)'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 40) c.lineTo(x, L.MAT + Math.sin(x * .013 + T * 1.6) * 3.5); c.stroke();
  if (g.bao) veBao(g);
  for (let i = chu.length - 1; i >= 0; i--) { const q = chu[i]; q.t += dt; const d = q.lau ? 2.4 : 1.1; if (q.t > d) { chu.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (d - q.t) * 3); chuVe(q.s, Math.max(180, Math.min(W - 180, q.x)), q.y - q.t * 46, 34, q.m); c.globalAlpha = 1; }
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
  else if (b.loai === 'E06') tinh(A.E06, b.x, b.y + Math.sin(T * 1.8) * 4, 132, h || 1, lam ? .3 * h : Math.sin(T * 1.4) * .05);
  else if (b.loai === 'E08') uon(A.E08, b.x, b.y, 140, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * 7, .08, Math.sin(T * 2) * .12);
  else if (b.loai === 'E09') tinh(A.E09, b.x, b.y - 34, 165, h || 1, Math.sin(T * 5) * .04, lam ? 1.12 : 1);
  else tinh(A.E17, b.x + (b.ben ? 14 : -14), b.y, 112, b.ben ? -1 : 1, b.di ? 0 : (b.ben ? 1 : -1) * 1.25, 1 + Math.sin(T * 3) * .03, 1);
  if (b.loai === 'E03' && Math.random() < .06) them(1, b.x + 40, b.y - 50, { v: 20, len: 50, r: 7, s: 1.4 });
}
function veKhach(g, k, dt) {
  const met = k.tt === 'met', im = A[k.loai + (k.dau > .16 ? '_dau' : '')], h = mem('khach' + k.id, k.huong, 7, dt), giat = k.dau > 0 ? (Math.random() - .5) * 10 : 0;
  if (k.loai === 'Q01') { const s = 190; tinh(im, k.x + giat, k.y, s, h > 0 ? 1 : -1, met ? Math.sin(T * 3) * .22 : Math.sin(T * 4) * .07); }
  else if (k.loai === 'D03') tinh(im, k.x + giat, k.y, 215, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, Math.sin(T * 6) * .1, 1 + Math.sin(T * 9) * .05, 1 - Math.sin(T * 9) * .05);
  else if (k.loai === 'D01' || k.loai === 'Q09') uon(im, k.x + giat, k.y, 250, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (8 + Math.abs(k.vx) * .03), .07, k.vy * .002 * Math.sign(h));
  else { uon(im, k.x + giat, k.y, 380, Math.abs(h) < .4 ? (h < 0 ? -.4 : .4) : h, T * (met ? 2 : 4), .045, met ? Math.sin(T * 2) * .05 : 0, k.hut ? 1 : k.nhai ? .8 : 0);
    if (k.hut && k.tt !== 'met') { c.strokeStyle = 'rgba(235,255,250,.5)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const p = (T * 1.4 + i / 4) % 1; c.globalAlpha = p; c.beginPath(); c.arc(k.x + k.huong * 90, k.y, 40 + (1 - p) * 330, k.huong > 0 ? -.6 : PI - .6, k.huong > 0 ? .6 : PI + .6); c.stroke(); } c.globalAlpha = 1; } }
  if (k.tt === 'di') return;
  const y = k.y - (k.loai === 'Q02' ? 150 : k.loai === 'D01' ? 88 : 122), w = 130;
  if (!met) { c.fillStyle = '#4a2a12'; vuong(k.x - w / 2 - 5, y - 5, w + 10, 24, 12); c.fillStyle = '#fff4d8'; vuong(k.x - w / 2, y, w, 14, 7); c.fillStyle = '#e8543a'; vuong(k.x - w / 2, y, Math.max(8, w * k.mau / k.max), 14, 7); }
  else { const p = .5 + .5 * Math.sin(T * 7); if (k.loai === 'Q01') { c.strokeStyle = `rgba(255,226,122,${.6 + p * .4})`; c.lineWidth = 8; c.beginPath(); c.arc(k.x, k.y, 108 + p * 12, 0, 7); c.stroke(); chuVe('Chạm ' + (3 - k.cham), k.x, y, 40, '#ffe27a'); } else { chuVe(Math.abs(k.x - g.congX) < 270 ? 'Mở cống!' : 'Rải cám về phía cống', k.x, y, 38, '#ffe27a'); } for (let i = 0; i < 3; i++) { const a = T * 3 + i * 2.1; sao(k.x + Math.cos(a) * 62, k.y - (k.loai === 'Q02' ? 100 : 78) + Math.sin(a) * 14, 11, '#ffe27a'); } }
  k.bung.forEach((m, i) => { const x = k.x + (i - (k.bung.length - 1) / 2) * 66, yy = y - (met ? 74 : 46); c.fillStyle = 'rgba(255,250,235,.95)'; c.beginPath(); c.arc(x, yy, 28, 0, 7); c.fill(); tinh(A[ANHCA(m.ca)], x, yy, 48); vongCho(x, yy, 29, Math.max(0, m.t / L.CUU), '#ff8a5c'); });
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
window.Ve = { datTen(t) { tenAo = t; }, nap, datCo, ve, suKien, xoaHet() { hat = []; chu = []; tia = []; xac = []; choi = []; vien = {}; rung = 0; } };
})();
