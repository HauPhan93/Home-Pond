/* Ao Nhà - gắn khớp cho quái và bạn hỗ trợ, để chân, càng, đầu, vỏ cử động riêng trên thân khối của ca3d.js.
   Mỗi khớp: [tâm x, tâm y, rộng, cao của vùng bị kéo theo, chỗ xoay x, chỗ xoay y, góc]; toạ độ 0..1 trên hình, góc dương là quay theo kim đồng hồ.
   d.di: đang đi nhanh cỡ nào (0..1); d.buoc: nhịp chân, bước theo quãng đường đi thật; l: 0..1 lúc đang làm việc (đánh, gắp, đẻ); t: đồng hồ. */
(function () {
'use strict';
const sin = Math.sin, PI = Math.PI, kep = (v, a, b) => Math.max(a, Math.min(b, v)), tho = (t, k) => 1 + sin(t * 2.1) * k;
const CON = {
  // ---- bạn hỗ trợ ----
  E01: { nghi: .24, ve(d, t, l) { const b = d.buoc, k = .16 + .34 * d.di; return { k: [
    [.87, .45, .17, .24, .7, .64, sin(t * 1.9) * .13 - l * .42 + sin(t * 30) * .1 * l], [.41, .8, .08, .17, .43, .66, sin(b) * k], [.54, .82, .08, .17, .54, .67, sin(b + 2.1) * k], [.67, .8, .08, .17, .65, .66, sin(b + 4.2) * k],
    [.12, .74, .22, .24, .32, .6, sin(t * 2.4) * .12 + sin(b * 1.3) * .24 * d.di], [.5, .12, .36, .15, .73, .25, sin(t * 1.5) * .12 + d.di * .16]], ny: tho(t, .012), chui: d.doc * .7 - l * .2, bien: .02 + .05 * d.di }; } },
  E02: { nghi: .2, ve(d, t, l) { const g = Math.pow(Math.max(0, sin(t * .9)), 6); return { k: [
    [.8, .22, .27, .25, .6, .42, sin(t * 1.1) * .05 - l * .2 - g * .07], [.72, .52, .15, .16, .62, .5, g * .16 * sin(t * 14)], [.2, .72, .22, .2, .3, .8, sin(t * 1.1 + 1) * .03 + l * .1]], ny: tho(t, .022) + g * .03 + l * .07, nx: 1 - l * .04, dy: -l * 9 }; } },
  E03: { nghi: .16, ve(d, t) { const m = d.mo * .3 + .05 + .05 * sin(t * 1.3) + .05 * Math.max(0, sin(t * .47)); return { k: [[.46, .16, .62, .36, .04, .54, -m], [.92, .6, .1, .12, .8, .62, sin(t * 2.6) * .2]], ny: tho(t, .012), chui: d.doc * .4 }; } },
  E04: { nghi: .22, ve(d, t, l) { const b = d.buoc, k = .1 + .36 * d.di; return { k: [
    [.27, .77, .08, .17, .32, .62, sin(b) * k], [.38, .8, .07, .17, .41, .64, sin(b + 2.2) * k], [.52, .8, .08, .17, .52, .66, sin(b + 4.1) * k], [.72, .8, .08, .14, .7, .68, sin(b + 1) * k],
    [.87, .66, .17, .18, .7, .58, sin(t * 2.2) * .1 + l * .5], [.26, .2, .3, .28, .42, .42, sin(b * 2) * .05 * d.di + sin(t * 1.7) * .025]], ny: tho(t, .012), dy: -Math.abs(sin(b)) * 4 * d.di - l * 5 }; } },
  E06: { nghi: .2, ve(d, t, l) { const b = d.buoc * 1.6 + t * 1.5, k = .22 + .4 * d.di; return { k: [
    [.74, .2, .3, .26, .62, .45, sin(t * 1.4) * .06 + sin(b) * .05 * d.di + l * .42], [.5, .85, .17, .15, .5, .72, sin(b) * k], [.05, .45, .17, .15, .2, .52, sin(t * 1.4) * .08 + Math.pow(Math.max(0, sin(t * .7)), 8) * sin(t * 24) * .22], [.32, .42, .26, .17, .5, .4, -Math.pow(Math.max(0, sin(t * .43 + 2)), 14) * (.25 + .2 * sin(t * 26))]], ny: tho(t, .012), chui: l * .16 }; } },
  E09: { nghi: .24, ve(d, t, l) { const b = d.buoc, k = .08 + .4 * d.di; return { k: [
    [.82, .4, .23, .2, .6, .44, sin(t * 1.2) * .08 - d.di * .06 - l * .28], [.53, .66, .1, .16, .5, .5, sin(b) * k], [.17, .66, .1, .16, .21, .5, sin(b + PI) * k], [.7, .62, .08, .13, .66, .5, sin(b + PI) * k], [.32, .64, .08, .13, .32, .5, sin(b) * k], [.03, .5, .08, .08, .1, .5, sin(t * 2) * .2]], ny: tho(t, .01), chui: d.doc * .6, dy: -Math.abs(sin(b)) * 3 * d.di }; } },
  E17: { nghi: .2, ve(d, t, l) { return { k: [
    [.82, .5, .22, .28, .68, .72, sin(t * .9) * .1 + sin(t * 2.3) * .03 + l * .25], [.92, .56, .08, .1, .84, .56, sin(t * 3.1) * .22], [.36, .4, .46, .46, .4, .84, sin(t * .9 + .6) * .045 - l * .08], [.06, .86, .14, .08, .2, .86, sin(t * 1.3) * .12]], nx: 1 + sin(t * 1.8) * .028, ny: 1 - sin(t * 1.8) * .02 }; } },
  E18: { nghi: .16, ve(d, t, l) { const m = d.mo * .24 + .03 + .035 * sin(t * 1.5 + 1); return { k: [[.5, .22, .66, .4, .04, .56, -m - l * .24], [.55, .86, .62, .24, .04, .56, l * .05]], ny: tho(t, .014) - l * .04, dy: -l * 4, chui: d.doc * .4 }; } },
  // ---- quái ----
  // thân giữ vững, chỉ đầu, chân, càng cử động. d.da: đang lấy đà, d.lao: đang lao tới, l: vừa bắt được cá
  // bạch tuộc ngồi chum vẽ thành ba lớp: đầu, chum, xúc tu. Chum luôn cứng và tròn, chỉ con bạch tuộc trong chum xoay và cử động.
  // xoay người thì thụt đầu vào chum rồi ló ra hướng kia; lấy đà thì thụt đầu vào chum, lao tới thì nhổm lên quăng hai xúc tu trước ra
  Q08: { nghi: .24, sat: .8, ve(d, t, l) { const b = t * 1.8; return { k: [
    [.86, .57, .2, .28, .76, .4, sin(b) * .06 + d.da * .2 - d.lao * .72 - l * .22, d.lao * .03], [.8, .69, .11, .12, .77, .57, sin(b + 1.3) * .12 + d.da * .15 - d.lao * .3 - l * .25],
    [.15, .41, .16, .22, .28, .42, sin(b + 2.4) * .09 + d.lao * .18], [.49, .53, .07, .13, .49, .42, sin(b + 3.6) * .1]], dau: [[.46, .22, .34, .3, .48, .46, sin(b * .7) * .035 + d.lao * .07 + l * sin(t * 18) * .03]],
    nhom: sin(b * .7 + 1) * 1.5 + d.da * 13 - d.lao * 9 - l * 4 + (d.day ? 0 : Math.pow(Math.abs(d.uon || 0), 1.5) * 46), chui: d.doc * .1 - d.da * .06 + d.lao * .08 }; } },
  Q04: { nghi: .22, ve(d, t, l) { const b = d.buoc, k = .08 + .34 * d.di; return { k: [
    [.13, .78, .07, .14, .18, .65, sin(b) * k], [.27, .8, .07, .14, .29, .64, sin(b + 2.1) * k], [.46, .8, .07, .14, .44, .63, sin(b + 4.2) * k],
    [.68, .74, .16, .17, .55, .6, sin(t * 1.7) * .06 + d.da * .25 - d.lao * .45 - l * .3], [.88, .71, .1, .16, .82, .57, sin(t * 1.7 + 1) * .08 + d.da * .3 - d.lao * .6 - l * .45, d.lao * .06], [.77, .45, .12, .09, .7, .53, sin(t * 1.2) * .06]], ny: tho(t, .008), dy: -Math.abs(sin(b)) * 3 * d.di }; } },
  Q05: { nghi: .24, ve(d, t, l) { const b = d.buoc * .8 + t * 1.6; return { k: [
    [.73, .14, .16, .15, .65, .28, sin(t * 2.6) * .16 - d.lao * .5 + d.da * .3], [.52, .93, .1, .07, .52, .88, sin(b * 2) * .3]], ny: tho(t, .02) + l * .06, nx: 1 - sin(t * 2.1) * .015 - l * .04, dy: sin(b) * 7, chui: d.doc * .2 - d.da * .14 + d.lao * .16 }; } },
  Q01: { nghi: .24, ve(d, t, l) { const b = t * 2.4 + d.buoc * .5; return { k: [
    [.32, .88, .13, .15, .37, .73, .06 + sin(b) * .22 + d.lao * .4], [.63, .88, .13, .15, .59, .73, -.06 - sin(b) * .22 + d.lao * .4], [.52, .14, .13, .13, .47, .24, sin(t * 2.7) * .22]], ny: 1 + l * .05, chui: d.doc * .2 - d.da * .16 + d.lao * .2 }; } },
  R01: { nghi: .14, ve(d, t, l) { return { k: [
    [.84, .42, .3, .22, .57, .42, sin(t * 1.6) * .06 - d.da * .3 - l * .5, d.lao * .09 - d.da * .06 - l * .1], [.95, .42, .09, .13, .87, .42, sin(t * 3) * .12 - d.da * .4 + d.lao * .2], [.08, .56, .12, .27, .14, .42, sin(t * 1.6 + 2) * .05], [.35, .16, .07, .09, .35, .25, sin(t * 3.4) * .2], [.1, .3, .09, .11, .11, .3, sin(t * 22) * .5], [.27, .57, .09, .11, .24, .64, sin(t * 2.6) * .15 - l * .5]], chui: d.lao * .07 - d.da * .06 + sin(t * 1.3) * .015, dy: sin(t * 1.6) * 5 }; } },
};
const nho = {}, KHONG = { p: 0, ngoi: 9, vua: 9 };
/* xoay người: một nhịp gọn, chậm ở hai đầu, nhanh ở giữa, không lố rồi lắc lại. uon: đang ở giữa nhịp xoay */
const XOAY = .36, XOAY_DAY = .48;                      // con có hình chính diện thì xoay hết vòng, chậm hơn chút cho kịp thấy mặt
function quay(d, huong, dt, nghi, sat = 1.12, day) {
  if (d.h === undefined) { d.h = huong; d.p = 1; }
  if (d.h !== huong) { d.h = huong; d.p = 1 - d.p; }
  d.p = Math.min(1, d.p + dt / (day ? XOAY_DAY : XOAY)); const e = d.p * d.p * (3 - 2 * d.p), s = d.h > 0 ? 1 - e : e; d.uon = sin(e * PI) * -d.h; if (day) return nghi + (PI - 2 * nghi) * s;
  const k = Math.min(s, 1 - s) * 2, g = nghi + (sat - nghi) * k; return s < .5 ? g : PI - g;   // bỏ qua lúc quay đúng chính diện, vì nhìn thẳng thì thân mỏng dính
}
/* mấy con quái cá: miệng chỉ hé chút lúc lao tới, bắt cá bằng vây rồi kẹp nách. VAY: vùng bị kéo theo của cái vây, chỗ xoay */
const VAY = { D01: [.55, .69, .16, .12, .6, .6], D04: [.58, .75, .14, .13, .67, .66], Q02: [.55, .63, .15, .12, .63, .57], Q07: [.48, .53, .14, .13, .54, .53], Q09: [.49, .74, .16, .12, .57, .67], Q10: [.5, .61, .12, .09, .545, .56] };
const HAM = { D04: [[.9, .7, .1, .08, .8, .62], [.9, .57, .17, .12, .72, .54]], Q07: [[.76, .56, .11, .08, .64, .52], [.77, .45, .11, .08, .64, .5]], Q10: [[.86, .53, .2, .035, .67, .51], [.86, .475, .2, .035, .67, .5]],
  D01: [[.9, .64, .16, .11, .74, .55], [.88, .42, .22, .16, .7, .54]], Q09: [[.88, .73, .18, .13, .7, .62], [.9, .5, .16, .12, .74, .58]], Q02: [[.9, .62, .16, .14, .74, .54], [.92, .45, .14, .1, .76, .52]] };
function ham(loai, id, o, dt, dang) {
  const ma = 'h' + loai + id, d = nho[ma] || (nho[ma] = { da: 0, lao: 0, ha: 0, om: 0, t: 0 }), b = Math.min(dt, .05), em = k => 1 - Math.exp(-k * b), [duoi, tren] = HAM[loai];
  d.da += ((o.da > 0 ? 1 : 0) - d.da) * em(14); d.lao += ((o.lao > 0 ? 1 : 0) - d.lao) * em(18); const ha = o.hut ? .5 : o.lao > 0 ? .3 : 0; d.t += b; d.om += ((o.bung.length ? 1 : 0) - d.om) * em(10);
  const vay = -d.lao * .5 + d.da * .3 + (o.nuot > 0 ? sin(o.nuot * 22) * .22 : 0) + sin(d.t * (o.bung.length ? 3.4 : 2.2)) * (.1 - .05 * d.om); d.ha += (ha - d.ha) * em(16);
  dang.quay = quay(d, o.huong, b, .22, undefined, Khop.day && Khop.day(loai)); dang.cong = d.uon * .16; dang.bien *= .4; dang.chui = dang.chui * .6 - d.da * .1;
  dang.khop = [[...duoi, d.ha * .34], [...tren, d.ha * -.16], [...VAY[loai], vay]]; dang.nx = 1 + d.lao * .08 - d.da * .06; dang.ny = 1 - d.lao * .05 + d.da * .05; dang.luon = 0; return dang;
}
/* một điểm trên hình (0..1) đang nằm ở đâu trong ao */
function diem(q, u, w, day) {
  const x0 = (u - .5) * (q.nx || 1), y0 = .5 - (1 - w) * (q.ny || 1), c = Math.cos(q.chui), s = sin(q.chui), x = x0 * c - y0 * s, y = x0 * s + y0 * c, C = Math.cos(q.quay), S = sin(q.quay), z = (day || 0) * Math.sign(C), g = 1 / (1 - (x * S + z * C) * .42);
  return { x: q.x + (x * C - z * S) * g * q.co, y: q.y + y * g * q.co };
}
/* o: x, y, vx, vy, huong; lam: đang ra chiêu; trả về dáng để đưa cho Ca3D.ve */
function dang(loai, id, o, dt, T, lam, co) {
  const n = CON[loai], ma = loai + id, b = Math.min(dt, .05), d = nho[ma] || (nho[ma] = { quay: o.huong > 0 ? n.nghi : PI - n.nghi, v: 0, buoc: 0, di: 0, doc: 0, l: 0, lech: (nho.dem = (nho.dem || 0) + 1.37) % 9 });
  const v = Math.min(420, Math.hypot(o.vx, o.vy)), em = k => 1 - Math.exp(-k * b);
  d.v += (v - d.v) * em(6); d.di = kep(d.v / 110, 0, 1); d.buoc += b * d.v * .085; d.l += ((lam ? 1 : 0) - d.l) * em(lam ? 22 : 8);
  d.da = (d.da || 0) + ((o.da > 0 ? 1 : 0) - (d.da || 0)) * em(14); d.lao = (d.lao || 0) + ((o.lao > 0 ? 1 : 0) - (d.lao || 0)) * em(18);
  d.doc += (kep(Math.atan2(o.vy, Math.abs(o.vx) + 60), -.7, .7) * d.di - d.doc) * em(5);
  const t = T + d.lech; d.day = Khop.day && Khop.day(loai); d.quay = quay(d, o.huong, b, n.nghi + .05 * sin(t * .5), n.sat, d.day);
  // o.nhay (trai, dộp, ếch): nhún xuống lấy đà và lúc chạm đất, vươn ra khi bay; trai và dộp há vỏ lấy đà rồi vỗ vỏ trong lúc bay
  const h = o.nhay || KHONG, bay = h.p > 0, nen = bay ? 0 : Math.max(h.ngoi < .2 && h.con !== 0 ? 1 - Math.max(0, h.ngoi) / .2 : 0, h.vua < .24 ? sin(h.vua / .24 * PI) : 0), vuon = bay ? Math.abs(Math.cos(h.p * PI)) : 0;
  d.mo = bay ? Math.pow(sin(h.p * PI * 2.5), 2) * .8 : nen; const nhx = 1 + nen * .1 - vuon * .05, nhy = 1 - nen * .17 + vuon * .08;
  const r = n.ve(d, t, d.l);
  return { x: o.x, y: o.y + (r.dy || 0), co, quay: d.quay, chui: r.chui || 0, pha: t * 5 + d.buoc, bien: r.bien || 0, cong: d.uon * .1, khop: r.k, dau: r.dau, nhom: r.nhom || 0, nx: nhx * (r.nx || 1) * (1 + d.lao * .05 - d.da * .05), ny: nhy * (r.ny || 1) * (1 + d.da * .04 - d.lao * .03), luon: r.luon || 0 };
}
window.Khop = { co: l => !!CON[l], dang, ham, diem, xoa() { for (const k in nho) delete nho[k]; } };
})();
