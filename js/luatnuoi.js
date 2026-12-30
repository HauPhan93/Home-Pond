/* Ao Nhà - luật ao nuôi riêng ("Ao nhà mình"). Cá lớn theo giờ thật, kể cả khi tắt game. Không đụng tới màn hình; giờ (now) và số ngẫu nhiên (r) đưa từ ngoài vào để máy nuôi thử được. */
(function (root) {
'use strict';
const GIO = 36e5, NGAY = 24 * GIO, NO = 12 * GIO;        // cho ăn một lần no bấy lâu; hết no thì cá ngừng lớn chứ không chết
const SUC = 40, BAN_TU = .7, LO = 1 / 3, HOP = 1.2, DE = 2;   // mỗi ao mấy con; lớn tới đâu thì bán được; lớn tới đâu thì cá hiếm lộ ra; loài hợp vùng lớn nhanh gấp mấy; cá mẹ mấy ngày đẻ một lần
/* 26 loài, mua được ngay từ đầu. von: tiền cá con, ngay: số ngày lớn đủ, ky: ký chuẩn, lech: chênh ký hên xui, gia: giá chuẩn một ký, rieng: tên dạng quý chỉ loài đó có.
   Loài chỉ có ở ao riêng thì khai thêm ten, tang (tầng nước hay bơi), co (cỡ hình lúc bột, giống, lớn), v (tốc độ); loài khác lấy ở CA của luat.js. Thứ tự này được lưu trong máy người chơi: chỉ thêm vào cuối, đừng đổi chỗ */
const CA = {
  C00: { von: 10000,  ngay: 1, ky: 1,   lech: .1,  gia: 20000, rieng: 'Mào hồng ngọc' },
  C05: { von: 15000,  ngay: 1.5,   ky: 1.5, lech: .15, gia: 20300, rieng: 'Vằn hoàng kim' },
  C19: { von: 15000,  ngay: 1.5,   ky: 2,   lech: .1,  gia: 15250, rieng: 'Đuôi trăng rằm' },
  C02: { von: 20500,  ngay: 2, ky: 4,   lech: .25, gia: 10300,  rieng: 'Vảy cánh sen' },
  C06: { von: 20500,  ngay: 2, ky: 3,   lech: .15, gia: 13750, rieng: 'Vây lửa' },
  C18: { von: 26000,  ngay: 2.5,   ky: 3.5, lech: .15, gia: 14950, rieng: 'Bảy sắc cầu vồng' },
  C01: { von: 32000, ngay: 3, ky: 5,   lech: .25, gia: 12750,  rieng: 'Vảy tiền vàng' },
  C10: { von: 26000, ngay: 2.5,   ky: 4.5, lech: .15, gia: 11650,  rieng: 'Đốm sao đêm' },
  C17: { von: 44000, ngay: 4,   ky: 5.5, lech: .2,  gia: 16000,  rieng: 'Da beo' },
  C03: { von: 50500, ngay: 4.5, ky: 8,   lech: .3,  gia: 12550,  rieng: 'Ngọc bích' },
  C24: { von: 50500, ngay: 4.5, ky: 6,   lech: .2,  gia: 16750, rieng: 'Mây phát tài' },
  C21: { von: 63500, ngay: 5.5, ky: 9,   lech: .3,  gia: 14150,  rieng: 'Vảy bạch kim' },
  C15: { von: 70500, ngay: 6,   ky: 6,   lech: .15, gia: 23550, rieng: 'Cẩm thạch' },
  C09: { von: 63500, ngay: 5.5, ky: 5,   lech: .2,  gia: 25450, rieng: 'Rồng ngũ sắc' },
  C25: { von: 32000, ngay: 3, ky: 3,   lech: .2,  gia: 21300, rieng: 'Cực quang', ten: 'Cá hồi vân', tang: [400, 640], co: [84, 116, 180], v: 84 },
  C26: { von: 57000, ngay: 5,   ky: 8,   lech: .3,  gia: 14200,  rieng: 'Áo thổ cẩm', ten: 'Cá lăng đuôi đỏ', tang: [600, 775], co: [90, 128, 204], v: 56 },
  C27: { von: 26000, ngay: 2.5,   ky: 1.5, lech: .15, gia: 34900, rieng: 'Ngọc trai hồng', ten: 'Cá dìa', tang: [440, 700], co: [84, 112, 168], v: 66 },
  C28: { von: 63500, ngay: 5.5, ky: 4,   lech: .25, gia: 31800, rieng: 'Hoa mai vàng', ten: 'Cá chình bông', tang: [620, 780], co: [92, 132, 212], v: 52 },
  C29: { von: 44000, ngay: 4,   ky: 5,   lech: .2,  gia: 17600, rieng: 'Mặt trời đỏ', ten: 'Cá koi', tang: [390, 660], co: [88, 120, 180], v: 68 },
  C30: { von: 57000, ngay: 5,   ky: 3.5, lech: .15, gia: 32450, rieng: 'Áo long bào', ten: 'Cá anh vũ', tang: [520, 760], co: [88, 120, 182], v: 62 },
  C31: { von: 15000, ngay: 1.5, ky: 1,   lech: .1,  gia: 30450, rieng: 'Cánh bướm' },
  C32: { von: 20500, ngay: 2,   ky: 2.5, lech: .15, gia: 16500, rieng: 'Vảy trái tim' },
  C33: { von: 50500, ngay: 4.5, ky: 1,   lech: .15, gia: 100600, rieng: 'Cát vàng' },
  C34: { von: 26000, ngay: 2.5, ky: 2,   lech: .15, gia: 26200, rieng: 'Sọc hổ vàng' },
  C35: { von: 44000, ngay: 4,   ky: 2.5, lech: .2,  gia: 35150, rieng: 'Đốm bi ve' },
  C36: { von: 26000, ngay: 2.5, ky: 2,   lech: .15, gia: 26200, rieng: 'Đuôi lửa ngọc' },
};
const LOAI = Object.keys(CA);
/* giá một con lớn đủ = 20.000 x số ngày / (1 - .15 x (số ngày - 1) / 5), tiền cá con bằng nửa: loài 6 ngày hơn 6 lứa cá vàng đúng 15%. Thêm loài mới thì tính theo đó.
   Cá mua trước DOI_GIA vẫn bán theo giá cũ nếu giá cũ cao hơn */
const DOI_GIA = Date.UTC(2026, 11, 30, 5, 5), GIA_CU = { C00: 16000, C05: 15500, C19: 13500, C02: 8500, C06: 13000, C18: 13500, C01: 11000, C10: 12500, C17: 13500, C03: 10500, C24: 16500, C21: 13000, C15: 25500, C09: 27000, C25: 26500, C26: 15000, C27: 47000, C28: 35000, C29: 19500, C30: 35500 };
/* cá heo nước ngọt mua lúc còn giá 50.500 thì vẫn bán được giá lúc đó */
const DOI_HEO = Date.UTC(2026, 11, 30, 7, 3), HEO_CU = 50300;
const giaCua = f => f.l === 'C36' && f.s < DOI_HEO ? HEO_CU : f.s < DOI_GIA ? Math.max(CA[f.l].gia, GIA_CU[f.l] || 0) : CA[f.l].gia;
// cá hiếm (tỉ lệ ở bocHiem trong luat.js): giá gấp mấy, ký gấp mấy; RIENG là dạng quý riêng của từng loài, khó gặp nhất. Số thứ tự được lưu trong máy người chơi, đừng đổi
const HIEM = [null, { ten: 'Màu lạ', gia: 2, ky: 1 }, { ten: 'Vây đẹp', gia: 2, ky: 1 }, { ten: 'Đuôi to', gia: 2, ky: 1 }, { ten: 'Khổng lồ', gia: 1, ky: 1.3 }, { ten: 'Cá mẹ', gia: 1, ky: 1 }, { ten: '', gia: 5, ky: 1 }], ME = 5, RIENG = 6;
const MAX_KY = 1.5;                                      // hên cỡ nào cũng không quá bấy nhiêu lần ký chuẩn
const DO = 24 * GIO, SACH = .1;                           // quét xong thì bấy lâu ao mới dơ hẳn; ao sạch hẳn cá lớn nhanh thêm bấy nhiêu, ao dơ thì lớn như thường
const SO_BAN = 6;                                        // mỗi ao thả tối đa mấy đồng đội
const VUNG = { b01: 'C00', b06: 'C06', b07: 'C25', b08: 'C21', b12: 'C26', b09: 'C27', b13: 'C28', b10: 'C01', b14: 'C29', b11: 'C30', b21: 'C24',
  b22: 'C10', b23: 'C19', b24: 'C18', b25: 'C17', b26: 'C03', b27: 'C05', b28: 'C02', b29: 'C09' };   // loài hợp vùng của mỗi ao
const PHU = { b08: ['C15', 'C36'], b01: ['C31'], b22: ['C32'], b14: ['C33'], b09: ['C34'], b21: ['C35'] }, hopAo = (ao, l) => VUNG[ao] === l || !!PHU[ao] && PHU[ao].includes(l);   // ao nào hợp thêm loài nào nữa

const kep = (v, a, b) => v < a ? a : v > b ? b : v;
const tao = now => ({ ao: {}, lan: now, no: 0, id: 1, tang: 0, quet: now, ban: {} });   // ban: đồng đội thả cho đẹp ở mỗi ao, không ảnh hưởng gì tới cá
const dan = (n, ao) => n.ao[ao] || (n.ao[ao] = []);
function themCa(n, ao, l, r, now) {
  const k = CA[l], [h, m] = root.Luat.bocHiem(l, r);
  const f = { id: n.id++, l, h, m, cai: h === ME || r() < .5 ? 1 : 0, k: Math.min(MAX_KY, (1 + (r() + r() - 1) * k.lech) * (h ? HIEM[h].ky : 1)), lon: 0, de: 0, s: now };
  dan(n, ao).push(f); return f;
}
/* nuôi cùng lúc nhiều nhất SO_AO ao. Ao nào có cá thì tính là đang nuôi, hết cá thì trống chỗ cho ao khác. Người đã nuôi nhiều hơn từ trước vẫn giữ nguyên cá, chỉ không mở thêm ao mới.
   tu: ao sắp chuyển cá đi, còn đúng một con thì coi như đã trống */
const SO_AO = 10, dangNuoi = n => Object.keys(n.ao).filter(a => n.ao[a].length);
const duocNuoi = (n, ao, tu) => { const ds = dangNuoi(n).filter(a => a !== tu || n.ao[a].length > 1); return ds.includes(ao) || ds.length < SO_AO; };
/* độ sạch chung cho mọi ao: vừa quét là 1, giảm đều về 0; sachTb là độ sạch trung bình trong khoảng a tới b */
const sach = (n, now) => kep(1 - (now - n.quet) / DO, 0, 1), quetAo = (n, now) => { n.quet = now; };
const don = t => t <= 0 ? t : t < DO ? t - t * t / 2 / DO : DO / 2, sachTb = (n, a, b) => b > a ? (don(b - n.quet) - don(a - n.quet)) / (b - a) : 0;
/* cho thời gian trôi tới now. Chỉ khoảng còn no mới tính lớn */
function troi(n, now, r) {
  const sk = [];
  if (now < n.lan) { n.lan = now; n.no = Math.min(n.no, now + NO); n.quet = Math.min(n.quet, now); return sk; }   // đồng hồ máy bị vặn lui
  const het = Math.min(now, n.no), d = Math.max(0, het - n.lan) / NGAY, nhanh = 1 + SACH * sachTb(n, n.lan, het); n.lan = now; if (!d) return sk;
  for (const ao in n.ao) for (const f of n.ao[ao].slice()) {
    const cu = f.lon; f.lon = Math.min(1, cu + d / CA[f.l].ngay * (hopAo(ao, f.l) ? HOP : 1) * nhanh);
    if (f.h && cu < LO && f.lon >= LO) sk.push({ loai: 'lo', ao, f });
    if (cu < 1 && f.lon >= 1) sk.push({ loai: 'du', ao, f });
    if (f.h === ME && cu >= 1) { f.de = Math.min(DE, f.de + d); const cho = SUC - n.ao[ao].length; if (f.de >= DE && cho > 0) { f.de = 0; const so = Math.min(cho, r() < .5 ? 1 : 2); for (let i = 0; i < so; i++) themCa(n, ao, f.l, r, now); sk.push({ loai: 'de', ao, f, so }); } }   // ao đầy thì đợi có chỗ mới đẻ
  }
  return sk;
}
const choAn = (n, now) => { n.no = now + NO; };
const conNo = (n, now) => Math.max(0, n.no - now);

/* ---------- giá đổi mỗi DOI giờ (0, 8, 16 giờ): tính từ ngày giờ và loài nên ai cũng thấy cùng một giá, mở lại game không đổi ---------- */
const DOI = 8, ngayKey = now => { const d = new Date(now); return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) * 10 + Math.floor(d.getHours() / DOI); };
const gioDoi = now => (Math.floor(new Date(now).getHours() / DOI) + 1) * DOI % 24;   // mấy giờ thì đổi giá lần tới
const bam = (a, b) => { let t = Math.imul(a ^ 0x5bd1e995, 0x27d4eb2d) + Math.imul(b + 1, 0x9E3779B1) | 0; t = Math.imul(t ^ (t >>> 15), 0x85ebca6b); t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const LECH_GIA = 20, DAT = 40;                           // lên xuống tối đa mấy phần trăm; loài đắt hàng cao hơn mấy phần trăm
const datHang = key => LOAI[Math.floor(bam(key, 99) * (key < 202612310 ? 20 : LOAI.length))];   // sáu loài thêm sau chỉ tính từ 31/12/2026, để giá đang xem không đổi giữa chừng
const phanTram = (l, key) => datHang(key) === l ? DAT : Math.round((bam(key, LOAI.indexOf(l)) * 2 - 1) * LECH_GIA);
const giaKy = (l, key, gia) => Math.round((gia || CA[l].gia) * (1 + phanTram(l, key) / 100) / 10) * 10;
const lamKy = v => v < 2 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10;
const ky = f => lamKy(CA[f.l].ky * f.k * f.lon);
const lo = f => f.h && f.lon >= LO ? f.h : 0;            // cá hiếm loại mấy, 0 là thường hoặc chưa lộ
const giaCa = (f, key) => Math.round(ky(f) * giaKy(f.l, key, giaCua(f)) * (f.h ? HIEM[f.h].gia : 1) / 50) * 50;
const banDuoc = f => f.lon >= BAN_TU - 1e-9;
const conNgay = (f, ao, toi) => Math.max(0, toi - f.lon) * CA[f.l].ngay / (hopAo(ao, f.l) ? HOP : 1);   // còn mấy ngày (được ăn đủ) thì lớn tới mức toi

/* còn mấy mili giây (được ăn đủ) thì lớn tới mốc bán được; tính cả phần lớn nhanh nhờ ao đang sạch */
function choBan(n, f, ao, now) { const can = conNgay(f, ao, BAN_TU) * NGAY; let t = can; for (let i = 0; i < 4; i++) t = can / (1 + SACH * sachTb(n, now, now + t)); return t; }

function mua(n, ao, l, so, r, now) { const ra = []; if (!duocNuoi(n, ao)) return ra; for (let i = 0; i < so && dan(n, ao).length < SUC; i++) ra.push(themCa(n, ao, l, r, now)); return ra; }
function layRa(n, ao, ids) { const ds = dan(n, ao), ra = ds.filter(f => ids.includes(f.id)); n.ao[ao] = ds.filter(f => !ids.includes(f.id)); return ra; }   // bán hoặc thả đi
/* chuyển một con từ ao này sang ao kia; ao kia đầy thì trả về null và cá ở yên chỗ cũ */
function chuyen(n, tu, toi, id) { if (tu === toi || !VUNG[toi] || dan(n, toi).length >= SUC || !duocNuoi(n, toi, tu)) return null; const [f] = layRa(n, tu, [id]); if (f) dan(n, toi).push(f); return f || null; }
const duKy = (n, ao) => dan(n, ao).filter(f => f.lon >= 1 && !f.h);   // nút Bán hết chỉ lấy cá đủ ký, luôn chừa cá hiếm

/* ---------- gói lại để lưu và làm mã sao lưu: mỗi con cá 19 chữ ---------- */
const GOC = Date.UTC(2026, 0, 1), so36 = (v, d) => Math.max(0, Math.round(v)).toString(36).padStart(d, '0').slice(-d);
const dongCa = f => so36(LOAI.indexOf(f.l), 1) + f.h + f.m + f.cai + so36(f.k * 1000, 3) + so36(f.lon * 40000, 4) + so36(f.de * 10000, 3) + so36((f.s - GOC) / 6e4, 5);
function moCa(s, id) {
  const p = (a, b) => parseInt(s.slice(a, b), 36), l = LOAI[p(0, 1)], h = +s[1], m = +s[2]; if (!l || !(h >= 0 && h < HIEM.length) || !(m >= 0 && m < root.Luat.SO_MAU)) return null;
  const f = { id, l, h, m, cai: +s[3] ? 1 : 0, k: p(4, 7) / 1000, lon: p(7, 11) / 40000, de: p(11, 14) / 10000, s: GOC + p(14, 19) * 6e4 };
  return [f.k, f.lon, f.de, f.s].every(Number.isFinite) ? Object.assign(f, { k: kep(f.k, .5, MAX_KY), lon: kep(f.lon, 0, 1), de: kep(f.de, 0, DE) }) : null;
}
const DAI = 19;
const dongGoi = n => { const ao = {}; for (const a in n.ao) if (n.ao[a].length) ao[a] = n.ao[a].map(dongCa).join(''); return { v: 1, ao, lan: n.lan, no: n.no, tang: n.tang, quet: n.quet, ban: n.ban }; };
function moGoi(o, now) {
  if (!o || typeof o !== 'object' || o.v !== 1 || !o.ao) return null; const n = tao(now); n.tang = o.tang ? 1 : 0; n.lan = Number.isFinite(o.lan) ? Math.min(o.lan, now) : now; n.no = Number.isFinite(o.no) ? Math.min(o.no, now + NO) : 0; n.quet = Number.isFinite(o.quet) ? Math.min(o.quet, now) : now; for (const a in o.ban || {}) if (VUNG[a] && Array.isArray(o.ban[a])) n.ban[a] = [...new Set(o.ban[a])].filter(m => /^E\d\d$/.test(m)).slice(0, SO_BAN);
  for (const a in o.ao) if (VUNG[a] && typeof o.ao[a] === 'string') { const ds = dan(n, a); for (let i = 0; i + DAI <= o.ao[a].length && ds.length < SUC; i += DAI) { const f = moCa(o.ao[a].slice(i, i + DAI), n.id); if (f) { n.id++; ds.push(f); } } }
  return n;
}
const tenHiem = f => { const h = lo(f); return !h ? '' : h === RIENG ? CA[f.l].rieng : HIEM[h].ten; };
root.LuatNuoi = { CA, LOAI, HIEM, ME, RIENG, tenHiem, VUNG, PHU, hopAo, giaCua, gioDoi, DOI_GIA, SUC, SO_AO, dangNuoi, duocNuoi, NO, NGAY, GIO, BAN_TU, LO, HOP, tao, dan, themCa, troi, choAn, quetAo, sach, SO_BAN, conNo, ngayKey, datHang, phanTram, giaKy, ky, lo, giaCa, banDuoc, conNgay, choBan, mua, layRa, chuyen, duKy, dongGoi, moGoi };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
