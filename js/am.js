/* Âm thanh tự tạo bằng code: tiếng nước, xu, và khúc nhạc ngũ cung ngẫu hứng. Không dùng file nhạc của ai. */
(function () {
'use strict';
let C = null, tong, nhacG, on = true, nhip = 0, hen = null, nen = null;
try { on = localStorage.getItem('aonha.tieng') !== '0'; } catch (e) {}
function mo() {
  if (!C) {
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
    C = new K(); tong = C.createGain(); tong.gain.value = on ? .55 : 0; tong.connect(C.destination);
    nhacG = C.createGain(); nhacG.gain.value = .32; const d = C.createDelay(1), f = C.createGain(); d.delayTime.value = .33; f.gain.value = .28;
    nhacG.connect(tong); nhacG.connect(d); d.connect(f); f.connect(d); f.connect(tong);
    nen = C.createBuffer(1, C.sampleRate, C.sampleRate); const a = nen.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  if (C.state !== 'running') C.resume();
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
  canh: t => [0, .24, .48, .72].forEach((k, i) => { not(i % 2 ? 196 : 262, t + k, .22, .3, 'sawtooth', 0, i % 2 ? 165 : 220); not(70, t + k, .2, .4, 'sine', 0, 40); }),
  bao: t => [0, .3].forEach(k => { not(330, t + k, .2, .22, 'triangle', 0, 262); }),
  nuot: t => not(330, t, .25, .25, 'sine', 0, 90),
  cuu: t => [659, 880, 1175].forEach((f, i) => not(f, t + i * .06, .25, .16, 'triangle')),
  met: t => not(700, t, .5, .16, 'sine', 0, 220),
  thang: t => [523, 587, 784, 880, 1047, 1175, 1568].forEach((f, i) => not(f, t + i * .13, .6, .2, 'triangle')),
  thua: t => [440, 392, 330, 262].forEach((f, i) => not(f, t + i * .22, .5, .16, 'triangle')),
};
const last = {};
function keu(k) { if (!C || !on || !T[k]) return; const t = C.currentTime; if (last[k] && t - last[k] < .05) return; last[k] = t; T[k](t + .005); }
const THANG = [294, 330, 392, 440, 494, 588, 660, 784, 880]; let vt = 4;
function nhac() {           // gảy từng tiếng như đàn tranh, mỗi lần một khác
  if (C && on && C.state === 'running' && !document.hidden) {
    const t = C.currentTime + .05, manh = nhip % 4 === 0;
    if (manh || Math.random() < .62) { vt = Math.max(0, Math.min(8, vt + Math.round((Math.random() - .5) * 4))); not(THANG[vt], t, 1.3, .17, 'triangle', nhacG); not(THANG[vt] * 2.01, t, .5, .04, 'sine', nhacG); if (Math.random() < .14) not(THANG[Math.min(8, vt + 1)], t + .1, .8, .09, 'triangle', nhacG); }
    if (nhip % 8 === 0) not([147, 196, 220][(nhip / 8) % 3], t, 2.4, .2, 'sine', nhacG);
    nhip++;
  }
  hen = setTimeout(nhac, 340);
}
window.Am = { mo() { mo(); if (C && !hen) nhac(); }, keu, get on() { return on; }, doi() { on = !on; try { localStorage.setItem('aonha.tieng', on ? '1' : '0'); } catch (e) {} mo(); if (C) tong.gain.setTargetAtTime(on ? .55 : 0, C.currentTime, .05); return on; } };
})();
