/* Âm thanh tự tạo bằng code: tiếng nước, xu, và nhạc ứng tác theo từng vùng. Không dùng file nhạc của ai. */
(function () {
'use strict';
let C = null, tong, nhacG, on = true, nhip = 0, hen = null, nen = null, nghi = false, ngu = 0;
/* hai nút riêng: on là tiếng khi chơi (màn chơi, ao nuôi, câu cá), cho là nhạc ở màn hình chờ. Ai đã tắt tiếng từ trước khi có nút thứ hai thì nhạc chờ cũng tắt sẵn */
let cho = true, dangChoi = true;
try { on = localStorage.getItem('aonha.tieng') !== '0'; const v = localStorage.getItem('aonha.nhacCho'); cho = v === null ? on : v !== '0'; if (v === null) localStorage.setItem('aonha.nhacCho', on ? '1' : '0'); } catch (e) {}
const nghe = () => dangChoi ? on : cho, ghi = (k, v) => { try { localStorage.setItem('aonha.' + k, v ? '1' : '0'); } catch (e) {} };
/* đỡ hao pin: tắt tiếng, tạm nghỉ hay ẩn game thì cho cả bộ máy tiếng ngủ, cần lại thì đánh thức */
const can = () => nghe() && !nghi && !document.hidden;
function thuc() { clearTimeout(ngu); if (C.state === 'running') return; const p = C.resume(); if (p && p.catch) p.catch(() => {}); }
function choNgu(sau) { clearTimeout(ngu); if (!C) return; if (document.hidden) { if (C.state === 'running') C.suspend(); return; } ngu = setTimeout(() => { if (!can() && C.state === 'running') C.suspend(); }, sau); }
function xet(sau) { if (!C) return; if (can()) { thuc(); if (!hen) nhac(); } else choNgu(sau); }
function mo() {
  if (!C) {
    if (!nghe()) return;
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
    C = new K(); tong = C.createGain(); tong.gain.value = .55; tong.connect(C.destination);
    nhacG = C.createGain(); nhacG.gain.value = .27; const loc = C.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 2400; loc.Q.value = .4; nhacG.connect(loc); loc.connect(tong);   // nhạc nền êm: không tiếng vang, bớt chói
    nen = C.createBuffer(1, C.sampleRate, C.sampleRate); const a = nen.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  xet(0);
}
function not(f, t, d, v, kieu, ra, f2) {
  const o = C.createOscillator(), g = C.createGain(); o.type = kieu || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(ra || tong); o.start(t); o.stop(t + d + .03);
}
function xi(t, d, v, f1, f2) {
  const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = nen; b.type = 'bandpass'; b.Q.value = 1.1; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(tong); s.start(t, Math.random() * .5, d + .05);
}
const T = {
  moi: t => not(520, t, .1, .12, 'sine', 0, 300),
  an: t => { not(300, t, .07, .2, 'triangle', 0, 180); not(260, t + .08, .07, .16, 'triangle', 0, 160); },
  lon: t => [523, 659, 784, 1047].forEach((f, i) => not(f, t + i * .07, .22, .16, 'triangle')),
  de: t => not(660, t, .16, .16, 'sine', 0, 990),
  no: t => not(420, t, .12, .12, 'sine', 0, 1100),
  nhat: t => { not(1175, t, .1, .14, 'triangle'); not(1568, t + .07, .25, .16, 'triangle'); },
  ngoc: t => [784, 988, 1318].forEach((f, i) => not(f, t + i * .06, .4, .1)),
  mua: t => { not(392, t, .1, .18, 'triangle'); not(587, t + .09, .2, .18, 'triangle'); },
  moHop: t => [523, 659, 784, 1047, 1318].forEach((f, i) => not(f, t + i * .05, .35, .13, 'triangle')),
  chich: t => { for (let i = 0; i < 5; i++) not(90 + (i % 2) * 70, t + i * .06, .07, .13, 'sawtooth', 0, 60); xi(t, .3, .22, 3200, 1400); },
  luoi: t => not(900, t, .12, .16, 'sine', 0, 260),
  mo: t => [440, 587, 880].forEach((f, i) => not(f, t + i * .09, .3, .13, 'triangle')),
  het: t => not(200, t, .18, .16, 'triangle', 0, 140),
  thoi: t => not(150, t, .3, .16, 'sine', 0, 80),
  vo: t => xi(t, .09, .2, 2400, 900),
  trung: t => { xi(t, .13, .42, 1500, 500); not(240, t, .09, .15, 'sine', 0, 120); },
  phut: t => xi(t, .6, .5, 500, 1900),
  quet: t => { xi(t, .16, .4, 2600, 900); xi(t + .17, .16, .3, 900, 2400); },
  cong: t => xi(t, 2.6, .4, 380, 900),
  /* quái sắp tới: tùng tùng rồi đàn tranh, sáo chạy câu ngắn đi lên, cùng giọng với nhạc nền của ao đang chơi; nhạc nền nhỏ lại nhường tiếng */
  canh: t => {
    nhuong(t, 1.75); [[0, 1], [.17, .7], [.68, 1], [1.02, .75], [1.36, 1]].forEach(([k, v]) => phat('trongCon', 150, t + k, .3 * v));
    [[.34, 4, .8], [.51, 5, .85], [.68, 6, .9], [.85, 7, 1], [1.19, 6, .85], [1.36, 8, 1]].forEach(([k, n, v]) => { phat('tranh', cao(n), t + k, .24 * v); phat('sao', cao(n), t + k, .08 * v); });
    [.51, .85, 1.19].forEach(k => phat('phach', 900, t + k, .09));
  },
  bao: t => { phat('trongCon', 170, t, .4); [[0, 7], [.15, 5], [.3, 7]].forEach(([k, n]) => phat('tranh', cao(n), t + k, .26)); },
  nuot: t => not(330, t, .25, .25, 'sine', 0, 90),
  bat: t => { not(300, t, .12, .22, 'triangle', 0, 460); not(520, t + .11, .16, .16, 'triangle', 0, 390); },
  cuu: t => [659, 880, 1175].forEach((f, i) => not(f, t + i * .06, .25, .16, 'triangle')),
  met: t => not(700, t, .5, .16, 'sine', 0, 220),
  thang: t => [523, 587, 784, 880, 1047, 1175, 1568].forEach((f, i) => not(f, t + i * .13, .6, .2, 'triangle')),
  thua: t => [440, 392, 330, 262].forEach((f, i) => not(f, t + i * .22, .5, .16, 'triangle')),
};
const last = {};
function keu(k) { if (!C || !nghe() || !T[k] || document.hidden) return; if (!can()) { thuc(); choNgu(1800); } const t = C.currentTime; if (last[k] && t - last[k] < .05) return; last[k] = t; T[k](t + .005); }
/* ---------- nhạc theo vùng: mỗi ao một nhạc cụ, một điệu riêng, đều tươi sáng nhẹ nhàng. Giai điệu soạn mới cho game này, không chép bài của ai ---------- */
/* nốt: hoà âm riêng của từng nhạc cụ được dựng sẵn thành mẫu tiếng rồi mới phát, máy yếu vẫn chạy êm */
const mauTieng = {};
function mau(ten, f) {                                   // dựng một tiếng đàn, cồng, trống... ở cao độ f
  const k = ten + Math.round(f * 4); if (mauTieng[k]) return mauTieng[k]; const [d, ham] = DUNG[ten], n = Math.ceil(C.sampleRate * d), b = C.createBuffer(1, n, C.sampleRate), a = b.getChannelData(0); ham(a, f, C.sampleRate, d);
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(a[i])); const v = 1 / (m || 1), duoi = C.sampleRate * .03; for (let i = 0; i < n; i++) a[i] *= v * Math.min(1, (n - i) / duoi); return mauTieng[k] = b;
}
const P2 = Math.PI * 2;
const day = (sang, tat, cung) => (a, f, r) => {          // dây gảy: vòng trễ có lọc, sang là độ trong, tat là độ ngân
  const L = r / f - .5, n = Math.floor(L), le = L - n, v = new Float32Array(n + 2); let t = 0; for (let i = 0; i < v.length; i++) { t += (Math.random() * 2 - 1 - t) * sang; v[i] = t; } const g = i => v[(i % v.length + v.length) % v.length]; let p = 0, cu = 0;
  for (let i = 0; i < a.length; i++) { const x = g(p - n) * (1 - le) + g(p - n - 1) * le, y = (x * (1 - cung) + cu * cung) * tat; cu = x; if (i < v.length) a[i] = v[i % v.length]; else { a[i] = y; v[p % v.length] = y; } p++; }
};
const cong = (tl, rung) => (a, f, r) => { for (let i = 0; i < a.length; i++) { const t = i / r; let s = 0; for (const [h, v, d] of tl) s += v * Math.exp(-t * d) * Math.sin(P2 * f * h * t + h); a[i] = s * Math.min(1, t * 260) * (1 + rung * Math.sin(P2 * 4.6 * t) * Math.min(1, t)); } };
const hoi = (hoaAm, gio, rung, vao) => (a, f, r, d) => { let q = 0, lo = 0; for (let i = 0; i < a.length; i++) { const t = i / r, v = Math.min(1, t / vao) * Math.min(1, (d - t) / .16) * (.85 + .15 * Math.sin(P2 * rung * .5 * t)); q += P2 * f * (1 + .007 * Math.sin(P2 * rung * t) * Math.min(1, t * 2.4) - .02 * Math.exp(-t * 26)) / r; let s = 0; for (let h = 0; h < hoaAm.length; h++) s += hoaAm[h] * Math.sin(q * (h + 1)); lo += (Math.random() * 2 - 1 - lo) * .25; a[i] = (s + lo * gio) * Math.max(0, v); } };
const trong = (tut, tieng) => (a, f, r) => { let q = 0; for (let i = 0; i < a.length; i++) { const t = i / r; q += P2 * f * (1 + 1.4 * Math.exp(-t * tut)) / r; a[i] = Math.sin(q) * Math.exp(-t * 7) + (Math.random() * 2 - 1) * tieng * Math.exp(-t * 60); } };
const go = (cao, tat) => (a, f, r) => { for (let i = 0; i < a.length; i++) { const t = i / r; a[i] = (Math.sin(P2 * f * t) + .6 * Math.sin(P2 * f * cao * t)) * Math.exp(-t * tat) + (Math.random() * 2 - 1) * .25 * Math.exp(-t * 190); } };
const em = (k, ham) => (a, f, r, d) => { ham(a, f, r, d); for (let i = 0; i < a.length; i++) a[i] *= Math.exp(-k * i / r); };   // nốt gảy tắt nhanh, không ngân dài
const DUNG = {
  tranh: [.75, em(4.2, day(.55, .996, .34))], bau: [.9, cong([[1, 1, 4.6], [2, .3, 7], [3, .08, 10]], 0)], kim: [.6, em(5, day(.42, .992, .42))], tamThapLuc: [.6, em(5, day(.6, .994, .32))], trung: [.5, cong([[1, 1, 9], [3.9, .2, 26]], 0)], da: [.6, cong([[1, 1, 7.5], [2.76, .16, 16]], 0)],
  sao: [.62, hoi([1, .22, .07, .02], .05, 5, .05)], khen: [.5, hoi([1, .34, .28, .1, .06], .02, 3, .04)], saranai: [.5, hoi([1, .5, .3, .14, .06], .02, 5, .04)],
  trongCon: [.3, trong(34, .2)], phach: [.16, go(2.7, 46)], songLoan: [.12, go(1.9, 60)], sinhTien: [.2, go(5.3, 34)],
};
/* to: cân âm lượng; goc: nốt đô (Hz); nhip: số phách một phút; ca: đàn hát chính, thay: đàn thay phiên, dem: đàn rải hợp âm; ai, bi: hai câu nhạc, mỗi câu 4 ô, mỗi ô 8 nốt móc:
   0 đô, 1 rê, 2 mi, 3 son, 4 la, 5 đô cao, 6 rê, 7 mi, 8 son; dấu chấm là nghỉ. go: tiết tấu nhẹ [nhạc cụ, cao độ, 8 nốt] */
const VUNG = {
  b01: { to: 1.3, goc: 294, nhip: 104, ca: 'tranh', thay: 'sao', dem: 'tranh', ai: '5.4.3.2. 3.4.5... 4.3.2.1. 3.......', bi: '7.5.4.5. 7.8.7.5. 6.4.3.6. 5.......', go: [['sinhTien', 1500, '..o...o.']] },                                       // Ao Nhà: đàn tranh, sáo
  b06: { to: 0.75, goc: 294, nhip: 108, ca: 'sao', thay: 'tranh', dem: 'kim', ai: '2.3.5.55 4.3.2... 4.5.4.3. 1..2.3..', bi: '4.5.7.5. 3.5.7... 6.7.6.3. 5.......', go: [['phach', 900, 'x..o..o.']] },                                              // Ao Đình: sáo trúc, phách
  b07: { to: 0.8, goc: 262, nhip: 116, ca: 'khen', thay: 'sao', dem: 'kim', ai: '0.2.3.23 5.3.2... 4.5.4.35 3.......', bi: '5.4.5.7. 7.5.3.5. 6.6.7.6. 5..55...', go: [['trongCon', 260, 'x...o.o.'], ['sinhTien', 1600, '..o...o.']] },                 // Ao Vùng Cao: khèn, sáo Mông
  b08: { to: 1.7, goc: 294, nhip: 100, ca: 'kim', thay: 'bau', dem: 'tranh', ai: '3.5.4.3. 2.3.2... 1.4.3.4. 3.......', bi: '4..54.5. 7..53... 6.5.4.3. 5.......', go: [['songLoan', 1250, '..x...x.']] },                                           // Đìa Miền Tây: đàn kìm, đàn bầu, song loan
  b12: { to: 0.95, goc: 294, nhip: 122, ca: 'trung', thay: 'da', dem: 'trung', ai: '0235.532 4.5.7.5. 4545.4.3 3.6.3...', bi: '5757.5.4 3535.3.2 3636.6.7 5.5.5...', go: [['trongCon', 240, 'x..o..o.']] },                 // Ao Tây Nguyên: đàn t'rưng, đàn đá
  b09: { to: 0.7, goc: 294, nhip: 104, ca: 'bau', thay: 'sao', dem: 'tranh', ai: '5..75.4. 3..45... 4.5.7.5. 6.......', bi: '7.8.7.5. 5.4.3... 3.4.6.4. 5.......', go: [['phach', 800, '..o...o.']] },                                                // Đầm Phá: đàn bầu, sáo
  b13: { to: 0.8, goc: 262, nhip: 118, ca: 'saranai', thay: 'sao', dem: 'kim', ai: '3.3435.. 4.3.2.0. 4.4.5454 3..3....', bi: '7.7675.. 5.5.7.5. 6.6.7.6. 5..5....', go: [['trongCon', 230, 'x..ox.o.'], ['trongCon', 330, '..o..o.o']] },              // Ao Tháp Chăm: kèn saranai, trống nhỏ
  b10: { to: 0.65, goc: 294, nhip: 122, ca: 'sao', thay: 'tamThapLuc', dem: 'tamThapLuc', ai: '5.5.7.5. 4.5.4.2. 4.4.5.7. 6.3.3...', bi: '8.7.5.7. 8.7.5... 6.7.6.4. 5.5.5...', go: [['trongCon', 250, 'x..x..o.'], ['sinhTien', 1500, 'o.o.o.oo']] },      // Ao Hội Làng: sáo, tam thập lục, trống con
  b14: { to: 1.7, goc: 294, nhip: 98, ca: 'tamThapLuc', thay: 'sao', dem: 'tranh', ai: '7.5.3.5. 4.5.2... 4.7.5.4. 6.3.....', bi: '5.7.8.7. 7.5.3... 6.7.6.3. 5.......', go: [['phach', 1000, '....o...']] },               // Ao Phố Hội: tam thập lục trong như hộp nhạc
  b11: { to: 0.8, goc: 294, nhip: 96, ca: 'sao', thay: 'kim', dem: 'tranh', ai: '3..55.7. 5..43... 4..57.5. 6.......', bi: '8..75.7. 7..53.5. 6.3.4.6. 5.......', go: [['sinhTien', 1300, 'x...x...'], ['trongCon', 220, '....o.o.']] },   // Ao Cung Đình Huế: sáo, đàn nguyệt, trống nhỏ
  b22: { to: .75, goc: 330, nhip: 108, ca: 'bau', thay: 'kim', dem: 'tranh', ai: '3.5.5.4. 3.2.3... 1.4.5.4. 3.......', bi: '7..57.8. 7.5.4... 6.4.3.6. 5.......', go: [['songLoan', 1250, 'x..x..x.']] },                    // Ao Chợ Nổi: đàn bầu, đàn kìm, song loan
  b23: { to: 1.35, goc: 262, nhip: 102, ca: 'tranh', thay: 'kim', dem: 'tranh', ai: '5.7.5.4. 5.3.2... 4.3.4.5. 3.......', bi: '8.7.5.7. 5.4.5... 6.6.4.3. 5.......', go: [['phach', 900, '..x...o.']] },                    // Ao Núi Bà Đen: đàn tranh, đàn kìm
  b24: { to: 1.7, goc: 330, nhip: 90, ca: 'tamThapLuc', thay: 'sao', dem: 'tamThapLuc', ai: '5...7.5. 4..53... 4...5.7. 6.......', bi: '8..75... 7..54... 6..43.4. 5.......', go: [['sinhTien', 1700, '....o...']] },       // Hồ Đà Lạt: tam thập lục, sáo, thong thả như sương
  b25: { to: 1.2, goc: 294, nhip: 114, ca: 'da', thay: 'sao', dem: 'trung', ai: '0.3.5.3. 2.3.5... 4.5.7.5. 6.3.6...', bi: '7.5.7.8. 5.7.5... 6.4.6.7. 5.......', go: [['trongCon', 240, 'x...o...']] },                     // Ao Gành Đá Đĩa: đàn đá Phú Yên, sáo
  b26: { to: .75, goc: 262, nhip: 90, ca: 'sao', thay: 'da', dem: 'tranh', ai: '5..45... 7..54... 4..34.5. 3.......', bi: '8..78... 7..57... 6..46.3. 5.......', go: [['trongCon', 210, 'x.......']] },                      // Ao Phong Nha: sáo vang trong hang, đàn đá
  b27: { to: .75, goc: 330, nhip: 106, ca: 'sao', thay: 'tranh', dem: 'tamThapLuc', ai: '3.4.5.7. 5..43... 4.5.4.3. 1..23...', bi: '7.8.7.5. 4.5.7... 6.7.6.4. 5.......', go: [['phach', 950, 'x...o.o.']] },                  // Ao Tràng An: sáo, đàn tranh, phách như hát xẩm
  b28: { to: 1.5, goc: 262, nhip: 112, ca: 'kim', thay: 'khen', dem: 'kim', ai: '5.5.7.5. 4.2.4... 5.4.2.1. 3..3....', bi: '7.7.8.7. 5.4.5... 6.4.6.7. 5..5....', go: [['sinhTien', 1500, 'x.o.x.oo']] },                       // Ao Ba Bể: đàn tính, chùm xóc nhạc
  b29: { to: .85, goc: 262, nhip: 88, ca: 'bau', thay: 'tamThapLuc', dem: 'tranh', ai: '3..5.75. 8..75... 7..5.45. 6.......', bi: '8...7.8. 7..53... 6..7.46. 5.......', go: [['sinhTien', 1300, 'x...o...'], ['trongCon', 200, 'x.......']] },   // Ao Vịnh Hạ Long: đàn bầu ngân trên sóng
};
const TO = { tranh: .24, bau: .24, kim: .24, tamThapLuc: .17, trung: .22, da: .16, sao: .12, khen: .12, saranai: .11, trongCon: .09, phach: .05, songLoan: .06, sinhTien: .02 };
const THANG = [0, 2, 4, 7, 9], HOP = { a: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], b: [[5, 9, 12], [0, 4, 7], [7, 11, 14], [0, 4, 7]] }, RAI = [0, 1, 2, 1, 0, 2, 1, 2], BAI = ['a', 'a', 'b', 'a', 'b', '-'];   // bài: câu a hai lần, câu b, về a, rồi nghỉ lấy hơi
VUNG.b21 = VUNG.b09; let vung = VUNG.b01, nhipToi = 0, kenh = null, tai = 0;
function danh(ten, f, t, v) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = mau(ten, f); g.gain.value = v * (TO[ten] || .1) * (.92 + Math.random() * .16); s.connect(g); g.connect(kenh); s.start(t); }
const cao = i => vung.goc * Math.pow(2, (THANG[i % 5] + 12 * Math.floor(i / 5)) / 12), nua = k => vung.goc * Math.pow(2, k / 12);
function motPhach(t) {
  const i = nhip % 32, o = Math.floor(nhip / 32), cau = BAI[o % BAI.length], buoi = i >> 3, k = i % 8, hop = HOP[cau === 'b' ? 'b' : 'a'][buoi], ca = Math.floor(o / BAI.length) % 2 ? vung.thay : vung.ca;
  const n = cau === '-' ? '.' : vung[cau === 'a' ? 'ai' : 'bi'].replace(/ /g, '')[i]; if (n !== '.') danh(ca, cao(+n), t, k % 4 ? .85 : 1);
  if (k % 2 === 0 || cau === '-') danh(vung.dem, nua(hop[RAI[k]]), t + .006, cau === '-' ? .5 : .32);                   // đệm rải hợp âm trưởng, nhẹ hơn đàn chính
  if (cau === '-' && k === 4) danh(vung.thay, nua(hop[2] + 12), t, .5);
  for (const [ten, f, mach] of vung.go) if (mach[k] !== '.') danh(ten, f, t, mach[k] === 'x' ? 1 : .6);
  nhip++;
}
function phat(ten, f, t, v) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = mau(ten, f); g.gain.value = v; s.connect(g); g.connect(tong); s.start(t); }   // tiếng đàn, trống cho thông báo, không đi qua đường nhạc nền
function nhuong(t, lau) { const k = nhacG.gain; k.cancelScheduledValues(t); k.setTargetAtTime(.08, t, .06); k.setTargetAtTime(.27, t + lau, .35); }
function doiVung(m) {                                    // sang ao khác: nhạc cũ nhỏ dần, nhạc vùng mới vào
  const v = VUNG[m] || VUNG.b01; if (v === vung && kenh) return; vung = v; nhip = 0; if (!C) return; const t = C.currentTime; if (kenh) { const k = kenh; k.gain.setTargetAtTime(0, t, .35); setTimeout(() => k.disconnect(), 5500); } kenh = C.createGain(); kenh.gain.setValueAtTime(0, t); kenh.gain.linearRampToValueAtTime(v.to, t + 1.4); kenh.connect(nhacG); nhipToi = t + .6;
  const lam = []; for (const [ten, f] of v.go) lam.push([ten, f]); for (let i = 0; i < 9; i++) lam.push([v.ca, cao(i)]); for (const h of HOP.a) for (const k of h) lam.push([v.dem, nua(k)]); for (let i = 0; i < 9; i++) lam.push([v.thay, cao(i)]); lam.push(['trongCon', 150], ['trongCon', 170], ['phach', 900]); for (let i = 4; i < 9; i++) lam.push(['tranh', cao(i)], ['sao', cao(i)]); const lan = ++tai; const buoc = () => { if (lan !== tai || !lam.length) return; mau(...lam.shift()); setTimeout(buoc, 45); }; buoc();   // dựng sẵn từng tiếng một, rải ra để hình không khựng
}
function nhac() {
  if (!can()) { hen = null; return; }
  if (C.state === 'running') { const t = C.currentTime; if (!kenh) { const v = vung; vung = null; doiVung(Object.keys(VUNG).find(k => VUNG[k] === v)); } if (nhipToi < t - .3) nhipToi = t + .06; while (nhipToi < t + .22) { motPhach(nhipToi); nhipToi += 30 / vung.nhip * (nhip % 2 ? 1.06 : .94); } }
  hen = setTimeout(nhac, 90);
}
window.Am = { vung(m) { if (C) doiVung(m); else vung = VUNG[m] || VUNG.b01; }, mo, keu, get on() { return on; }, nghi(v) { if (nghi !== !!v) { nghi = !!v; xet(300); } }, get cho() { return cho; },
  doi() { on = !on; ghi('tieng', on); chinh(); return on; }, doiCho() { cho = !cho; ghi('nhacCho', cho); chinh(); return cho; },
  choi(v) { v = !!v; if (v !== dangChoi) { dangChoi = v; if (C) { vang(); xet(400); } } } };                                // vào màn hay ra màn hình chờ thì theo đúng nút của chỗ đó
function vang() { tong.gain.setTargetAtTime(nghe() ? .55 : 0, C.currentTime, .05); }
function chinh() { mo(); if (!C) return; vang(); if (nghe()) keu('nhat'); else choNgu(400); }
document.addEventListener('visibilitychange', () => xet(0));
})();
