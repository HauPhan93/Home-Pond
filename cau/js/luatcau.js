/* Luật buổi câu chung. Tệp này không đụng tới màn hình: máy chủ (kho ao-nha-cau-chung, src/luatcau.js) và máy người chơi dùng chung y nguyên.
   Mỗi tối mở 20:20, câu 15 phút. Buổi câu đi qua: moi (rải mồi, chỉ hồ mở sớm) > cau (câu tới hết giờ) > xong.
   Trong hồ luôn có 15 con cá, cả hồ thấy cùng một đàn. Mỗi người mỗi lúc một con. Cá hiếm mắc câu thì cả hồ cùng kéo, giữ và nhả cùng nhịp */
(function (root) {
'use strict';
const TOI_DA = 12, SO_CA = 15, SO_THUONG = 7;           // 15 con: 7 con thường không mặc đồ (được trùng), còn lại mặc đồ của tiệm, không con nào trùng
const MO_LUC = (20 * 60 + 20) * 6e4, DAI_BUOI = 900, NGAY = 864e5, MUI_GIO = 7 * 36e5;      // 20 giờ 20, giờ Việt Nam
const RAI_MOI = 25, CON_CHOI = 20;                      // giây rải mồi; im lặng quá CON_CHOI giây thì không tính vào sức cần kéo
/* buổi câu đang mở hay sắp mở, tính từ đồng hồ ms */
function lichMo(ms) { const d = Math.floor((ms + MUI_GIO) / NGAY) * NGAY - MUI_GIO + MO_LUC, mo = ms >= d + DAI_BUOI * 1e3 ? d + NGAY : d; return { mo, dong: mo + DAI_BUOI * 1e3, dang: ms >= mo }; }

/* kéo cá một mình, độ khó 1..7. can: giây kéo để đưa cá vào; len: dây căng mỗi giây khi giữ lúc cá yên; vung: khi giữ lúc cá vùng; bao: giây báo trước;
   yen, quay: cá yên và vùng bao lâu; chay: cá chạy ra khi vùng; chung: dây chùng hẳn bấy nhiêu giây thì cá sổng */
const KHO = [null,
  { can: 2.2, len: .20, vung: .60, bao: .9, yen: 3.6, quay: .8, chay: .008, chung: 99 },
  { can: 5.0, len: .30, vung: .80, bao: .85, yen: 3.2, quay: .9, chay: .01, chung: 4.4 },
  { can: 7.0, len: .33, vung: 1.05, bao: .78, yen: 3.0, quay: 1.0, chay: .012, chung: 3.8 },
  { can: 9.0, len: .37, vung: 1.4, bao: .7, yen: 2.8, quay: 1.1, chay: .014, chung: 3.3 },
  { can: 10.5, len: .42, vung: 1.8, bao: .62, yen: 2.6, quay: 1.25, chay: .016, chung: 2.8 },
  { can: 9.5, len: .5, vung: 2.6, bao: .52, yen: 2.5, quay: 1.3, chay: .016, chung: 2.4, lien: .27 },
  { can: 9.5, len: .54, vung: 3, bao: .46, yen: 2.4, quay: 1.3, chay: .016, chung: 2.3, lien: .36 }];
/* cả hồ cùng kéo: cá yên thì cùng giữ, cá sắp vùng thì cùng nhả. can: giây cả hồ kéo chung nhịp */
const KHO_CHUNG = { 4: { can: 14.5, len: .19, vung: 1.7, bao: .75, yen: 2.8, quay: 1.25, lien: .38, lao: .03 }, 5: { can: 15, len: .21, vung: 1.9, bao: .7, yen: 2.7, quay: 1.3, lien: .4, lao: .032 }, 6: { can: 15.5, len: .23, vung: 2.2, bao: .64, yen: 2.6, quay: 1.35, lien: .42, lao: .034 } };
const GOI = 3.5, HAN_CHUNG = 70, TUOT = 3, CHUNG = .18, XUONG = .85, XUONG_VUNG = .5, GIAT_CUOI = .35;   // GOI: giây gọi cả hồ vào kéo; TUOT: đứt dây thì nghỉ bấy nhiêu giây
/* lien: cá vừa vùng xong có khi chỉ nghỉ một nhịp ngắn rồi vùng tiếp, nhiều nhất hai lần liền; lao: mỗi giây cá vùng thì lôi dây ra bấy nhiêu, dù mình đã nhả tay */
function nhip(c, k, r, dt) {
  c.con -= dt; if (c.con > 0) return false; if (c.tt === 'yen') { c.tt = 'sap'; c.con = k.bao; } else if (c.tt === 'sap') { c.tt = 'vung'; c.con = k.quay * (.8 + r() * .5); }
  else { c.tt = 'yen'; if (k.lien && (c.lien || 0) < 2 && r() < k.lien) { c.lien = (c.lien || 0) + 1; c.con = .7 + r() * .5; } else { c.lien = 0; c.con = k.yen * (.75 + r() * .5); } } return true;
}
function cang(n, tt, k, dt) { if (n.giu) n.cang += (tt === 'vung' ? k.vung : k.len) * dt; else n.cang -= (tt === 'vung' ? XUONG_VUNG : XUONG) * dt; n.cang = Math.max(0, Math.min(1, n.cang)); n.het = Math.max(0, (n.het || 0) + (n.cang >= .96 ? dt : -dt * .15)); return n.het >= GIAT_CUOI; }
const taoKeo = kho => ({ kho, xa: 1, cang: .25, giu: false, tt: 'yen', con: KHO[kho].yen * .8, lau: 0, t: 0, het: 0 });
/* một bước kéo cá một mình: trả về 'duoc', 'dut' (căng quá), 'song' (chùng quá), 'nhip' (cá đổi nhịp) hoặc rỗng */
function buocKeo(q, r, dt) {
  const k = KHO[q.kho]; q.t += dt; const doi = nhip(q, k, r, dt), dut = cang(q, q.tt, k, dt);
  if (q.giu && q.tt !== 'vung' && (q.cang >= CHUNG || q.kho === 1)) q.xa -= dt / k.can; else if (!q.giu) q.xa += (q.tt === 'vung' ? k.chay * 2 : k.chay * .4) * dt; q.xa = Math.min(1, q.xa); q.lau = q.cang < CHUNG && q.tt !== 'vung' ? q.lau + dt : 0;
  return dut ? 'dut' : q.lau > k.chung ? 'song' : q.xa <= 0 ? 'duoc' : doi ? 'nhip' : '';
}

/* ---------- các loài và bộ đồ, lấy từ tiemdo.js của game (thu/ke_do.py tự ghi lại, đừng sửa tay) ----------
   [mã, tên, cỡ, bộ của Trăng rằm, bộ của Bóng bảy màu, màu bậc 2, bậc 3, bậc 4, bậc 5, ký chuẩn, độ chênh ký] */
const CA = [
  ["C00", "cá vàng", 0.66, 3, -1, "hoang_hon song_lua", "hoa_cai gach_do keo_keo", "ngoc_sang tim_bang_lang", "xam_than vang_chanh hong_sen", 1.0, 0.1],
  ["C02", "cá mè", 0.78, 3, -1, "lung_lam mai_ngoi", "song_hong hoa_buoi lua_ha_dong", "ngoc_sang tim_bang_lang", "cam_bi do_son hong_sen", 4.0, 0.25],
  ["C06", "cá chép đỏ", 0.76, 2, -1, "vuon_trai trong_dong", "diem_son co_hoi song_cam", "lam_cham tim_bang_lang", "trang_nga do_son ngoc_sang", 3.0, 0.15],
  ["C03", "cá trắm", 0.95, 2, -1, "song_ao man_vang", "dong_lua yem_dao soc_tre", "lam_cham tim_bang_lang", "xam_than cam_bi vang_nghe", 8.0, 0.3],
  ["C19", "cá lia thia", 0.64, 3, -1, "nang_chieu mat_cong", "tho_cam_cham nho_chin van_cat", "do_son ngoc_sang", "xam_than cam_bi trang_nga", 2.0, 0.1],
  ["C28", "cá chình bông", 1.1, 4, 1, "men_gom bien_xanh", "dai_khan hoa_giay soc_nang", "trang_nga do_son", "xam_than vang_chanh vang_nghe", 4.0, 0.25],
  ["C05", "cá rô phi", 0.7, 4, -1, "day_neo mat_luoi", "phao_boi buom_nau dom_sua", "lam_cham tim_bang_lang", "vang_chanh do_son ngoc_sang", 1.5, 0.15],
  ["C18", "cá sặc gấm", 0.64, 3, -1, "cham_man tam_giac_mach", "song_ngoc cham_do bep_lua", "ngoc_sang tim_bang_lang", "trang_nga do_son hong_sen", 3.5, 0.15],
  ["C10", "cá thát lát", 0.78, 2, 4, "kham_ngoc mat_sen", "da_lon dua_nuoc xoai_cat", "ngoc_sang lam_cham", "xam_than vang_nghe do_son", 4.5, 0.15],
  ["C01", "cá chép", 0.8, 1, -1, "den_hoi dong_ho", "song_tranh trau_cau duoi_nheo", "ngoc_sang lam_cham", "vang_chanh vang_nghe hong_sen", 5.0, 0.25],
  ["C17", "cá măng rổ", 0.72, 1, 3, "nuoc_lo buom_gio", "trieu_len hai_dang cat_loang", "do_son ngoc_sang", "vang_chanh cam_bi trang_nga", 5.5, 0.2],
  ["C27", "cá dìa", 0.72, 2, 3, "binh_minh dam_pha", "san_ho van_rong vo_diep", "lam_cham tim_bang_lang", "vang_chanh cam_bi hong_sen", 1.5, 0.15],
  ["C25", "cá hồi vân", 0.9, 2, 0, "may_sapa cau_vong", "tho_cam bac_thang dao_rung", "ngoc_sang tim_bang_lang", "xam_than cam_bi trang_nga", 3.0, 0.2],
  ["C24", "cá tai tượng", 0.78, 4, -1, "vo_so hung_dong", "hoa_sua oc_huong lan_tan", "ngoc_sang lam_cham", "xam_than vang_nghe hong_sen", 6.0, 0.2],
  ["C29", "cá koi", 0.88, 0, -1, "ba_mau hoa_dang", "long_den tuong_vang lua_pho", "hong_sen ngoc_sang", "vang_chanh cam_bi vang_nghe", 5.0, 0.2],
  ["C26", "cá lăng đuôi đỏ", 1.02, 3, 2, "cao_nguyen dai_ngan", "ca_phe thac_bac dat_do", "hong_sen ngoc_sang", "vang_chanh cam_bi do_son", 8.0, 0.3],
  ["C09", "cá chép rồng", 1.02, 0, -1, "ngoc_bich vang_son", "rong_may may_co keo_quan", "lam_cham tim_bang_lang", "vang_nghe trang_nga hong_sen", 5.0, 0.2],
  ["C15", "cá bống tượng", 0.8, 1, 4, "da_suoi hoa_cong", "da_quy rung_khop la_rung", "lam_cham tim_bang_lang", "xam_than vang_chanh vang_nghe", 6.0, 0.15],
  ["C31", "cá thè be", 0.64, 3, -1, "xa_cu van_phuc", "hoa_gao buom_dong khe_nuoc", "hong_sen ngoc_sang", "xam_than vang_nghe trang_nga", 1.0, 0.1],
  ["C32", "cá hường", 0.7, 4, -1, "keo_dua hong_dao", "bong_trang so_ri banh_bo", "hong_sen tim_bang_lang", "vang_chanh trang_nga do_son", 2.5, 0.15],
  ["C33", "cá bống cát sông Trà", 0.66, 3, 0, "mach_nha song_tra", "cat_song bo_xe ruong_toi", "ngoc_sang tim_bang_lang", "xam_than cam_bi trang_nga", 1.0, 0.15],
  ["C34", "cá ong căng", 0.68, 4, -1, "ong_mat sim_chin", "doi_sim tam_giang den_chai", "ngoc_sang lam_cham", "vang_chanh cam_bi vang_nghe", 2.0, 0.15],
  ["C35", "cá nâu", 0.7, 3, 2, "rung_duoc hoa_tra", "ruong_muoi gach_cua phao_luoi", "do_son hong_sen", "vang_chanh cam_bi vang_nghe", 2.5, 0.2],
  ["C36", "cá heo nước ngọt", 0.68, 3, 4, "chau_giang muc_tim", "so_dua ma_non nuoc_noi", "hong_sen ngoc_sang", "xam_than vang_chanh do_son", 2.0, 0.15]];
const LOAI = Object.fromEntries(CA.map(x => [x[0], { ten: x[1], to: x[2], trang: x[3], bong: x[4], bac: { 1: ['bac1'], 2: x[5].split(' '), 3: x[6].split(' '), 4: x[7].split(' '), 5: x[8].split(' ') }, ky: x[9], lech: x[10] }]));
/* cân nặng hên xui, cùng cách tính với cá nuôi trong ao: ký chuẩn, chênh lên hay xuống trong khoảng của loài đó */
const canKy = (l, r) => Math.max(.1, Math.round(LOAI[l].ky * (1 + (r() + r() - 1) * LOAI[l].lech) * 10) / 10);
const TI_LE = [[5, 35], [4, 25], [3, 17.5], [2, 15], [1, 7.5]], coHieuUng = k => k === 'bac1' || k === 'trang' || k === 'bong';      // đúng tỉ lệ của bịch bí ẩn
const KHO_BAC = { 5: 3, 4: 4, 3: 5, 2: 6, 1: 7 };        // cá thường khó 1, ai cũng câu được; cá mặc đồ khó hẳn lên, bậc càng hiếm cá bơi càng nhanh, kéo càng khó
const kieuCua = (l, b) => b === 2 ? [...LOAI[l].bac[2], 'trang'] : b === 3 && LOAI[l].bong >= 0 ? [...LOAI[l].bac[3], 'bong'] : LOAI[l].bac[b];
const bacCua = (l, k) => [5, 4, 3, 2, 1].find(b => kieuCua(l, b).includes(k)) || 0;
/* sáu loài hiếm chỉ có ở buổi câu chung. can: cần ít nhất bấy nhiêu người cùng giữ thì cá mới nhúc nhích */
const HIEM = { anh_vu: { ten: 'cá anh vũ', to: .95, kho: 4, can: 2 }, vo_co: { ten: 'cá vồ cờ', to: 1.8, kho: 4, can: 2 }, tra_dau: { ten: 'cá tra dầu', to: 3.6, kho: 5, can: 2 }, su_vang: { ten: 'cá sủ vàng', to: 1.6, kho: 5, can: 3 }, ho: { ten: 'cá hô', to: 3.4, kho: 5, can: 3 }, duoi: { ten: 'cá đuối nước ngọt', to: 4.2, kho: 6, can: 3 } };

/* ---------- đường bơi: tính ra từ giờ, nên máy nào cũng thấy cá ở đúng một chỗ mà máy chủ khỏi gửi hoài ----------
   x, y theo khung nước 0..1. Cá bơi vào từ ngoài mép, lượn lên xuống nhè nhẹ, tới chỗ quẹo thì chậm lại, vòng một đường cong sang tầng nước gần đó rồi bơi ngược về;
   có chỗ quẹo nằm giữa hồ, có chỗ khuất ngoài mép. Lượt cuối thì bơi thẳng ra khỏi hồ, con khác tới */
const MEP = .2, DAI_LUOT = 1 + MEP * 2, VAN = [0, .05, .06, .085, .115, .15, .185, .215], NUA = .028, CONG = .17;      // CONG: đổi tầng nước trong khoảng này trước và sau chỗ quẹo
const lon = c => c.nhom === 'hiem' && HIEM[c.l].to > 2, em = k => k * k * (3 - 2 * k), tang = (c, n) => { if (lon(c)) return .66; const u = (c.y0 + Math.max(0, n) * .23) % 2; return .1 + .78 * (u > 1 ? 2 - u : u); };
/* chỗ quẹo cuối lượt n cách mép bao xa; 0 là khuất ngoài mép. Cá khổng lồ chỉ quẹo ngoài mép; lượt đầu thì không quẹo ngược lại chỗ cá vừa đi qua */
function choQueo(c, n) { if (n < 0 || n >= (c.luot || 9) - 1 || lon(c)) return 0; const q = (c.p * 3.7 + n * .618) % 1; let i = q < .64 ? MEP + .08 + q * .34 : 0; if (!n) i = Math.min(i, DAI_LUOT - c.s0 - c.so - .15); return i < MEP + .05 ? 0 : i; }
/* h: đầu quay bên nào; w: từ 1 tới -1, đang quẹo tới đâu (bằng 0 là thân quay ngang người xem); n: lượt thứ mấy */
function viTri(c, t) {
  const o = c.o; if (o) { const k = Math.min(1, Math.max(0, (t - o.t) / o.den)), e = em(k), d = k * (1 - k) * (1 - k) * o.den; return { x: o.x0 + (o.x - o.x0) * e + (o.vx || 0) * d, y: o.y0 + (o.y - o.y0) * e + (o.vy || 0) * d, h: o.h, w: o.h, n: 0 }; }
  const q = Math.max(0, t - c.t0), het = c.luot || 9, S = Math.max(0, c.s0 + c.v * q + c.a * (Math.sin(c.w * q + c.p) - Math.sin(c.p)) + c.so * (1 - Math.exp(-q * 1.6))); let s = S, n = 0, dau = 0, cuoi = 0, l = 0;
  for (;; n++) { cuoi = choQueo(c, n); l = DAI_LUOT - dau - cuoi; if (n >= het || s < l) break; s -= l; dau = cuoi; }
  const r = .03 + c.v * .35, u = l - s, h = n % 2 ? -c.h : c.h; let f = dau + s, w = 1, y = tang(c, n); if (cuoi && u < r) { f = DAI_LUOT - cuoi - (u * u + r * r) / (2 * r); w = u / r; } else if (dau && s < r) { f = dau + (s * s + r * r) / (2 * r); w = s / r; }
  if (n < het - 1 && u < CONG) y += (tang(c, n + 1) - y) * em((CONG - u) / CONG / 2); else if (n && s < CONG) y += (tang(c, n - 1) - y) * em((CONG - s) / CONG / 2);
  return { x: h > 0 ? f - MEP : 1 + MEP - f, y: y + Math.sin(S * 13 + c.p) * (lon(c) ? .016 : .036) + Math.sin(t * .7 + c.p) * .01, h, w: h * w, n };
}
/* cá chịu mồi khi mồi nằm phía trước mặt trong khoảng nhin, lệch cao thấp không quá cao, và mồi còn tươi (thả chưa quá tuoi giây).
   Cá thường thấy mồi từ xa, để lâu cũng ăn; cá khó thì phải thả đúng lúc, đúng đường nó bơi tới */
const MOI = [null, { nhin: .3, cao: .6, tuoi: 99, hap: 1.3 }, { nhin: .22, cao: .42, tuoi: 99, hap: 1.6 }, { nhin: .16, cao: .3, tuoi: 5, hap: 6 }, { nhin: .12, cao: .25, tuoi: 3, hap: 30 }, { nhin: .1, cao: .22, tuoi: 2.1, hap: 99 }, { nhin: .08, cao: .2, tuoi: 1.4, hap: 99 }, { nhin: .075, cao: .19, tuoi: 1.15, hap: 99 }];
const MOI_HIEM = { nhin: .14, cao: .3, tuoi: 6, hap: 20 }, NEM = .14, BAY = .3, roi = y => .55 + .4 * y, CHIM = k => 1.45 - k * .08;      // NEM: vung cần ra sau; BAY: mồi bay tới mặt nước; roi: từ lúc chạm tới lúc mồi chìm tới chỗ, thả càng sâu càng lâu; CHIM: phao chìm bao lâu

const le = x => Math.round(x * 1e4) / 1e4, tron = (r, d) => { d = d.slice(); for (let i = d.length; i-- > 1;) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
/* con: giây còn lại tới giờ đóng hồ */
function taoBuoi({ con = DAI_BUOI, r = Math.random } = {}) {
  const b = { r, t: 0, con, dai: con, pha: con > 300 ? 'moi' : 'cau', nguoi: new Map(), thung: 0, no: false, caNho: 0, ca: new Map(), so: 0, daRa: new Set(), chung: null, hang: [], hiemSau: 0, hiemDuoc: [], tin: [] };
  b.tinMoi = con - RAI_MOI; b.hiemSau = b.pha === 'moi' ? RAI_MOI + 60 : 25; for (let i = 0; i < SO_CA; i++) them(b, r() * .9 + .05); b.tin.length = 0; return b;
}
const bao = (b, k, d) => b.tin.push({ k, ...d }), dangChoi = b => [...b.nguoi.values()].filter(n => b.t - n.luc < CON_CHOI);
/* chọn một bộ đồ hên xui. Loài đang có mặt trong hồ thì nhường loài khác; bộ có hiệu ứng thì cả buổi chỉ ra một lần */
function chonDo(b) {
  const co = new Set([...b.ca.values()].filter(c => c.k).map(c => c.l)), r = b.r;
  for (let i = 0; i < 60; i++) { let x = r() * 100, bac = 1; for (const [n, p] of TI_LE) { if (x < p) { bac = n; break; } x -= p; } const l = CA[Math.floor(r() * CA.length)][0]; if (co.has(l)) continue; const ds = kieuCua(l, bac), k = ds[Math.floor(r() * ds.length)], bo = k === 'trang' ? LOAI[l].trang : k === 'bong' ? LOAI[l].bong : Math.floor(r() * 5), ma = l + k + bo; if (b.daRa.has(ma)) continue; b.daRa.add(ma); return { l, k, b: bo, bac }; }
  return null;
}
function them(b, x) {
  const r = b.r, ds = [...b.ca.values()]; let l, k = '', bo = 0, bac = 0, nhom = '', kho = 1, to, d;
  if (x === undefined && !b.chung && b.pha === 'cau' && b.t >= b.hiemSau && b.con > 45 && !ds.some(c => c.nhom)) { if (!b.hang.length) b.hang = [...tron(r, ['anh_vu', 'vo_co', 'tra_dau']), ...tron(r, ['su_vang', 'ho', 'duoi'])]; l = b.hang.shift(); nhom = 'hiem'; kho = HIEM[l].kho; to = HIEM[l].to; bao(b, 'hiemToi', { l }); }
  else if (ds.filter(c => !c.k && !c.nhom).length >= SO_THUONG && (d = chonDo(b))) { ({ l, k, bac } = d); bo = d.b; kho = KHO_BAC[bac]; to = LOAI[l].to; }
  else { l = CA[Math.floor(r() * CA.length)][0]; to = LOAI[l].to; }
  /* tầng nước: chọn chỗ thưa nhất trong vài chỗ thử, cho cá khỏi chồng lên nhau */
  let y0 = r(), xa = -1; for (let i = 0; i < 6; i++) { const y = r(), g = Math.min(1, ...ds.map(c => Math.abs(((c.y0 - y + 1.5) % 1) - .5))); if (g > xa) { xa = g; y0 = y; } }
  const v = nhom ? .075 : VAN[kho] * (.85 + r() * .3), w = .8 + r() * .7, c = { id: ++b.so, l, k, b: bo, nhom, kho, to: le(nhom ? to : to * (.94 + r() * .12)), t0: le(b.t), s0: x === undefined ? 0 : le(x * DAI_LUOT), h: r() < .5 ? 1 : -1, v: le(v), a: le(v * (kho > 2 && !nhom ? .65 : .3) / w), w: le(w), p: le(r() * 6), y0: le(y0), so: 0, luot: nhom ? 3 : 3 + Math.floor(r() * 2), o: null, tranh: 0 };
  b.ca.set(c.id, c); bao(b, 'ra', { c: goiCa(c) }); return c;
}
/* gói một con cá để gửi đi, và mở ra */
const COT = ['id', 'l', 'k', 'b', 'nhom', 'kho', 'to', 't0', 's0', 'h', 'v', 'a', 'w', 'p', 'y0', 'so', 'o', 'luot'], goiCa = c => COT.map(k => c[k]), moCa = d => Object.fromEntries(COT.map((k, i) => [k, d[i]]));
/* thả con cá ra lại: bơi tiếp từ chỗ đang đứng, giật mình thì vọt đi */
function thaCa(b, c, so = .3) { const p = viTri(c, b.t); c.o = null; c.t0 = le(b.t); c.h = p.h; c.s0 = le(Math.max(0, Math.min(DAI_LUOT - .01, p.h > 0 ? p.x + MEP : 1 + MEP - p.x))); c.y0 = le(Math.max(0, Math.min(1, (p.y - .1) / .78))); c.so = so; c.luot = 1 + (c.nhom ? 1 : 0); c.tranh = b.t + 2.5; bao(b, 'tu', { c: goiCa(c) }); }
/* cá đang bơi thì lượn luôn vào mồi, không khựng lại: vx, vy là đà lúc vừa thấy mồi */
function da(c, t, q, p) { const z = viTri(c, t + .05), kep = (v, d) => { const m = Math.abs(d) * 2.4 / p.den; return le(Math.max(-m, Math.min(m, v))); }; return { vx: kep((z.x - q.x) * 20, p.x - q.x), vy: kep((z.y - q.y) * 20, p.y - q.y) }; }
const boCa = (b, c) => { b.ca.delete(c.id); };

function vao(b, id, ten, dang) { if (b.nguoi.size >= TOI_DA || b.nguoi.has(id)) return false; b.nguoi.set(id, { id, ten, dang, luc: b.t, moi: 0, ca: 0, giu: false, cang: 0, het: 0, tuot: 0, gop: 0, ngoai: 0, nem: -9, tha: -9, phao: null, keo: null, nhac: -99 }); return true; }
/* người chơi buông con cá đang giữ (sổng, thoát, rớt mạng quá lâu) */
function buong(b, n, so) { const i = n.keo ? n.keo.ca : n.phao && n.phao.ca, c = i && b.ca.get(i); n.keo = null; if (n.phao) n.phao.ca = 0; if (c && c.o && c.o.ng === n.id) thaCa(b, c, so); }
function ra(b, id) { const n = b.nguoi.get(id); if (n) buong(b, n); return b.nguoi.delete(id); }
const canMoi = b => Math.max(1, dangChoi(b).length) * 8;
/* người chơi gửi lên: moi (ném một nắm), tha (thả câu ở x, y), thu (thu câu), giat (giật cần), duoc và hut (kéo xong con của mình), giu (đang giữ tay hay không), buong (v 1: thôi không kéo con cá chung nữa, câu riêng tiếp; v 0: vào kéo lại), noi (một câu có sẵn) */
function nhan(b, id, m) {
  const n = b.nguoi.get(id); if (!n) return; n.luc = b.t; const p = n.phao, so = Number.isFinite;
  if (m.k === 'moi' && b.pha === 'moi' && b.t - n.nem >= .35) { n.nem = b.t; n.moi++; b.thung++; bao(b, 'moi', { id }); if (!b.no && b.thung >= canMoi(b)) { b.no = true; b.hiemSau = Math.min(b.hiemSau, RAI_MOI + 20); bao(b, 'dayThung', {}); } }
  if (m.k === 'tha' && b.pha === 'cau' && !n.keo && (!b.chung || n.ngoai) && b.t - n.tha >= .4 && so(m.x) && so(m.y)) { buong(b, n, .1); n.tha = b.t; n.phao = { x: le(Math.max(0, Math.min(1, m.x))), y: le(Math.max(.03, Math.min(.97, m.y))), t: b.t, ca: 0 }; bao(b, 'tha', { id, x: n.phao.x, y: n.phao.y }); }
  if (m.k === 'thu' && p) { buong(b, n, .1); n.phao = null; bao(b, 'thu', { id }); }
  if (m.k === 'giat' && p && p.ca) { const c = b.ca.get(p.ca); if (b.t - p.tc >= p.den + p.nhap - .4) mac(b, n, c); else { buong(b, n); p.t = b.t - roi(p.y); bao(b, 'som', { id }); } }
  if ((m.k === 'duoc' || m.k === 'hut') && n.keo) { const c = b.ca.get(n.keo.ca); if (m.k === 'duoc' && b.t - n.keo.t < KHO[c.kho].can * .8) return; n.giu = false; if (m.k === 'duoc') { n.keo = null; n.ca++; b.caNho++; boCa(b, c); bao(b, 'duoc', { id, ca: c.id, d: [c.l, c.k, c.b], ky: c.k ? 0 : canKy(c.l, b.r) }); them(b); } else { buong(b, n); bao(b, 'hut', { id }); } }
  if (m.k === 'giu') n.giu = !!m.v && !!(b.chung && !n.ngoai || n.keo);
  if (m.k === 'buong' && b.chung && !n.keo && n.ngoai !== (m.v ? 1 : 0)) { n.ngoai = m.v ? 1 : 0; n.giu = false; n.cang = n.het = n.tuot = n.gop = 0; if (n.phao) { buong(b, n, .1); n.phao = null; bao(b, 'thu', { id }); } bao(b, 'buong', { id, v: n.ngoai }); }
  if (m.k === 'noi' && m.c >= 0 && m.c < NOI.length && b.t - (n.noi || -9) > 2) { n.noi = b.t; bao(b, 'noi', { id, c: m.c | 0 }); }
}
/* cá mắc câu: cá thường thì ai câu nấy kéo, cá hiếm thì gọi cả hồ */
function mac(b, n, c) {
  n.phao = null; const p = viTri(c, b.t); c.o = { ng: n.id, tt: 'keo', x0: le(p.x), y0: le(p.y), x: le(p.x), y: le(p.y), t: le(b.t), den: 1, h: p.h };
  if (!c.nhom) { n.keo = { ca: c.id, t: b.t }; bao(b, 'mac', { id: n.id, ca: c.id, o: c.o }); return; }
  c.o.ng = 0; const h = HIEM[c.l]; b.chung = { ca: c.id, l: c.l, kho: h.kho, can: h.can, tt: 'goi', con: GOI, tien: 0, suc: 0, t: 0, dat: 0, vang: 0, khoe: .8 + b.r() * .5 };      // khoe: con này khỏe hơn hay yếu hơn đồng loại, nên không lần nào giống lần nào
  for (const x of b.nguoi.values()) { if (x.phao) { buong(b, x, .1); x.phao = null; } if (!x.keo) { x.giu = false; x.cang = 0; } x.het = x.tuot = x.gop = x.ngoai = 0; } bao(b, 'chung', { id: n.id, ca: c.id, l: c.l, o: c.o });
}
function buocChung(b, dt) {
  const g = b.chung, k = KHO_CHUNG[g.kho], c = b.ca.get(g.ca); g.t += dt; if (g.tt === 'goi') { if ((g.con -= dt) <= 0) { g.tt = 'yen'; g.con = k.yen; } return; } nhip(g, k, b.r, dt);
  let suc = 0, lech = 0; const vaoKeo = [...b.nguoi.values()].filter(n => !n.keo && !n.ngoai && (n.giu || b.t - n.luc < CON_CHOI)); for (const n of vaoKeo) { if (n.tuot > 0) { n.tuot -= dt; if (n.tuot <= 0) n.cang = n.het = 0; continue; } if (cang(n, g.tt === 'vung' ? 'vung' : 'yen', k, dt)) { n.tuot = TUOT; n.het = 0; n.giu = false; bao(b, 'tuot', { id: n.id }); continue; } if (n.giu) { n.luc = b.t; if (g.tt !== 'vung') suc++; else lech++; } }
  g.suc = suc; if (suc >= Math.max(2, g.can - 1)) { g.tien += dt / k.can / g.khoe * (suc < g.can ? .6 : Math.min(1, suc / Math.max(g.can, vaoKeo.length * .6))); g.dat += dt; for (const n of vaoKeo) if (n.giu && n.tuot <= 0) n.gop += dt; } else g.tien = Math.max(0, g.tien - dt * ((g.tt === 'vung' ? k.lao || 0 : 0) + (lech ? .14 * lech / vaoKeo.length : g.tt === 'yen' ? .012 : 0)));      // ai còn giữ lúc cá vùng thì cá chạy ra, càng nhiều người lạc nhịp càng chạy xa
  g.vang = dangChoi(b).filter(n => !n.ngoai).length < g.can ? g.vang + dt : 0;      // người buông nhiều quá, không đủ sức kéo thì cá đi luôn, khỏi bắt ai đợi
  if (g.tien < 1 && g.t < HAN_CHUNG + GOI && g.vang < 3) return; const duoc = g.tien >= 1, ids = duoc ? [...b.nguoi.values()].filter(n => n.gop >= g.dat * .2).map(n => n.id) : [];
  b.chung = null; b.hiemSau = b.t + 70 + b.r() * 50; for (const n of b.nguoi.values()) { n.ngoai = 0; if (!n.keo) { n.giu = false; n.cang = n.het = n.tuot = 0; } } if (duoc) b.hiemDuoc.push(c.l); boCa(b, c); bao(b, duoc ? 'chungDuoc' : 'chungThoat', { ca: c.id, l: c.l, ids }); them(b);
}
/* con cá này chịu mồi của ai: trong những người thả trúng, ai thả sớm hơn thì được, thả cùng lúc thì hên xui */
function moiNao(b, c, ds) {
  const k = c.nhom ? MOI_HIEM : MOI[c.kho], q = viTri(c, b.t); if (q.x < -.03 || q.x > 1.03) return null; const hop = [];
  for (const n of ds) { const p = n.phao, tuoi = b.t - p.t - roi(p.y), dx = (p.x - q.x) * q.h; if (p.ca || tuoi < 0 || tuoi > k.tuoi || dx < -.02 || dx > k.nhin || Math.abs(p.y - q.y) > k.cao) continue;
    if (c.nhom && dangChoi(b).length < HIEM[c.l].can) {      // người đang bận kéo cá riêng vẫn tính, kéo xong thì vào phụ
      if (b.t - n.nhac > 9) { n.nhac = b.t; bao(b, 'thieu', { id: n.id, l: c.l }); } continue; }
    hop.push(n); }
  if (!hop.length || b.r() > k.hap * .05) return null; const som = Math.min(...hop.map(n => n.phao.t)), nhat = hop.filter(n => n.phao.t - som < .06); return [nhat[Math.floor(b.r() * nhat.length)], q];
}
function buoc(b, dt) {
  if (b.pha === 'xong') return; b.t += dt; b.con -= dt; if (b.pha === 'moi' && b.t >= RAI_MOI) { b.pha = 'cau'; bao(b, 'pha', { pha: 'cau' }); }
  if (b.con <= 0) { for (const n of b.nguoi.values()) n.giu = false; b.chung = null; b.pha = 'xong'; return bao(b, 'pha', { pha: 'xong' }); }
  for (const c of [...b.ca.values()]) if (!c.o && viTri(c, b.t).n >= c.luot) { boCa(b, c); bao(b, 'di', { ca: c.id }); them(b); }
  if (b.chung) buocChung(b, dt); if (b.pha !== 'cau') return;
  for (const n of b.nguoi.values()) {
    if (n.keo && b.t - n.keo.t > 75) { buong(b, n); bao(b, 'hut', { id: n.id }); } const p = n.phao; if (p && p.ca && b.t - p.tc > p.den + p.nhap + p.chim + .5) { buong(b, n); p.t = b.t - roi(p.y) - 1; bao(b, 'nha', { id: n.id }); }
  }
  const cho = [...b.nguoi.values()].filter(n => n.phao && !n.phao.ca); if (cho.length) for (const c of [...b.ca.values()].sort((a, z) => (z.nhom ? 9 : z.kho) - (a.nhom ? 9 : a.kho))) {      // mồi gần cả con khó lẫn con dễ thì con khó được ưu tiên
    if (c.o || b.t < c.tranh) continue; const g = moiNao(b, c, cho); if (!g) continue; const [n, q] = g, p = n.phao, de = c.kho < 3; p.ca = c.id; p.tc = b.t; p.den = le(de ? .45 + Math.abs(p.x - q.x) * 2.2 : .3 + Math.abs(p.x - q.x) * 1.5); p.nhap = le(.25 + b.r() * (c.nhom ? .5 : .3 + c.kho * .1)); p.chim = CHIM(c.nhom ? 2 : c.kho);
    const h = p.x >= q.x - .01 ? (p.x > q.x + .02 ? 1 : q.h) : -1; c.o = { ng: n.id, tt: 'theo', x0: le(q.x), y0: le(q.y), x: le(p.x - h * c.to * NUA), y: p.y, t: le(b.t), den: p.den, h, ...da(c, b.t, q, p) }; bao(b, 'can', { id: n.id, ca: c.id, o: c.o, nhap: p.nhap, chim: p.chim });
  }
}
/* tin gửi cho cả hồ, vài lần mỗi giây */
function tinChung(b) { const g = b.chung; return { t: le(b.t), p: b.pha, c: Math.round(b.con * 10) / 10, s: b.nguoi.size, m: Math.round(Math.min(1, b.thung / canMoi(b)) * 100) / 100, n: b.caNho, x: g ? [g.tt, Math.round(g.con * 100) / 100, le(g.tien), g.suc, g.can, g.l] : 0, g: [...b.nguoi.values()].map(n => [n.id, n.ca, n.giu ? 1 : 0, n.tuot > 0 ? 1 : 0, n.ngoai]) }; }
const tinMinh = (b, id) => { const n = b.nguoi.get(id); return [n.moi, n.ca, Math.round(n.cang * 100) / 100, Math.round(Math.max(0, n.tuot) * 10) / 10, Math.round(n.gop * 10) / 10]; };
/* toàn cảnh hồ, gửi một lần cho người vừa vào hay vừa nối lại */
const canhHo = b => ({ t: le(b.t), dai: b.dai, ca: [...b.ca.values()].map(goiCa), phao: [...b.nguoi.values()].filter(n => n.phao).map(n => [n.id, n.phao.x, n.phao.y]), keo: [...b.nguoi.values()].filter(n => n.keo).map(n => [n.id, n.keo.ca]), chung: b.chung ? [b.chung.ca, b.chung.l] : 0 });
/* tấm gương của hồ ở máy người chơi: nhận tin máy chủ rồi giữ lại cho đúng, để vẽ và để tay chơi giả lập nhìn vào */
function taoGuong() {
  const g = { guong: true, t: 0, dai: DAI_BUOI, pha: '', con: 0, so: 0, moi: 0, nho: 0, ca: new Map(), nguoi: new Map(), chung: null, r: Math.random }, ai = id => { let n = g.nguoi.get(id); if (!n) g.nguoi.set(id, n = { id, phao: null, keo: null, giu: false, tuot: 0, cang: 0, ca: 0, moi: 0, gop: 0, ngoai: 0 }); return n; }, nhanCa = d => { const c = moCa(d); g.ca.set(c.id, c); };
  g.ai = ai; g.canh = h => { g.t = h.t; g.dai = h.dai; g.ca.clear(); h.ca.forEach(nhanCa); for (const n of g.nguoi.values()) n.phao = n.keo = null; for (const [i, x, y] of h.phao) ai(i).phao = { x, y, t: h.t - roi(y), ca: 0 }; for (const [i, ca] of h.keo) ai(i).keo = { ca, t: h.t }; g.chung = h.chung ? { ca: h.chung[0], l: h.chung[1], can: HIEM[h.chung[1]].can, tt: 'goi', con: 1, tien: 0, suc: 0 } : null; };
  g.suKien = e => {
    const n = e.id === undefined ? null : ai(e.id), c = typeof e.ca === 'number' ? g.ca.get(e.ca) : null;
    if (e.k === 'ra' || e.k === 'tu') nhanCa(e.c); if (e.k === 'di') g.ca.delete(e.ca); if (e.k === 'pha') g.pha = e.pha; if (e.k === 'tha') n.phao = { x: e.x, y: e.y, t: g.t, ca: 0 }; if (e.k === 'thu') n.phao = null;
    if (e.k === 'can' && c) { c.o = e.o; if (n.phao) Object.assign(n.phao, { ca: e.ca, tc: e.o.t, den: e.o.den, nhap: e.nhap, chim: e.chim }); } if (e.k === 'mac' && c) { c.o = e.o; n.phao = null; n.keo = { ca: e.ca, t: e.o.t }; } if ((e.k === 'som' || e.k === 'nha') && n.phao) n.phao.ca = 0;
    if (e.k === 'duoc') { g.ca.delete(e.ca); n.keo = null; } if (e.k === 'hut') n.keo = null; if (e.k === 'tuot') n.tuot = TUOT; if (e.k === 'buong') n.ngoai = e.v;
    if (e.k === 'chung') { if (c) c.o = e.o; for (const x of g.nguoi.values()) { x.phao = null; x.ngoai = 0; } g.chung = { ca: e.ca, l: e.l, can: HIEM[e.l].can, tt: 'goi', con: GOI, tien: 0, suc: 0 }; } if (e.k === 'chungDuoc' || e.k === 'chungThoat') { g.ca.delete(e.ca); g.chung = null; } };
  g.tin = (m, toi) => { g.t = m.t; g.pha = m.p; g.con = m.c; g.so = m.s; g.moi = m.m; g.nho = m.n; const co = new Set(); for (const [i, ca, giu, tuot, ngoai] of m.g) { const n = ai(i); co.add(i); n.ca = ca; if (i !== toi) n.giu = !!giu; n.tuot = tuot; n.ngoai = ngoai || 0; } for (const i of [...g.nguoi.keys()]) if (!co.has(i)) g.nguoi.delete(i); if (m.x && g.chung) [g.chung.tt, g.chung.con, g.chung.tien, g.chung.suc] = m.x; if (m.y && co.has(toi)) { const n = ai(toi); [n.moi, n.ca, n.cang, n.tuot, n.gop] = m.y; } };
  return g;
}

const NOI = ['Chào cả hồ!', 'Giỏi quá!', 'Cùng kéo nào!'];
const TEN = ['Bé Tôm', 'Bé Sen', 'Ông Sáu Đò', 'Cô Út Dừa', 'Chú Tám', 'Bé Khế', 'Bé Ổi', 'Bà Ba Tre', 'Chị Tư Bông', 'Anh Hai', 'Bác Chín', 'Chị Sen',
  'Bé Cua', 'Bé Mận', 'Ông Tư Lưới', 'Dì Bảy', 'Chú Năm', 'Bé Cò', 'Bé Gạo', 'Bà Sáu', 'Chị Ba', 'Anh Út', 'Bác Ba Ghe', 'Chị Lụa'];      // xếp theo 12 dáng người: tên thứ i đi với dáng i % 12

/* ---------- tay chơi giả lập, để chơi thử và cân độ khó. kheo 0..1. loai: 'choi', 'deu' (giữ tay suốt), 'im' (bỏ máy) ---------- */
function tayKeo(m, tt, cg, r, dt) {
  if (m.loai === 'deu') return true; const tre = .2 + (1 - m.kheo) * .6; m.q.push(cg); while (m.q.length > tre / dt) cg = m.q.shift();
  if (tt !== m.tt) { m.tt = tt; m.tre = tre * (.8 + r() * .8); m.kip = r() < .15 + m.kheo * .8; } m.tre -= dt; if (m.tre <= 0) m.thay = tt;
  const cao = .8 - (1 - m.kheo) * .18 + m.lech; if (m.thay === 'vung' || m.thay === 'sap' && m.kip) return m.giu = false; if (m.giu && cg > cao) { m.giu = false; m.lech = (r() - .4) * .5 * (1 - m.kheo); } else if (!m.giu && cg < .42) m.giu = true; return m.giu;
}
const taoMay = (r, id, kheo, loai = 'choi') => ({ id, kheo, loai, cho: r() * 3, giu: false, tre: 0, tt: '', thay: 'yen', lech: 0, kip: true, q: [], keo: null, dem: {} });
/* một bước của tay chơi. b: thấy gì trong hồ (ca, t, pha, chung, nguoi), gui: gửi lên máy chủ */
function buocMay(b, m, dt, gui = x => nhan(b, m.id, x)) {
  if (m.loai === 'im') return; const n = b.nguoi.get(m.id), r = b.r; if (!n) return; m.cho -= dt; const giu = v => { if (v !== n.giu) { gui({ k: 'giu', v }); if (b.guong) n.giu = v; } }, dem = k => { m.dem[k] = (m.dem[k] || 0) + 1; };
  if (n.keo) { if (!m.keo || m.keo.ca !== n.keo.ca) { const c = b.ca.get(n.keo.ca); m.keo = { ...taoKeo(c.kho), ca: c.id }; m.tt = ''; m.thay = 'yen'; m.giu = false; m.q.length = 0; } const q = m.keo; q.giu = tayKeo(m, q.tt, q.cang, r, dt); giu(q.giu); const v = buocKeo(q, r, dt); if (v === 'duoc' || v === 'dut' || v === 'song') { dem(v + q.kho); gui({ k: v === 'duoc' ? 'duoc' : 'hut' }); m.keo = null; m.cho = 1 + r() * 2.5; } return; }
  m.keo = null; const g = b.chung; if (g && !n.ngoai) { if (g.tt === 'goi' || n.tuot > 0) { if (n.tuot > 0) m.giu = false; return giu(false); } return giu(tayKeo(m, g.tt, n.cang, r, dt)); }
  if (b.pha === 'moi') { if (m.cho <= 0) { gui({ k: 'moi' }); m.cho = .7 + r() * 2.5; } return; } if (b.pha !== 'cau') return; const p = n.phao;
  if (p && p.ca) { if (p.ca !== m.can) { m.can = p.ca; m.som = r() < (1 - m.kheo) * .12; m.tay = .22 + r() * (1.35 - m.kheo * .95); } const s = b.t - p.tc - p.den - p.nhap; if (m.som ? s > -.6 : s > m.tay && s < p.chim) { gui({ k: 'giat' }); m.can = 0; } return; }
  if (m.cho > 0) return; if (p && b.t - p.t < 4 + r() * 5) return;
  /* chọn con cá để canh: tay giỏi thích cá khó và cá hiếm; thả mồi đón đầu, tay vụng thì lệch nhiều */
  const ds = [...b.ca.values()].filter(c => !c.o && !(c.tranh > b.t)).map(c => { const them = .25 + (c.nhom ? .3 : 0); return [c, viTri(c, b.t + roi(viTri(c, b.t + .7).y) + them)]; }).filter(([, q]) => q.x > .12 && q.x < .92); if (!ds.length) return; const sao = c => (c.nhom ? 5 : 1 + c.kho * m.kheo) * (.3 + r()); const [c, q] = ds.map(x => [sao(x[0]), x]).sort((a, z) => z[0] - a[0])[0][1], le_ = (1 - m.kheo) * .13 + .015; gui({ k: 'tha', x: q.x + q.h * .05 + (r() - .5) * 2 * le_, y: q.y + (r() - .5) * 3 * le_ }); m.cho = .8 + r() * 1.5; dem('tha');
}
const LuatCau = { TOI_DA, SO_CA, DAI_BUOI, RAI_MOI, NEM, BAY, roi, KHO, KHO_CHUNG, HIEM, CA, LOAI, KHO_BAC, canKy, NOI, TEN, NUA, CHUNG, lichMo, kieuCua, bacCua, coHieuUng, viTri, moCa, taoKeo, buocKeo, cang, taoBuoi, vao, ra, nhan, buoc, tinChung, tinMinh, canhHo, taoGuong, tayKeo, taoMay, buocMay };
if (typeof module !== 'undefined' && module.exports) module.exports = LuatCau; root.LuatCau = LuatCau;
})(typeof window !== 'undefined' ? window : globalThis);
