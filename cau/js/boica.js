/* Dáng bơi của cá trong hồ câu. Mỗi con nhớ góc quay, độ chúi, nhịp đuôi, đi theo vận tốc thật nên quẹo thì quay mình từ từ, bơi nhanh thì quẫy nhanh.
   Thân vẽ bằng cá khối của game (../js/ca3d.js); máy không vẽ được khối, hay khối chưa dựng xong, thì cắt lát hình phẳng */
(function () {
'use strict';
const HC = HinhCa, PI = Math.PI, kep = (v, a, b) => Math.max(a, Math.min(b, v)), nho = new Map(), khoi = new Map(); let T = 0, moi = 0;
/* w: 1 là mặt quay phải, -1 quay trái, ở giữa là đang quẹo. vx, vy: vận tốc trên màn hình */
function dang(id, X, Y, w, dt, to = 1) {
  let d = nho.get(id); const nghi = .24 + .13 * Math.sin(T * .5 + id * 2.1), em = k => k * k * (3 - 2 * k), dich = nghi + (PI - 2 * nghi) * em(em(Math.acos(kep(w, -1, 1)) / PI));      // lướt nhanh qua lúc nhìn thẳng mặt
  if (!d) nho.set(id, d = { quay: dich, w: 0, chui: 0, pha: id * 1.7, bien: .06, cong: 0, x: X, y: Y, vx: 0, vy: 0 }); d.luc = T; if (dt <= 0) return d;
  const e = 1 - Math.exp(-10 * dt), vx = (X - d.x) / dt, vy = (Y - d.y) / dt; d.x = X; d.y = Y; if (Math.hypot(vx, vy) < 1500) { d.vx += (vx - d.vx) * e; d.vy += (vy - d.vy) * e; } const v = Math.hypot(d.vx, d.vy);
  d.w += ((dich - d.quay) * 60 - d.w * 13.5) * dt; d.quay += d.w * dt; d.chui += (kep(Math.atan2(d.vy, Math.abs(d.vx) + 60), -.42, .42) - d.chui) * (1 - Math.exp(-6 * dt));
  d.pha += dt * (2.6 + v * .05 + Math.abs(d.w) * 1.8) / Math.pow(to, .55); d.bien += (Math.min(.135, .045 + v * .00036 + Math.abs(d.w) * .014) - d.bien) * (1 - Math.exp(-4 * dt)); d.cong += (kep(d.w * .13, -.34, .34) - d.cong) * (1 - Math.exp(-9 * dt)); return d;
}
/* cá đang bị kéo hay giãy: góc quay và độ chúi do dây quyết định, chỉ nhịp quẫy là của cá */
function ep(id, X, Y, quay, chui, dt, nhanh, bien) { const d = dang(id, X, Y, Math.cos(quay), 0); d.x = X; d.y = Y; d.vx = d.vy = 0; if (dt > 0) d.cong += (kep((quay - d.quay) / dt * .05, -.3, .3) - d.cong) * (1 - Math.exp(-9 * dt)); d.quay = quay; d.w = 0; d.chui = chui; d.pha += dt * nhanh; d.bien += (bien - d.bien) * (1 - Math.exp(-8 * dt)); return d; }

/* dựng khối cho con cá này, mỗi khung hình nhiều nhất một con để hồ không khựng */
function san(ca, v, px) {
  if (!window.Ca3D) return ''; const t = ca.l + (ca.k ? ca.b + ca.k : ''); let o = khoi.get(t);
  if (o && Ca3D.co(t)) { o.luc = T; if (v.k && v.k.dong && T - o.ve > .09 && !moi) { moi = 1; o.ve = T; Ca3D.thay(t, v.im); } return t; }
  if (moi || o && T - o.ve < 2) return ''; moi = 1; khoi.set(t, { luc: T, ve: T }); let im = v.im; if (im.width !== im.height) { const k = document.createElement('canvas'), S = k.width = k.height = Math.max(im.width, im.height); k.getContext('2d').drawImage(im, (S - im.width) / 2, (S - im.height) / 2); im = k; }
  Ca3D.dungKhoi(t, im, false, undefined, px <= 230 ? 256 : px <= 560 ? 512 : 1024); return Ca3D.co(t) ? t : '';
}
function lat(c, im, x, y, rong, h, lac, t, nghieng = 0) {      // hình phẳng: cắt thành nhiều lát dọc, đuôi đưa nhiều, đầu đưa ít
  const n = rong > 300 ? 26 : 9, w = im.width / n, k = rong / im.width, cao = im.height * k; c.save(); c.translate(x, y); c.scale(Math.abs(h) < .15 ? (h < 0 ? -.15 : .15) : h, 1); if (nghieng) c.rotate(nghieng);
  for (let i = 0; i < n; i++) { const v = 1 - i / n, d = Math.sin(t - v * 2.6) * lac * v * v * rong; c.drawImage(im, i * w, 0, Math.min(w + 1, im.width - i * w), im.height, -rong / 2 + i * w * k, -cao / 2 + d, w * k + .8, cao); } c.restore();
}
/* vẽ cả đàn một lượt. dan: [{ ca, X, Y, dai, d: dáng, mo, xa }], khung: { x0, y0, rong, cao, s: điểm ảnh mỗi đơn vị } */
function ve(c, dan, khung, gio) {
  T = gio; moi = 0; const ds = []; for (const p of dan) { const v = HC.hinh(p.ca); if (!v) continue; p.v = v; p.h = Math.cos(p.d.quay); p.ten = san(p.ca, v, p.dai * v.rong * khung.s); ds.push(p); }
  const mo = p => { c.globalAlpha = p.mo === undefined ? 1 : p.mo; }, hat = phan => { for (const p of ds) if (p.v.k) { mo(p); HC.hat(c, p.v, p.X, p.Y, p.dai, p.h, phan, p.d.chui); } c.globalAlpha = 1; }; hat('sau');
  if (ds.some(p => p.ten)) {
    Ca3D.moKhung(khung.rong, khung.cao, Math.round(khung.rong * khung.s), Math.round(khung.cao * khung.s), T);
    for (const p of ds) if (p.ten) { const d = p.d, co = p.dai * p.v.rong; Ca3D.ve(p.ten, { x: p.X - p.h * p.v.lech * co - khung.x0, y: p.Y - khung.y0, co, quay: d.quay, chui: d.chui, pha: d.pha, bien: d.bien / p.v.rong, cong: d.cong / p.v.rong, xa: p.xa || 0, trong: .55, mo: p.mo }); }
    c.drawImage(Ca3D.canvas, khung.x0, khung.y0, khung.rong, khung.cao);
  }
  for (const p of ds) if (!p.ten) { mo(p); const co = p.dai * p.v.rong; lat(c, p.v.im, p.X - p.h * p.v.lech * co, p.Y, co, p.h, p.d.bien * .7 / p.v.rong, p.d.pha, p.d.chui); } c.globalAlpha = 1; hat('truoc');
  for (const [t, o] of khoi) if (T - o.luc > 12) { khoi.delete(t); Ca3D.bo(t); } for (const [i, d] of nho) if (T - d.luc > 3) nho.delete(i);
}
window.BoiCa = { dang, ep, ve, lat, nho, xoa: () => nho.clear() };
})();
