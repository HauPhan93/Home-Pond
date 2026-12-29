/* Ao Nhà - luật Cuộc Chiến Cửa Sông. Nạp sau luat.js, mượn đồ nghề của nó qua Luat.gan().
   Ao nằm bên trái bờ đê, biển ở bên phải. Quái vào bằng xoáy nước (triều lên), lỗ hổng trên đê (triều xuống) hoặc nhảy qua đê; bắt được cá thì ôm về cửa, cá vào lồng tre ngoài biển.
   Chỗ chỉnh: SONG.nang (máu nhân theo màn), SONG.dot (máu thêm mỗi đợt), SONG.loai (số loài cá lớn phải có), CON (từng con), LICH (đợt quái). Đo lại bằng thu/may_song.js */
(function (root) {
'use strict';
const L = root.Luat; if (!L || !L.gan) return;
const Dich = typeof window !== 'undefined' && window.Dich || (s => s);
L.gan(D => {
const { kep, kc, bao, di, TR, PH, NG, themMoi, roiTien, roiQua, nhaCa, thuTien, danh, sucBan, denGan, gioLuot, kyCa, TIEN, QUAI, QUA, MAT, DAY, dangLuot, nhanMau } = D;
const VO_TAN = 13;                              // "màn 13" là triều vô tận
const SONG = {
  phut: [8, 8, 8, 8, 15, 15, 15, 15, 18, 18, 18, 18, 999],
  nang: [.12, .4, .55, .5, .42, .48, .7, .52, .8, 2.15, 1.3, 1, .7],
  dot: [3, 3, 1, 0, 3, 6, 3, 8, 11, 3, 70, 25, 2],
  loai: [4, 4, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 0],
  giam: [1, 1, 1, 1, 1, 1, 1, 1, .85, .85, 1, 1, 1],   // nhân vào máu cuối cùng của con thường (sau mức trần); màn 9, 10 bớt 15% cho khó lên từ từ
  tranMau: 50,                                  // con thường không bao giờ quá mức này, chưa tính phần nhân 1,3 hoặc 1,6 của nhanMau trong luat.js
  rong: 1.2, rongLau: 48, rongHa: 34,           // nước ròng: mỗi màn một lần, ở đợt triều xuống cuối cùng. Quái vào ao, bơi trong ao và chạy ra đều lẹ hơn chừng này; kéo dài mấy giây; mặt nước hạ xuống mấy điểm
  va: [30, 60, 120], thuoc: 50, nam: 15, tran: 3, benhMax: 5, mien: 12,   // giá vá nứt, thủng, vỡ; một lần thuốc; tiền trừ khi nhặt đồng dính nấm; số quái cùng lúc; số cá bệnh cùng lúc; chữa xong miễn bệnh mấy giây
};
const TEN = [
  { ten: 'Nước lên', sp: 'Cổ Dài phóng qua đê ôm cá. Thòi Lòi đi theo giúp bạn.' }, { ten: 'Đàn gọng vó', sp: 'Bấm vào tâm xoáy lúc nó mới quay để chặn bớt quái.' }, { ten: 'Khiên tròn', sp: 'Cá nóc phồng lên thì bắn không thủng, chờ nó xẹp.' }, { ten: 'Trùm Thuồng Luồng', sp: 'Trùm đầu tiên. Hạ được thì cả lồng cá được thả về.' },
  { ten: 'Kẻ tháo đê', sp: 'Rái cá gỡ nan tre, tôm tích đấm đê. Nhớ vá.' }, { ten: 'Cô y tá', sp: 'Sao biển cưỡi trên lưng quái và hồi máu cho cả toán.' }, { ten: 'Đêm mực', sp: 'Mực phun làm mờ nước. Bắn tới đâu nước trong tới đó.' }, { ten: 'Trùm Bọt Biển', sp: 'Nó hắt xì làm cá cảm lạnh. Nhớ dành xu mua thuốc.' },
  { ten: 'Mùi thơm lạ', sp: 'Cà cuống rỏ tinh dầu dụ cá. Thả mồi gọi cá quay lại.' }, { ten: 'Dưa trong xoáy', sp: 'Vuốt ngang chém ống hút của Dưa Bay, chém ba nhát.' }, { ten: 'Trùm Vua Rong Biển', sp: 'Vua quấn đủ 3 con cá thì chạm gỡ rong trước rồi mới bắn.' }, { ten: 'Băng Cá Mập', sp: 'Ba anh em cá mập. Trận cuối của cửa sông!' }, { ten: 'Triều vô tận', sp: 'Quái tới không dứt. Giữ ao được bao nhiêu đợt?' },
];
/* co: máu cố định, không nhân theo màn hay đợt (các trùm: tính theo súng cấp 2 bắn 2 máu một phát, cho vừa tay phụ nữ và trẻ nhỏ); mau: máu ở màn ra lần đầu; tu: màn đó; so: bắt mấy con cá; v: tốc độ; o: ở lại mấy giây rồi về; cua: vào bằng xoáy, lỗ hay nhảy; dan: đi mấy con; ngam: khó ngắm (cho máy chơi thử); tim: hạ mấy lần thì hiền */
const CON = {
  coDai: { ten: 'Cổ Dài', mau: 12, tu: 1, so: 1, v: 250, o: 24, cua: 'nhay', ngam: .6, qua: 60, ban: 'Q06h', tim: 10 },
  ghe:   { ten: 'Ghẹ Xanh', mau: 5, tu: 1, so: 1, v: 110, o: 24, cua: 'lo', qua: 30, ban: 'E12h', tim: 15 },
  gongVo:{ ten: 'Bọ gọng vó', mau: 5, tu: 2, so: 1, v: 135, o: 24, cua: 'xoay', dan: 3, qua: 28, ban: 'E05h', tim: 10 },
  caNgua:{ ten: 'Đàn Cá Ngựa', mau: 3, tu: 2, so: 1, v: 110, o: 24, cua: 'lo', dan: 4, qua: 18, ban: 'E13h', tim: 15 },
  caNoc: { ten: 'Cá nóc', mau: 26, tu: 3, so: 2, v: 100, o: 28, cua: 'xoay', qua: 68, ban: 'E15h', tim: 10 },
  luong: { ten: 'Thuồng Luồng', mau: 92, tu: 4, co: 80, so: 4, v: 60, o: 50, cua: 'xoay', trum: 1, qua: 300, ban: 'Q11h', man: 4 },
  raiCa: { ten: 'Rái cá', mau: 18, tu: 5, so: 0, v: 160, o: 26, cua: 'lo', qua: 60, ban: 'D06h', tim: 10 },
  hau:   { ten: 'Hàu Mở Tiệm', mau: 10, tu: 5, so: 2, v: 0, o: 24, cua: 'xoay', qua: 50, ban: 'E16h', tim: 15 },
  tomTich:{ ten: 'Tôm Tích Võ Sĩ', mau: 12, tu: 5, so: 0, v: 130, o: 24, cua: 'lo', qua: 45, ban: 'E22h', tim: 15 },
  saoBien:{ ten: 'Sao biển', mau: 14, tu: 6, so: 0, v: 110, o: 28, cua: 'lo', qua: 50, ban: 'E14h', tim: 10 },
  sua:   { ten: 'Sứa Tàng Hình', mau: 8, tu: 6, so: 0, v: 45, o: 40, cua: 'xoay', qua: 50, ban: 'E21h', tim: 15 },
  muc:   { ten: 'Mực lá', mau: 20, tu: 7, so: 2, v: 130, o: 26, cua: 'xoay', qua: 65, ban: 'E11h', tim: 10 },
  duoi:  { ten: 'Cá Đuối Trùm Chăn', mau: 14, tu: 7, so: 2, v: 150, o: 24, cua: 'lo', qua: 55, ban: 'E23h', tim: 15 },
  bot:   { ten: 'Bọt Biển', mau: 81, tu: 8, co: 90, so: 3, v: 50, o: 50, cua: 'xoay', trum: 1, qua: 340, ban: 'E25h', man: 8 },
  caCuong:{ ten: 'Cà cuống', mau: 24, tu: 9, so: 2, v: 150, o: 26, cua: 'lo', qua: 70, ban: 'E10h', tim: 10 },
  oc:    { ten: 'Ốc Mượn Hồn', mau: 14, tu: 9, so: 1, v: 120, o: 26, cua: 'xoay', qua: 60, ban: 'E24h', tim: 15 },
  dua:   { ten: 'Dưa Bay', mau: 3, tu: 10, so: 3, v: 70, o: 30, cua: 'xoay', qua: 90, ban: 'Q03h', tim: 10 },
  vuaRong:{ ten: 'Vua Rong Biển', mau: 130, tu: 11, co: 100, so: 3, v: 45, o: 60, cua: 'xoay', trum: 1, qua: 400, ban: 'Q12h', man: 11 },
  bua:   { ten: 'Cá Mập Búa', mau: 80, tu: 12, co: 55, so: 2, v: 150, o: 40, cua: 'lo', trum: 1, qua: 220, ban: 'Q14h', man: 12 },
  duoiDai:{ ten: 'Cá Mập Đuôi Dài', mau: 55, tu: 12, co: 65, so: 2, v: 170, o: 40, cua: 'xoay', trum: 1, qua: 220, ban: 'Q15h', man: 12 },
  daiCa: { ten: 'Đại Ca', mau: 110, tu: 12, co: 110, so: 3, v: 80, o: 70, cua: 'xoay', trum: 1, qua: 400, ban: 'Q13h', man: 12 },
};
/* bạn mới. song: chỉ giúp được ở cửa sông. Hai mươi mốt bạn sau là quái đã hiền lại, dùng được ở cả hai cuộc chiến */
const BAN = {
  C16b: { ten: 'Thòi Lòi', chung: 'don', song: 1, sp: 'Cắm cờ chỗ sắp có xoáy, quái chậm lại' },
  Q06h: { ten: 'Cổ Dài', chung: 'danh', sp: 'Lâu lâu quắp một con quái nhỏ đem trả ra biển' },
  E15h: { ten: 'Cá nóc', chung: 'danh', sp: 'Phồng tròn như trái banh, nảy qua nảy lại đập từng con quái' },
  E11h: { ten: 'Mực lá', chung: 'danh', sp: 'Kéo lùi quái ra xa đàn cá, làm nó tiến tới chậm hơn' },
  Q12h: { ten: 'Vua Rong Biển', chung: 'danh', sp: 'Thả rong trói chân quái một lúc' },
  Q14h: { ten: 'Cá Mập Búa', chung: 'danh', sp: 'Húc con quái to nhất cho nó choáng' },
  Q15h: { ten: 'Cá Mập Đuôi Dài', chung: 'danh', sp: 'Quất đuôi đánh tan xoáy nước, xô quái ra xa' },
  Q13h: { ten: 'Đại Ca', chung: 'danh', sp: 'Mở giỏ tre che cá sắp bị bắt' },
  E12h: { ten: 'Ghẹ Xanh', chung: 'danh', sp: 'Kẹp chân một con quái, giữ lại 2 giây' },
  E22h: { ten: 'Tôm Tích', chung: 'danh', sp: 'Đấm quái liên tục' },
  E21h: { ten: 'Sứa', chung: 'danh', sp: 'Ở cửa sông thì chữa cá ngủ gật, ở ao nhà thì ru quái ngủ' },
  E23h: { ten: 'Cá Đuối', chung: 'danh', sp: 'Trùm che cho hai con cá' },
  D06h: { ten: 'Rái cá', chung: 'nhat', sp: 'Nhặt tiền bỏ gùi, tự vá vết nứt trên đê' },
  Q11h: { ten: 'Thuồng Luồng', chung: 'nhat', sp: 'Tạo xoáy ngược gom tiền về một chỗ' },
  E24h: { ten: 'Ốc Mượn Hồn', chung: 'nhat', sp: 'Giấu tiền vào vỏ, hết đợt trả lại nhiều hơn' },
  E05h: { ten: 'Bọ gọng vó', chung: 'don', sp: 'Khiêng cá sắp bị bắt qua chỗ an toàn, vớt thức ăn thừa' },
  E14h: { ten: 'Sao biển', chung: 'don', sp: 'Cứu sống cá chết đói, cứu xong phải nghỉ một lúc lâu' },
  E10h: { ten: 'Cà cuống', chung: 'don', sp: 'Rỏ tinh dầu thơm, quái mê mùi quên bắt cá' },
  Q03h: { ten: 'Dưa Bay', chung: 'don', sp: 'Dùng ống hút thả mồi xuống gần cá đói, tính tiền như bạn tự thả' },
  E25h: { ten: 'Bọt Biển', chung: 'don', sp: 'Thấm nước đục và mực, hút tiền ở gần' },
  E13h: { ten: 'Cá Ngựa', chung: 'don', sp: 'Cầm cọng rau chữa đủ thứ bệnh, chậm mà chắc. Ở ao nhà thì che cho cá con' },
  E16h: { ten: 'Hàu', chung: 'loc', sp: 'Lọc nước cho sạch, mực loang cũng mau tan' },
};
/* L: triều lên, quái ra từ xoáy nước. X: triều xuống, quái chui qua lỗ hổng */
const LICH = [
  'L coDai|X ghe ghe|L coDai|X coDai ghe ghe',
  'X ghe caNgua|L gongVo|X coDai caNgua|L gongVo coDai',
  'X ghe ghe|L caNoc|X coDai caNgua|L caNoc gongVo',
  'X coDai ghe|L gongVo caNgua|X coDai ghe ghe|L luong caNgua',
  'L caNoc|X raiCa ghe|L gongVo hau|X tomTich coDai|L caNoc hau|X raiCa tomTich ghe',
  'X ghe ghe saoBien|L caNoc sua|X raiCa saoBien|L gongVo sua|X coDai tomTich|L caNoc saoBien sua',
  'X duoi ghe|L muc|X raiCa duoi|L muc sua|X coDai tomTich saoBien|L muc caNoc',
  'X raiCa hau|L gongVo sua|X coDai duoi|L muc hau|X raiCa saoBien ghe|L bot hau sua',
  'L caNoc oc|X caCuong ghe|L muc hau|X raiCa duoi saoBien|L gongVo oc sua|X caCuong coDai tomTich',
  'X caCuong oc|L dua|X coDai duoi tomTich|L muc sua|X caCuong raiCa saoBien|L dua caNoc oc',
  'X caCuong raiCa|L dua oc|X coDai coDai duoi|L muc caNoc sua|X caCuong tomTich saoBien|L vuaRong sua oc',
  'X raiCa caCuong saoBien|L dua muc|X bua ghe|L duoiDai sua|X coDai duoi tomTich|L daiCa',
].map(s => s.split('|').map(d => { const [trieu, ...con] = d.split(' '); return { trieu, con }; }));
const SAO_SONG = [[600, 24], [650, 25], [650, 26], [750, 28], [1600, 35], [1800, 36], [1900, 38], [2000, 40], [4200, 48], [4500, 52], [4500, 58], [6500, 62], [0, 0]];
const THUONG = { 4: 5e5, 8: 1e6, 12: 2e6 };     // ngân lượng tặng khi hạ trùm lần đầu
for (const c in CON) { QUA[c] = CON[c].qua; QUAI[c] = { ten: CON[c].ten, v: CON[c].v || 60, cap: 4 }; }

/* ---------- cảnh: đổi toạ độ trên hình nền b20 (1920 x 1080) ra toạ độ ao ---------- */
const NUOC = 436, KY = (900 - MAT) / (1080 - NUOC);
const canh = W => { const k = Math.max(.74, W / 1920), x0 = W - 1920 * k; return { k, x0, X: x => x0 + x * k, Y: y => MAT + (y - NUOC) * KY }; };
const LO_Y = [585, 712, 835].map(y => MAT + (y - NUOC) * KY), XOAY_Y = 560;
const loX = g => canh(g.W).X(1590), longO = g => ({ x: canh(g.W).X(1806), y: 660 }), bien = g => canh(g.W).X(1796);
const tl = g => kep((PH(g) - TR(g)) / 1380, .55, 1.1);   // ao hẹp (iPad) thì quái bơi chậm lại cho kịp trở tay như ao rộng

/* đang nước ròng thì quái lẹ hơn bao nhiêu, bình thường là 1 */
const nuocRong = g => g.rongT > 0 ? SONG.rong : 1;
/* đợt thứ i có nước ròng không: đợt triều xuống cuối cùng của màn; triều vô tận thì cứ sáu đợt một lần. Ván lưu trước khi có nước ròng (quaMoi dưới 13) thì không có */
const laRong = (g, i) => g.quaMoi > 12 && (g.vo ? i % 6 === 3 : i === g.trieu.lastIndexOf('X'));
function datCho(g) {                                    // chỗ bám trứng ở cuống sen, bờ phải của ao
  g.le = Math.round(g.W - canh(g.W).X(1440)); const cu = g.cho || [];
  g.cho = []; for (let i = 0; i < 6; i++) { g.cho.push({ x: g.trai + 86 + Math.sin(i * 1.9) * 26, y: 385 + i * 62, ben: 0, trung: null }); g.cho.push({ x: g.trai + 168 + Math.sin(i * 1.7 + 1) * 16, y: 400 + i * 60, ben: 0, trung: null }); }
  if (cu.length === g.cho.length) { cu.forEach((c, i) => { c.x = g.cho[i].x; c.y = g.cho[i].y; if (c.trung) c.trung.x = c.x; }); g.cho = cu; }
  g.congX = -400;
}
function dung(g, r, trai) {
  g.song = r; g.trai = trai || 200; g.dai = SONG.phut[r - 1] * 60; datCho(g);
  g.m = Object.assign({}, TEN[r - 1]); if (SONG.loai[r - 1]) g.m.nv = { kieu: 'du', can: SONG.loai[r - 1] };
  if (r === VO_TAN) { g.vo = 1; g.trieu = []; g.dot = []; themDot(g); } else { g.trieu = LICH[r - 1].map(d => d.trieu); g.dot = LICH[r - 1].map(d => d.con.slice()); }
  g.mocSao = [...SAO_SONG[r - 1], .5]; g.de = [0, 0, 0]; g.long = []; g.cuuLong = 0; g.mucT = 0; g.loT = 0; g.cham15 = 1; g.nuocBien = 0; g.rongT = 0; g.rongN = 0; g.tran = 0;
  Object.assign(g.dem, { long: 0, thuoc: 0, va: 0, benh: 0, chanCua: 0, ha: {} }); return g;
}
/* triều vô tận: đợt sau đông và dữ hơn đợt trước, cứ sáu đợt có một trùm */
function themDot(g) {
  const n = g.dot.length + 1, len = n % 2, hop = Object.keys(CON).filter(c => !CON[c].trum && CON[c].tu <= 1 + n * 1.2 && (CON[c].cua === 'nhay' || (CON[c].cua === 'xoay') === !!len)), con = [];
  if (n % 6 === 0) con.push(['luong', 'bot', 'vuaRong', 'daiCa'][(n / 6 - 1) % 4]);
  const so = Math.min(3, 1 + Math.floor(n / 3) + (n > 1 ? 1 : 0)); while (con.length < so && hop.length) con.push(hop.splice(Math.floor(g.r() * hop.length), 1)[0]);
  if (con[0] === 'saoBien') con.reverse(); if (con.length < 2 && con[0] === 'saoBien') con.unshift('ghe'); g.dot.push(con); g.trieu.push(len ? 'L' : 'X');
}
const gioVo = i => 100 + i * 62;
function doRong(g, w, trai) {                           // đổi cỡ màn hình: giữ mọi thứ ở đúng chỗ tương đối trong ao, ngoài biển
  const a0 = TR(g), b0 = PH(g), c0 = canh(g.W); g.W = w; g.trai = trai; datCho(g); const a1 = TR(g), b1 = PH(g), c1 = canh(w);
  const m = x => x > b0 ? c1.X((x - c0.x0) / c0.k) : a1 + (x - a0) / (b0 - a0) * (b1 - a1);
  for (const o of [...g.ca, ...g.cam, ...g.bot, ...g.ban, ...g.hop, ...g.quai]) { if (o.x !== undefined && o.y !== -999) o.x = m(o.x); for (const k of ['dx', 'xx', 'xg', 'raX']) if (o[k] && !(k === 'dx' && o.tt)) o[k] = m(o[k]); if (o.tt) o.dich = null; for (const t of o.dan || []) t.x = m(t.x); }
  if (g.bao && g.bao.xx) g.bao.xx = g.bao.xx.map(x => x && m(x));
}

const conBan = (g, m) => g.ban.some(b => b.loai === m);
const mauSong = (g, c) => {
  const q = CON[c], r = g.song - 1, cong = r => 2 * Math.floor((r - 1) / 2); if (c === 'dua') return 3; const n = nhanMau(g); if (q.co) return Math.round(n * q.co * (g.vo ? 1 + .04 * Math.max(0, g.luot - 6) : 1));
  return Math.max(1, Math.round(n * SONG.giam[r] * Math.min(SONG.tranMau + (g.vo ? Math.max(0, g.luot - 12) * 2 : 0), Math.round((q.mau + cong(g.vo ? q.tu : g.song) - cong(q.tu)) * SONG.nang[r]) + SONG.dot[r] * Math.max(0, g.luot - 1))));
};
const conQuai = g => new Set(g.quai.filter(k => k.tt !== 'di' && k.loai !== 'saoBien').map(k => k.nhom)).size;
const choXoay = g => TR(g) + 150 + g.r() * Math.max(60, PH(g) - TR(g) - 300);
function goi(g, c, tre, them) {
  const q = CON[c], nhom = g.id++, o = them || {}, xx = q.cua === 'xoay' ? o.xx || choXoay(g) : 0;
  for (let i = 0; i < (q.dan || 1); i++) {
    const mau = Math.max(1, Math.round(mauSong(g, c) * (o.nua ? .5 : 1)));
    g.quai.push({ id: g.id++, song: 1, loai: c, nhom, thu: i, cua: q.cua, xx, x: 0, y: -999, vx: 0, vy: 0, huong: -1, mau, max: mau, tt: 'cho', cho: tre + i * .5, t: 0, an: 0, bung: [], lac: 0, nghi: .6, dau: 0, cham: 0, metT: 0, hut: 0, chuKy: 0, te: 0, moc: mau * 2 / 3, tui: 0, dem: 0, ph: 0 });
  }
  if (c === 'duoiDai') { const k = g.quai[g.quai.length - 1], a = TR(g) + 150, b = PH(g) - 150; k.xg = xx > (a + b) / 2 ? a + (xx - a) * .35 : b - (b - xx) * .35; }   // xoáy giả ở chỗ khác
}
/* ---------- cửa vào: xoáy hoặc lỗ hổng, người chơi chặn được ---------- */
function moCua(g, k) {
  const cham = 1 / g.cham15; k.tt = 'cua'; k.choang = 0; k.huc = 0;
  if (k.thu > 0) { k.cuaT = k.cuaD = 0; const d = g.quai.find(o => o.nhom === k.nhom && !o.thu); k.lo = d ? d.lo : 1; return; }
  if (k.cua === 'nhay') { k.cuaT = 1.6 * cham; k.lo = 1; k.xx = NG(g, .62 + .2 * g.r()); bao(g, 'sNhay', { x: k.xx }); }
  else if (k.cua === 'xoay') { k.cuaT = 2.2 * cham; bao(g, 'sXoay', { x: k.xx, y: XOAY_Y, gia: k.xg }); }
  else { const san = g.de.map((d, i) => d >= 2 ? i : -1).filter(i => i >= 0); k.lo = san.length ? san[0] : k.loai === 'ghe' || k.loai === 'duoi' ? 2 : Math.floor(g.r() * 3); k.cuaT = g.de[k.lo] >= 2 ? .6 : 3 * cham; if (g.de[k.lo] < 1) { g.de[k.lo] = 1; bao(g, 'sHuc', { x: loX(g), y: LO_Y[k.lo], muc: 1 }); } k.huc = 1; }
  k.cuaD = k.cuaT;
}
/* bấm tâm xoáy lúc mới quay: quái ra bị choáng, đàn gọng vó chỉ còn một con */
function chamXoay(g, x, y) {
  const o = (px, r) => x === undefined || Math.hypot(px - x, XOAY_Y - y) < r;
  const k = g.quai.find(q => q.tt === 'cua' && q.cua === 'xoay' && !q.thu && !q.choang && q.cuaT > 0 && o(q.xx, 140));
  if (!k) { if (x !== undefined && g.quai.some(q => q.tt === 'cua' && q.xg && o(q.xg, 130))) { bao(g, 'sGia', { x, y }); return true; } return false; }
  k.choang = 2; g.dem.chanCua++; if (k.loai === 'gongVo') g.quai = g.quai.filter(q => q.nhom !== k.nhom || q === k); bao(g, 'sChan', { x: k.xx, y: XOAY_Y }); return true;
}
/* vá đê: nứt 30, thủng 60, vỡ 120. Vá kịp lúc đang húc thì con đó phải đi tìm chỗ khác */
function vaDe(g, i, khong) {
  if (!g.de[i]) return false; const p = khong ? 0 : SONG.va[g.de[i] - 1]; if (g.tien < p) { bao(g, 'het'); return false; }
  g.tien -= p; g.de[i] = 0; g.dem.va++; bao(g, 'sVa', { x: loX(g), y: LO_Y[i], i });
  for (const k of g.quai) if (k.tt === 'cua' && k.cua === 'lo' && k.lo === i && !k.thu) { k.tt = 'cho'; k.cho = 5; g.dem.chanCua++; }
  return true;
}
/* ---------- lồng tre ngoài biển ---------- */
function thaLong(g, n, tu) { let so = 0; while (n-- > 0 && g.long.length) { const f = g.long.shift(); f.x = PH(g) - 90 - so % 4 * 50; f.y = MAT + 70 + so % 5 * 40; f.vx = -160; f.vy = 80; f.so = 2; f.benh = 0; f.toi = null; f.doi = Math.min(f.doi, 60); g.ca.push(f); g.dem.cuu++; so++; } if (so) bao(g, 'sCuu', { so, x: PH(g) - 90, y: MAT + 110, tu }); return so; }
const cuuLong = g => { if (!g.cuuLong || !g.long.length) return false; g.cuuLong--; thaLong(g, 1); return true; };
/* ---------- bệnh ----------
   ngu (ngủ gật): không đẻ tiền; hat (hắt hơi): tiền ít đi 20%; dom (nổi đốm, là nấm): đồng tiền đẻ ra nhìn như thường nhưng bấm thu thì bị trừ SONG.nam xu */
const tienBenh = f => f.benh === 'ngu' ? 0 : f.benh === 'hat' ? .8 : 1;
function layBenh(g, f, b) { if (!f || f.benh || f.mien > 0 || g.ca.filter(o => o.benh).length >= SONG.benhMax) return; f.benh = b; f.benhT = 0; g.dem.benh++; bao(g, 'sBenh', { x: f.x, y: f.y, b }); }
const layQuanh = (g, x, y, xa, b, n) => g.ca.filter(f => kc(f, { x, y }) < xa).slice(0, n || 9).forEach(f => layBenh(g, f, b));
function chuaBenh(g, f) { if (!f.benh) return false; if (g.tien < SONG.thuoc) { bao(g, 'het'); return false; } const b = f.benh; g.tien -= SONG.thuoc; f.benh = 0; f.mien = SONG.mien; g.dem.thuoc++; bao(g, 'sThuoc', { x: f.x, y: f.y, b }); return true; }
function thuNam(g, b) { const tru = Math.min(g.tien, SONG.nam); g.tien -= tru; g.dem.truNam = (g.dem.truNam || 0) + 1; g.bot.splice(g.bot.indexOf(b), 1); bao(g, 'sNam', { x: b.x, y: b.y, gia: tru }); }

/* ---------- bắt cá, tha về lồng, bị hạ ---------- */
function batCa(g, k, f) {
  if (doBan(g, k, f)) { k.nghi = 2; k.dem = Math.max(k.dem, k.t + 3); return; }
  g.ca.splice(g.ca.indexOf(f), 1); f.toi = null; k.bung.push({ ca: f, t: 9999 }); k.an++; k.nghi = 2.2; bao(g, 'nuot', { x: f.x, y: f.y, id: k.id, song: 1 });
}
function raLong(g, k) { const so = k.bung.length; for (const m of k.bung) { m.ca.toi = null; g.long.push(m.ca); g.dem.long++; g.dem.mat++; } k.bung = []; k.tt = 'di'; g.quai.splice(g.quai.indexOf(k), 1); bao(g, 'sVe', { so, x: k.x, y: k.y, ma: k.loai, tui: k.tui }); }
function ha(g, k) {
  if (k.tt === 'di') return; k.tt = 'di'; g.dem.duoi++; g.dem.duoiLuot++; if (k.tui) roiTien(g, k.x, k.y - 40, k.tui); roiQua(g, k); for (const m of k.bung) nhaCa(g, k, m); k.bung = [];
  g.quai.splice(g.quai.indexOf(k), 1); bao(g, 'duoi', { ma: k.loai, x: k.x, y: k.y }); if (!g.quai.some(q => q.nhom === k.nhom)) { g.dem.ha[k.loai] = (g.dem.ha[k.loai] || 0) + 1; bao(g, 'sHa', { con: k.loai, x: k.x, y: k.y, huong: k.huong }); }
  if (CON[k.loai].trum) { const con = g.quai.some(q => CON[q.loai].trum); if (!con && (g.goiBang || k.loai !== 'bua' && k.loai !== 'duoiDai')) thaLong(g, 99, 1); }
}
/* sửa sức bắn theo chiêu của từng con; trả về 0 là không ăn thua */
function trung(g, k, st, x, y) {
  if (k.tt === 'cho' || k.tt === 'cua') return 0;
  if (k.tt === 'giau') { k.tt = 'san'; k.hien = 5; k.t = Math.max(k.t, 1); if (k.loai === 'oc') roiTien(g, k.x, k.y - 30, 45); bao(g, 'sHien', { x: k.x, y: k.y, ma: k.loai }); return 0; }
  if (g.mucT > 0) g.mucT = Math.max(0, g.mucT - (k.loai === 'muc' ? 1 : .3));
  if (k.loai === 'ghe' && !k.lat) { k.lat = 1; k.te = 1.6; }
  if (k.loai === 'caNoc' && k.ph > 0) { bao(g, 'sDoi', { x, y }); return 0; }
  if (k.loai === 'dua') { bao(g, 'sDoi', { x, y, dua: 1 }); return 0; }
  if (k.loai === 'vuaRong' && k.bung.length >= 3) { goRong(g, k); return 0; }
  if (k.loai === 'bua' && k.ket > 0) st *= 2;
  if (k.loai === 'muc' && k.phong > 0) k.truocPhun = (k.truocPhun || 0) + st;
  if (k.loai === 'caNoc' && k.mau - st <= k.moc && k.moc > 1) { k.mau = Math.min(k.mau, k.moc); k.moc -= k.max / 3; k.ph = 3; k.xep = 1; bao(g, 'sPhong', { x: k.x, y: k.y }); return 0; }
  if (k.loai === 'daiCa' && !g.goiBang && k.mau - st < k.max / 2) { g.goiBang = 1; bao(g, 'sGoiBang', { x: k.x, y: k.y }); goi(g, 'bua', 1, { nua: 1 }); goi(g, 'duoiDai', 3, { nua: 1 }); }
  return st;
}
const catOng = (g, k) => { k.mau--; k.catT = g.t; if (k.bung.length) nhaCa(g, k, k.bung.shift()); bao(g, 'sCat', { x: k.x, y: ongY(k)[1] - 60, con: k.mau }); if (k.mau <= 0) ha(g, k); };
const goRong = (g, k) => { if (k.bung.length) { nhaCa(g, k, k.bung.shift()); k.goT = g.t; bao(g, 'sGo', { x: k.x, y: k.y }); } };
const ongY = k => [k.y + 62, k.y + 262];                // ống hút của Dưa Bay: từ đâu tới đâu
/* vuốt ngang qua ống hút thì chém đứt một nhát */
function vuot(g, x0, y0, x1, y1) {
  for (const k of g.quai) if (k.loai === 'dua' && k.tt === 'san' && g.t - (k.catT || -9) > .4) {
    const [a, b] = ongY(k), y = x1 === x0 ? y1 : y0 + (y1 - y0) * kep((k.x - x0) / (x1 - x0), 0, 1); if ((x0 - k.x) * (x1 - k.x) <= 0 && Math.abs(x1 - x0) > 4 && y > a - 20 && y < b + 30) { catOng(g, k); return true; } }
  return false;
}
/* tay chạm: trả về true là đã có việc, khỏi thả mồi. Gọi trước khi bắn quái */
function cham(g, x, y) {
  const l = longO(g); if (Math.hypot(x - l.x, y - l.y) < 105) { if (!cuuLong(g) && g.long.length) bao(g, 'sLongDoi', { het: g.trieu[g.luot - 1] === 'X' }); return true; }
  if (x > PH(g) + 8) { let i = -1, d = 66; LO_Y.forEach((ly, j) => { const e = Math.abs(y - ly) * (j === 2 && y > ly ? .7 : 1); if (g.de[j] && e < d) { d = e; i = j; } }); const q = L.timQuai(g, x, y); if (q && Math.hypot(q.x - x, q.y - y) < Math.hypot(loX(g) - x, d)) return false; if (i >= 0 && Math.abs(x - loX(g)) < 100) vaDe(g, i); return true; }
  return chamXoay(g, x, y);
}
/* gọi sau khi bắn quái không trúng con nào: chạm cá bệnh thì chữa */
function chamCa(g, x, y, r) {
  const f = g.ca.filter(f => f.benh && Math.min(kc(f, { x, y }), Math.hypot(f.x - x, f.y - 74 - y)) < (r || 70)).sort((a, b) => kc(a, { x, y }) - kc(b, { x, y }))[0]; if (!f) return false; chuaBenh(g, f); return true;
}

/* ---------- từng nhịp ---------- */
function buoc(g, dt) {
  g.cham15 = conBan(g, 'C16b') ? .85 : 1;
  for (const f of g.ca) { f.mien = Math.max(0, (f.mien || 0) - dt); if (f.benh) { f.benhT += dt; if (f.benhT > 5 && f.benh !== 'ngu') { f.benhT = 0; const o = g.ca.find(o => o !== f && !o.benh && kc(o, f) < 110); if (o && g.r() < .5) layBenh(g, o, f.benh); } } }
  g.mucT = Math.max(0, g.mucT - dt * (conBan(g, 'E25h') ? 2 : 1));
  const trieu = g.luot ? g.trieu[g.luot - 1] : 'L', cao = g.rongT > 0 ? -1 : g.tran ? (g.vo && trieu === 'X' ? 0 : 1) : g.luot ? (trieu === 'L' ? 1 : -1) : 0; g.nuocBien += kep(cao - g.nuocBien, -.35 * dt, .35 * dt);
  if (g.rongT > 0 && g.rongT <= dt) { g.tran = 1; bao(g, 'sTran', { x: PH(g), y: MAT }); }   // hết nước ròng: đê đã sụt thấp nên biển dâng lại thì tràn qua đê vào ao, để vậy tới hết màn. Chỉ là cảnh, không đổi luật
  g.rongT = Math.max(0, (g.rongT || 0) - dt); g.rongN = kep((g.rongN || 0) + (g.rongT > 0 ? .3 : -.3) * dt, 0, 1);
  if (g.rongN > 0) { const cao = MAT + 56 + SONG.rongHa * g.rongN; for (const o of [...g.ca, ...g.quai]) if (o.y > MAT && o.y < cao && !o.leo && o.loai !== 'dua') o.y = Math.min(cao, o.y + 40 * dt); }   // nước cạn thì cá bơi thấp xuống theo
  if (g.bao) { g.bao.t -= dt; if (g.bao.t <= 0) { const b = g.bao; g.bao = null; b.loai.forEach((c, i) => goi(g, c, i * 5, { xx: b.xx[i] })); } }
  else if (g.luot < g.dot.length && g.t >= gioLuot(g, g.luot)) { const loai = g.dot[g.luot]; if (g.trieu[g.luot] === 'X') g.cuuLong = 1; const rong = laRong(g, g.luot); if (rong) g.rongT = SONG.rongLau; g.luot++; g.bao = { loai, rong, t: 4, xx: loai.map(c => CON[c].cua === 'xoay' ? choXoay(g) : 0) }; bao(g, 'baoKhach', { luot: g.luot, trieu: g.trieu[g.luot - 1], rong }); if (g.vo) themDot(g); }
  // lỗ để hở lâu thì ghẹ mò vào thêm
  if (g.t < g.dai - 20 && g.de.some(d => d >= 2)) { if ((g.loT += dt) > 26) { g.loT = 0; if (conQuai(g) < SONG.tran && g.luot > 0) goi(g, 'ghe', 0); } } else g.loT = 0;
  for (const k of g.quai.slice()) if (g.quai.includes(k)) buocCon(g, k, dt);
}
function buocCon(g, k, dt) {
  const q = CON[k.loai], T = tl(g), le = nuocRong(g), cham = g.cham15 * T * le * (k.tre > 0 ? .75 : 1); if (k.tre > 0) k.tre -= dt;
  if (k.tt === 'cho') { if ((k.cho -= dt) <= 0) { if (!k.thu && k.loai !== 'saoBien' && conQuai(g) > SONG.tran && !g.goiBang && g.quai.some(o => o.tt === 'san')) k.cho = 1; else moCua(g, k); } return; }
  if (k.tt === 'cua') {
    k.cuaT -= dt * le; if (k.cua === 'lo' && !k.thu && k.cuaD > 1) { const n = k.cuaT < k.cuaD / 3 ? 2 : 1; if (n > k.huc) { k.huc = n; bao(g, 'sHuc', { x: loX(g), y: LO_Y[k.lo], muc: 1 }); } }
    if (k.cuaT > 0) return;
    if (k.cua === 'lo' && !k.thu) { const cu = g.de[k.lo]; g.de[k.lo] = Math.max(cu, k.loai === 'bua' ? 3 : 2); if (g.de[k.lo] > cu) bao(g, 'sHuc', { x: loX(g), y: LO_Y[k.lo], muc: g.de[k.lo] }); }
    if (k.cua === 'xoay') { k.x = kep(k.xx + k.thu * 60, TR(g) + 70, PH(g) - 40); k.y = XOAY_Y; } else if (k.cua === 'nhay') { k.x = k.xx; k.y = MAT + 80; k.vx = -200; k.vy = 120; } else { k.x = PH(g) - 20; k.y = LO_Y[k.lo || 0]; k.vx = -120; }
    k.huong = -1; k.tt = k.loai === 'sua' || k.loai === 'oc' || k.loai === 'duoi' ? 'giau' : 'san'; k.te = k.choang; k.t = 0; if (k.loai === 'bua') k.ket = 4; if (k.loai === 'duoi') k.x = NG(g, .3 + .5 * g.r());
    if (k.loai !== 'sua') bao(g, 'sVao', { ma: k.loai, x: k.x, y: k.y, giau: k.tt === 'giau', thu: k.thu }); return;
  }
  k.t += dt; k.dau = Math.max(0, k.dau - dt); k.nghi -= dt; if (k.ph > 0) { k.ph -= dt; if (k.ph <= 0) { k.xepT = 1.6; layQuanh(g, k.x, k.y, 260, 'hat', 2); bao(g, 'sXi', { x: k.x, y: k.y }); } } if (k.xepT > 0) k.xepT -= dt; if (k.hatT > 0) k.hatT -= dt;
  if (k.ket > 0) { k.ket -= dt; return; }
  if (k.te > 0) { k.te = Math.max(0, k.te - dt); k.vx = k.vy = 0; return; }
  const phai = PH(g) - 10, toi = (x, y, v) => { const d = Math.hypot(x - k.x, y - k.y) || 1, m = Math.min(1, d / 40) * v * cham * (k.dau > 0 ? .5 : 1), a = 1 - Math.exp(-3 * dt); k.vx += ((x - k.x) / d * m - k.vx) * a; k.vy += ((y - k.y) / d * m - k.vy) * a; k.x = kep(k.x + k.vx * dt, TR(g) + 60, phai); k.y = kep(k.y + k.vy * dt, MAT + 30, 745); if (Math.abs(k.vx) > 12) k.huong = k.vx > 0 ? 1 : -1; return d; };
  const gan = () => { const nh = g.quai.filter(o => o !== k).map(o => o.nham), f = g.ca.slice().sort((a, b) => nh.includes(a.id) - nh.includes(b.id) || kc(a, k) - kc(b, k))[0]; k.nham = f && f.id; return f; };
  const dao = (v, y) => { if (!k.dich || Math.abs(k.dich - k.x) < 40) k.dich = TR(g) + 130 + g.r() * Math.max(60, phai - TR(g) - 260); toi(k.dich, y || 560 + 60 * Math.sin(k.t * 2), v || 80); };
  const giat = (moi, max) => { if (k.t > k.dem) { k.dem = k.t + moi; const f = gan(); if (f && k.bung.length < max && g.ca.length > 1) { batCa(g, k, f); k.vung = .5; } } }; if (k.vung > 0) k.vung -= dt;
  const keo = (xa, v) => { for (const f of g.ca) { const d = kc(f, k); if (d < xa && d > 70) { f.x += (k.x - f.x) / d * v * dt; f.y += (k.y - f.y) / d * v * dt; } } };
  if (k.ve) return raVe(g, k, dt, toi, dao);
  if (k.t > q.o) {                                     // hết giờ của nó: ôm thêm cho đủ hai con (con nhỏ thì một) rồi về
    const du = Math.min(2, q.so); while (k.bung.length < du && g.ca.length > 1) { const n = k.bung.length; batCa(g, k, g.ca[Math.floor(g.r() * g.ca.length)]); if (k.bung.length === n) break; } k.tt = 'san'; k.hien = 99; k.ve = 1; return;
  }
  switch (k.loai) {
    case 'luong': toi(NG(g, .45), 520, q.v); giat(4.5, q.so); keo(360 * T, 34); for (const b of g.bot) { const d = kc(b, k); if (d < 420 && d > 60) { b.x += (k.x - b.x) / d * 55 * dt; b.y += (k.y - b.y) / d * 55 * dt; } } break;
    case 'bot': toi(NG(g, .5), 560, q.v); giat(5, q.so); if ((k.chuKy += dt) > 10) { k.chuKy = 0; k.hatT = 1; layQuanh(g, k.x, k.y, 420, 'hat', 3); bao(g, 'sHat', { x: k.x, y: k.y }); } break;
    case 'vuaRong': toi(NG(g, .5), 560, q.v); if ((k.chuKy += dt) > 9) { k.chuKy = 0; for (let i = 0; i < 3 && k.bung.length < 3 && g.ca.length > 1; i++) batCa(g, k, gan()); layQuanh(g, k.x, k.y, 260, 'dom', 1); bao(g, 'sRong', { x: k.x, y: k.y }); } break;
    case 'daiCa': toi(NG(g, .5), 520, q.v); giat(5, q.so); k.hut9 = k.dem - k.t < 1.6 && k.bung.length < q.so ? 1 : 0; if (k.hut9) keo(420 * T, 60); break;
    case 'hau': k.y = 742; k.vx = k.vy = 0; giat(9, q.so); break;
    case 'dua': toi(NG(g, .5), MAT + 60, q.v); giat(5, q.so); break;
    case 'raiCa': case 'tomTich': {                    // phá đê, rái cá còn vớt tiền
      if (k.loai === 'raiCa' && g.bot.length) { const b = g.bot.reduce((a, b) => kc(a, k) < kc(b, k) ? a : b); if (toi(b.x, b.y, q.v) < 70) { k.tui += b.gia; g.bot.splice(g.bot.indexOf(b), 1); bao(g, 'sVot', { x: b.x, y: b.y }); } } else { toi(phai, LO_Y[1], q.v); if (k.x > phai - 60) k.huong = 1; }
      if ((k.chuKy += dt) > 6) { k.chuKy = 0; k.vung = .6; const i = g.de.indexOf(Math.min(...g.de)); g.de[i] = Math.min(3, g.de[i] + 1); bao(g, 'sHuc', { x: loX(g), y: LO_Y[i], muc: g.de[i], dam: 1 }); } break; }
    case 'saoBien': {                                  // cưỡi trên con khác, hồi máu cho cả toán
      const c = g.quai.find(o => o !== k && o.tt === 'san' && o.loai !== 'saoBien'); if (c) { k.x += (c.x - k.x) * Math.min(1, dt * 8); k.y += (c.y - 66 - k.y) * Math.min(1, dt * 8); k.cho_ = c.id; } else { k.cho_ = 0; dao(); }
      let b = 0; for (const o of g.quai) if (o.tt === 'san' && o.loai !== 'dua' && o.mau < o.max) { o.mau = Math.min(o.max, o.mau + o.max * .03 * dt); b = 1; } k.bom = b; break; }
    case 'sua': toi(NG(g, .5 + .38 * Math.sin(k.t * .25 + k.id)), 520 + 70 * Math.sin(k.t * .4 + k.id), q.v); if (k.tt === 'san' && (k.hien -= dt) <= 0) { k.tt = 'giau'; bao(g, 'sBien', { x: k.x, y: k.y }); } if ((k.chuKy += dt) > 4) { k.chuKy = 0; layQuanh(g, k.x, k.y, 230, 'ngu', 1); } break;
    default: {
      if (k.loai === 'oc' && k.tt === 'giau') { k.y = Math.max(MAT + 90, k.y - 14 * dt); if (k.t < 7) return; k.tt = 'san'; bao(g, 'sHien', { x: k.x, y: k.y, ma: 'oc' }); }
      if (k.loai === 'duoi' && k.tt === 'giau') { k.y = 730; if (k.t < 4) return; k.tt = 'san'; layQuanh(g, k.x, k.y, 300, 'dom', 2); bao(g, 'sBun', { x: k.x, y: k.y }); }
      if (k.loai === 'muc' && !k.phun) { if (k.t > 2.5) { k.phong = 1; k.vx = k.vy = 0; if (k.t > 4.2) { k.phong = 0; k.phun = 1; k.phunT = 1; const mo = (k.truocPhun || 0) < k.max * .2; bao(g, 'sMuc', { x: k.x, y: k.y, mo }); if (mo) { g.mucT = 9; for (let i = 0; i < 2; i++) if (conQuai(g) < SONG.tran) goi(g, 'ghe', 0); } } return; } } if (k.phunT > 0) k.phunT -= dt;
      if (k.loai === 'caCuong') { const f = gan(); if (f && kc(f, k) < 420) { f.x += Math.sign(k.x - f.x) * 45 * dt; f.y += Math.sign(k.y - f.y) * 45 * dt; } }
      const can = k.loai === 'caNgua' ? (k.thu < 2 ? 1 : 0) : q.so;
      if (k.bung.length >= can && (can || k.t > 8)) { k.ve = 1; return; }
      const f = k.nghi <= 0 && can ? gan() : null; if (f) { if (toi(f.x, f.y, q.v * 1.15) < 58 && g.ca.length > 1) batCa(g, k, f); } else dao(k.loai === 'coDai' ? 200 : 80);
    }
  }
}
/* ôm cá về cửa; tới nơi thì cá vào lồng tre. Vào bằng xoáy thì về bằng xoáy, chui lỗ thì về lỗ (lỗ đã vá thì phải khoét lại), gọng vó leo vách đê, Cổ Dài ngồi lấy đà rồi nhảy */
function raVe(g, k, dt, toi, dao) {
  const le = nuocRong(g); k.veT = (k.veT || 0) + dt * le;
  if (k.loai === 'coDai') { if (k.veT < 5) dao(200); else if (!k.ngoi) { k.ngoi = 1; k.huong = 1; k.vx = k.vy = 0; bao(g, 'sLayDa', { x: k.x, y: k.y }); } if (k.veT > 6.4) raLong(g, k); return; }
  if (k.loai === 'gongVo') {
    if (!k.leo) { if (toi(PH(g), 620, 70) < 34 || k.x > PH(g) - 30) { k.leo = .01; k.y0 = k.y; } return; }
    k.leo += dt * le * g.cham15 * (k.dau > 0 ? .5 : 1); k.x = PH(g) - 14; const p = k.leo / 3.2; k.y = k.y0 + (MAT + 24 - k.y0) * p + 22 * Math.sin(k.leo * 5); if (p >= 1) raLong(g, k); return;   // leo hai bước tụt một bước
  }
  if (k.cua === 'xoay') { if (!k.raX) { const a = TR(g) + 130, b = PH(g) - 130; k.raX = Math.abs(a - k.x) > Math.abs(b - k.x) ? a : b; } if (toi(k.raX, XOAY_Y, 125) < 46) raLong(g, k); return; }
  if (g.de[k.lo] < 2) { const i = g.de.findIndex(d => d >= 2); if (i >= 0) k.lo = i; }
  if (toi(PH(g), LO_Y[k.lo || 0], 125) < 34 || k.x > PH(g) - 24 && Math.abs(k.y - LO_Y[k.lo || 0]) < 26) { if (g.de[k.lo] >= 2) raLong(g, k); else if ((k.khoet = (k.khoet || 0) + dt) > 3) { g.de[k.lo] = 2; bao(g, 'sHuc', { x: loX(g), y: LO_Y[k.lo], muc: 2 }); } }
}

/* ---------- bạn đồng hành mới ---------- */
const dinh = (g, k, s, tre) => { if (k.loai === 'dua' || k.loai === 'Q02' && k.tt === 'met') return; k.te = Math.max(k.te || 0, s); k.lao = k.da = 0; if (tre) k.tre = tre; };
/* có bạn che thì con cá không bị bắt. Quái ao nhà cũng gọi hàm này */
const NGHI_CUU = 240;                           // sao biển cứu sống một con rồi nghỉ 4 phút
function cuuSong(g, f) {                        // cá vừa chết đói: sao biển tới cứu, cá sống lại và bớt đói
  const b = g.ban.find(o => o.loai === 'E14h' && !(o.cuu > 0)); if (!b) return false;
  b.cuu = NGHI_CUU; b.lam = 1.4; b.x = kep(f.x, TR(g) + 60, PH(g) - 60); b.y = kep(f.y + 50, MAT + 60, DAY - 30);
  f.doi = 5; f.keu = 0; f.benh = 0; f.mien = SONG.mien; bao(g, 'sSong', { x: f.x, y: f.y }); return true;
}
/* con bệnh để chữa: hai bạn cùng chữa thì mỗi bạn lo một con */
const canChua = (g, b) => { const f = b.cho <= 0 && g.ca.find(o => o.benh && !g.ban.some(q => q !== b && q.cb === o.id)); b.cb = f ? f.id : 0; return f; };
function doBan(g, k, f) {
  for (const b of g.ban) {
    if (b.loai === 'E13h' && (f.co > 1 || g.song)) continue; const c = { Q13h: 40, E23h: 55, E13h: 18, E05h: 32 }[b.loai]; if (!c || b.cho > 0 && !(b.loai === 'E23h' && b.them)) continue;
    if (b.loai === 'E23h') { b.them = b.cho > 0 ? 0 : 1; if (b.cho <= 0) b.cho = c; } else b.cho = c;
    b.lam = 1.2; b.x = kep(f.x, TR(g) + 60, PH(g) - 60); b.y = f.y; f.so = 3; f.neo = 0; if (b.loai === 'E05h') b.khieng = { id: f.id, t: 1.4, x: k.x < NG(g, .5) ? PH(g) - 110 : TR(g) + 110 }; bao(g, 'sChe', { x: f.x, y: f.y }); return true;
  }
  return false;
}
const NEN = { E05h: 1, E14h: 1, E16h: 1, E12h: 1, E22h: 1, E24h: 1, C16b: 1 };   // các bạn đi dưới đáy
function buocBan(g, b, dt) {
  const ds = denGan(g, b), k = ds[0], luon = (v, y) => di(b, NG(g, .5 + .34 * Math.sin(g.t * .11 + b.id)), NEN[b.loai] ? DAY - 6 : (y || 520) + 70 * Math.sin(g.t * .19 + b.id), v || 80, dt), toi = (o, v, xa) => { di(b, o.x, kep(o.y, MAT + 40, DAY - 6), v, dt); return kc(b, o) < (xa || 90); };
  const nhan = (gio, viec) => { b.cho = gio; b.lam = .6; if (viec) viec(); };
  switch (b.loai) {
    case 'C16b': { const c = g.song && (g.bao && g.bao.xx.find(x => x) || (g.quai.find(q => q.cua === 'xoay' && !q.thu && (q.tt === 'cho' || q.tt === 'cua')) || {}).xx); if (c) { di(b, c - 60, DAY - 6, 330, dt); if (Math.abs(b.x - c + 60) < 8) { b.lam = .3; b.huong = 1; } } else luon(70); break; }
    case 'Q06h': { const n = ds.filter(q => !(CON[q.loai] && CON[q.loai].trum) && q.loai !== 'Q02' && q.loai !== 'R01' && q.loai !== 'dua').sort((p, q) => p.mau - q.mau)[0]; if (n && b.cho <= 0) { if (toi(n, 420)) nhan(38, () => { bao(g, 'huc', { x: n.x, y: n.y }); danh(g, n, 40, b.x, n.y); }); } else luon(120); break; }
    case 'E11h': {                                       // mực: túm con quái gần cá nhất, kéo nó lùi về hướng ngược với đàn cá rồi buông, lúc đó nó tiến tới chậm hơn 25%
      const xa = q => Math.min(9999, ...g.ca.map(f => kc(f, q))), m = b.keo, q = m && ds.find(o => o.id === m.id);
      if (q && (m.t -= dt) > 0) { const f = g.ca.slice().sort((c, d) => kc(c, q) - kc(d, q))[0], h = f ? Math.sign(q.x - f.x) || 1 : m.h; q.tre = 5; q.nghi = Math.max(q.nghi, .4); q.x = kep(q.x + h * 95 * dt, TR(g) + 50, PH(g) - 40); q.vx = Math.max(-30, Math.min(30, q.vx)); b.x = kep(q.x + h * 95, TR(g) + 40, PH(g) - 20); b.y += (q.y - b.y) * Math.min(1, 8 * dt); b.huong = -h; b.lam = .2; break; }
      b.keo = null; const n = ds.filter(o => o.loai !== 'dua').sort((c, d) => xa(c) - xa(d))[0];
      if (n && b.cho <= 0) { if (toi(n, 420, 120)) nhan(10, () => { b.keo = { id: n.id, t: 3.5, h: 1 }; bao(g, 'sBanMuc', { x: n.x, y: n.y }); }); } else luon(90); break; }
    case 'Q12h': if (k && b.cho <= 0) { const n = ds.slice().sort((p, q) => q.mau - p.mau)[0]; nhan(16, () => { dinh(g, n, 3); bao(g, 'sTroi', { x: n.x, y: n.y }); }); } else luon(50, 600); break;
    case 'Q14h': { const n = ds.slice().sort((p, q) => q.max - p.max)[0]; if (n && b.cho <= 0) { if (toi(n, 380, 100)) nhan(12, () => { dinh(g, n, 1.8); bao(g, 'huc', { x: n.x, y: n.y }); danh(g, n, sucBan(g, 10, 12), b.x, n.y); }); } else luon(90); break; }
    case 'Q15h': { const x = g.song && g.quai.find(q => q.tt === 'cua' && q.cua === 'xoay' && !q.thu && q.cuaT < 1.5); if (x && b.cho <= 0) nhan(38, () => { x.tt = 'cho'; x.cho = 6; b.x = x.xx; b.y = XOAY_Y; bao(g, 'sChan', { x: x.xx, y: XOAY_Y }); }); else if (k && b.cho <= 14 && ds.length > 1) nhan(38, () => { for (const q of ds) { q.vx += (q.x > b.x ? 1 : -1) * 420; dinh(g, q, 1); danh(g, q, sucBan(g, 5, 5), b.x, q.y, 1); } bao(g, 'huc', { x: b.x, y: b.y }); }); else luon(110); break; }
    case 'E12h': if (k && b.cho <= 0) { if (toi(k, 300)) nhan(9, () => { dinh(g, k, 2); bao(g, 'cap', { x: k.x, y: k.y }); danh(g, k, sucBan(g, 3, 3), b.x, k.y, 1); }); } else luon(60); break;
    case 'E22h': if (k) { if (b.cho <= 0) { if (toi(k, 420)) nhan(1.4, () => { bao(g, 'cap', { x: k.x, y: k.y }); danh(g, k, sucBan(g, 3, 3), b.x, k.y); }); } else di(b, kep(k.x + (b.x > k.x ? 170 : -170), TR(g) + 60, PH(g) - 60), k.y + 50, 240, dt); } else luon(70); break;
    case 'E21h': if (g.song) { const f = b.cho <= 0 && g.ca.find(o => o.benh === 'ngu'); if (f) { if (toi(f, 280, 90)) nhan(3, () => { f.benh = 0; f.mien = SONG.mien; bao(g, 'sThuoc', { x: f.x, y: f.y, b: 'ngu' }); }); } else luon(45); } else if (k && b.cho <= 0) { if (toi(k, 170, 150)) nhan(13, () => { dinh(g, k, 2.6); bao(g, 'sTroi', { x: k.x, y: k.y, ngu: 1 }); }); } else luon(45); break;
    case 'E15h': {                                       // cá nóc phồng tròn như trái banh, nảy từ con quái này sang con quái khác
      if (k && b.cho <= 0 && !b.nay) { b.nay = 6; b.vua = 0; b.moc = null; b.nayT = 7; }
      if (b.nay && k && (b.nayT -= dt) > 0) {
        b.phong = .3; b.lam = .2;
        if (b.moc) { if (toi(b.moc, 620, 30)) b.moc = null; break; }
        const n = ds.length > 1 ? ds.filter(q => q.id !== b.vua).sort((p, q) => (b.dem === p.id) - (b.dem === q.id) || kc(b, p) - kc(b, q))[0] : k;
        if (toi(n, 620, 95)) { bao(g, 'huc', { x: (n.x + b.x) / 2, y: (n.y + b.y) / 2 }); const t = b.x < n.x ? 1 : -1; b.dem = b.vua; b.vua = n.id; b.nay--; if (ds.length < 2) b.moc = { x: kep(n.x - t * 280, TR(g) + 70, PH(g) - 70), y: kep(n.y + (b.nay % 2 ? -150 : 150), MAT + 70, DAY - 50) }; n.vx += t * 160; danh(g, n, sucBan(g, 3, 3), b.x, n.y); }
        if (!b.nay) b.cho = 12;
      } else { if (b.nay) { b.nay = 0; b.cho = 12; } b.phong = Math.max(0, (b.phong || 0) - dt); luon(80); } break; }
    case 'Q13h': case 'E23h': luon(80, b.loai === 'E23h' ? 690 : 500); break;
    case 'E13h': if (g.song) {                           // cá ngựa cầm cọng rau: bệnh nào cũng chữa, bơi chậm và phe phẩy cọng rau khá lâu
      const f = canChua(g, b); if (f) { if (toi(f, 130, 85)) { b.lam = .2; if ((b.chua = (b.chua || 0) + dt) > 6) { b.chua = 0; nhan(8, () => { const m = f.benh; f.benh = 0; f.mien = SONG.mien; bao(g, 'sThuoc', { x: f.x, y: f.y, b: m }); }); } } } else { b.chua = 0; luon(45); } break; } else { const f = g.ca.find(o => o.co < 2); if (f) toi(f, 100, 60); else luon(60); break; }
    case 'D06h': {
      const nut = g.song ? g.de.findIndex(d => d === 1) : -1; b.va = Math.max(0, (b.va || 0) - dt);
      if (nut >= 0 && !b.va) { di(b, PH(g) - 30, LO_Y[nut], 220, dt); if (Math.abs(b.x - PH(g) + 30) < 12 && Math.abs(b.y - LO_Y[nut]) < 12) { vaDe(g, nut, 1); b.va = 25; b.lam = .6; } }
      else { const c = g.bot.filter(q => q.noi > 1.5 || q.t > 5).sort((p, q) => q.gia - p.gia)[0]; if (c) { if (toi(c, 260, 60) && b.cho <= 0) nhan(1.2, () => thuTien(g, c)); } else luon(100); } break; }
    case 'Q11h': { if (b.cho <= 0 && g.bot.length > 2) { b.hut = 5; nhan(18); } if (b.hut > 0) { b.hut -= dt; for (const c of g.bot.slice()) { const d = kc(c, b); c.noi = Math.max(0, c.noi - dt * .8); if (d > 50) { c.x += (b.x - c.x) / d * 240 * dt; c.y += (b.y - 10 - c.y) / d * 240 * dt; } } } else luon(60, 470); break; }
    case 'E24h': { b.tui = b.tui || 0; if (b.tui && !dangLuot(g)) { const t = Math.round(b.tui * 1.15); b.tui = 0; b.lam = 1; roiTien(g, b.x, b.y - 120, t); bao(g, 'nhaTien', { x: b.x, y: b.y - 60 }); } const c = dangLuot(g) && g.bot.filter(q => q.t > 2 && !q.nam)[0]; if (c && b.cho <= 0) { di(b, c.x, DAY - 6, 260, dt); if (Math.abs(b.x - c.x) < 40) nhan(1.8, () => { b.tui += c.gia; if (c.anh === 'f14') g.dem.kc++; g.bot.splice(g.bot.indexOf(c), 1); bao(g, 'gap', { x: c.x, y: c.y }); }); } else luon(50); break; }
    case 'E05h': { const m = b.khieng, f = m && g.ca.find(o => o.id === m.id); if (f && (m.t -= dt) > 0) { di(b, m.x, kep(f.y, MAT + 60, DAY - 40), 560, dt); f.x = b.x; f.y = b.y - 34; f.vx = f.vy = 0; f.huong = b.huong; b.lam = .3; break; } b.khieng = null; const c = g.cam.filter(q => q.y >= DAY).sort((p, q) => q.day - p.day)[0]; if (c) { di(b, c.x, DAY - 6, 240, dt); if (Math.abs(c.x - b.x) < 45 && b.cho <= 0) nhan(1, () => { g.cam.splice(g.cam.indexOf(c), 1); g.trong = Math.min(100, g.trong + 2); bao(g, 'gap', { x: b.x, y: b.y - 40 }); }); } else luon(90); break; }
    case 'E14h': if (b.cuu > 0) b.cuu -= dt; luon(45); break;   // sao biển chỉ lo cứu cá chết đói, xem cuuSong
    case 'E10h': { const mm = ds.filter(q => !(CON[q.loai] && CON[q.loai].trum)); if (b.cho <= 0 && mm.length) { b.thom = 4; nhan(18, () => bao(g, 'sThom', { x: b.x, y: b.y })); } if (b.thom > 0) { b.thom -= dt; b.lam = .2; for (const q of mm) { q.nghi = Math.max(q.nghi, .3); const d = kc(q, b); if (d > 120) { q.x += (b.x - q.x) / d * 90 * dt; q.y += (b.y - q.y) / d * 90 * dt; } } } else luon(110, 440); break; }
    case 'Q03h': {                                       // dưa bay: ghé trên đầu con đói nhất, nhả đúng loại mồi đang có qua ống hút, trừ xu như người chơi tự thả
      const f = g.cam.length < 12 && g.tien >= L.AN.moi[g.anLv.moi].gia ? g.ca.filter(o => o.doi > (o.co === 2 ? 45 : 28) && !(o.loai === 'C15' && o.co === 2) && !g.cam.some(c => c.y < DAY && kc(c, o) < 190)).sort((p, q) => q.doi - p.doi)[0] : null;
      if (f && b.cho <= 0.6) { const cx = kep(f.x, TR(g) + 60, PH(g) - 60), cy = kep(f.y - 190, MAT + 30, 560); di(b, cx, cy, 300, dt); if (b.cho <= 0 && Math.abs(b.x - cx) < 45 && Math.abs(b.y - cy) < 60 && D.thaMoi(g, b.x, b.y + 80)) { b.cho = 1.8; b.lam = .6; } } else luon(60, 400); break; }
    case 'E25h': { g.trong = Math.min(100, g.trong + .22 * dt); const c = b.cho <= 0 && g.bot.find(q => q.t > 1.5 && kc(q, b) < 170); if (c) nhan(2.5, () => thuTien(g, c)); luon(55, 520); break; }
    case 'E16h': g.trong = Math.min(100, g.trong + .42 * dt); if (g.mucT > 0) g.mucT = Math.max(0, g.mucT - dt); if (b.cho <= 0 && (g.trong < 97 || g.mucT > 0)) { nhan(4, () => bao(g, 'sLoc', { x: b.x, y: b.y - 50 })); } break;   // hàu ngậm nước đục, nhả nước trong; mực cũng tan nhanh gấp đôi
  }
}
/* ba sao: đê còn từ nửa trở lên, đủ xu, đủ ký cá */
const deLanh = g => Math.round((9 - g.de.reduce((s, d) => s + d, 0)) / 9 * 100);
function chamSao(g) { const [tien, ky] = g.mocSao, nang = kyCa(g), de = deLanh(g); return [{ ma: 'de', co: de, can: 50, dat: de >= 50 }, { ma: 'tien', co: g.tien, can: tien, dat: g.tien >= tien }, { ma: 'ky', co: nang, can: ky, dat: nang >= ky }]; }
return { SONG, CON, BAN, LICH, TEN, SAO_SONG, THUONG, VO_TAN, SO_MAN: LICH.length, LO_Y, XOAY_Y, canh, loX, longO, bien, dung, nuocRong, doRong, gioVo, buoc, buocBan, trung, ha, cham, chamCa, chamXoay, vaDe, cuuLong, chuaBenh, catOng, goRong, vuot, ongY, tienBenh, thuNam, do: doBan, cuuSong, chamSao, deLanh, mauSong, goi, NEN };
});
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
