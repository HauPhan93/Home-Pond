/* Ao Nhà - luật chơi. Không đụng tới màn hình: chạy được trong trình duyệt và trong Node (cho máy tự chơi thử). */
(function (root) {
'use strict';
const Dich = typeof window !== 'undefined' && window.Dich || (s => s);   // chữ theo ngôn ngữ đang chọn; máy chơi thử thì giữ tiếng Việt
const H = 900, MAT = 318, DAY = 800;            // chiều cao, mép nước, đáy ao
const CO = ['bot', 'giong', 'lon'];             // cá bột -> cá giống -> cá lớn
const CAN_LON = [65, 160], CHIA = [1 / 3, 2 / 3];   // điểm lớn cần để lên cỡ; cỡ cá bột, cá giống chiếm mấy phần thời gian lớn
// tốc độ đói: cá bột no xong 29 giây thì báo đói (95 / 29), cá giống và cá lớn giữ đúng tỉ lệ cũ: 38 và 64 giây
const KY = { bot: 95 / 29, giong: 95 / 29 * 2.3 / 3, lon: 95 / 29 * 1.35 / 3 };

const DOI = 95;                                 // từ mức này cá báo đói và bắt đầu đếm ngược
const HAN = { bot: 15, giong: 20, lon: 25 };    // số giây còn lại để cho ăn, quá hạn thì cá chết

// mỗi loại tiền chỉ có một giá, càng khó kiếm càng quý
const TIEN = { f07: 9, f08: 17, f09: 28, f04: 63, f05: 86, f06: 115, f14: 300 };   // xu đồng, bạc, vàng, ngọc trắng, xanh, đỏ, vàng thỏi

// mỗi loài chỉ ra đúng một loại tiền, cá càng đắt tiền càng quý. sau: qua màn đó rồi thì từ màn kế mới có bán
const CA = {
  C00: { ten: 'Cá vàng',       gia: 50,  tang: [400, 690], co: [92, 125, 172], v: 70, tien: 'f07', sp: 'Đẻ trứng ra xu đồng, nuôi 5 phút hoá rồng' },
  C05: { ten: 'Cá rô phi',     gia: 90,  tang: [430, 700], co: [86, 118, 166], v: 66, tien: 'f08', nhip: 15, sp: 'Nhả xu bạc' },
  C31: { ten: 'Cá thè be',     gia: 105, tang: [400, 700], co: [84, 110, 160], v: 78, tien: 'f08', nhip: 13.3, sau: 1, sp: 'Nhả xu bạc, nhỏ nhất ao' },
  C19: { ten: 'Cá lia thia',   gia: 125, tang: [380, 600], co: [82, 112, 170], v: 72, tien: 'f08', nhip: 11.5, sau: 3, sp: 'Nhả xu bạc nhanh hơn cá rô phi' },
  C06: { ten: 'Cá chép đỏ',    gia: 160, tang: [390, 620], co: [88, 120, 176], v: 74, tien: 'f09', nhip: 17, sp: 'Nhả xu vàng' },
  C32: { ten: 'Cá hường',      gia: 180, tang: [390, 660], co: [84, 116, 172], v: 62, tien: 'f09', nhip: 15.4, sau: 4, loc: .04, sp: 'Nhả xu vàng, ăn rêu cho sạch nước' },
  C18: { ten: 'Cá sặc gấm',    gia: 210, tang: [400, 640], co: [84, 114, 172], v: 68, tien: 'f09', nhip: 13.5, sau: 6, sp: 'Nhả xu vàng nhanh hơn cá chép đỏ' },
  C36: { ten: 'Cá heo nước ngọt', gia: 235, tang: [600, 770], co: [88, 122, 184], v: 68, tien: 'f09', nhip: 12.2, sau: 7, sp: 'Nhả xu vàng, bơi gần đáy' },
  C02: { ten: 'Cá mè',         gia: 260, tang: [365, 480], co: [86, 118, 168], v: 82, tien: 'f04', nhip: 25, loc: .06, sp: 'Nhả ngọc trắng, lọc nước' },
  C34: { ten: 'Cá ong căng',   gia: 290, tang: [440, 700], co: [86, 116, 172], v: 82, tien: 'f04', nhip: 23.4, sau: 10, sp: 'Nhả ngọc trắng, bơi rất lẹ' },
  C10: { ten: 'Cá thát lát',   gia: 320, tang: [470, 720], co: [88, 120, 178], v: 76, tien: 'f04', nhip: 22, sau: 9, sp: 'Nhả ngọc trắng nhanh hơn cá mè' },
  C01: { ten: 'Cá chép',       gia: 380, tang: [640, 775], co: [88, 122, 178], v: 58, tien: 'f05', nhip: 28, sp: 'Nhả ngọc xanh, hay bơi sát đáy' },
  C17: { ten: 'Cá măng rổ',    gia: 415, tang: [370, 600], co: [88, 122, 182], v: 70, tien: 'f05', nhip: 26.5, sau: 12, sp: 'Nhả ngọc xanh, bơi gần mặt nước' },
  C35: { ten: 'Cá nâu',        gia: 435, tang: [440, 700], co: [88, 120, 180], v: 58, tien: 'f05', nhip: 25.6, sau: 13, sp: 'Nhả ngọc xanh, thân tròn đốm bi ve' },
  C24: { ten: 'Cá tai tượng',  gia: 460, tang: [430, 690], co: [90, 126, 194], v: 50, tien: 'f05', nhip: 24.5, sau: 15, sp: 'Nhả ngọc xanh nhanh hơn cá chép' },
  C03: { ten: 'Cá trắm',       gia: 520, tang: [420, 720], co: [92, 130, 200], v: 52, tien: 'f06', nhip: 31, sp: 'Nhả ngọc đỏ' },
  C33: { ten: 'Cá bống cát sông Trà', gon: 'Cá bống cát', gia: 585, tang: [680, 780], co: [84, 112, 168], v: 48, tien: 'f06', nhip: 28.2, sau: 16, sp: 'Nhả ngọc đỏ, nằm sát đáy cát' },
  C21: { ten: 'Cá hô',         gia: 650, tang: [500, 740], co: [98, 140, 214], v: 46, tien: 'f06', nhip: 26, sau: 18, sp: 'Nhả ngọc đỏ nhanh hơn cá trắm, to nhất ao' },
  C15: { ten: 'Cá bống tượng', gia: 800, tang: [540, 760], co: [92, 130, 196], v: 60, tien: 'f14', san: 1, sp: 'Lớn lên ăn cá nhỏ, đẻ vàng thỏi' },
  // không bán: cá vàng nuôi đủ lâu thì tự hoá thành. Tính sao và nhiệm vụ như cá vàng
  C09: { ten: 'Cá chép rồng', tang: [400, 700], co: [150, 170, 206], v: 78, tien: 'f09', nhip: 14, tra: .7, hoa: 'C00', sp: 'Nhả xu vàng' },
};
/* cá hiếm: 10 con ra 1 con, chung cho màn chơi và ao riêng (luatnuoi.js). TI_HIEM: tỉ lệ từng dạng, số thứ tự như HIEM ở luatnuoi.js và được lưu trong máy người chơi, đừng đổi.
   Màu lạ: 0 vàng kim, 1 lục ngọc, 2 tím hồng, 3 trắng ngọc, 4 lam ngọc; TRUNG_MAU: màu giống màu gốc của loài thì bỏ. HIEM_XU: trong màn, đồng tiền cá hiếm nhả ra đáng giá gấp mấy */
const TI_HIEM = [0, .025, .02, .02, .015, .012, .008], SO_MAU = 5, TRUNG_MAU = { C00: 0, C01: 0, C03: 1, C02: 3, C10: 3, C17: 3, C19: 2, C18: 4, C09: 1, C27: 4, C29: 3, C30: 4, C31: 4, C32: 2, C33: 0, C34: 3, C35: 0, C36: 4 }, HIEM_XU = 1.2;
function bocHiem(l, r) {
  let x = r(), h = 0, m = 0; for (let i = 1; i < TI_HIEM.length; i++) { if (x < TI_HIEM[i]) { h = i; break; } x -= TI_HIEM[i]; }
  if (h === 1) { const ds = [0, 1, 2, 3, 4].filter(i => i !== TRUNG_MAU[l]); m = ds[Math.floor(r() * ds.length)]; } return [h, m];
}
const xuCa = (f, a, tra) => Math.round(TIEN[a] * (tra || 1) * (f.h ? HIEM_XU : 1));   // một đồng tiền con cá này nhả ra đáng giá mấy xu
const HOA_RONG = 300;                           // cá vàng sống đủ bấy nhiêu giây (5 phút) và đã lớn thì hoá rồng
const LOAI = Object.keys(CA).filter(l => !CA[l].hoa);   // các loài mua được
// bốn chủng đồng đội, mỗi chủng giúp một kiểu; chọn 3 bạn trước mỗi màn, không tốn tiền
const CHUNG = {
  danh: { ten: 'Tấn công', mau: '#d8432b' },
  nhat: { ten: 'Nhặt tiền', mau: '#c98a12' },
  don:  { ten: 'Chăm ao', mau: '#2b8f86' },
  loc:  { ten: 'Sinh lộc', mau: '#8a5bb0' },
};
const BAN = {
  E08: { ten: 'Cá cờ',         chung: 'danh', sp: 'Lao vào đâm quái liên tục' },
  E09: { ten: 'Ba ba',         chung: 'danh', sp: 'Húc quái, bắt thả cá ra' },
  E01: { ten: 'Tôm càng xanh', chung: 'danh', sp: 'Phân thân đánh quái, rảnh thì thả đồ ăn' },
  E04: { ten: 'Cua đồng',      chung: 'danh', sp: 'Nhảy lên cạp quái, rảnh thì gắp đồ ăn thừa' },
  E07: { ten: 'Lươn',          chung: 'danh', sp: 'Chích điện, quái đứng im 1,5 giây' },
  E20: { ten: 'Cá lìm kìm',    chung: 'danh', sp: 'Cả đàn 6 con, chia ra đâm nhiều quái' },
  E06: { ten: 'Vịt cỏ',        chung: 'nhat', sp: 'Vớt tiền sắp vỡ trên mặt nước' },
  E02: { ten: 'Ếch cốm',       chung: 'nhat', sp: 'Thè lưỡi bắt tiền dưới nước' },
  E03: { ten: 'Trai sông',     chung: 'don',  sp: 'Lọc nước đục suốt màn' },
  E19: { ten: 'Chuồn chuồn',   chung: 'don',  sp: 'Thả đồ ăn cho cá đói' },
  E00: { ten: 'Cá vàng Mẹ',    chung: 'loc',  sp: 'Đẻ cá con' },
  E17: { ten: 'Ốc bươu đen',   chung: 'loc',  sp: 'Đẻ hộp quà, chạm để mở' },
  E18: { ten: 'Dộp',           chung: 'loc',  sp: 'Nhả tiền ngẫu nhiên' },
};
// dộp nhả tiền gì: số càng lớn càng hay gặp
const DOP = [['f07', 38], ['f08', 26], ['f09', 22], ['f04', 9], ['f05', 3], ['f06', 1.5], ['f14', .5]];
const PHAN = { lau: 12, nghi: 11, so: 2, nhip: 2.6 };     // tôm phân thân: đánh bao nhiêu giây, nghỉ bao nhiêu giây, thêm mấy phân thân, mấy giây kẹp một cái
const CUA = { nghi: 4, cap: 4, nhip: .5 };      // cua đồng: nghỉ mấy giây giữa hai lần nhảy, mỗi lần cạp mấy cái, cách nhau bao lâu
const LUON = { te: 1.5, nghi: 7.5, xa: 210 }, LUON_CU = { te: 2.5, nghi: 7.5 };   // lươn: quái tê mấy giây; mấy giây phóng điện một lần, tính từ lúc phóng (1,5 giây tê rồi hồi 6 giây); chích từ cỡ nào. LUON_CU cho ván lưu từ trước (quaMoi dưới 8)
const CHUON = { nghi: 10, so: 2 };              // chuồn chuồn: mấy giây thả một lần, mỗi lần nhiều nhất mấy viên
const DAN = { so: 6, nhip: 2.7 };               // đàn cá lìm kìm: mấy con, mỗi con mấy giây đâm một cái
const SO_DOI = 3;
// màn 1 tới 5 dài 8 phút, từ màn 6 mỗi màn thêm 1,5 phút, riêng màn 20 là 25 phút (dai trong MAN). Màn thường có 3 lượt quái, màn có rô-bốt 5 lượt, lượt cuối có trùm
const DAI = 480, THEM = 90, LUOT = { 3: [.25, .55, .85], 4: [.25, .45, .65, .85], 5: [.15, .34, .52, .69, .84], 6: [.13, .28, .43, .58, .72, .86] };   // lúc quái tới, tính theo phần của màn. 4 và 6 lượt chỉ còn ở ván lưu ngày 28/12/2026, đừng bỏ
const NHIEU = 5;                                // nhiều nhất bấy nhiêu quái cùng lúc trong ao
/* 20 màn, mỗi màn một nét chơi. duc: nước tự đục thêm mỗi giây; doi: đói nhanh gấp mấy; gia: giá cá gấp mấy; xiet: dòng nước đẩy đồ trôi;
   dai: màn dài mấy giây, không ghi thì tính theo DAI và THEM; dem, mua: tối suốt màn, mưa suốt màn (màn khác thì ngày đêm, nắng mưa tự đổi); robot: cuối màn có rô-bốt trộm cá; kep: cống kẹt; toiDa: sức chứa của ao; ca: cá có sẵn; quai: loại này chiếm nửa số quái; tre: lượt nào có mấy Trê Cụ, cuoi là lượt cuối;
   lich: giờ quái tới; nv: việc phải làm xong trước khi hết giờ, thiếu là thua (lon: đủ số cá lớn, loai: đủ số con của một loài, kc: đủ thỏi vàng, du: đủ số loài cá lớn) */
const MAN = [
  { ten: 'Ao mới đào',      sp: 'Làm quen với ao. Cho cá ăn và đuổi quái.' },
  { ten: 'Mưa rào',         sp: 'Mưa làm nước mau đục, nhớ mở cống. Ao có sẵn 3 cá con.', mua: 1, duc: .04, ca: 3 },
  { ten: 'Bầy cá lóc',      sp: 'Cá lóc đi cả bầy, có quái khác đi ké.', quai: 'D01', them: 1 },
  { ten: 'Mùa cá bột',      sp: 'Cá giảm nửa giá, ao có sẵn 6 cá con. Nuôi 10 cá lớn. Coi chừng rô-bốt trộm cá!', robot: 1, gia: .5, ca: 6, nv: { kieu: 'lon', can: 10 } },
  { ten: 'Đêm trăng',       sp: 'Trời tối, nhìn kỹ kẻo quái tới gần.', dem: 1 },
  { ten: 'Bạch tuộc về',    sp: 'Bạch tuộc ngồi chum rủ nhau rớt xuống ao.', quai: 'Q08', them: 1 },
  { ten: 'Cống kẹt',        sp: 'Không thay nước được. Chổi quét chỉ còn 40 xu.', kep: 1, choi: 40 },
  { ten: 'Đàn cá mè',       sp: 'Nuôi 3 cá mè lớn để nước trong. Coi chừng rô-bốt trộm cá!', robot: 1, duc: .1, nv: { kieu: 'loai', ma: 'C02', can: 3 } },
  { ten: 'Quái dồn dập',    sp: 'Ba lượt quái tới sát nhau. Nâng súng sớm nhé.', lich: [.5, .62, .74] },
  { ten: 'Hai cụ Trê',      sp: 'Lượt cuối có tới hai Trê Cụ.', tre: { cuoi: 2 } },
  { ten: 'Nước xiết',       sp: 'Dòng nước đẩy thức ăn và tiền trôi đi.', xiet: 46 },
  { ten: 'Ao nhỏ',          sp: 'Ao chỉ chứa 13 con. Chọn cá quý mà nuôi. Coi chừng rô-bốt trộm cá!', robot: 1, toiDa: 13 },
  { ten: 'Đàn Răng Sún',    sp: 'Răng Sún đi cả đàn, bơi rất nhanh.', quai: 'Q09', them: 1 },
  { ten: 'Săn vàng thỏi',   sp: 'Nhặt 5 thỏi vàng từ cá bống tượng.', nv: { kieu: 'kc', can: 5 } },
  { ten: 'Bão về',          sp: 'Mưa to, nước xiết và mau đục.', mua: 1, duc: .12, xiet: 60, nv: { kieu: 'du', can: 4 } },
  { ten: 'Đêm đói',         sp: 'Trời tối, cá đói nhanh hơn. Coi chừng rô-bốt trộm cá!', robot: 1, dem: 1, doi: 1.2, nv: { kieu: 'du', can: 4 } },
  { ten: 'Chợ tăng giá',    sp: 'Cá mắc hơn nhiều, ao có sẵn 6 cá con. Giữ kỹ từng con.', gia: 1.25, ca: 6, nv: { kieu: 'du', can: 4 } },
  { ten: 'Ao nhiều loài',   sp: 'Nuôi lớn 5 loài cá khác nhau.', nv: { kieu: 'du', can: 5 } },
  { ten: 'Vây ao',          sp: 'Quái tới sát nhau và rất đông.', them: 3, lich: [.45, .6, .75], nv: { kieu: 'du', can: 5 } },
  { ten: 'Vua của ao',      sp: 'Đêm mưa. Trê Cụ tới trước, rồi cụ và rô-bốt cùng tới.', dai: 1500, robot: 1, dem: 1, mua: 1, duc: .1, tre: { 2: 1, cuoi: 1 }, nv: { kieu: 'du', can: 5 } },
];
const kepMan = n => Math.min(MAN.length, Math.max(1, n | 0));
const daiMan = man => MAN[kepMan(man) - 1].dai || DAI + THEM * Math.max(0, man - 5);
const soLuot = man => MAN[kepMan(man) - 1].robot ? 5 : 3;
/* lượt thứ i tới lúc nào (giây), và nặng cỡ bậc mấy (1..5): quái tới càng trễ thì càng dữ, vì lúc đó người chơi đã có súng tốt hơn */
const gioLuot = (g, i) => { if (g.vo) return SG.gioVo(i); const n = g.dot.length, l = g.m.lich; return (l && l.length === n ? l : LUOT[n] || LUOT[5])[i] * g.dai; };
const bac = g => kep(1 + (gioLuot(g, Math.min(g.dot.length, Math.max(1, g.luot)) - 1) - 180) / 420, 1, 5);
// ngày 3 phút rồi đêm 3 phút, nắng 2 phút rồi mưa 2 phút. Nắng chỉ có ban ngày và làm cá mau đói; mưa thì quái lạc dễ mò vào
const NGAY = 180, NANG = 120, NANGDOI = 1.25, LAC = 30;
const troiGio = g => { const dem = !!(g.m.dem || Math.floor(g.t / NGAY) % 2), mua = !!(g.m.mua || Math.floor(g.t / NANG) % 2); return { dem, mua, nang: !dem && !mua }; };
const khoMan = g => .85 + .06 * (g.man - 1) * (.25 + .15 * bac(g));   // trùm màn sau trâu hơn, rõ nhất ở các lượt cuối
/* cấp mạnh của quái, muốn cân lại thì sửa bảng này. mau: máu ở màn 1 (cấp 5 là phần cộng vào máu riêng của trùm); tang: phần máu cộng theo màn (themMau) con đó được nhận */
const CAP = { 1: { mau: 3, tang: .7 }, 2: { mau: 4, tang: .9 }, 3: { mau: 5, tang: 1.1 }, 4: { mau: 6, tang: 1.3 }, 5: { mau: 1, tang: 1 } };
const MAU_CU = { D01: 4, D04: 4, Q05: 4 };   // máu gốc trước khi chia cấp (con khác là 5), cho ván lưu từ trước (quaMoi dưới 3)
const QUAI = {                                  // cap: cấp mạnh 1 tới 5, máu lấy ở bảng CAP (riêng hai trùm cấp 5 có máu riêng); o: số giây ở lại; nho: chỉ bắt cá chưa lớn
  D01: { ten: 'Cá lóc',   cap: 1, v: 148, o: 24, nho: 1, cua: 'cong' },
  Q08: { ten: 'Bạch Tuộc Chum', cap: 2, v: 125, o: 26, nho: 1, cua: 'mat' },
  D04: { ten: 'Cá lau kiếng', cap: 1, v: 118, o: 26, nho: 1, cua: 'cong' },
  Q05: { ten: 'Bông Gòn', cap: 2, v: 110, o: 25, nho: 1, cua: 'mat' },
  Q10: { ten: 'Cá mõm dài', cap: 3, v: 175, o: 21, cua: 'cong' },
  Q07: { ten: 'Cá mặt trăng', cap: 4, v: 92, o: 28, cua: 'mat' },
  Q04: { ten: 'Cua Đá',   cap: 4, v: 100, o: 28, cua: 'mat' },            // bò dưới đáy, không với tới cá bơi sát mặt nước
  Q01: { ten: 'Tí Tách',  cap: 4, v: 105, o: 28, cua: 'mat' },
  Q09: { ten: 'Răng Sún', cap: 3, v: 168, o: 22, cua: 'cong' },
  Q02: { ten: 'Trê Cụ',   cap: 5, mau: 130, cua: 'day' },
  R01: { ten: 'Rô-bốt trộm cá', cap: 5, mau: 200, v: 175, cua: 'mat' },   // trùm của màn 4, 8, 12, 16, 20: gom 3 con cá rồi bay lên tẩu thoát
};
const NHO = ['D01', 'D04', 'Q05', 'Q08'], THUONG = [...NHO, 'Q01', 'Q04', 'Q07', 'Q09', 'Q10'];   // quái nhẹ cho lượt đầu và màn đầu; quái thường của mọi màn
// lon: ăn món này thì mấy giây từ cá bột thành cá lớn. Cá đã ăn và chưa báo đói thì lớn đều theo giây, nắng mưa hay nước đục cũng vậy
// cả ao ăn chung một món, nâng dần năm bậc. Bậc cao: no lâu, mau lớn, cá ra tiền nhanh thêm 5% mỗi bậc
const AN = {
  moi: [
    { ten: 'Thức ăn cá',    anh: 'f01', bo: 26, lon: 90, gia: 4, nang: 0 },
    { ten: 'Sơ ri',         anh: 'f18', bo: 34, lon: 75, gia: 5, nang: 150 },
    { ten: 'Rau cải',       anh: 'f20', bo: 44, lon: 60, gia: 6, nang: 400 },
    { ten: 'Sa-bô-chê',     anh: 'f13', bo: 56, lon: 50, gia: 7, nang: 750 },
    { ten: 'Hủ tăng trọng', anh: 'f22', bo: 74, lon: 40, gia: 9, nang: 1300 },
  ],
};
const NGON = .05;
// thuốc hỗ trợ: có tác dụng với cả ao trong một lúc, ao đông cá thì tốn nhiều thuốc hơn
const THUOC = {
  no:   { ten: 'Thuốc no nê',         nut: 'No nê',          anh: 't01', giay: 150, moi: 8,  it: 40, he: 1 / 1.3, sp: 'cá no lâu hơn' },
  tien: { ten: 'Thuốc tăng sản lượng', nut: 'Tăng sản lượng', anh: 't02', giay: 60, moi: 35, it: 120, he: 1.25, ky: 1.1, sp: 'cá nặng ký hơn, ra tiền nhiều hơn' },
};
/* thức ăn thừa: chìm qua 70% chiều sâu hồ mà chưa con nào ăn thì bắt đầu làm dơ nước, dơ từ từ, ăn mất giữa chừng thì thôi. tru: để thiu hẳn thì trừ tổng cộng bấy nhiêu.
   Trên mốc đó không tính gì cả. Ván lưu từ trước (quaMoi dưới 14) vẫn nằm đáy 9 giây mới trừ một lần */
const THUA = { sau: MAT + .7 * (DAY - MAT), day: 9, tru: 5 }, duThua = (g, c) => g.quaMoi > 13 && !c.len && c.y >= THUA.sau;
/* ao đông: từ con thứ tu + 1, mỗi con làm dơ nước thêm chừng này phần (loài lọc nước, có loc ở bảng CA, thì không tính) */
const AO_DONG = { tu: 10, them: .25 }, dongCa = g => { const n = g.quaMoi > 13 ? g.ca.reduce((s, f) => s + !CA[f.loai].loc, 0) : 0; return n > AO_DONG.tu ? 1 + AO_DONG.them * (n - AO_DONG.tu) / n : 1; };
const CHOI = { ten: 'Chổi quét', anh: 'f15', gia: 100, sach: 10 };   // mỗi nhát quét tốn tiền, nước trong thêm bấy nhiêu
// súng nước: mỗi bậc thêm 1 máu, súng cuối 5 máu; bậc cao đẩy xa hơn; từ Hoa sen trở lên bắn lan sang quái đứng gần (lan = tầm lan, quái bị lan chịu nửa sức)
const TIA = [
  { ten: 'Ống tre',    st: 1,   day: 26, lan: 0,   nang: 0,    sp: 'Bắn từng tia nhỏ' },
  { ten: 'Ống đôi',    st: 2,   day: 40, lan: 0,   nang: 350,  sp: 'Mạnh gấp 2' },
  { ten: 'Hoa sen',    st: 3,   day: 55, lan: 190, nang: 475,  sp: 'Mạnh gấp 3, bắn lan ra quái đứng gần' },
  { ten: 'Sấm ngọc',   st: 4,   day: 75, lan: 260, nang: 600,  sp: 'Mạnh gấp 4, lan rộng hơn' },
  { ten: 'Long châu',  st: 5,   day: 95, lan: 360, nang: 800,  sp: 'Mạnh gấp 5, lan gần nửa ao' },
];
const QUA = { D01: 38, D04: 42, Q08: 45, Q05: 45, Q10: 56, Q09: 60, Q01: 68, Q07: 68, Q04: 70, Q02: 360, R01: 600 };   // quà khi đuổi được quái, lượt sau thêm 20%, màn sau thêm 4%
const QUA_CU = { D01: 58, D04: 63, Q08: 69, Q05: 69, Q10: 86, Q09: 92, Q01: 104, Q07: 104, Q04: 109, Q02: 690, R01: 1150 };   // quà trước 28/12/2026, ván lưu từ bản cũ dùng tới hết ván
const anToiDa = g => 2 + Math.round(bac(g)) + Math.floor(g.man / 5);   // mỗi con quái bắt được nhiều nhất bấy nhiêu cá, lượt sau tham hơn
const CUU = 8;   // giây còn cứu được cá đã bị bắt
const CONG = 112;   // cống nằm góc trái dưới, bên phải để dành cho cột nút
/* chấm sao cuối màn: đuổi đủ quái, còn đủ tiền, cân cá đủ ký; đạt mỗi thứ một sao, qua màn thì ít nhất một sao */
const CAN = { C00: 1, C05: 1.5, C19: 2, C06: 3, C18: 3.5, C02: 4, C10: 4.5, C01: 5, C17: 5.5, C24: 6, C15: 6, C09: 6, C03: 8, C21: 9, C31: 1.5, C32: 3, C33: 8, C34: 4, C35: 6, C36: 3.5 }, KY_CO = [.1, .4, 1];   // cân nặng lúc lớn (ký); cá bột, cá giống nhẹ hơn. Sáu loài C31 tới C36 tính ký theo giá bán trong màn, để ván nào bốc trúng loài nào thì sao cân cá vẫn khó như nhau
// mỗi màn: tiền còn lại, số ký cá, phần quái phải đuổi được. Chọn theo kết quả máy chơi thử, cỡ người chơi khá đạt được.
// Số ký bằng khoảng ba phần tư số ký mà máy chơi mức trung bình ('vua') nuôi được trong thời gian của màn, để còn dư mà bán. Từ màn 10 số ký gấp 1,7 mốc đó,
// riêng màn 12, 16, 17, 18, 19 giữ đúng mốc đó để ao còn chỗ thả cá bé cho cá bống tượng ăn (chủ dự án chốt 29/12/2026; ngày 28/12 từng gấp đôi hết). Tiền từ màn 13 đã bớt 10% (29/12/2026)
const SAO = [[700, 16, .8], [1000, 20, .8], [800, 18, .8], [2000, 44, .8], [700, 14, .8], [1000, 15, .65], [1200, 16, .65], [3500, 42, .8], [1500, 21, .7], [2500, 44, .8],
  [5000, 48, .75], [6500, 50, .8], [9900, 58, .6], [11700, 119, .55], [15300, 133, .5], [17100, 90, .8], [21600, 105, .65], [25200, 100, .55], [28800, 92, .45], [31500, 136, .7]];
// mốc trước 28/12/2026: ván lưu từ bản cũ chưa ghi mốc thì chơi tiếp với mốc này tới hết ván
const SAO_CU = [[500, 16, .8], [600, 20, .8], [600, 18, .8], [1300, 42, .8], [500, 14, .8], [500, 15, .65], [500, 16, .65], [1300, 42, .8], [900, 21, .7], [1500, 26, .8],
  [1200, 28, .75], [3500, 48, .8], [1200, 34, .6], [1200, 70, .55], [2000, 78, .5], [5000, 90, .8], [8000, 92, .65], [10000, 92, .55], [12000, 92, .45], [10000, 80, .7]];
const kyCa = g => Math.round(g.ca.reduce((s, f) => s + CAN[f.loai] * KY_CO[f.co] * (f.beo ? THUOC.tien.ky : 1), 0) * 10) / 10;
/* giá ao: Ao Cung Đình làm mốc, mỗi ao kế rẻ hơn 25% (nhân dồn 0,75), làm tròn trăm đồng; riêng Ao Đình giữ 1 triệu */
/* cá dư sau khi qua màn đem bán theo ký lấy tiền đồng, để dành mua ao mới; ao chỉ đổi cảnh, không đổi luật */
const GIA_KY = 8000;
const AO = {
  b01: { ten: 'Ao Nhà', gia: 0, sp: 'Ao sau nhà, bụi tre và chòi lá.' },
  b06: { ten: 'Ao Đình', gia: 1e6, sp: 'Mái đình cổ, lá đa rơi lả tả xuống nước.' },
  b07: { ten: 'Ao Vùng Cao', gia: 1367700, sp: 'Ruộng bậc thang trong sương, máng tre chảy róc rách.' },
  b08: { ten: 'Đìa Miền Tây', gia: 2558700, sp: 'Cầu tre, bông điên điển đong đưa trong nắng chiều.' },
  b12: { ten: 'Ao Tây Nguyên', gia: 4786600, sp: 'Ao dưới chân thác lớn, bên nhà rông mái cao và dàn cồng chiêng.' },
  b09: { ten: 'Đầm Phá', gia: 8954500, sp: 'Nhà sàn, vó cất cá, cò bay ngang trời.' },
  b13: { ten: 'Ao Tháp Chăm', gia: 16751400, sp: 'Tháp gạch đỏ, đồi cát vàng, hoa giấy và gốm Chăm lúc chiều về.' },
  b10: { ten: 'Ao Hội Làng', gia: 31337400, sp: 'Cờ hội phất phới, cánh sen trôi, đèn sáng khi đêm về.' },
  b14: { ten: 'Ao Phố Hội', gia: 58623800, sp: 'Nhà cổ tường vàng, chùa Cầu, đèn lồng sáng rực khi đêm về.' },
  b21: { ten: 'Ao Cửa Sông', gia: 95000000, qua: 1, sp: 'Rừng đước, nhà sàn và ghe nằm nghỉ bên cửa sông bình yên.' },   // quà cho ai qua đủ 12 màn cửa sông, không bán
  b22: { ten: 'Ao Chợ Nổi', gia: 1870700, sp: 'Ghe chở đầy trái cây, cây bẹo treo cao, hẹn nhau từ tờ mờ sáng.' },
  b23: { ten: 'Ao Núi Bà Đen', gia: 3499600, sp: 'Núi xanh soi bóng nước, hàng cao su thẳng tắp quanh bờ.' },
  b24: { ten: 'Hồ Đà Lạt', gia: 6546900, sp: 'Rừng thông trong sương, mai anh đào nở hồng quanh hồ.' },
  b25: { ten: 'Ao Gành Đá Đĩa', gia: 12247400, sp: 'Cột đá đen xếp như tổ ong, sóng biển vỗ trắng xoá.' },
  b26: { ten: 'Ao Phong Nha', gia: 22911700, sp: 'Sông xanh chảy ra từ miệng hang đầy thạch nhũ.' },
  b27: { ten: 'Ao Tràng An', gia: 42861600, sp: 'Thuyền nan len giữa núi đá, thuỷ đình nằm giữa hồ.' },
  b28: { ten: 'Ao Ba Bể', gia: 80182500, sp: 'Hồ trên núi xanh thẳm, nhà sàn và thuyền độc mộc.' },
  b29: { ten: 'Ao Vịnh Hạ Long', gia: 150000000, sp: 'Ngàn đảo đá giữa biển ngọc, thuyền buồm nâu trong nắng sớm.' },
  b11: { ten: 'Ao Cung Đình Huế', gia: 109669400, sp: 'Điện ngói vàng, Kỳ Đài, cầu đá trắng. Vua cùng các quan văn, quan võ dạo quanh hồ.' },
};
const mocSao = g => g.mocSao || SAO[kepMan(g.man) - 1];   // mốc sao ghi theo ván, đổi SAO không làm đổi ván đang chơi dở
const kyDu = g => Math.max(0, Math.round((kyCa(g) - mocSao(g)[1]) * 10) / 10);
function chamSao(g) {
  if (g.song) return SG.chamSao(g);
  const [tien, ky, phan] = mocSao(g), quai = Math.ceil(g.dot.reduce((s, l) => s + l.length, 0) * phan), nang = kyCa(g);
  return [{ ma: 'quai', co: g.dem.duoiLuot, can: quai, dat: g.dem.duoiLuot >= quai }, { ma: 'tien', co: g.tien, can: tien, dat: g.tien >= tien }, { ma: 'ky', co: nang, can: ky, dat: nang >= ky }];
}

/* mỗi màn luôn có cá vàng và cá bống tượng, thêm 6 loài xào lại mỗi lần chơi:
   1. loài màn cần và loài vừa mở thì chắc chắn có;
   2. mỗi loại tiền có ít nhất một loài, nên ván nào cũng đủ cá rẻ tới cá đắt để nuôi lên;
   3. ván nào cũng có một loài lọc nước (cá mè hoặc cá hường), không thì ván đó khó hơn hẳn;
   4. một loại tiền không quá hai loài;
   5. loài nào lâu chưa gặp thì được chọn trước (vua: nhóm cá của mấy ván gần nhất, ván mới nhất đứng đầu), nên chơi vài ván là gặp đủ và không lặp lại ván trước */
const NHOM = 6, NHO_VAN = 6;
function chonNhom(g, vua) {
  const co = LOAI.filter(l => l !== 'C00' && l !== 'C15' && g.man > (CA[l].sau || 0)), nhom = co.filter(l => CA[l].sau === g.man - 1 || g.m.nv && g.m.nv.ma === l);
  const cu = Array.isArray(vua) ? vua.slice(0, NHO_VAN).filter(Array.isArray) : [], lau = l => { const i = cu.findIndex(n => n.includes(l)); return i < 0 ? NHO_VAN : i; };
  const boc = ds => { const x = Math.max(...ds.map(lau)), d = ds.filter(l => lau(l) === x); if (d.length) nhom.push(d[Math.floor(g.r() * d.length)]); }, dem = l => nhom.filter(k => CA[k].tien === CA[l].tien).length;
  if (!nhom.some(l => CA[l].loc)) boc(co.filter(l => CA[l].loc));
  for (const t of new Set(co.map(l => CA[l].tien))) if (!nhom.some(l => CA[l].tien === t)) boc(co.filter(l => CA[l].tien === t));
  while (nhom.length < Math.min(NHOM, co.length)) { const con = co.filter(l => !nhom.includes(l)), it = con.filter(l => dem(l) < 2); boc(it.length ? it : con); }
  return xepGia(nhom);
}
const xepGia = ds => ds.sort((a, b) => CA[a].gia - CA[b].gia);
function taoVan(W, seed, chon) {
  chon = chon || {};
  const man = kepMan(chon.man || 1), m = MAN[man - 1];
  const g = {
    s: (seed || 1) >>> 0, W, H, MAT, DAY, man, m, dai: daiMan(man), t: 0, tien: 260, trong: 92, ca: [], cam: [], trung: [], bot: [], ban: [], hop: [],
    quai: [], bao: null, lanKhach: 0, luot: 0, vang: 0, lac: 0, anLv: { moi: 0 }, thuoc: { no: 0, tien: 0 }, le: 190, tiaLv: 0, cong: 0, congMo: 0,
    pha: 'choi', mo: {}, sk: [], id: 1, dem: { an: 0, nhat: 0, vo: 0, hong: 0, mat: 0, doi: 0, moi: 0, qua: 0, quet: 0, duoi: 0, cuu: 0, thua: 0, kc: 0, hop: 0, deCa: 0, duoiLuot: 0 },   // duoiLuot: quái của năm lượt đã đuổi được, không tính quái lạc
    r() { const s = g.s = (g.s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
  g.cho = []; g.mocSao = SAO[man - 1].slice(); g.quaMoi = 14; if (chon.song) SG.dung(g, chon.song, chon.trai);
  if (!g.song) for (let i = 0; i < 6; i++) {
    g.cho.push({ x: 186 + Math.sin(i * 1.9) * 26, y: 385 + i * 62, ben: 0, trung: null });
    g.cho.push({ x: W - 75 - [219, 226, 238, 244, 246, 240][i], y: 385 + i * 62, ben: 1, trung: null });   // bám theo cuống sen bên phải, né cột nút
  }
  if (!g.song) g.congX = CONG; g.congY = 742;
  if (!g.song) g.dot = xepDot(g);
  [...new Set(chon.doi || [])].filter(m => BAN[m] || SG && SG.BAN[m] && (g.song || !SG.BAN[m].song)).slice(0, SO_DOI).forEach((m, i) => themBan(g, m, i)); if (g.song && g.song < 3 && !g.ban.some(b => b.loai === 'C16b')) themBan(g, 'C16b', 3);
  g.nhom = chonNhom(g, chon.vua);
  themCa(g, 'C00', 60); themCa(g, 'C00', 30);
  g.ca[0].co = 1; g.ca[0].lon = 90; g.ca[1].co = 1; g.ca[1].lon = 20;
  for (let i = 0; i < (g.m.ca || 0); i++) themCa(g, i % 3 === 2 ? g.nhom[0] : 'C00', 5 + i * 4);
  g.sk.length = 0;
  moKhoa(g);
  return g;
}
/* xếp quái cho các lượt: mỗi ván một khác. Bốc từ một túi trộn đều, hết túi mới trộn lại, nên ván nào cũng gặp đủ loại.
   Màn sau thêm quái so với màn trước, chia đều vào các lượt */
const TANG = .6;   // mỗi màn thêm bấy nhiêu quái
function xepDot(g) {
  const lay = l => l[Math.floor(g.r() * l.length)], L = soLuot(g.man), cuoi = L - 1, tre = g.m.tre || (g.m.robot ? {} : { cuoi: 1 }), re = i => (tre[i] || 0) + (i === cuoi && tre.cuoi || 0), tru = i => re(i) + (g.m.robot && i === cuoi ? 1 : 0);
  const n = L === 3 ? [1, 2, 1] : [1, 1, 2, 2, 0], d = n.map(() => []); let tui = [];
  const boc = (nhe, co) => {
    const hop = m => !co.includes(m) && (!nhe || NHO.includes(m));
    if (!tui.some(hop)) { const moi = THUONG.slice(); while (moi.length) tui.push(moi.splice(Math.floor(g.r() * moi.length), 1)[0]); }
    const i = tui.findIndex(hop); return i < 0 ? lay(THUONG) : tui.splice(i, 1)[0];
  };
  const tran = L === 3 ? [g.man < 13 ? 1 : 2, g.man < 9 ? 3 : 4, NHIEU] : [2, 3, 5, NHIEU, NHIEU], thu = L === 3 ? [1, 2, 0] : [3, 2, 4, 1, 0];            // lượt đầu luôn vừa sức, càng về sau càng đông
  for (let j = 0, con = Math.round((g.man - 1) * TANG) + (g.m.them || 0); j < 40 && con > 0; j++) { const i = thu[j % L]; if (n[i] + tru(i) < tran[i]) { n[i]++; con--; } }
  for (let i = 0; i < L; i++) {
    for (let j = 0; j < re(i); j++) d[i].push('Q02');
    if (g.m.robot && i === cuoi) d[i].unshift('R01');
    while (d[i].length < Math.min(NHIEU, n[i] + tru(i))) d[i].push(g.m.quai && d[i].length % 2 === 0 ? g.m.quai : boc(i === 0 && g.man < 6, d[i]));
  }
  return d;
}
const ocX = (g, ben) => g.song ? g.trai + 112 : ben ? g.W - 241 : 120, echX = g => g.song ? g.trai + 142 : 150;   // ốc bám cuống sen, ếch ngồi lá sen
function themBan(g, ma, i) {
  const x = ma === 'E17' ? ocX(g, 0) : ma === 'E02' ? echX(g) : NG(g, [.3, .5, .7, .15][i]), y = { E17: g.song ? 700 : 500, E06: MAT - 34, E02: 262, E08: 520, E00: 540, E19: 226, E20: 520 }[ma] || DAY - 6;
  g.ban.push({ id: g.id++, loai: ma, x, y, cho: { E00: 20, E18: 15 }[ma] || 0, qua: 45, huong: 1, ben: 0, lam: 0, dan: ma === 'E20' ? Array.from({ length: DAN.so }, (_, j) => ({ x: x - 40 + j % 3 * 40, y: y + (j >> 1) * 30, huong: 1, kep: j * .4, lam: 0 })) : undefined });
}

/* Cuộc chiến cửa sông (luatsong.js) gắn luật của nó vào SG. Ở cửa sông ao chỉ chiếm phần bên trái: g.trai là mép trái né cột nút, g.le chừa bờ đê và biển */
let SG = null;
const TR = g => g.trai || 0, PH = g => g.song ? g.W - g.le : g.W, NG = (g, u) => TR(g) + u * (PH(g) - TR(g));   // mép trái, mép phải của ao, và chỗ nằm ở phần u (0..1) chiều ngang
const bao = (g, loai, d) => g.sk.push(Object.assign({ loai }, d));
const kc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const kep = (v, a, b) => v < a ? a : v > b ? b : v;
// nước dưới 70 là bắt đầu hại cá: đục hẳn thì mau đói gấp 1,6 và ra tiền chậm còn một nửa
const doDuc = g => kep((70 - g.trong) / 70, 0, 1);
const DONG = 22, mauDoi = g => (1 + .6 * doDuc(g)) * (g.m.doi || 1) * (troiGio(g).nang ? NANGDOI : 1) * (g.thuoc.no > 0 ? THUOC.no.he : 1), raTien = (g, f) => (g.song ? SG.tienBenh(f) : 1) * (g.thuoc.tien > 0 ? THUOC.tien.he : 1) * (1 - .5 * doDuc(g)) * (1 + NGON * (f.ngon || 0)) * Math.min(1, DONG / g.ca.length);   // ao đông hơn DONG con thì mỗi con ra tiền chậm lại
const conSong = (f, g) => HAN[CO[f.co]] - (f.doi - DOI) / (KY[CO[f.co]] * mauDoi(g));   // giây còn lại trước khi chết đói
const soLon = g => g.ca.filter(f => f.co === 2).length;
const laLoai = (f, l) => f.loai === l || CA[f.loai].hoa === l;   // cá hoá rồng vẫn tính là cá vàng
const coLon = (g, l) => g.ca.some(f => laLoai(f, l) && f.co === 2);
const bacNuoc = g => g.trong >= 70 ? 3 : g.trong >= 45 ? 2 : g.trong >= 22 ? 1 : 0;

function themCa(g, loai, doi) {
  const k = CA[loai], f = { id: g.id++, loai, co: 0, lon: 0, doi: doi === undefined ? 45 : doi,
    x: g.song ? NG(g, .3 + .5 * g.r()) : 300 + g.r() * (g.W - 600), y: MAT + 30, vx: 0, vy: 60, huong: g.r() < .5 ? -1 : 1, dx: 0, dy: 0, cho: 0, de: 5, ngoc: k.nhip || 0, so: 0, nhai: 0, lo: 0 };
  if (g.quaMoi > 8) { [f.h, f.m] = bocHiem(loai, g.r); if (f.h && !root.Luat.coDo(loai)) f.h = f.m = 0; }   // ván lưu từ trước thì không có; loài chưa có con hiếm nào trong bộ sưu tập thì luôn là cá thường
  f.dx = f.x; f.dy = k.tang[0] + 60; f.cho = 1.5; g.ca.push(f); bao(g, 'tha', { x: f.x }); return f;
}
/* phải có mấy cá lớn thì loài này mới bán: càng nhiều cá lớn thì càng mở loài đắt hơn */
function canMo(g, l) {
  if (l === 'C00') return 0; if (l === 'C15') return 7;
  const moc = g.nhom.length > 5 ? [1, 2, 2, 3, 4, 5] : [1, 2, 3, 4, 5]; return moc[g.nhom.indexOf(l)] || 5;
}
function moKhoa(g) {
  const n = Math.max(soLon(g), g.dinh || 0); g.dinh = n;
  const mo = k => { if (!g.mo[k]) { g.mo[k] = 1; bao(g, 'mo', { ma: k }); } };
  mo('C00');
  for (const l of g.nhom) if (n >= canMo(g, l)) mo(l);
  if (n >= 2) mo('moi');
  if (n >= canMo(g, 'C15')) mo('C15');
  if (n >= 3 || g.lanKhach >= 1) mo('tia');
}
const dangLuot = g => !!(g.bao || g.quai.some(k => !k.lac));   // không tính quái lạc trong mưa
const dangDanh = g => !!(g.quai.length || g.bao);
/* việc riêng của màn: làm được bao nhiêu trên bao nhiêu */
function viec(g) {
  const v = g.m.nv; if (!v) return null;
  const co = v.kieu === 'lon' ? soLon(g) : v.kieu === 'loai' ? g.ca.filter(f => laLoai(f, v.ma) && f.co === 2).length : v.kieu === 'kc' ? g.dem.kc : LOAI.filter(l => coLon(g, l)).length;
  return { co: Math.min(co, v.can), can: v.can, xong: co >= v.can, ten: { lon: Dich('cá lớn'), loai: v.ma && CA[v.ma].ten.toLowerCase() + Dich(' lớn'), kc: Dich('vàng thỏi'), du: Dich('loài lớn') }[v.kieu], gon: v.kieu === 'loai' ? Dich`${CA[v.ma].ten.toLowerCase()} lớn` : '' };
}
const dungGio = g => !!(g.m.nv && g.quaMoi > (g.m.nv.kieu === 'du' ? 4 : 9));   // việc phải xong trước khi hết giờ; ván lưu từ bản trước thì vẫn được làm tiếp
/* tình hình màn chơi: còn bao nhiêu giây, qua được mấy lượt quái, được mấy sao */
function muc(g) {
  const so = soLon(g), cham = chamSao(g);
  return { man: g.man, con: Math.max(0, g.dai - g.t), qua: g.luot - (dangLuot(g) ? 1 : 0), luot: g.dot.length, so, ky: cham[2].co, viec: viec(g), cham, sao: Math.max(1, cham.filter(c => c.dat).length) };
}

/* ---------- thao tác của người chơi ---------- */
const nhan = (g, x, d) => kep(x, TR(g) + (d || 60), g.W - g.le);   // giữ đồ trong tầm tay, không lọt ra sau cột nút bên phải
function themMoi(g, x, y) { const c = { id: g.id++, loai: 'moi', lv: g.anLv.moi, x: nhan(g, x, 40), y: Math.max(MAT + 6, y), t: 0, day: 0, v: 46 }; g.cam.push(c); return c; }
function thaMoi(g, x, y) {
  const gia = AN.moi[g.anLv.moi].gia;
  if (g.tien < gia) { bao(g, 'het'); return false; }
  if (g.cam.length > 40) return false;
  g.tien -= gia;
  themMoi(g, x, y);
  bao(g, 'moi', { x, y: Math.max(MAT, y) }); return true;
}
const giaThuoc = (g, k) => Math.max(THUOC[k].it, Math.round(THUOC[k].moi * g.ca.length / 5) * 5);
function uong(g, k) {                                 // rải thuốc xuống ao, còn tác dụng thì khỏi mua chồng
  const p = giaThuoc(g, k);
  if (g.thuoc[k] > 0) { bao(g, 'conThuoc', { ma: k }); return false; }
  if (g.tien < p) { bao(g, 'het'); return false; }
  g.tien -= p; g.thuoc[k] = THUOC[k].giay; bao(g, 'thuoc', { ma: k }); return true;
}
function gia(g, ma) {
  if (CA[ma] && CA[ma].gia) return Math.round(CA[ma].gia * (g.m.gia || 1) / 5) * 5;
  if (AN[ma]) return g.anLv[ma] < AN[ma].length - 1 ? AN[ma][g.anLv[ma] + 1].nang : null;
  if (ma === 'tia') return g.tiaLv < TIA.length - 1 ? TIA[g.tiaLv + 1].nang : null;
}
// ao đầy vẫn được mua thêm loài mà việc của màn còn thiếu, kẻo không qua được màn
const conThieu = (g, ma) => { const v = g.m.nv; if (!v || viec(g).xong) return 0; const co = g.ca.filter(f => laLoai(f, ma)).length; return v.kieu === 'du' ? co < 1 : v.kieu === 'loai' ? ma === v.ma && co < v.can : v.kieu === 'kc' ? ma === 'C15' && co < 1 || ma === 'C00' && co < 3 : 0; };
const sucChua = (g, ma) => (g.m.toiDa || 38) + (ma && conThieu(g, ma) ? 4 : 0);
function mua(g, ma) {
  const p = gia(g, ma);
  if (p === null || p === undefined || !g.mo[ma]) return false;
  if (CA[ma] && g.ca.length >= sucChua(g, ma)) { bao(g, 'chat'); return false; }
  if (g.tien < p) { bao(g, 'het'); return false; }
  g.tien -= p;
  if (CA[ma]) themCa(g, ma);
  else if (AN[ma]) g.anLv[ma]++; else g.tiaLv++;
  bao(g, 'mua', { ma }); return true;
}
function moCong(g) {
  const k = g.quai.find(q => q.loai === 'Q02' && q.tt === 'met' && Math.abs(q.x - g.congX) < 270);
  if (k) {
    k.tt = 'di'; g.congMo = 4; traCa(g, k); bao(g, 'tien'); return true;
  }
  if (g.m.kep) { bao(g, 'congKet'); return false; }
  if (g.cong > 0) { bao(g, 'chuaCong'); return false; }
  g.cong = 50; g.congMo = 4; bao(g, 'cong'); return true;
}
const giaChoi = g => g.m.choi || CHOI.gia;
/* quét một nhát chổi: làm trong nước ngay và hốt luôn thức ăn thiu quanh đó */
function quet(g, x, y) {
  if (g.trong > 97) { bao(g, 'nuocTrong'); return false; }
  if (g.tien < giaChoi(g)) { bao(g, 'het'); return false; }
  g.tien -= giaChoi(g); g.trong = Math.min(100, g.trong + CHOI.sach); g.dem.quet++;
  for (let i = g.cam.length - 1; i >= 0; i--) if ((g.cam[i].y >= DAY || g.cam[i].du) && Math.abs(g.cam[i].x - x) < 150) g.cam.splice(i, 1);
  bao(g, 'quet', { x, y }); return true;
}
function thuTien(g, b) { if (b.nam) return SG.thuNam(g, b); g.tien += b.gia; g.dem.nhat += b.gia; if (b.anh === 'f14') g.dem.kc++; g.bot.splice(g.bot.indexOf(b), 1); bao(g, 'nhat', { x: b.x, y: b.y, gia: b.gia, anh: b.anh }); }
function nhat(g, x, y, r) {
  let n = 0;
  for (let i = g.bot.length - 1; i >= 0; i--) {
    const b = g.bot[i];
    if (Math.hypot(b.x - x, b.y - y) < (r || 58)) { thuTien(g, b); n++; }
  }
  return n;
}
/* mở hộp quà của ốc: trong hộp có tiền, nước trong, bữa ăn hoặc cá con */
function moHop(g, x, y, r) {
  const h = g.hop.find(q => Math.hypot(q.x - x, q.y - y) < (r || 58)); if (!h) return false;
  g.hop.splice(g.hop.indexOf(h), 1); g.dem.hop++; const v = g.r(); let co = 'tien';
  if (v < .2) { co = 'nuoc'; g.trong = Math.min(100, g.trong + 25); }
  else if (v < .4) { co = 'an'; for (let i = 0; i < 5; i++) themMoi(g, h.x + (i - 2) * 90, 400 + (i % 2) * 60); }
  else if (v < .55 && g.ca.length < sucChua(g)) { co = 'ca'; sinhCa(g, h.x, h.y); }
  else roiTien(g, h.x, h.y, (70 + g.r() * 90) * (1 + .05 * (g.man - 1)));
  bao(g, 'moHop', { x: h.x, y: h.y, co }); return true;
}
/* cá con ra đời ngay trong ao: thường là cá vàng, có khi là rô phi hay chép đỏ nếu đã mở */
function sinhCa(g, x, y) {
  const khac = g.nhom.slice(0, 2).filter(m => g.mo[m]), ma = khac.length && g.r() < .3 ? khac[Math.floor(g.r() * khac.length)] : 'C00', f = themCa(g, ma, 30);
  g.sk.pop(); f.x = x; f.y = y; f.vy = 0; f.cho = .5; g.dem.deCa++; return f;
}
/* chạm vào trứng: giục trứng mau nở, không thả cám nhầm */
function giucTrung(g, x, y, r) {
  const e = g.trung.filter(q => Math.hypot(q.x - x, q.y - y) < (r || 58)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!e) return false;
  e.t += 1.5; e.lac = .3; bao(g, 'giuc', { x: e.x, y: e.y }); return true;
}
/* chạm vào quái: phun nước, hoặc thao tác riêng khi nó đã mệt. Nhiều con chồng nhau thì trúng con gần tay nhất, con còn khoẻ trước */
const duoiNuoc = k => k.y > MAT;   // quái phải chạm nước thì súng mới bắn trúng
function timQuai(g, x, y, them, tren) {
  const cach = k => Math.hypot(k.x - x, (k.y - y) * 1.15);
  return g.quai.filter(k => k.tt !== 'di' && duoiNuoc(k) !== !!tren && cach(k) <= (k.loai === 'R01' ? 215 : k.loai === 'Q02' ? 175 : 115) + (them || 0)).sort((a, b) => (a.loai === 'Q02' && a.tt === 'met') - (b.loai === 'Q02' && b.tt === 'met') || cach(a) - cach(b))[0] || null;
}
function chamKhach(g, x, y) {
  const k = timQuai(g, x, y); if (!k) return false;
  if (k.tt === 'met') {
    if (k.loai === 'Q01') {
      k.cham++; bao(g, 'chamBau', { x: k.x, y: k.y, n: k.cham });
      if (k.cham >= 3) { k.tt = 'di'; traCa(g, k); }
      return true;
    }
    bao(g, 'dongVien', { x: k.x, y: k.y }); return true;
  }
  const s = TIA[g.tiaLv];
  danh(g, k, s.st, x, y);
  if (s.lan) for (const o of g.quai) if (o !== k && o.tt === 'san' && duoiNuoc(o) && kc(o, k) < s.lan) danh(g, o, s.st / 2, o.x, o.y);
  return true;
}
const sucBan = (g, goc, them) => Math.round(goc + them * TIA[g.tiaLv].st) / 10;   // sức đánh của đồng đội: bằng một phần sức súng
function danh(g, k, st, x, y, nhe) {                   // nhe: cú đâm nhỏ của cá lìm kìm, không đẩy lùi quái
  if (k.song && !(st = SG.trung(g, k, st, x, y))) return;
  k.mau -= st; k.dau = Math.max(k.dau, nhe ? .1 : .25); if (!nhe) k.vx = kep(k.vx + (k.x > x ? 1 : -1) * TIA[g.tiaLv].day, -260, 260);
  bao(g, 'trung', { x, y, lv: g.tiaLv, st, nhe });
  if (k.mau <= 0) {
    if (k.song) { SG.ha(g, k); return; }
    if (k.loai !== 'Q01' && k.loai !== 'Q02') { k.tt = 'di'; traCa(g, k); }
    else { k.tt = 'met'; k.metT = k.loai === 'Q01' ? 7 : 26; k.cham = 0; k.hut = 0; k.vx *= .2; bao(g, 'met', { ma: k.loai }); }
  }
}
/* quà rơi ra thành xu và ngọc: khách ghé càng muộn, màn càng cao thì quà càng lớn */
const tienQua = (g, ma) => { const cu = !g.quaMoi; return (cu ? QUA_CU : QUA)[ma] * (TRUM(ma) ? 1 : 1 + (cu ? .3 : .2) * (bac(g) - 1)) * (1 + (cu ? .06 : .04) * (g.man - 1)); };
function roiQua(g, k) {
  const gia = roiTien(g, k.x, k.y, tienQua(g, k.loai));
  g.dem.qua += gia; bao(g, 'qua', { x: k.x, y: k.y, gia });
}
function roiTien(g, x, y, tong) {
  tong = Math.round(tong); const mieng = [];
  let con = tong; const loai = Object.keys(TIEN).sort((a, b) => TIEN[b] - TIEN[a]).filter(a => TIEN[a] <= tong / 2);
  for (const a of loai) while (con >= TIEN[a] && mieng.length < 7) { mieng.push(a); con -= TIEN[a]; }
  mieng.forEach((a, i) => g.bot.push({ id: g.id++, x: nhan(g, x + (i - (mieng.length - 1) / 2) * 78, 70), y: kep(y + (i % 2) * 50, MAT + 60, DAY - 30), anh: a, gia: TIEN[a], t: 0, noi: 0 }));
  return mieng.reduce((s, a) => s + TIEN[a], 0);
}
function nhaCa(g, k, m) { const f = m.ca; f.x = nhan(g, k.x + (g.r() - .5) * 90); f.y = kep(k.y - 20, MAT + 40, DAY - 40); f.so = 3; f.vy = -120; g.ca.push(f); g.dem.cuu++; bao(g, 'cuu', { x: f.x, y: f.y }); }
function traCa(g, k) {
  g.dem.duoi++; if (!k.lac) g.dem.duoiLuot++; roiQua(g, k);
  for (const m of k.bung) nhaCa(g, k, m);
  k.bung = []; bao(g, 'duoi', { ma: k.loai, x: k.x, y: k.y });
}

/* ---------- từng nhịp thời gian ---------- */
function buoc(g, dt) {
  for (const k in g.thuoc) if (g.thuoc[k] > 0 && (g.thuoc[k] = Math.max(0, g.thuoc[k] - dt)) === 0) bao(g, 'hetThuoc', { ma: k });
  if (g.pha === 'thang' || g.pha === 'thua') return;
  g.t += dt; g.cong = Math.max(0, g.cong - dt);
  if (g.congMo > 0) { g.congMo -= dt; g.trong += dt * 33 / 4; }
  let d = .24 - (g.m.duc || 0);                                         // ao tự lắng
  const dong = dongCa(g); for (const f of g.ca) d -= CA[f.loai].loc ? (f.co === 2 ? -CA[f.loai].loc : .015) : (.02 + f.co * .014) * dong;
  for (const b of g.ban) if (b.loai === 'E03') d += .45;
  g.trong = kep(g.trong + d * dt, 0, 100);

  if (g.trong < 62 && !g.keuDuc) { g.keuDuc = 1; bao(g, 'duc'); } else if (g.trong > 75) g.keuDuc = 0;

  const troi = (g.m.xiet || 0) * Math.sin(g.t * .16);   // dòng nước xiết đổi chiều từ từ
  for (let i = g.cam.length - 1; i >= 0; i--) {        // thức ăn rơi qua ba tầng nước
    const c = g.cam[i]; c.t += dt; if (c.du = duThua(g, c) ? 1 : 0) g.trong = Math.max(0, g.trong - THUA.tru / ((DAY - THUA.sau) / c.v + THUA.day) * dt);
    if (c.len) { c.y -= 430 * dt; if (c.y <= c.len) c.len = 0; }   // tôm đang tung lên
    else if (c.y < DAY) { c.y += c.v * dt; c.x += (Math.sin(c.t * 2.4 + c.id) * 9 + troi) * dt; c.x = nhan(g, c.x, 40); }
    else { c.y = DAY; c.day += dt; if (c.day > THUA.day) { g.cam.splice(i, 1); if (!c.du) g.trong = Math.max(0, g.trong - THUA.tru); g.dem.thua++; bao(g, 'thoi', { x: c.x, y: c.y }); } }
  }
  for (let i = g.ca.length - 1; i >= 0; i--) { const f = g.ca[i], n = g.bot.length, e = g.trung.length; buocCa(g, f, i, dt); if (f.benh === 'dom') { for (let j = n; j < g.bot.length; j++) g.bot[j].nam = 1; for (let j = e; j < g.trung.length; j++) g.trung[j].nam = 1; } }   // cá nổi đốm thì tiền nó đẻ ra dính nấm

  for (let i = g.trung.length - 1; i >= 0; i--) {
    const e = g.trung[i]; e.t += dt * (e.nhanh ? 2 : 1); e.nhanh = 0; e.lac = Math.max(0, (e.lac || 0) - dt);
    if (e.t >= 7) {
      g.trung.splice(i, 1); e.cho.trung = null;
      if (!bacNuoc(g)) { g.dem.hong++; bao(g, 'hong', { x: e.x, y: e.y }); }   // nước đục hẳn thì trứng hỏng
      else {
        g.bot.push({ id: g.id++, x: e.x + (e.cho.ben ? -34 : 34), y: e.y, anh: CA.C00.tien, gia: xuCa(e, CA.C00.tien), t: 0, noi: 0, nam: e.nam });
        bao(g, 'no', { x: e.x, y: e.y });
      }
    }
  }
  for (let i = g.bot.length - 1; i >= 0; i--) {
    const b = g.bot[i]; b.t += dt; if (troi) b.x = nhan(g, b.x + troi * dt, 50);
    if (b.y > MAT + 34) { b.y -= 48 * dt; b.x += Math.sin(b.t * 2 + b.id) * 14 * dt; } else { b.noi += dt; if (b.noi > 8) { g.bot.splice(i, 1); g.dem.vo++; bao(g, 'vo', { x: b.x, y: b.y }); } }
  }
  for (const b of g.ban) buocBan(g, b, dt);
  const tr = troiGio(g), ma = tr.nang ? 'nang' : tr.mua ? 'mua' : 'dem'; if (g.troi !== ma) { if (g.troi) bao(g, 'troi', { ma }); g.troi = ma; }
  buocQuai(g, dt);
  moKhoa(g);
  // hết sạch tiền thì hàng xóm cho cám, tối đa ba lần mỗi ván
  if (g.tien < 5 && !g.cam.length && !g.bot.length && !g.trung.length && g.ca.length) { g.can = (g.can || 0) + dt; if (g.can > 6 && (g.xin || 0) < 3) { g.xin = (g.xin || 0) + 1; g.can = 0; g.tien += 40; bao(g, 'hangXom'); } } else g.can = 0;
  const gom = () => { for (const b of g.bot) { if (b.nam) continue; g.tien += b.gia; g.dem.nhat += b.gia; if (b.anh === 'f14') g.dem.kc++; } g.bot = []; };   // hết màn thì tiền còn nổi trong ao cũng tính là đã nhặt
  if (dungGio(g) && g.t >= g.dai && g.luot >= g.dot.length && !dangDanh(g)) {   // hết giờ mà chưa đủ cá, đủ loài hay đủ thỏi vàng: thua
    if (g.m.nv.kieu === 'kc') gom(); const v = viec(g); if (!v.xong) { g.pha = 'thua'; bao(g, 'thua', { thieu: v.can - v.co, kieu: g.m.nv.kieu, ten: v.ten }); return; }
  }
  if (g.t >= g.dai && g.luot >= g.dot.length && !dangDanh(g) && (!g.m.nv || viec(g).xong) && g.ca.length) {   // đủ giờ và hết các lượt quái: qua màn
    gom();
    g.sao = muc(g).sao; g.pha = 'thang'; bao(g, 'thang'); return;
  }
  const trongAo = !g.ca.length && !g.quai.some(k => k.bung.length); g.vang = trongAo ? g.vang + dt : 0;
  if (trongAo && ((g.tien < gia(g, 'C00') && !g.trung.length && !g.bot.length && !g.hop.length) || g.vang > 20)) { g.pha = 'thua'; bao(g, 'thua'); }
}

/* cá thấy quái ở cỡ nào thì né, và né chậm hơn quái rượt mấy phần */
const NE = { xa: 300, cham: .78 };
/* tìm hướng né: thử tám hướng, chọn chỗ xa mọi con quái nhất mà không dồn mình vào góc ao */
function duongNe(g, f, ds) {
  let chon = null, tot = -1e9; const gan = ds.filter(q => kc(q, f) < 420);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = nhan(g, f.x + Math.cos(a) * 190, 70), y = kep(f.y + Math.sin(a) * 150, MAT + 40, DAY - 40), p = { x, y };
    let xa = 1e9; for (const q of gan) xa = Math.min(xa, kc(q, p)); const d = xa + .25 * Math.hypot(x - f.x, y - f.y) + (Math.sign(x - f.x) === f.huong ? 14 : 0);
    if (d > tot) { tot = d; chon = [x, y]; }
  }
  return chon;
}
function buocCa(g, f, i, dt) {
  const k = CA[f.loai], co = k.co[f.co], gan_ = g.quai.filter(q => q.tt === 'san').sort((a, b) => kc(a, f) - kc(b, f)), kh = gan_[0], hut = gan_.find(q => q.hut > 0);
  f.doi += KY[CO[f.co]] * mauDoi(g) * dt; f.cho -= dt; f.nhai = Math.max(0, f.nhai - dt); f.so = Math.max(0, f.so - dt); f.lo = Math.max(0, f.lo - dt);
  if (f.doi <= DOI) f.keu = 0; else if (!f.keu) { f.keu = 1; bao(g, 'doi', { ma: f.loai, san: k.san && f.co === 2 }); }
  if (conSong(f, g) <= 0) { if (SG && SG.cuuSong(g, f)) return; g.ca.splice(i, 1); g.dem.mat++; g.dem.doi++; bao(g, 'chetDoi', { x: f.x, y: f.y, ten: k.ten, ca: f }); return; }
  f.tuoi = (f.tuoi || 0) + dt; if (g.thuoc.tien > 0) f.beo = 1;   // uống Tăng sản lượng thì cá trong ao nặng thêm, giữ tới hết màn, mỗi con một lần
  if (f.loai === 'C00' && f.co === 2 && f.tuoi >= HOA_RONG) { f.loai = 'C09'; if (f.h && !root.Luat.coDo('C09')) f.h = f.m = 0; if (f.h === 1 && f.m === TRUNG_MAU.C09) f.m = 0; f.toi = null; f.ngoc = 6; f.lo = 1.4; f.doi = Math.min(f.doi, 40); g.dem.rong = (g.dem.rong || 0) + 1; bao(g, 'hoaRong', { x: f.x, y: f.y }); return; }
  if (f.co < 2 && f.ngon !== undefined && f.doi <= DOI && (f.lon += CAN_LON[f.co] * dt / (AN.moi[f.ngon].lon * CHIA[f.co])) >= CAN_LON[f.co]) { f.lon = 0; f.co++; f.lo = 1; if (k.san && f.co === 2) f.doi = 62; bao(g, 'lon', { x: f.x, y: f.y, co: f.co, ma: f.loai }); if (f.h && f.co === 1) bao(g, 'hiem', { x: f.x, y: f.y, ma: f.loai, h: f.h, f }); }
  let toc = k.v * (f.benh ? .6 : 1), muc = null;
  // sợ khách
  if (kh && !(kh.te > 0) && kc(f, kh) < (conSong(f, g) < 12 && g.cam.length ? 130 : NE.xa) && (f.co < 2 || kh.loai !== 'Q02')) {   // sắp chết đói mà có thức ăn thì liều đi ăn
    if (!(f.neo > 0)) { const [x, y] = duongNe(g, f, gan_); f.dx = x; f.dy = y; f.neo = .35; } f.neo -= dt;
    f.so = Math.max(f.so, .8); f.cho = 1; toc = Math.min(toc * (f.co < 2 ? 1.9 : 1.6), NE.cham * (QUAI[kh.loai].v || 160) * VO.toc * (1 + .07 * (bac(g) - 1)));
  }
  // cá săn mồi đã lớn: không ăn cám, chỉ đớp cá bột và cá giống, ưu tiên cá vàng
  else if (k.san && f.co === 2) {
    if (f.doi > 60 && !f.kc) {
      muc = moiSan(g, f);
      if (muc) {
        f.dx = muc.x; f.dy = muc.y; toc *= 2.4;
        if (kc(f, muc) < co * .45) { g.ca.splice(g.ca.indexOf(muc), 1); f.doi = 0; f.nhai = .6; f.kc = 10; f.cho = 0; g.dem.moi++; bao(g, 'san', { x: f.x, y: f.y, ten: CA[muc.loai].ten }); }
      }
    }
  }
  // tìm ăn
  else if (f.doi > (f.co === 2 ? 38 : 24)) {
    let gan = 1e9;
    for (const c of g.cam) {
      if (c.y < k.tang[0] - 60 || c.y > k.tang[1] + 30) continue;
      const d = Math.hypot(c.x - f.x, c.y - f.y); if (d < gan) { gan = d; muc = c; }
    }
    if (muc) {
      f.dx = muc.x; f.dy = muc.y; toc *= 1.9 + Math.min(1, f.doi / 120);
      if (gan < co * .36) {
        const bo = AN.moi[muc.lv].bo; f.ngon = muc.lv;
        f.doi = Math.max(0, Math.min(f.doi - bo - 6, 70));   // đang nguy thì một miếng là cứu được
        f.nhai = .45;
        g.cam.splice(g.cam.indexOf(muc), 1); g.dem.an++; bao(g, 'an', { x: f.x, y: f.y });
      }
    }
  }
  if (f.kc) { f.kc = Math.max(0, f.kc - dt * raTien(g, f)); if (!f.kc) { g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: k.tien, gia: xuCa(f, k.tien), t: 0, noi: 0 }); bao(g, 'ngoc', { x: f.x, y: f.y, ma: k.tien }); } }
  const yen = f.co === 2 && f.doi < 85 && !f.so;
  if (yen && f.loai === 'C00') {
    f.de -= dt * raTien(g, f);
    if (f.de <= 0 && !muc) {
      if (!f.toi || f.toi.trung) f.toi = g.cho.filter(c => !c.trung && !g.ca.some(o => o !== f && o.toi === c)).sort((a, b) => kc(a, f) - kc(b, f))[0] || null;
      if (f.toi) {
        f.dx = f.toi.x + (f.toi.ben ? -40 : 40); f.dy = f.toi.y; f.cho = 1; toc *= 1.4;
        if (Math.hypot(f.dx - f.x, f.dy - f.y) < 55) { const c = f.toi; c.trung = { id: g.id++, x: c.x, y: c.y, t: 0, cho: c, h: f.h }; g.trung.push(c.trung); f.toi = null; f.de = 9; bao(g, 'de', { x: c.x, y: c.y }); }
      }
    }
  } else f.toi = null;
  if (yen && k.nhip) {
    f.ngoc -= dt * raTien(g, f) * (f.loai === 'C02' && g.ca.filter(o => o.loai === 'C02' && o.co === 2).length >= 3 ? 1.6 : 1);
    if (f.ngoc <= 0) { f.ngoc = k.nhip; g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: k.tien, gia: xuCa(f, k.tien, k.tra), t: 0, noi: 0 });   // tra: cá rồng chỉ trả bấy nhiêu phần của đồng xu
      bao(g, 'ngoc', { x: f.x, y: f.y, ma: k.tien }); }
  }
  if (!muc && f.cho <= 0) { f.dx = TR(g) + 110 + g.r() * (g.W - g.le - 150 - TR(g)); f.dy = k.tang[0] + g.r() * (k.tang[1] - k.tang[0]); f.cho = 2.5 + g.r() * 4; if (!f.toi) toc *= .8; }
  if (hut && kc(f, hut) < 430 && f.y > 560) { f.vx += (hut.x + hut.huong * MIENG.Q02[0] - f.x) * 1.5 * dt; f.vy += (hut.y - f.y) * 1.5 * dt; }
  const ex = f.dx - f.x, ey = f.dy - f.y, d = Math.hypot(ex, ey) || 1, m = Math.min(1, d / 70) * toc, a = 1 - Math.exp(-(muc || f.toi || f.so ? 3.2 : 1.3) * dt);   // dạo chơi thì lượn vòng có đà, tìm ăn hay chạy trốn thì lẹ
  f.vx += (ex / d * m - f.vx) * a; f.vy += (ey / d * m * .8 - f.vy) * a;
  f.x = kep(f.x + f.vx * dt, TR(g) + 40, PH(g) - 40); f.y = kep(f.y + f.vy * dt, MAT + 26, DAY - 8);
  if (Math.abs(f.vx) > 7) f.huong = f.vx > 0 ? 1 : -1;
}

