/* Ao Nhà - phụ kiện cá đeo lắc lư theo nước. Món treo được tách khỏi thân lúc nạp hình, mỗi món là một con lắc: đồ nặng đưa như quả lắc, đồ mềm bay về phía đuôi, nón và cờ chỉ rung nhẹ.
   Mặt nạ hinh/lac/<loài>_<bộ>.webp dùng chung cho mọi màu của bộ: đỏ là món thứ nhất, lục là món thứ hai, lam là chỗ có thân cá. Bộ không có tên trong BO thì đeo sát thân, vẽ liền như cũ. */
(function () {
'use strict';
// mỗi món: điểm treo x, y (0 tới 1), chiều dài món, kiểu lắc
const BO = {
  "C00_1":[[0.7967,0.4055,0.179,"dung"],[0.7924,0.6287,0.07,"thong"]],
  "C00_2":[[0.7649,0.4141,0.2,"dung"]],
  "C00_3":[[0.7821,0.4141,0.136,"dung"]],
  "C00_4":[[0.7649,0.3798,0.274,"vong"]],
  "C00_5":[[0.5006,0.433,0.415,"bay"]],
  "C01_1":[[0.7749,0.4361,0.163,"dung"],[0.7329,0.4344,0.282,"thong"]],
  "C01_2":[[0.8153,0.4441,0.189,"dung"]],
  "C01_3":[[0.7749,0.4522,0.15,"dung"]],
  "C01_4":[[0.6172,0.4927,0.202,"nang"]],
  "C01_5":[[0.6779,0.4684,0.21,"dung"]],
  "C02_1":[[0.652,0.3741,0.077,"thong"],[0.6536,0.5156,0.068,"thong"]],
  "C02_2":[[0.7426,0.4024,0.157,"dung"]],
  "C02_3":[[0.6374,0.5479,0.195,"nang"]],
  "C02_4":[[0.7345,0.3458,0.317,"vong"]],
  "C02_5":[[0.694,0.3539,0.3,"ao"]],
  "C03_1":[[0.7426,0.4596,0.162,"dung"]],
  "C03_2":[[0.6779,0.4192,0.2,"dung"]],
  "C03_3":[[0.6981,0.4516,0.225,"day"]],
  "C03_4":[[0.4046,0.5284,0.233,"thong"]],
  "C03_5":[[0.5323,0.5162,0.216,"nang"],[0.6294,0.5001,0.232,"nang"]],
  "C05_1":[[0.7809,0.4397,0.228,"dung"]],
  "C05_3":[[0.5003,0.5687,0.202,"nang"]],
  "C05_4":[[0.4853,0.727,0.089,"quay"]],
  "C05_5":[[0.7542,0.6412,0.145,"nang"]],
  "C06_1":[[0.7749,0.4283,0.109,"dung"]],
  "C06_2":[[0.6261,0.4995,0.129,"nang"]],
  "C06_3":[[0.7426,0.4202,0.091,"dung"]],
  "C06_4":[[0.7587,0.6304,0.151,"thong"]],
  "C06_5":[[0.5364,0.4445,0.139,"vong"]],
  "C09_1":[[0.5122,0.562,0.261,"nang"]],
  "C09_2":[[0.8176,0.4536,0.124,"dung"]],
  "C09_3":[[0.5816,0.3842,0.169,"dung"]],
  "C09_4":[[0.6354,0.549,0.354,"dung"]],
  "C09_5":[[0.7629,0.6531,0.173,"nang"]],
  "C10_1":[[0.781,0.3707,0.11,"dung"]],
  "C10_2":[[0.7645,0.4079,0.301,"dung"]],
  "C10_3":[[0.7769,0.3997,0.087,"dung"]],
  "C10_4":[[0.6403,0.3707,0.201,"dung"]],
  "C10_5":[[0.6445,0.3831,0.122,"nang"]],
  "C15_1":[[0.5647,0.39,0.135,"thong"]],
  "C15_2":[[0.5323,0.5841,0.177,"nang"]],
  "C15_3":[[0.6536,0.6382,0.201,"nang"]],
  "C15_4":[[0.7587,0.4183,0.18,"dung"]],
  "C15_5":[[0.5162,0.58,0.126,"nang"]],
  "C17_1":[[0.7391,0.4157,0.181,"dung"]],
  "C17_2":[[0.3903,0.5513,0.243,"thong"]],
  "C17_3":[[0.7102,0.6406,0.107,"nang"]],
  "C17_4":[[0.7391,0.3868,0.119,"dung"]],
  "C18_1":[[0.8024,0.3613,0.244,"dung"]],
  "C18_2":[[0.5434,0.5555,0.212,"vai"]],
  "C18_3":[[0.7426,0.2816,0.341,"vong"]],
  "C18_5":[[0.6032,0.5903,0.26,"vai"]],
  "C19_1":[[0.7713,0.6333,0.143,"thong"]],
  "C19_2":[[0.7264,0.4107,0.093,"dung"]],
  "C19_3":[[0.7623,0.4197,0.143,"dung"]],
  "C19_4":[[0.6995,0.3703,0.383,"ao"]],
  "C19_5":[[0.6456,0.4376,0.263,"nang"]],
  "C21_1":[[0.7425,0.4099,0.18,"dung"],[0.7514,0.6717,0.146,"thong"]],
  "C21_2":[[0.707,0.401,0.186,"dung"]],
  "C21_3":[[0.707,0.3122,0.421,"vong"]],
  "C21_4":[[0.7514,0.3921,0.212,"dung"]],
  "C24_1":[[0.7328,0.3205,0.196,"dung"]],
  "C24_3":[[0.3997,0.5799,0.131,"nang"]],
  "C24_4":[[0.6675,0.2635,0.12,"phat"]],
  "C24_5":[[0.716,0.287,0.094,"dung"]],
  "C25_1":[[0.7479,0.6242,0.088,"thong"]],
  "C25_2":[[0.7438,0.6375,0.088,"nang"]],
  "C25_3":[[0.6983,0.409,0.112,"dung"]],
  "C25_4":[[0.4831,0.6242,0.119,"vai"]],
  "C25_5":[[0.5824,0.5166,0.212,"dung"]],
  "C26_1":[[0.673,0.6134,0.198,"vai"]],
  "C26_2":[[0.7143,0.3877,0.257,"vong"]],
  "C26_3":[[0.6895,0.4332,0.078,"dung"]],
  "C26_4":[[0.6581,0.5903,0.163,"nang"]],
  "C27_1":[[0.7474,0.4166,0.198,"dung"]],
  "C27_2":[[0.7474,0.6546,0.136,"nang"]],
  "C27_3":[[0.7391,0.4,0.089,"dung"]],
  "C27_4":[[0.7573,0.6332,0.077,"thong"]],
  "C27_5":[[0.3853,0.5389,0.174,"phat"]],
  "C28_1":[[0.6834,0.6103,0.18,"vai"]],
  "C28_2":[[0.7273,0.4146,0.204,"vong"]],
  "C28_3":[[0.5954,0.4476,0.199,"dung"]],
  "C28_4":[[0.5771,0.5297,0.14,"vai"]],
  "C28_5":[[0.3696,0.5136,0.068,"dung"],[0.3696,0.5194,0.074,"thong"]],
  "C29_1":[[0.4061,0.552,0.212,"nang"]],
  "C29_2":[[0.6445,0.5793,0.296,"phat"]],
  "C29_3":[[0.7562,0.4262,0.136,"dung"]],
  "C29_4":[[0.402,0.4924,0.069,"dung"],[0.4036,0.5437,0.055,"thong"]],
  "C30_1":[[0.7391,0.4175,0.182,"dung"]],
  "C30_2":[[0.7474,0.4175,0.146,"dung"]],
  "C30_3":[[0.7474,0.4299,0.146,"dung"],[0.7515,0.606,0.075,"thong"]],
  "C30_4":[[0.3903,0.5498,0.071,"thong"]],
  "C30_5":[[0.7061,0.4258,0.07,"dung"]],
  "C31_1":[[0.7496,0.4058,0.159,"dung"]],
  "C31_2":[[0.7412,0.4143,0.094,"dung"]],
  "C31_3":[[0.779,0.3974,0.144,"dung"]],
  "C31_4":[[0.7344,0.6264,0.112,"thong"]],
  "C31_5":[[0.3943,0.4816,0.088,"dung"],[0.396,0.5321,0.125,"thong"]],
  "C32_1":[[0.7331,0.3995,0.185,"dung"]],
  "C32_2":[[0.7415,0.3828,0.085,"dung"]],
  "C32_4":[[0.7432,0.6278,0.099,"thong"]],
  "C32_5":[[0.3656,0.4919,0.106,"dung"],[0.3656,0.5044,0.101,"dung"]],
  "C33_1":[[0.7511,0.423,0.079,"dung"]],
  "C33_2":[[0.7342,0.4399,0.082,"dung"]],
  "C33_3":[[0.5822,0.5091,0.085,"quay"]],
  "C33_4":[[0.7426,0.5893,0.093,"thong"]],
  "C33_5":[[0.3931,0.5429,0.153,"nang"]],
  "C34_2":[[0.7426,0.3603,0.304,"vong"]],
  "C34_3":[[0.7764,0.4025,0.101,"dung"]],
  "C34_4":[[0.7426,0.6347,0.128,"thong"]],
  "C34_5":[[0.3829,0.4895,0.083,"dung"],[0.3829,0.4996,0.096,"thong"]],
  "C35_1":[[0.7541,0.4046,0.13,"dung"]],
  "C35_2":[[0.7455,0.3573,0.066,"dung"]],
  "C35_3":[[0.5303,0.4391,0.186,"nang"]],
  "C35_4":[[0.7498,0.6586,0.105,"thong"]],
  "C35_5":[[0.3805,0.5036,0.091,"dung"],[0.3805,0.5122,0.119,"thong"]],
  "C36_1":[[0.7171,0.4412,0.07,"dung"]],
  "C36_2":[[0.7171,0.4243,0.212,"vong"]],
  "C36_4":[[0.7003,0.6075,0.105,"thong"]],
  "C36_5":[[0.3972,0.4792,0.15,"thong"],[0.3972,0.4767,0.069,"dung"]]};
// g: phần góc ở ngay điểm treo; d: góc thêm ở ngọn; l: ngọn trễ hơn gốc bao nhiêu; r: gợn nhẹ ở ngọn; max: góc lớn nhất (rad)
const KIEU_LAC={thong:{w:7.5,c:2.6,keo:.42,gia:.10,quay:.10,tho:.075,g:.725,d:.55,l:1.1,r:.10,max:1.0}, // tua khăn, dây nơ: nhẹ, bay theo nước
 nang:{w:5.6,c:1.5,keo:.20,gia:.13,quay:.07,tho:.045,g:.91,d:.18,l:.36,r:0,max:.62},                    // giỏ, đèn, chùm tỏi: nặng, đưa qua đưa lại lâu
 dung:{w:11,c:4.0,keo:-.07,gia:-.03,quay:-.03,tho:.022,g:.875,d:.25,l:.5,r:0,max:.16},                  // nón, hoa cài, cánh nơ: đứng trên thân, chỉ rung nhẹ
 vai:{w:6,c:2.2,keo:.34,gia:.10,quay:.08,tho:.05,g:0,d:1.1,l:.9,r:.07,max:.7},                          // vạt khăn rộng: mép trên đứng yên, càng xuống dưới càng bay
 ao:{w:5,c:2.4,keo:.13,gia:.05,quay:.05,tho:.03,g:0,d:1,l:.6,r:.03,max:.26},                            // áo choàng, áo tơi: phồng nhẹ
 phat:{w:6,c:2.2,keo:.07,gia:.09,quay:.08,tho:.09,g:.45,d:.7,l:1,r:.13,max:.4},                         // dải lụa đã bay sẵn về phía đuôi: lượn lên xuống
 bay:{w:2.4,c:1.6,keo:-.09,gia:-.05,quay:-.05,tho:.055,g:.9,d:.2,l:.5,r:.02,max:.28},                   // diều: lững lờ
 day:{w:6,c:2,keo:.22,gia:.10,quay:.06,tho:.05,g:0,d:1,l:.5,r:.03,max:.4},                              // sợi dây chùng hai đầu buộc
 vong:{w:8,c:3.2,keo:.045,gia:.03,quay:.03,tho:.014,g:1,d:0,l:0,r:0,max:.075},                          // vòng hoa quanh cổ: xê dịch rất nhẹ
 quay:{}};                                                                                              // guồng nước, chong chóng: quay chậm, bơi nhanh thì quay nhanh hơn
const D = 512, EM = matchMedia('(prefers-reduced-motion:reduce)').matches, mat = {}, co_ = {}, giu = {};
/* tên hình trong ao: skin/C00_1_mau, hay hu_C00_0 (bậc 1, Trăng rằm; số bộ đếm từ 0) */
const nhoMa = {}, ma = t => nhoMa[t] === undefined ? nhoMa[t] = tim(t) : nhoMa[t];
function tim(t) { let q = /^skin\/(C\d\d_\d)_/.exec(t); if (q) return BO[q[1]] ? q[1] : ''; q = /^hu_(C\d\d)_(\d)/.exec(t); const m = q && `${q[1]}_${+q[2] + 1}`; return m && BO[m] ? m : ''; }
/* tải mặt nạ; có sẵn thì trả về ngay, chưa có thì tải xong gọi xong() */
function tai(t, xong) { const m = ma(t); let i = mat[m]; if (i && i.complete && i.naturalWidth) return i; if (!i) { i = mat[m] = new Image(); i.ds = []; i.onload = () => { for (const f of i.ds.splice(0)) f(); }; i.onerror = () => { delete mat[m]; }; i.src = `hinh/lac/${m}.webp`; } i.ds.push(xong); return null; }
const tam = (n = D) => { const o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d', { willReadFrequently: true }); return o; }, bot = o => { o.width = o.height = 0; };   // willReadFrequently: để máy tính bằng bộ nhớ thường, khỏi chép qua lại với bộ vẽ
/* tách bộ đồ: than là cá đã gỡ món treo, chỗ trống phía sau lấp bằng màu kề bên; mon là từng món. Đọc mặt nạ một lượt ra mọi tấm lọc */
function tach(im, mn, so) {
  const m = tam(), mx = m.getContext('2d'); mx.drawImage(mn, 0, 0, D, D); const d = new Uint32Array(mx.getImageData(0, 0, D, D).data.buffer), n = D * D, al = v => v < 14 ? 0 : v > 241 ? 255 : v;
  const o_ = () => { const q = mx.createImageData(D, D); return [q, new Uint32Array(q.data.buffer)]; }, [qT, T] = o_(), [qL, L] = o_(), mon_ = Array.from({ length: so }, o_);
  for (let i = 0; i < n; i++) { const v = d[i], r = v & 255, g = so > 1 ? v >> 8 & 255 : 0, c = r > g ? r : g; if (c < 4) continue; T[i] = al(c) << 24; L[i] = al(Math.min(v >> 16 & 255, c * 4)) << 24; mon_[0][1][i] = al(r) << 24; if (so > 1) mon_[1][1][i] = al(g) << 24; }
  const loc = q => { const o = tam(); o.getContext('2d').putImageData(q, 0, 0); return o; }, ghep = (kieu, k) => { const o = tam(), x = o.getContext('2d'); x.drawImage(im, 0, 0, D, D); x.globalCompositeOperation = kieu; x.drawImage(k, 0, 0); return o; };
  const treo = loc(qT), than = ghep('destination-out', treo), lap = tam(), l = lap.getContext('2d'); l.drawImage(than, 0, 0); l.globalCompositeOperation = 'destination-over';
  /* màu lấp là màu loang nên tính ở cỡ nhỏ rồi phóng lên một lần */
  const nh = tam(128), f = nh.getContext('2d'); f.imageSmoothingQuality = 'medium'; f.drawImage(than, 0, 0, 128, 128); f.globalCompositeOperation = 'destination-over'; let tr = nh; for (let k = 64; k >= 4; k /= 2) { const h = tam(k), y = h.getContext('2d'); y.imageSmoothingQuality = 'medium'; y.drawImage(tr, 0, 0, k, k); for (let q = 0; q < 3; q++) f.drawImage(h, 0, 0, 128, 128); tr = h; }
  for (let q = 0; q < 2; q++) l.drawImage(nh, 0, 0, D, D);
  mx.putImageData(qL, 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(m, 0, 0); const t = than.getContext('2d'); t.globalCompositeOperation = 'destination-over'; t.drawImage(lap, 0, 0);
  const mon = mon_.map(([q]) => { mx.putImageData(q, 0, 0); return ghep('destination-in', m); }); bot(m); return { than, treo, lap, mon };
}
/* dựng thân và từng món thành khối. Bộ có thân chuyển màu thì giữ lại treo và lap để gỡ món khỏi hình mới */
function dung(t, im) {
  const mn = mat[ma(t)]; if (!mn || !mn.naturalWidth) return; const khop = BO[ma(t)], b = tach(im, mn, khop.length); Ca3D.dungKhoi(t, b.than);
  b.mon.forEach((o, i) => { Ca3D.dungKhoi(t + '_t' + i, im, false, o, D, .001); Ca3D.nho(t + '_t' + i); bot(o); }); Ca3D.nho(t, () => { delete co_[t]; Ca3D.dungKhoi(t, im); if (tai(t, () => dung(t, im))) dung(t, im); });
  delete mat[ma(t)];                                       // tách xong thì bỏ mặt nạ cho nhẹ bộ nhớ, cần lại thì lấy từ kho của máy
  co_[t] = 1; if (im.dong) giu[t] = b; else { bot(b.than); bot(b.treo); bot(b.lap); }
}
/* hình thân mới của bộ chuyển màu, đã gỡ món treo */
function than(t, o) { const b = giu[t]; if (!b) return o; const x = b.than.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(o, 0, 0, D, D); x.globalCompositeOperation = 'destination-out'; x.drawImage(b.treo, 0, 0); x.globalCompositeOperation = 'destination-over'; x.drawImage(b.lap, 0, 0); x.globalCompositeOperation = 'source-over'; return b.than; }
function bo(t) { Ca3D.bo(t); if (!co_[t]) return; delete co_[t]; for (const k of ['_t0', '_t1']) Ca3D.bo(t + k); const b = giu[t]; if (b) { delete giu[t]; bot(b.than); bot(b.treo); bot(b.lap); } }
/* một khung hình của mọi món trên một con. s: chỗ nhớ của con đó; v: tốc độ bơi, số thân cá mỗi giây; quay: tốc độ quay đầu, rad mỗi giây; xoc: tốc độ lên xuống, số thân mỗi giây */
function buoc(s, t, id, dt, gio, v, quay, xoc) {
  const m = ma(t); if (s.ma !== m) { s.ma = m; s.v = v; s.ds = BO[m].map((a, i) => ({ a: 0, b: 0, n: 0, p: id * 1.3 + i * 1.9 })); s.ra = BO[m].map(() => new Float32Array(4)); }
  dt = Math.min(dt, .05); const gt = dt > 0 ? (v - s.v) / dt : 0; s.v = v;
  BO[m].forEach(([x, y, r, kieu], i) => {
    const K = KIEU_LAC[kieu], o = s.ds[i], q = s.ra[i]; q[0] = x; q[1] = y; if (kieu === 'quay') { o.a = (o.a + dt * (.55 + 1.1 * Math.min(1.5, v))) % 6.28319; q[2] = o.a; q[3] = 0; return; }
    const dich = K.keo * Math.tanh(v * 1.1) + K.gia * Math.max(-3, Math.min(3, gt)) * .5 + K.quay * Math.min(6, Math.abs(quay)) * .5 + K.tho * (Math.sin(gio * 1.7 + o.p) + .5 * Math.sin(gio * 2.9 + o.p * 1.7)) + xoc * .12 * (K.max > .2 ? 1 : .3), h = dt / 2;
    for (let n = 0; n < 2; n++) { o.b += (K.w * K.w * (dich - o.a) - 2 * K.c * o.b) * h; o.a += o.b * h; }
    o.a = Math.max(-K.max, Math.min(K.max, o.a)); o.n += (o.a - o.n) * (1 - Math.exp(-dt * 6));   // ngọn đi trễ hơn gốc nên có dáng uốn
    q[2] = o.a * K.g; q[3] = ((o.n - o.a) * K.l + o.a * K.d + K.r * Math.sin(gio * 3.4 + o.p)) / r;
  }); return s.ra;
}
function ve(t, q, lac) { Ca3D.ve(t, q); for (let i = 0; i < lac.length; i++) Ca3D.ve(t + '_t' + i, { ...q, lac: lac[i], chung: 1 }); }
window.Lac = { can: t => !EM && !!ma(t), co: t => !!co_[t], tai, dung, than, bo, buoc, ve };
})();
