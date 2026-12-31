/* Ao Nhà - bịch cá treo ở tiệm có chiều sâu: cá là cá khối, chậm rãi tới gần rồi lùi ra; bịch đưa thì cá trôi trễ theo.
   Lớp từ sau ra trước: bóng trên vách, mặt sau của bịch, bóng cá dưới đáy, con cá, bọt, màng trước.
   Mọi bịch đang thấy được vẽ chung một tấm rồi chia ra từng bịch; bịch khuất thì nghỉ. Máy không có WebGL hay đang tiết kiệm pin thì giữ hình cá đứng yên như cũ. */
(function () {
'use strict';
const VONG = 11, COT = 4, EM = matchMedia('(prefers-reduced-motion:reduce)').matches;   // VONG: giây cho một lượt tới lui; COT: số bịch mỗi hàng trên tấm vẽ chung
let ds = [], hen = 0, luc = 0, nhin = null, khoi = new Set();
const the = l => `<span><img class="bong" src="hinh/tui_bong.webp" alt=""><i class="tui"><img src="hinh/tui_sau.webp" alt=""><img class="day" src="hinh/tui_day.webp" alt=""><img class="con" src="hinh/the/${l}.webp" alt=""><i class="bot"></i><i class="bot nho"></i><img class="truoc" src="hinh/tui_truoc.webp" alt=""></i></span>`;
/* dựng khối từ hình thẻ, đặt giữa một tấm vuông; chừa mép để vây đuôi không chạm thành bịch */
function dung(b, R) {
  const im = b.con; if (!im.complete || !im.naturalWidth) return false; const D = R > 280 ? 512 : 256, c = document.createElement('canvas'), k = D * Math.min(.9 / im.naturalWidth, .76 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.width = c.height = D; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (D - w) / 2, (D - h) / 2, w, h); Ca3D.dungKhoi(b.ma, c, false, undefined, D); khoi.add(b.ma);
  if (!Ca3D.co(b.ma)) { b.thoi = 1; return false; } const o = b.ca = document.createElement('canvas'); o.className = 'ca'; im.after(o); b.b.classList.add('dong'); return true;
}
function dua(b, t) {
  const d = 2.1 * Math.sin(t * .87 + b.pha), dv = 1.83 * Math.cos(t * .87 + b.pha), a = t * 6.283 / VONG + b.pha * 1.7, z = b.z = Math.sin(a), y = b.y = .02 + Math.sin(t * .8 + b.pha) * .018, x = b.x = Math.sin(a * 2 + .6) * .7; b.a = a;
  b.tui.style.transform = `rotate(${d.toFixed(3)}deg)`; b.bong.style.transform = `translate(${(3.5 - d * .9).toFixed(2)}%,3.5%) rotate(${(d * .7).toFixed(3)}deg)`;
  b.ca.style.transform = `translate(${(-d * .9).toFixed(2)}%,0) rotate(${(-d * .75).toFixed(3)}deg)`; b.day.style.transform = `translate(${(x * 5 - d * .6).toFixed(2)}%,0) scale(${(1 + z * .12 - y * 3).toFixed(3)})`; b.truoc.style.transform = `translate(${(dv * .25).toFixed(2)}%,0)`;
}
function lap(ms) {
  hen = 0; if (!ds.length || !ds[0].b.isConnected || !ds[0].b.offsetWidth) return thoi(); hen = requestAnimationFrame(lap); if (ms - luc < 30 || document.getElementById('cBang').hidden === false) return; luc = ms;
  const thay = ds.filter(b => b.thay); if (!thay.length) return; const R = Math.round(thay[0].b.firstElementChild.offsetWidth * .92 * Math.min(2, devicePixelRatio || 1)), t = ms / 1000; if (R < 20) return;
  for (const b of thay) if (!b.ca && !b.thoi && dung(b, R)) break;                       // mỗi khung hình dựng nhiều nhất một con
  const co = thay.filter(b => b.ca && Ca3D.co(b.ma)); if (!co.length) return; const w = COT * R, h = Math.ceil(co.length / COT) * R; Ca3D.moKhung(w, h, w, h, t);
  co.forEach((b, i) => { dua(b, t); const xa = .06 - .06 * b.z; Ca3D.ve(b.ma, { x: R * (i % COT + .5 + b.x * .022), y: R * ((i / COT | 0) + .5 + b.y), co: R * (.86 + .05 * b.z), quay: .10 + .46 * Math.cos(b.a), chui: Math.sin(t * .8 + b.pha + .8) * .03, pha: t * 2.4 + b.pha, bien: .035, cong: -.04 * Math.sin(b.a), sac: [.27, .59, .63, xa] }); });   // càng xa càng ngả màu nước
  co.forEach((b, i) => { const c = b.ca; if (c.width !== R) c.width = c.height = R; const g = c.getContext('2d'); g.clearRect(0, 0, R, R); g.drawImage(Ca3D.canvas, i % COT * R, (i / COT | 0) * R, R, R, 0, 0, R, R); });
}
function thoi() { cancelAnimationFrame(hen); hen = 0; ds = []; if (nhin) nhin.disconnect(); nhin = null; for (const m of khoi) Ca3D.bo(m); khoi.clear(); }
/* o: hàng treo vừa dựng xong */
function chay(o) {
  if (nhin) nhin.disconnect(); cancelAnimationFrame(hen); hen = 0; ds = []; if (EM || Choi.tietPin) return;
  ds = [...o.querySelectorAll('.cTreo')].map((b, i) => { const q = s => b.querySelector(s); return { b, ma: 'bich_' + b.dataset.ma, pha: i * 1.7, tui: q('.tui'), bong: q('.bong'), day: q('.day'), con: q('.con'), truoc: q('.truoc') }; }); if (!ds.length) return;
  nhin = new IntersectionObserver(e => { for (const x of e) { const b = ds.find(b => b.b === x.target); if (b) { b.thay = x.intersectionRatio >= .02; b.b.classList.toggle('thay', b.thay); } } }, { root: o, threshold: .02 }); for (const b of ds) nhin.observe(b.b); hen = requestAnimationFrame(lap);
}
window.BichCa = { the, chay, thoi };
})();