/* mồi của cá săn: cá chưa lớn. Chỉ chừa con cá vàng cuối cùng khi ao chưa có con cá lớn nào khác ra tiền và cá săn chưa tới mức báo đói */
function moiSan(g, f) {
  const chua = f.doi <= DOI && g.ca.filter(o => o.loai === 'C00').length <= 1 && !g.ca.some(o => o.co === 2 && !CA[o.loai].san);
  return g.ca.filter(o => o.co < 2 && !o.so && !CA[o.loai].san && !(chua && o.loai === 'C00')).sort((a, b) => (a.loai !== 'C00') - (b.loai !== 'C00') || kc(a, f) - kc(b, f))[0] || null;
}
/* bơi tới một chỗ. Bám sát điểm đến cả khi còn rất gần, kẻo nhích rồi khựng liên tục nhìn như bị lắc; đang trôi hướng nào thì quay đầu hướng đó */
function di(b, x, y, v, dt) {
  const ex = x - b.x, ey = y - b.y, d = Math.hypot(ex, ey); if (d < .01) return;
  const m = Math.min(d, v * dt); b.x += ex / d * m; b.y += ey / d * m; if (Math.abs(ex) > 6 || Math.abs(ex / d * m) > 12 * dt) b.huong = ex > 0 ? 1 : -1;
}
/* tôm và các phân thân vây quanh quái, thay nhau lao vào kẹp; hết giờ thì nhập lại, bơi về đáy lấy sức */
function phanThan(g, b, dt) {
  b.nap = Math.max(0, (b.nap || 0) - dt);
  const ds = g.quai.filter(q => q.tt === 'san' && duoiNuoc(q)).sort((p, q) => kc(p, b) - kc(q, b));
  if (!b.than && ds.length && !b.nap) {
    b.pt = PHAN.lau; b.kep = .4; b.than = []; for (let i = 0; i < PHAN.so; i++) b.than.push({ x: b.x, y: b.y, huong: b.huong, kep: .8 + i * .4, lam: 0 });
    bao(g, 'phanThan', { x: b.x, y: b.y - 46 });
  }
  if (!b.than) { if (b.y >= DAY - 6) return false; di(b, b.x, DAY - 6, 260, dt); return true; }
  b.pt -= dt;
  if (b.pt <= 0 || !ds.length) { for (const t of b.than) bao(g, 'nhapThan', { x: t.x, y: t.y - 46 }); b.than = null; b.nap = PHAN.nghi; return true; }
  [b, ...b.than].forEach((t, i) => {
    const k = ds[i % ds.length], a = g.t * .9 + i * Math.PI * 2 / (PHAN.so + 1); t.kep -= dt; if (t !== b) t.lam = Math.max(0, t.lam - dt);
    if (t.kep <= 0) { di(t, k.x, k.y + 46, 380, dt); if (Math.hypot(t.x - k.x, t.y - 46 - k.y) < 85) { t.kep = PHAN.nhip; t.lam = .4; danh(g, k, sucBan(g, 2, 2), t.x, k.y); } }
    else di(t, kep(k.x + Math.cos(a) * 230, TR(g) + 60, PH(g) - 60), kep(k.y + 46 + Math.sin(a) * 130, MAT + 90, DAY - 6), 300, dt);
    if (Math.abs(k.x - t.x) > 20) t.huong = k.x > t.x ? 1 : -1;
  });
  return true;
}
const denGan = (g, b) => g.quai.filter(q => q.tt === 'san' && duoiNuoc(q)).sort((p, q) => kc(p, b) - kc(q, b));
/* cua đồng: chạy tới dưới bụng quái, nhảy vọt lên bám vào rồi cạp mấy cái liền, xong thì thả mình rơi xuống đáy */
function cuaCap(g, b, dt) {
  b.nap = Math.max(0, (b.nap || 0) - dt); let k = b.bam ? g.quai.find(q => q.id === b.bam && q.tt === 'san') : null;
  if (b.bam && !k) { b.bam = 0; b.nap = CUA.nghi; }
  if (!k && b.nap <= 0 && (k = denGan(g, b)[0])) {
    if (b.y >= DAY - 8 && Math.abs(k.x - b.x) > 90) { di(b, k.x, DAY - 6, 260, dt); return true; }
    di(b, k.x, k.y + 60, 620, dt); if (Math.hypot(k.x - b.x, k.y + 60 - b.y) < 40) { b.bam = k.id; b.cap = CUA.cap; b.kep = .15; b.ria = b.x > k.x ? 1 : -1; b.huong = -b.ria; }
    return true;
  }
  if (k) {
    di(b, k.x + b.ria * 74, k.y + 66, 520, dt); b.huong = -b.ria; b.kep -= dt;
    if (b.kep <= 0) { b.kep = CUA.nhip; b.lam = .28; danh(g, k, sucBan(g, 2, 2), b.x, k.y + 20); bao(g, 'cap', { x: k.x + b.ria * 40, y: k.y + 34 }); if (--b.cap <= 0) { b.bam = 0; b.nap = CUA.nghi; } }
    return true;
  }
  if (b.y < DAY - 8) { b.y = Math.min(DAY - 6, b.y + 420 * dt); return true; }
  b.y = DAY - 6; return false;
}
/* lươn: trườn lại gần con đang ôm cá hoặc gần nhất rồi phóng điện, quái đứng im một lúc */
function luonDien(g, b, dt) {
  const k = denGan(g, b).filter(q => !q.te).sort((p, q) => !!q.bung.length - !!p.bung.length)[0];
  if (k && b.cho <= 1.2) {
    if (kc(b, k) > LUON.xa * .8) di(b, k.x, kep(k.y + 50, MAT + 90, DAY - 20), 300, dt); else if (Math.abs(k.x - b.x) > 20) b.huong = k.x > b.x ? 1 : -1;
    if (b.cho <= 0 && kc(b, k) < LUON.xa) { const q = g.quaMoi > 7 ? LUON : LUON_CU; k.te = q.te; k.lao = k.da = 0; b.cho = q.nghi; b.lam = .7; bao(g, 'chich', { x: b.x + b.huong * 70, y: b.y - 40, x2: k.x, y2: k.y }); }
  } else di(b, NG(g, .5 + .3 * Math.sin(g.t * .13 + 2)), 690 + 40 * Math.sin(g.t * .37), 85, dt);
}
/* chuồn chuồn: bay là là trên mặt nước, lâu lâu thả vài viên thức ăn chỗ cá đói nhất. Cá no hoặc thức ăn còn nhiều thì thôi */
function chuonTha(g, b, dt) {
  const doi = g.ca.filter(o => o.doi > (o.co === 2 ? 45 : 32) && !(CA[o.loai].san && o.co === 2)).sort((p, q) => conSong(p, g) - conSong(q, g)), f = b.cho < 2.5 && g.cam.length < 12 ? doi[0] : null, bay = 226 + 16 * Math.sin(g.t * 1.3);
  if (f) di(b, nhan(g, f.x, 60), bay, 270, dt); else di(b, NG(g, .5 + .3 * Math.sin(g.t * .21)), bay, 90, dt);
  if (f && b.cho <= 0 && Math.abs(nhan(g, f.x, 60) - b.x) < 40) { for (let i = 0; i < Math.min(CHUON.so, doi.length); i++) themMoi(g, b.x + (i ? 46 * b.huong : 0), MAT + 6); b.cho = CHUON.nghi; b.lam = .5; bao(g, 'tha2', { x: b.x, y: b.y + 30 }); }
}
/* đàn cá lìm kìm: mỗi con lo một quái, có nhiều quái thì tự chia ra; từng cú đâm nhẹ hơn tôm */
function danLimKim(g, b, dt) {
  const ds = denGan(g, b); if (!ds.length) di(b, NG(g, .5 + .3 * Math.sin(g.t * .16 + 1)), 520 + 90 * Math.sin(g.t * .27), 100, dt);
  b.dan.forEach((t, i) => {
    t.kep -= dt; t.lam = Math.max(0, t.lam - dt); if (!ds.length) { di(t, b.x + (i % 3 - 1) * 78 - b.huong * (i >> 1) * 12, b.y + ((i >> 1) - 1) * 46 + 8 * Math.sin(g.t * 1.6 + i), 150, dt); return; }
    const k = ds[i % ds.length], a = i * 2.4 + g.t * .5, m = Math.cos(a) < 0 ? -1 : 1;
    if (t.kep <= 0) { di(t, k.x + m * 40, k.y + Math.sin(a) * 26, 430, dt); if (kc(t, k) < 78) { t.kep = DAN.nhip * (.85 + .3 * g.r()); t.lam = .3; danh(g, k, sucBan(g, .5, .5), t.x, t.y, 1); } }
    else di(t, kep(k.x + m * (165 + i * 9), TR(g) + 50, PH(g) - 50), kep(k.y + Math.sin(a) * 120, MAT + 50, DAY - 20), 260, dt);
    if (Math.abs(k.x - t.x) > 14 && t.kep < .9) t.huong = k.x > t.x ? 1 : -1;
  });
  if (ds.length) { b.x = b.dan[0].x; b.y = b.dan[0].y; }
}
/* trai và dộp nhảy từng cú dọc đáy ao, bạn ếch nhảy giữa các lá sen. b.p: đang ở phần nào của cú nhảy (0 là đang ngồi), b.ngoi: còn ngồi mấy giây, b.vua: chạm đất được mấy giây.
   Chỗ đứng nhớ theo phần của ao chứ không theo điểm ảnh, xoay máy không bị lệch. Ngẫu nhiên lấy theo giờ của ván, không đụng tới số ngẫu nhiên của luật chơi */
const ngau = (g, b, i) => { const q = Math.sin(g.t * 12.9898 + b.id * 78.233 + (i || 0) * 37.7) * 43758.5453; return q - Math.floor(q); };
const CU_NHAY = { E03: { dai: 125, cao: 88, lau: .74 }, E18: { dai: 100, cao: 108, lau: .7 }, E02: { dai: 170, cao: 130, lau: .66, ha: 40 } };   // ha: ếch cao hơn trai, dộp nên nhích lên cho chân chạm đáy
function nhayDay(g, b, dt) {
  const V = CU_NHAY[b.loai], a = TR(g) + (g.song ? 110 : 250), z = g.song ? PH(g) - 110 : g.W - (g.le || 230) - 20, X = u => a + u * (z - a);
  if (b.u === undefined) { b.u = b.u1 = kep((b.x - a) / (z - a), 0, 1); b.huong = b.loai === 'E18' ? -1 : 1; b.p = 0; b.con = 3; b.ngoi = 1.5 + 2 * ngau(g, b); b.vua = 9; }
  b.vua += dt;
  if (b.p > 0) {
    b.p += dt / (V.lau * (b.cao > V.cao * 1.3 ? 1.25 : 1));
    if (b.p < 1) { b.x = X(b.u + (b.u1 - b.u) * b.p); b.y = DAY - 6 - (V.ha || 0) - b.cao * 4 * b.p * (1 - b.p); return; }
    b.p = 0; b.u = b.u1; b.vua = 0; b.con--;
    if (b.con <= 0 && g.ban.some(o => o !== b && CU_NHAY[o.loai] && o.y > DAY - 200 && Math.abs(o.x - X(b.u)) < 120)) b.con = 1;   // đừng đậu chồng lên nhau
    b.ngoi = b.con > 0 ? .26 : 2.6 + 3.4 * ngau(g, b);
  }
  b.x = X(b.u); b.y = DAY - 6 - (V.ha || 0); if (b.lam > 0 || (b.ngoi -= dt) > 0) return;
  if (b.con <= 0) { b.con = 2 + Math.floor(ngau(g, b, 1) * 4); if (ngau(g, b, 2) < .3) b.huong = -b.huong; }
  const d = V.dai * (.8 + .5 * ngau(g, b, 3)) / (z - a); if (b.u + b.huong * d > 1) b.huong = -1; else if (b.u + b.huong * d < 0) b.huong = 1;
  b.u1 = kep(b.u + b.huong * d, 0, 1); b.cao = V.cao * (ngau(g, b, 4) < .22 ? 1.7 : .8 + .4 * ngau(g, b, 5)); b.p = 1e-4;
}
/* các lá sen ếch đậu được: lá lớn bên trái, vài lá nhỏ giữa ao, lá của bụi sen bên phải. g.bien: chỗ cắm bảng tên (ve.js báo), lá nhỏ né ra để ếch không che tên ao */
function laEch(g) {
  if (g.be) return [g.be[0] + g.be[1], g.be[0] - g.be[1]];   // ao không có sen mà có bè tre: ếch ngồi hai đầu bè
  const x0 = echX(g), z = g.song ? PH(g) - 130 : g.W - 282, n = Math.max(1, Math.round((z - x0) / 330)), ds = [x0];
  for (let i = 1; i <= n; i++) { let x = x0 + (z - x0) * i / n; const h = g.bien ? g.bien[1] / 2 + 72 : 0; if (h && Math.abs(x - g.bien[0]) < h && (i < n || g.song)) { const t = g.bien[0] - h, p = g.bien[0] + h; x = x - t < p - x && t - ds[ds.length - 1] > 175 || p > z - (i < n ? 175 : 0) ? t : p; } if (x - ds[ds.length - 1] > 170) ds.push(x); }
  return ds;
}
function nhayLa(g, b, dt, ban) {
  if (g.sen === false && !g.be) { if (ban) b.ngoi = Math.max(b.ngoi || 0, .1); nhayDay(g, b, dt); return b.p > 0; }   // không sen, không bè: ếch nhảy dưới đáy ao
  const cao = g.be ? 250 : 262;
  const ds = laEch(g), k = v => Math.min(ds.length - 1, v || 0);
  if (b.la === undefined) { b.la = b.la1 = 0; b.p = 0; b.ngoi = 2.5; b.vua = 9; b.di = 1; }
  b.vua += dt; const x0 = ds[k(b.la)], x1 = ds[k(b.la1)], d = Math.abs(x1 - x0);
  if (b.p > 0) {
    b.p += dt / (.6 + d * .0009);
    if (b.p < 1) { b.x = x0 + (x1 - x0) * b.p; b.y = cao - Math.min(104, 56 + d * .13) * 4 * b.p * (1 - b.p); return true; }
    b.p = 0; b.la = b.la1; b.vua = 0; b.ngoi = 2.6 + 4 * ngau(g, b);
  }
  b.x = ds[k(b.la)]; b.y = cao; b.ngoi -= dt; if (b.ngoi > 0 || b.lam > 0 || ban || ds.length < 2) return false;
  const i = k(b.la); if (i + b.di > ds.length - 1 || i + b.di < 0 || ngau(g, b, 1) < .2 && i > 0 && i < ds.length - 1) b.di = -b.di;
  b.la = i; b.la1 = i + b.di; b.huong = b.di; b.p = 1e-4; return true;
}
function buocBan(g, b, dt) {
  b.cho -= dt; b.lam = Math.max(0, b.lam - dt); if (SG && SG.BAN[b.loai]) return SG.buocBan(g, b, dt);
  if (b.loai === 'E17') {                              // ốc bươu đen: bò trên cuống sen, đẻ hộp quà
    const d = [0, 0]; g.trung.forEach(e => d[e.cho.ben]++);
    if (b.cho <= 0 && d[1 - b.ben] > d[b.ben] + 1) { b.ben = 1 - b.ben; b.cho = 12; b.di = 1; }
    const tx = ocX(g, b.ben), ty = b.di ? DAY - 10 : g.song ? 530 + 100 * Math.sin(g.t * .14) : 480 + 60 * Math.sin(g.t * .14);
    if (g.sen === false) { const s = (b.ben ? tx : 330) - b.x; b.y = DAY - 10; if (Math.abs(s) > 6) { b.x += kep(s, -90 * dt, 90 * dt); b.huong = Math.sign(s); } else b.di = 0; }   // ao không có sen: ốc bò dưới đáy
    else if (b.di && b.y > DAY - 20) { const s = Math.sign(tx - b.x); b.x += s * 150 * dt; b.huong = s || 1; if (Math.abs(tx - b.x) < 6) { b.x = tx; b.di = 0; } }
    else { b.y += kep(ty - b.y, -60 * dt, 60 * dt); if (!b.di) b.x += kep(tx - b.x, -60 * dt, 60 * dt); }
    if (!b.di && g.hop.length < 2 && (b.qua = (b.qua === undefined ? 25 : b.qua) - dt) <= 0) { b.qua = 85; b.lam = .6; const h = { id: g.id++, x: b.x + (b.ben ? -1 : 1) * (120 + g.r() * 120), y: kep(b.y, 430, 640), t: 0 }; h.x = nhan(g, h.x); g.hop.push(h); bao(g, 'deHop', { x: h.x, y: h.y }); }
  } else if (b.loai === 'E01' && phanThan(g, b, dt)) { // tôm: quái xuống nước thì phân thân ra đánh
  } else if (b.loai === 'E01') {                       // ao yên: tung thức ăn tới con cá đói nhất
    const f = g.ca.filter(o => o.doi > (o.co === 2 ? 60 : 48) && !(CA[o.loai].san && o.co === 2)).sort((p, q) => conSong(p, g) - conSong(q, g))[0];
    if (f && b.cho < 3) { const s = kep(f.x - b.x, -230 * dt, 230 * dt); b.x += s; if (Math.abs(s) > .3) b.huong = Math.sign(s);
      if (b.cho <= 0 && Math.abs(f.x - b.x) < 60 && g.cam.length < 30) { const c = themMoi(g, b.x, DAY - 70); c.len = kep(f.y - 30, CA[f.loai].tang[0] - 20, CA[f.loai].tang[1]); b.cho = 8; b.lam = .5; bao(g, 'hat', { x: b.x, y: b.y }); } }
  } else if (b.loai === 'E03') nhayDay(g, b, dt);      // trai sông: lọc nước ở chỗ khác, ở đây chỉ nhảy dạo quanh đáy ao
  else if (b.loai === 'E18') {                         // dộp: há miệng nhả ra một loại tiền ngẫu nhiên
    nhayDay(g, b, dt);
    if (b.cho <= 0) {
      let v = g.r() * DOP.reduce((s, q) => s + q[1], 0), a = DOP[0][0]; for (const [m, n] of DOP) { if (v < n) { a = m; break; } v -= n; }
      g.bot.push({ id: g.id++, x: b.x, y: b.y - 60, anh: a, gia: TIEN[a], t: 0, noi: 0 }); b.cho = 26 + g.r() * 12; b.lam = 1; bao(g, 'nhaTien', { x: b.x, y: b.y - 60, ma: a });
    }
  } else if (b.loai === 'E04' && cuaCap(g, b, dt)) {   // cua đồng: quái xuống nước thì nhảy lên cạp
  } else if (b.loai === 'E07') luonDien(g, b, dt);
  else if (b.loai === 'E19') chuonTha(g, b, dt);
  else if (b.loai === 'E20') danLimKim(g, b, dt);
  else if (b.loai === 'E04') {                         // ao yên: gắp thức ăn đã nằm đáy trước khi thối
    let c = null; for (const q of g.cam) if (q.y >= DAY && (!c || q.day > c.day)) c = q;
    if (c) { const s = kep(c.x - b.x, -150 * dt, 150 * dt); b.x += s; if (Math.abs(s) > .3) b.huong = Math.sign(s);
      if (Math.abs(c.x - b.x) < 45 && b.cho <= 0) { g.cam.splice(g.cam.indexOf(c), 1); g.trong = Math.min(100, g.trong + 2); b.cho = .8; b.lam = .4; bao(g, 'gap', { x: b.x, y: b.y - 40 }); } }
  } else if (b.loai === 'E06') {                       // vịt cỏ: mò tiền sắp vỡ trên mặt nước
    let c = null; for (const q of g.bot) if (q.noi > 3.5 && (!c || q.noi > c.noi)) c = q;
    if (c) di(b, c.x, b.y, 230, dt); else di(b, NG(g, .5 + .28 * Math.sin(g.t * .12)), b.y, 45, dt);
    if (c && b.cho <= 0 && Math.abs(c.x - b.x) < 70) { thuTien(g, c); b.cho = 1.4; b.lam = .4; }
  } else if (b.loai === 'E02') {                       // ếch cốm: ngồi trên lá sen, thè lưỡi bắt tiền còn chìm dưới nước
    const c = b.p > 0 ? null : g.bot.filter(q => q.t > 1 && Math.hypot(q.x - b.x, q.y - b.y) < 640).sort((p, q) => q.gia - p.gia)[0];
    if (nhayLa(g, b, dt, c && b.cho < 1)) return;        // còn tiền sắp bắt được thì bắt xong rồi mới nhảy
    if (b.cho <= 0) { if (c) { bao(g, 'luoi', { x: b.x, y: b.y, x2: c.x, y2: c.y }); thuTien(g, c); b.cho = 3.2; b.lam = .35; b.huong = c.x > b.x ? 1 : -1; } }
  } else if (b.loai === 'E08') {                       // cá cờ: lao tới đâm con quái gần nhất rồi lùi ra lấy đà
    const k = g.quai.filter(q => q.tt === 'san' && duoiNuoc(q)).sort((p, q) => kc(p, b) - kc(q, b))[0];
    if (k && b.cho <= 0) { di(b, k.x, k.y, 340, dt); if (kc(b, k) < 95) { b.cho = 1.5; b.lam = .4; danh(g, k, sucBan(g, 3, 3), b.x, k.y); } }
    else if (k) di(b, k.x + (b.x > k.x ? 1 : -1) * 260, k.y - 60, 260, dt);
    else di(b, NG(g, .5 + .32 * Math.sin(g.t * .19)), 530 + 110 * Math.sin(g.t * .31), 110, dt);
  } else if (b.loai === 'E00') {                       // cá vàng Mẹ: bơi thong thả, tới kỳ thì đẻ một cá con
    di(b, NG(g, .5 + .27 * Math.sin(g.t * .1 + 1)), 520 + 70 * Math.sin(g.t * .17), 70, dt);
    if (b.cho <= 0 && g.ca.length < sucChua(g) - 2) { sinhCa(g, b.x - b.huong * 60, b.y + 20); b.cho = 45; b.lam = 1; bao(g, 'deCa', { x: b.x - b.huong * 60, y: b.y + 20 }); }
  } else if (b.loai === 'E09') {                       // ba ba: lao tới húc cho quái nhả cá
    const k = g.quai.filter(q => q.tt !== 'di' && duoiNuoc(q) && q.bung.length).sort((p, q) => p.bung[0].t - q.bung[0].t)[0];
    if (k && b.cho <= 0) {
      di(b, k.x, k.y + 40, 260, dt);
      if (kc(b, k) < 130) { nhaCa(g, k, k.bung.shift()); b.cho = 9; b.lam = .5; bao(g, 'huc', { x: k.x, y: k.y }); if (k.tt === 'san') danh(g, k, sucBan(g, 0, 10), b.x, k.y); }
    } else di(b, NG(g, .5 + .25 * Math.sin(g.t * .08)), DAY - 6, 60, dt);
  }
}

/* gọi quái theo lượt rồi cho từng con đi săn */
/* đuổi không kịp thì quái tự bỏ đi, mỗi con ôm theo 2 con cá bất kỳ; con nào ôm dư thì nhả lại. Luôn chừa trong ao ít nhất một con */
const RUT = 2;
function omDi(g, k) {
  while (k.bung.length > RUT) nhaCa(g, k, k.bung.shift());
  for (const m of k.bung) m.t = 9999;
  while (k.bung.length < RUT && g.ca.length > 1) { const f = g.ca.splice(Math.floor(g.r() * g.ca.length), 1)[0]; f.toi = null; k.bung.push({ ca: f, t: 9999, x0: f.x, y0: f.y }); }
  k.tt = 'di'; k.rut = 1; return k.bung.length;
}
function quaiRut(g, het) {
  let so = 0; const ds = g.quai.filter(k => k.tt !== 'di'); if (!ds.length) return;
  for (const k of ds) {
    so += omDi(g, k); k.te = k.hut = k.tau = k.choang = 0;
  }
  g.dem.mat += so; g.dem.cuom = (g.dem.cuom || 0) + so; bao(g, 'quaiRut', { so, het });
}
function buocQuai(g, dt) {
  if (g.song) return SG.buoc(g, dt);
  const con = g.quai.some(k => k.tt !== 'di');
  if (con && !g.bao && g.luot >= g.dot.length && g.t >= g.dai) quaiRut(g, 1);                                                             // hết giờ
  else if (con && !g.bao && g.luot < g.dot.length && g.t >= gioLuot(g, g.luot) && g.quai.every(k => k.tt === 'di' || k.t >= 30)) quaiRut(g, 0);   // tới lượt quái kế
  if (troiGio(g).mua && g.t < g.dai - 45) {                                // mưa: cứ 30 giây lại có thể có một con quái lạc vào, màn mưa suốt thì thưa hơn
    if ((g.lac += dt) >= LAC) { g.lac = 0; const het = g.man < 3 ? NHO : THUONG; if (g.r() < (g.man < 3 ? .05 : g.m.mua ? .14 : .3) && !dangDanh(g)) vaoKhach(g, het[Math.floor(g.r() * het.length)], 0, 1); }
  } else g.lac = 0;
  if (g.bao) { g.bao.t -= dt; if (g.bao.t <= 0) { const l = g.bao.loai; g.bao = null; l.forEach((m, i) => vaoKhach(g, m, i)); } }
  else if (!g.quai.length && g.luot < g.dot.length && g.t >= gioLuot(g, g.luot)) { g.bao = { loai: g.dot[g.luot], t: 5 }; g.luot++; bao(g, 'baoKhach', { luot: g.luot }); }
  for (let i = g.quai.length - 1; i >= 0; i--) buocKhach(g, g.quai[i], dt);
}
function buocKhach(g, k, dt) {
  k.t += dt; k.dau = Math.max(0, k.dau - dt); k.nghi -= dt;
  if (!(k.te > 0)) for (let i = k.bung.length - 1; i >= 0; i--) { k.bung[i].t -= dt; if (k.bung[i].t <= 0 && k.tt !== 'met') { k.bung.splice(i, 1); g.dem.mat++; bao(g, 'matCa'); } }
  if (k.te > 0 && k.tt === 'san') { k.te = Math.max(0, k.te - dt); k.vx = k.vy = 0; k.lao = k.da = 0; return; }   // bị lươn chích: đứng im
  const q = QUAI[k.loai]; let tx = k.x, ty = k.y, v = 0;
  const an = f => { if (SG && SG.do(g, k, f)) { k.nghi = 2; return; } g.ca.splice(g.ca.indexOf(f), 1); f.toi = null; k.bung.push({ ca: f, t: CUU }); k.an++; k.nghi = k.loai === 'Q02' ? 1.6 : Math.max(2.2, 6 - .5 * bac(g) - .07 * (g.man - 1)); k.nuot = .5; bao(g, 'nuot', { x: f.x, y: f.y, id: k.id }); };
  const [mx, my] = MIENG[k.loai], mieng = () => ({ x: k.x + k.huong * mx, y: k.y + my }), quayMat = h => { if (h !== k.huong && !(k.doiMat > 0)) { k.huong = h; k.doiMat = .55; } };
  k.doiMat = Math.max(0, (k.doiMat || 0) - dt); k.nuot = Math.max(0, (k.nuot || 0) - dt); let nham = 0;
  /* vồ mồi: nhìn về phía cá, tới gần thì khựng lại lấy đà rồi lao vọt tới; trả về đã chạm miệng hay chưa */
  const vo = (moi, toc) => {
    nham = 1; toc *= VO.toc; if ((moi.x - k.x) * k.huong < -40) quayMat(-k.huong); const d = kc(mieng(), moi); v = toc;
    if (k.lao > 0) { k.lao -= dt; v *= VO.lao; } else if (k.da > 0) { k.da -= dt; v *= .12; if (k.da <= 0) k.lao = .75; } else if (d < 190) k.da = VO.da;
    tx = moi.x - k.huong * mx; ty = moi.y - my; const trung = d < (k.loai === 'R01' ? 80 : VO.gan) || kc(k, moi) < 45; if (trung) k.lao = k.da = 0; return trung;
  };
  const duoc = f => k.an < anToiDa(g) && !(bac(g) < 3 && f.loai === 'C00' && g.ca.filter(o => o.loai === 'C00').length <= 1);
  if (k.tt === 'di') {
    if (q.cua === 'mat') { ty = -340; v = 230; } else { tx = -260; ty = g.congY; v = 330; }
  } else if (k.tt === 'met') {
    k.metT -= dt; k.hut = 0;
    if (k.loai === 'Q01') { ty = 520; v = 30; }
    else { let c = null, d = 1e9; for (const q of g.cam) { const e = Math.abs(q.x - k.x); if (e < d) { d = e; c = q; } }
      if (c) { tx = kep(c.x, 150, g.W - 130); ty = 700; v = 150; if (d < 95 && c.y > 540) { g.cam.splice(g.cam.indexOf(c), 1); k.nhai = .4; bao(g, 'an', { x: k.x, y: k.y }); } } }
    if (k.metT <= 0) { k.tt = 'san'; k.mau = k.max * .4; bao(g, 'hoiSuc', { ma: k.loai }); }
  } else if (k.loai === 'R01') {                      // rô-bốt: gom đủ 3 con thì bay lên, bắn đủ mạnh lúc đó thì nó làm rơi hết cá
    k.choang = Math.max(0, (k.choang || 0) - dt);
    if (k.choang) ty = k.y;
    else if (k.tau) {
      ty = -300; v = 60;
      if (k.mau <= k.moc) { while (k.bung.length) nhaCa(g, k, k.bung.shift()); k.tau = 0; k.choang = 2.5; k.nghi = 3; bao(g, 'robotRoi', { x: k.x, y: k.y }); }
      else if (k.y < 30) { g.dem.mat += k.bung.length; bao(g, 'robotThoat', { so: k.bung.length }); k.bung = []; k.tau = 0; k.nghi = 7; }
    } else {
      const moi = g.ca.length > 2 && k.bung.length < 3 ? g.ca.slice().sort((a, b) => kc(a, k) - kc(b, k))[0] : null;
      if (moi && k.nghi <= 0) { if (vo(moi, q.v)) { an(moi); if (k.bung.length) k.bung[k.bung.length - 1].t = 9999; k.nghi = 2.4; } }
      else { if (!k.dich || Math.abs(k.dich - k.x) < 40) k.dich = 260 + g.r() * (g.W - 520); tx = k.dich; ty = 520 + Math.sin(k.t * 1.4) * 50; v = 80; }
      if (k.bung.length && (k.bung.length >= 3 || !moi) && k.nghi < 1.4) { k.tau = 1; k.moc = k.mau - k.max * .08; bao(g, 'robotChay', { x: k.x, y: k.y }); }
    }
  } else if (k.loai === 'Q02') {                      // Trê Cụ: há miệng hút tầng đáy
    k.chuKy += dt; const p = k.chuKy % 8; k.hut = p > 5 ? 1 : 0;
    if (!k.hut) { if (k.nghi <= 0 || !k.dich) { k.dich = 260 + g.r() * (g.W - 620); k.nghi = 6; } tx = k.dich; ty = 690; v = 75; }
    else if (g.ca.length) for (const f of g.ca) if (kc(f, mieng()) < 100 && duoc(f) && !k.moi) { an(f); k.moi = 1; break; }
    if (!k.hut) k.moi = 0;
  } else {
    if (k.t > q.o && g.quaMoi > 5 && g.man >= 15) { const so = omDi(g, k); k.tuDi = 1; g.dem.mat += so; g.dem.cuom = (g.dem.cuom || 0) + so; if (so) bao(g, 'matCa'); }   // từ màn 15: để sổng thì nó ôm cá đi
    else if (k.t > q.o) { k.tt = 'di'; for (const m of k.bung) g.dem.mat++; if (k.bung.length) bao(g, 'matCa'); k.bung = []; k.tuDi = 1; }
    const duoi = g.quai.filter(o => o !== k).map(o => o.nham);   // mỗi con nhắm một con cá khác nhau
    const moi = g.ca.filter(f => duoc(f) && (k.loai !== 'Q04' || f.y > 540) && (!q.nho || f.co < 2 || bac(g) >= 2.8)).sort((a, b) => duoi.includes(a.id) - duoi.includes(b.id) || kc(a, k) - kc(b, k))[0]; k.nham = moi && k.nghi <= 0 ? moi.id : 0;
    if (moi && k.nghi <= 0) { if (vo(moi, q.v * (1 + .07 * (bac(g) - 1)))) an(moi); }
    else { if (!k.dich || Math.abs(k.dich - k.x) < 40) k.dich = 160 + g.r() * (g.W - 320); tx = k.dich; ty = k.loai === 'Q04' ? 712 : k.loai === 'D01' || k.loai === 'D04' ? 620 : 560 + Math.sin(k.t * 2) * 60; v = 80; }
  }
  const d = Math.hypot(tx - k.x, ty - k.y) || 1, a = 1 - Math.exp(-3 * dt), m = Math.min(1, d / 40) * v * (k.dau > 0 ? .35 : 1) * (k.tre > 0 ? .75 : 1); if (k.tre > 0) k.tre -= dt;
  k.vx += ((tx - k.x) / d * m - k.vx) * a; k.vy += ((ty - k.y) / d * m - k.vy) * a; k.x += k.vx * dt; k.y += k.vy * dt;
  if (k.tt !== 'di') { k.x = nhan(g, k.x); k.y = Math.min(k.y, 745); }
  if (!nham) { k.lao = k.da = 0; if (Math.abs(k.vx) > 28 && k.dau <= 0) quayMat(k.vx > 0 ? 1 : -1); }
  if (k.tt === 'di' && (k.x < -180 || k.x > g.W + 180 || k.y < (k.loai === 'R01' ? -280 : -150))) {
    g.quai.splice(g.quai.indexOf(k), 1);
  }
}
/* miệng (hay càng) của quái nằm cách giữa thân bao xa; quái chỉ bắt được con cá chạm đúng chỗ này */
const MIENG = { D01: [95, 12], Q08: [85, 14], D04: [105, 40], Q05: [74, 18], Q10: [129, 0], Q07: [72, 0], Q04: [103, 53], Q01: [56, -8], Q09: [100, 30], Q02: [152, 10], R01: [250, -45] };
const VO = { da: .5, lao: 1.7, gan: 54, toc: .83 };   // vồ mồi: khựng lại mấy giây, lao nhanh gấp mấy, gần cỡ nào thì trúng, tốc độ rượt
/* máu quái: cứ hai màn thì mọi quái thêm 2 máu (màn 1, 2: thêm 0; màn 13, 14: thêm 12), từ màn 15 mỗi màn thêm 2 (màn 20: thêm 24). Trùm còn trâu dần theo lượt */
const TRUM = ma => ma === 'Q02' || ma === 'R01', themMau = g => g.man < 15 ? 2 * Math.floor((g.man - 1) / 2) : g.quaMoi > 1 ? 12 + 4 * (g.man - 14) : 14 + 2 * (g.man - 15);   // từ màn 15 mỗi màn thêm 4 máu; ván lưu trước đó (quaMoi 0, 1) vẫn thêm 2
const themLuot = g => g.quaMoi > 2 && g.man >= 15 ? Math.max(0, g.luot - 1) : 0;   // từ màn 15, qua mỗi lượt quái thì các lượt sau thêm 1 máu
/* từ màn 15, máu nhân thêm theo từng màn (màn 15 đứng đầu): quái thường, rồi tới trùm. Màn dễ hơn thì nhân nhiều hơn, màn 20 đã có 20 con nên nhân ít. NANG_MAU_CU cho ván lưu từ bản trước (quaMoi 5) */
const NANG_MAU = { thuong: [1.75, 1.3, 2, 1.42, 1.72, .92], trum: [1.5, 1.2, 1.65, 1.27, 1.45, .95] };
const NANG_MAU_CU = { thuong: [1.4, 1.35, 1.6, 1.25, 1.45, 1.15], trum: [1.25, 1.25, 1.4, 1.15, 1.3, 1.08] };
const nangMau = (g, ma) => g.quaMoi > 4 && (g.quaMoi > 5 ? NANG_MAU : NANG_MAU_CU)[TRUM(ma) ? 'trum' : 'thuong'][g.man - 15] || 1;
/* goc: ván lưu trước khi mỗi cấp thêm 1 máu (quaMoi dưới 4) thì bớt lại 1 */
const mauDu = (g, ma, b) => { const q = QUAI[ma], c = CAP[q.cap], moi = g.quaMoi > 2, goc = c.mau - (g.quaMoi > 3 ? 0 : 1); return TRUM(ma) ? (q.mau * Math.min(1, .55 + .09 * b) * khoMan(g) + goc + themMau(g)) * nangMau(g, ma) + themLuot(g) : moi ? Math.round((goc + c.tang * themMau(g)) * nangMau(g, ma)) + themLuot(g) : (MAU_CU[ma] || 5) + themMau(g); };
const TRAN_TRUM = 110;                          // màn 1 tới 14: trùm nhiều nhất chừng này máu (súng cấp 2 bắn 55 phát), cho vừa tay phụ nữ và trẻ nhỏ; ván lưu trước đó (quaMoi dưới 7) giữ máu cũ
/* từ màn 4 mọi quái trâu hơn 1,6 lần, nhân sau cùng; các màn cuối (ao nhà từ 15, cửa sông từ 9) chỉ 1,3 cho trẻ nhỏ và người không quen chơi game còn qua được. Triều vô tận: 1,6 từ đợt 4.
   Ván lưu trước đó (quaMoi dưới 11) giữ máu cũ, quaMoi 11 thì màn cuối vẫn 1,6 */
const NHAN_MAU = 1.6, NHAN_CUOI = 1.3;
const nhanMau = g => { if (g.quaMoi < 11 || (g.vo ? g.luot : g.song || g.man) < 4) return 1; return g.quaMoi > 11 && !g.vo && (g.song ? g.song > 8 : g.man > 14) ? NHAN_CUOI : NHAN_MAU; };
const mauQuai = (g, ma, b) => { const m = mauDu(g, ma, b), n = nhanMau(g), k = TRUM(ma) && g.man < 15 && g.quaMoi > 6 ? Math.min(TRAN_TRUM, m) : m; return n > 1 ? Math.round(k * n) : k; };
function vaoKhach(g, ma, i, lac) {
  g.lanKhach++; const q = QUAI[ma], b = bac(g), mau = mauQuai(g, ma, b);
  g.quai.push({ id: g.id++, loai: ma, x: q.cua === 'cong' ? 90 + i * 40 : q.cua === 'day' ? g.W - g.le : 350 + g.r() * (g.W - 700), y: q.cua === 'cong' ? g.congY - i * 45 : q.cua === 'day' ? 690 : 60,
    vx: 0, vy: 0, huong: ma === 'Q02' ? -1 : 1, mau, max: mau, tt: 'san', t: 0, an: 0, bung: [], lac: lac || 0, nghi: (lac ? 5 : ma === 'Q01' ? 3 : 1.5) + i * .8, dau: 0, cham: 0, metT: 0, hut: 0, chuKy: 0 });
  bao(g, 'vao', { ma, lac, x: g.quai[g.quai.length - 1].x, i });
}
/* tự lưu: đổi ván đang chơi thành chữ và ngược lại. Đổi luật làm ván cũ không chạy được nữa thì tăng BAN_LUU */
const BAN_LUU = 3;
function dongGoi(g) {
  const so = c => c ? g.cho.indexOf(c) : -1, ca = f => Object.assign({}, f, { toi: so(f.toi) });
  return JSON.stringify(Object.assign({}, g, { luuBan: BAN_LUU, sk: [], ca: g.ca.map(ca),
    cho: g.cho.map(c => Object.assign({}, c, { trung: null })), trung: g.trung.map(e => Object.assign({}, e, { cho: so(e.cho) })),
    quai: g.quai.map(k => Object.assign({}, k, { bung: k.bung.map(m => ({ ca: ca(m.ca), t: m.t })) })) }));
}
function moGoi(chu) {
  try {
    const d = JSON.parse(chu); if (d && d.luuBan === 1) { d.luuBan = 2; d.anLv = { bot: 0, cam: d.camLv | 0, rau: 0 }; d.dem = Object.assign({ kc: 0, hop: 0, deCa: 0 }, d.dem); }   // ván lưu từ bản trước
    if (d && d.luuBan === 2) {                         // bản 2: ba loại thức ăn, cống ở bên phải
      d.luuBan = 3; const cao = Math.max(d.anLv.bot | 0, d.anLv.cam | 0, d.anLv.rau | 0); d.anLv = { moi: [0, 1, 3, 4][cao] || 0 }; d.thuoc = { no: 0, tien: 0 }; d.congX = CONG; if (d.mo.cam) d.mo.moi = 1;
      d.cam.forEach(c => { c.lv = [0, 1, 3, 4][c.lv] || 0; c.loai = 'moi'; }); const moi = taoVan(d.W, 1, {}).cho; d.cho.forEach((c, i) => { c.x = moi[i].x; }); d.trung.forEach(e => { e.x = moi[e.cho].x; });
    }
    if (d && d.dem && d.dem.duoiLuot === undefined) d.dem.duoiLuot = Math.min(d.dem.duoi | 0, d.dot.slice(0, d.luot).reduce((s, l) => s + l.length, 0));   // ván cũ chưa đếm riêng quái của năm lượt
    if (d && d.quai && d.dot) { const doi = m => m === 'D03' ? 'Q08' : m; d.quai.forEach(k => { k.loai = doi(k.loai); }); d.dot = d.dot.map(l => l.map(doi)); if (d.bao) d.bao.loai = d.bao.loai.map(doi); }   // ván cũ còn rắn nước thì đổi thành bạch tuộc
    if (!d || d.luuBan !== BAN_LUU || d.pha !== 'choi' || !(d.W > 0)) return null;
    if (!Array.isArray(d.mocSao)) d.mocSao = SAO_CU[kepMan(d.man) - 1].slice();   // ván lưu từ trước khi đổi mốc
    if (!d.song) for (const i of [0, 1]) d.mocSao[i] = Math.min(d.mocSao[i], SAO[kepMan(d.man) - 1][i]);   // mốc tiền, mốc ký hạ xuống thì ván đang chơi dở cũng được hạ theo, không bao giờ nâng lên
    const cu = d.quaMoi === undefined; if (cu) d.quaMoi = 0;   // ván lưu từ trước khi giảm quà và đổi máu quái
    const g = Object.assign(taoVan(d.W, 1, { man: d.man, song: d.song }), d), noi = f => { f.toi = g.cho[f.toi] || null; };
    if (!d.nhom) { const cu = Object.keys(d.mo).filter(l => CA[l] && l !== 'C00' && l !== 'C15'); for (const l of g.nhom) if (cu.length < NHOM && !cu.includes(l)) cu.push(l); g.nhom = xepGia(cu); }   // ván lưu từ bản trước: loài nào đang bán thì vẫn bán
    if (cu) g.quai.forEach(k => { const m = mauQuai(g, k.loai, bac(g)); k.mau *= m / k.max; if (k.moc !== undefined) k.moc *= m / k.max; k.max = m; });
    g.ca.forEach(noi); g.quai.forEach(k => k.bung.forEach(m => noi(m.ca)));
    g.trung.forEach(e => { e.cho = g.cho[e.cho]; e.cho.trung = e; });
    return g;
  } catch (e) { return null; }
}
const DICH_TEN = {}; for (const m in QUAI) DICH_TEN[m] = QUAI[m].ten;
/* coDo: loài này trong bộ sưu tập đã có con hiếm nào chưa, tiemca.js gắn vào. Trong màn chỉ những loài đó mới ra cá hiếm; mở con mới thì chỉ ở Ao Nhà, tiệm và hồ câu chung */
root.Luat = { coDo: () => false, NHO_VAN, bocHiem, SO_MAU, nhayDay, nhayLa, laEch, dungGio, duoiNuoc, troiGio, dangLuot, conThieu, MAN, kepMan, CHUNG, AN, THUOC, giaThuoc, uong, HOA_RONG, LOAI, viec, sucChua, giaChoi, moHop, taoVan, dongGoi, moGoi, dangDanh, SO_DOI, QUAI, daiMan, soLuot, timQuai,  buoc, thaMoi, mua, canMo, gia, moCong, nhat, quet, giucTrung, chamKhach, muc, bacNuoc, soLon, CA, BAN, CHOI, TIA, DICH_TEN, CUU, DOI, HAN, TIEN, conSong, coLon, SAO, CAP, chamSao, MIENG, kyCa, kyDu, GIA_KY, AO, H, MAT, DAY, CO,
  /* luatsong.js gọi hàm này để mượn đồ nghề và gắn luật cửa sông */
  gan(f) { SG = f({ thaMoi, kep, kc, bao, di, nhan, TR, PH, NG, themCa, themMoi, roiTien, roiQua, nhaCa, thuTien, danh, sucBan, denGan, gioLuot, kyCa, sucChua, TIEN, CA, QUAI, QUA, MAT, DAY, CO, dangLuot, nhanMau }); root.Luat.song = SG; return SG; } };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
