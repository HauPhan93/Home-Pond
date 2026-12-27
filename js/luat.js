/* Ao Nhà - luật chơi. Không đụng tới màn hình: chạy được trong trình duyệt và trong Node (cho máy tự chơi thử). */
(function (root) {
'use strict';
const H = 900, MAT = 318, DAY = 800;            // chiều cao, mép nước, đáy ao
const CO = ['bot', 'giong', 'lon'];             // cá bột -> cá giống -> cá lớn
const CAN_LON = [80, 210];                      // điểm lớn cần để lên cỡ
const KY = { bot: 3, giong: 2.3, lon: 1.35 };   // tốc độ đói

const DOI = 95;                                 // từ mức này cá báo đói và bắt đầu đếm ngược
const HAN = { bot: 15, giong: 20, lon: 25 };    // số giây còn lại để cho ăn, quá hạn thì cá chết

// mỗi loại tiền chỉ có một giá, càng khó kiếm càng quý
const TIEN = { f07: 8, f08: 15, f09: 24, f04: 55, f05: 75, f06: 100, f14: 300 };   // xu đồng, bạc, vàng, ngọc trắng, xanh, đỏ, kim cương

// mỗi loài chỉ ra đúng một loại tiền, cá càng đắt tiền càng quý
const CA = {
  C00: { ten: 'Cá vàng',       gia: 50,  tang: [400, 690], co: [92, 125, 172], v: 70, tien: 'f07', sp: 'Đẻ trứng ra xu đồng' },
  C05: { ten: 'Cá rô phi',     gia: 90,  tang: [430, 700], co: [86, 118, 166], v: 66, tien: 'f08', nhip: 15, sp: 'Nhả xu bạc' },
  C06: { ten: 'Cá chép đỏ',    gia: 160, tang: [390, 620], co: [88, 120, 176], v: 74, tien: 'f09', nhip: 17, sp: 'Nhả xu vàng' },
  C02: { ten: 'Cá mè',         gia: 260, tang: [365, 480], co: [86, 118, 168], v: 82, tien: 'f04', nhip: 25, sp: 'Nhả ngọc trắng, lọc nước' },
  C01: { ten: 'Cá chép',       gia: 380, tang: [640, 775], co: [88, 122, 178], v: 58, tien: 'f05', nhip: 28, sp: 'Nhả ngọc xanh, ăn cám ở đáy' },
  C03: { ten: 'Cá trắm',       gia: 520, tang: [420, 720], co: [92, 130, 200], v: 52, tien: 'f06', nhip: 31, sp: 'Nhả ngọc đỏ, chỉ ăn rau' },
  C15: { ten: 'Cá bống tượng', gia: 800, tang: [540, 760], co: [92, 130, 196], v: 60, tien: 'f14', san: 1, sp: 'Lớn lên ăn cá nhỏ, đẻ kim cương' },
};
// đồng đội: chọn 3 bạn trước mỗi màn, không tốn tiền
const BAN = {
  E03: { ten: 'Trai sông',     sp: 'Lọc nước đục suốt màn' },
  E04: { ten: 'Cua đồng',      sp: 'Gắp thức ăn thừa trước khi thối' },
  E01: { ten: 'Tôm càng xanh', sp: 'Hất cám sắp chạm đáy lên lại' },
  E06: { ten: 'Vịt cỏ',        sp: 'Nhặt giúp tiền sắp vỡ' },
  E08: { ten: 'Cá cờ',         sp: 'Múa cho cá ra tiền nhanh hơn' },
  E17: { ten: 'Ốc bươu đen',   sp: 'Trứng nở nhanh, có khi ra hai xu' },
  E18: { ten: 'Dộp',           sp: 'Phụt nước đẩy quái ở đáy' },
  E09: { ten: 'Ba ba',         sp: 'Húc quái nhả cá bị nuốt' },
};
const SO_DOI = 3;
// màn 1 dài 20 phút, mỗi màn sau thêm 3 phút; màn nào cũng có 5 lượt quái, lượt cuối có trùm
const DAI = 1200, THEM = 180, LUOT = [.15, .35, .55, .75, .925];   // lúc quái tới, tính theo phần của màn
const NHIEU = 6;                                // nhiều nhất bấy nhiêu quái cùng lúc trong ao
const daiMan = man => DAI + THEM * (man - 1);
const KHOE = [1, 2, 3.5, 6, 8];             // quái ở lượt sau trâu hơn
const QUAI = {                                  // o: số giây ở lại; nho: chỉ ăn cá chưa lớn
  D01: { ten: 'Cá lóc',   mau: 10, v: 148, o: 24, nho: 1, cua: 'cong' },
  D03: { ten: 'Rắn nước', mau: 12, v: 125, o: 26, nho: 1, cua: 'mat' },
  Q01: { ten: 'Tí Tách',  mau: 15, v: 105, o: 28, cua: 'mat' },
  Q09: { ten: 'Răng Sún', mau: 13, v: 168, o: 22, cua: 'cong' },
  Q02: { ten: 'Trê Cụ',   mau: 260, cua: 'day' },
};
const CAM = [ // bốn bậc thức ăn chính
  { ten: 'Cám',           anh: 'f01', bo: 26, gia: 4,  nang: 0 },
  { ten: 'Giun quế',      anh: 'f12', bo: 36, gia: 5,  nang: 180 },
  { ten: 'Bánh đậu nành', anh: 'f13', bo: 48, gia: 7,  nang: 380 },
  { ten: 'Ngô ủ',         anh: 'f03', bo: 64, gia: 9,  nang: 700 },
];
const BOT = { ten: 'Bột trứng', anh: 'f11', gia: 3 };
const CHOI = { ten: 'Chổi quét', anh: 'f15', gia: 15, sach: 10 };   // mỗi nhát quét tốn tiền, nước trong thêm bấy nhiêu
const RAU = { ten: 'Rau cỏ', anh: 'f02', bo: 40, gia: 5 };
// súng nước: bậc cao mạnh hơn, đẩy xa hơn; từ Hoa sen trở lên bắn lan sang quái đứng gần (lan = tầm lan, quái bị lan chịu nửa sức)
const TIA = [
  { ten: 'Ống tre',    st: 1,   day: 26, lan: 0,   nang: 0,    sp: 'Bắn từng tia nhỏ' },
  { ten: 'Ống đôi',    st: 2,   day: 40, lan: 0,   nang: 150,  sp: 'Mạnh gấp 2' },
  { ten: 'Hoa sen',    st: 3.5, day: 55, lan: 190, nang: 350,  sp: 'Mạnh gấp 3,5, bắn lan ra quái đứng gần' },
  { ten: 'Sấm ngọc',   st: 6,   day: 75, lan: 260, nang: 750,  sp: 'Mạnh gấp 6, lan rộng hơn' },
  { ten: 'Long châu',  st: 10,  day: 95, lan: 360, nang: 1400, sp: 'Mạnh gấp 10, lan gần nửa ao' },
];
const QUA = { D01: 50, D03: 60, Q09: 80, Q01: 90, Q02: 600 };   // quà khi đuổi được quái, lượt sau thêm 30%, màn sau thêm 15%
const anToiDa = g => 2 + g.luot;   // mỗi con quái bắt được nhiều nhất bấy nhiêu cá, lượt sau tham hơn
const CUU = 8;   // giây còn cứu được cá đã bị nuốt
const MUC = 8;   // số cá lớn để được sao thứ hai

function taoVan(W, seed, chon) {
  chon = chon || {};
  const g = {
    s: (seed || 1) >>> 0, W, H, MAT, DAY, man: Math.max(1, chon.man || 1), dai: daiMan(Math.max(1, chon.man || 1)), t: 0, tien: 200, trong: 92, ca: [], cam: [], trung: [], bot: [], ban: [],
    quai: [], bao: null, lanKhach: 0, luot: 0, vang: 0, camLv: 0, tiaLv: 0, cong: 0, congMo: 0,
    pha: 'choi', mo: {}, sk: [], id: 1, dem: { an: 0, nhat: 0, vo: 0, hong: 0, mat: 0, doi: 0, moi: 0, qua: 0, quet: 0, duoi: 0, cuu: 0, thua: 0 },
    r() { const s = g.s = (g.s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
  g.cho = [];
  for (let i = 0; i < 6; i++) {
    g.cho.push({ x: 186 + Math.sin(i * 1.9) * 26, y: 385 + i * 62, ben: 0, trung: null });
    g.cho.push({ x: W - 186 + Math.sin(i * 1.7 + 1) * 26, y: 385 + i * 62, ben: 1, trung: null });
  }
  g.congX = W - 105; g.congY = 742;
  g.dot = xepDot(g);
  [...new Set(chon.doi || [])].filter(m => BAN[m]).slice(0, SO_DOI).forEach((m, i) => themBan(g, m, i));
  themCa(g, 'C00', 60); themCa(g, 'C00', 30);
  g.ca[0].co = 1; g.ca[0].lon = 90; g.ca[1].co = 1; g.ca[1].lon = 20;
  g.sk.length = 0;
  moKhoa(g);
  return g;
}
/* xếp quái cho năm lượt: mỗi ván một khác. Quái trong một lượt cùng nhảy vào ao, màn sau mỗi lượt thêm một con và trộn nhiều loại hơn */
function xepDot(g) {
  const lay = l => l[Math.floor(g.r() * l.length)], de = ['D01', 'D03'], kho = ['Q01', 'Q09'], het = de.concat(kho);
  const d = [[lay(de)], [lay(kho)], [lay(de), lay(kho)], [lay(het), lay(het)], ['Q02']];
  for (let i = 0; i < 5; i++) for (let j = 1; j < g.man && d[i].length < NHIEU; j++) {
    const chua = het.filter(m => !d[i].includes(m));   // ưu tiên loại chưa có mặt để lượt nào cũng là đàn hỗn hợp
    if (i < 4 || j > 1) d[i].push(lay(chua.length ? chua : het));
  }
  return d;
}
function themBan(g, ma, i) {
  const x = [.3, .5, .7][i] * g.W;
  g.ban.push({ id: g.id++, loai: ma, x: ma === 'E17' ? 186 : x, y: ma === 'E17' ? 700 : ma === 'E06' ? MAT - 34 : ma === 'E08' ? 520 : DAY - 6, cho: 0, huong: 1, ben: 0, lam: 0 });
}
const coBan = (g, ma) => g.ban.some(b => b.loai === ma);
const bao = (g, loai, d) => g.sk.push(Object.assign({ loai }, d));
const kc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const kep = (v, a, b) => v < a ? a : v > b ? b : v;
// nước dưới 70 là bắt đầu hại cá: đục hẳn thì mau đói gấp 1,6 và ra tiền chậm còn một nửa
const doDuc = g => kep((70 - g.trong) / 70, 0, 1);
const mauDoi = g => 1 + .6 * doDuc(g), raTien = g => (1 - .5 * doDuc(g)) * (coBan(g, 'E08') ? 1.12 : 1);
const conSong = (f, g) => HAN[CO[f.co]] - (f.doi - DOI) / (KY[CO[f.co]] * mauDoi(g));   // giây còn lại trước khi chết đói
const soLon = g => g.ca.filter(f => f.co === 2).length;
const coLon = (g, l) => g.ca.some(f => f.loai === l && f.co === 2);
const bacNuoc = g => g.trong >= 70 ? 3 : g.trong >= 45 ? 2 : g.trong >= 22 ? 1 : 0;

function themCa(g, loai, doi) {
  const k = CA[loai], f = { id: g.id++, loai, co: 0, lon: 0, doi: doi === undefined ? 45 : doi,
    x: 300 + g.r() * (g.W - 600), y: MAT + 30, vx: 0, vy: 60, huong: g.r() < .5 ? -1 : 1, dx: 0, dy: 0, cho: 0, de: 5, ngoc: k.nhip || 0, so: 0, nhai: 0, lo: 0 };
  f.dx = f.x; f.dy = k.tang[0] + 60; f.cho = 1.5; g.ca.push(f); bao(g, 'tha', { x: f.x }); return f;
}
function moKhoa(g) {
  const n = Math.max(soLon(g), g.dinh || 0); g.dinh = n;
  const mo = k => { if (!g.mo[k]) { g.mo[k] = 1; bao(g, 'mo', { ma: k }); } };
  mo('C00');
  if (n >= 1) mo('C05');
  if (n >= 2) { mo('C06'); mo('cam'); }
  if (n >= 3) mo('C02');
  if (n >= 4) mo('C01');
  if (n >= 5) { mo('C03'); mo('rau'); }
  if (n >= 7) mo('C15');
  if (n >= 3 || g.lanKhach >= 1) mo('tia');
}
const dangDanh = g => !!(g.quai.length || g.bao);
/* tình hình màn chơi: còn bao nhiêu giây, qua được mấy lượt quái, được mấy sao */
function muc(g) {
  const loai = Object.keys(CA).filter(l => coLon(g, l)).length, tong = Object.keys(CA).length, so = soLon(g);
  return { man: g.man, con: Math.max(0, g.dai - g.t), qua: g.luot - (dangDanh(g) ? 1 : 0), luot: LUOT.length, so, can: MUC, loai, tong, sao: 1 + (so >= MUC) + (loai >= tong) };
}

/* ---------- thao tác của người chơi ---------- */
function thaMoi(g, x, y, loai) {
  const gia = loai === 'bot' ? BOT.gia : loai === 'rau' ? RAU.gia : CAM[g.camLv].gia;
  if (g.tien < gia) { bao(g, 'het'); return false; }
  if (g.cam.length > 40) return false;
  g.tien -= gia;
  g.cam.push({ id: g.id++, loai: loai || 'cam', lv: g.camLv, x: kep(x, 40, g.W - 40), y: Math.max(MAT + 6, y), t: 0, day: 0, v: loai === 'rau' ? 34 : loai === 'bot' ? 38 : 52 });
  bao(g, 'moi', { x, y: Math.max(MAT, y) }); return true;
}
function gia(g, ma) {
  if (CA[ma]) return CA[ma].gia;
  if (ma === 'cam') return g.camLv < CAM.length - 1 ? CAM[g.camLv + 1].nang : null;
  if (ma === 'tia') return g.tiaLv < TIA.length - 1 ? TIA[g.tiaLv + 1].nang : null;
}
function mua(g, ma) {
  const p = gia(g, ma);
  if (p === null || !g.mo[ma]) return false;
  if (CA[ma] && g.ca.length >= 22) { bao(g, 'chat'); return false; }
  if (g.tien < p) { bao(g, 'het'); return false; }
  g.tien -= p;
  if (CA[ma]) themCa(g, ma);
  else if (ma === 'cam') g.camLv++; else g.tiaLv++;
  bao(g, 'mua', { ma }); return true;
}
function moCong(g) {
  const k = g.quai.find(q => q.loai === 'Q02' && q.tt === 'met');
  if (k && Math.abs(k.x - g.congX) < 270) {
    k.tt = 'di'; g.congMo = 4; traCa(g, k); bao(g, 'tien'); return true;
  }
  if (g.cong > 0) { bao(g, 'chuaCong'); return false; }
  g.cong = 50; g.congMo = 4; bao(g, 'cong'); return true;
}
/* quét một nhát chổi: làm trong nước ngay và hốt luôn thức ăn thiu quanh đó */
function quet(g, x, y) {
  if (g.trong > 97) { bao(g, 'nuocTrong'); return false; }
  if (g.tien < CHOI.gia) { bao(g, 'het'); return false; }
  g.tien -= CHOI.gia; g.trong = Math.min(100, g.trong + CHOI.sach); g.dem.quet++;
  for (let i = g.cam.length - 1; i >= 0; i--) if (g.cam[i].y >= DAY && Math.abs(g.cam[i].x - x) < 150) g.cam.splice(i, 1);
  bao(g, 'quet', { x, y }); return true;
}
function nhat(g, x, y, r) {
  let n = 0;
  for (let i = g.bot.length - 1; i >= 0; i--) {
    const b = g.bot[i];
    if (Math.hypot(b.x - x, b.y - y) < (r || 58)) { g.tien += b.gia; g.dem.nhat += b.gia; g.bot.splice(i, 1); bao(g, 'nhat', { x: b.x, y: b.y, gia: b.gia, anh: b.anh }); n++; }
  }
  return n;
}
/* chạm vào trứng: giục trứng mau nở, không thả cám nhầm */
function giucTrung(g, x, y, r) {
  const e = g.trung.filter(q => Math.hypot(q.x - x, q.y - y) < (r || 58)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!e) return false;
  e.t += 1.5; e.lac = .3; bao(g, 'giuc', { x: e.x, y: e.y }); return true;
}
/* chạm vào quái: phun nước, hoặc thao tác riêng khi nó đã mệt. Nhiều con chồng nhau thì trúng con gần tay nhất, con còn khoẻ trước */
function timQuai(g, x, y, them) {
  const cach = k => Math.hypot(k.x - x, (k.y - y) * 1.15);
  return g.quai.filter(k => k.tt !== 'di' && cach(k) <= (k.loai === 'Q02' ? 175 : 115) + (them || 0)).sort((a, b) => (a.loai === 'Q02' && a.tt === 'met') - (b.loai === 'Q02' && b.tt === 'met') || cach(a) - cach(b))[0] || null;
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
  if (s.lan) for (const o of g.quai) if (o !== k && o.tt === 'san' && kc(o, k) < s.lan) danh(g, o, s.st / 2, o.x, o.y);
  return true;
}
function danh(g, k, st, x, y) {
  k.mau -= st; k.dau = .25; k.vx = kep(k.vx + (k.x > x ? 1 : -1) * TIA[g.tiaLv].day, -260, 260);
  bao(g, 'trung', { x, y, lv: g.tiaLv, st });
  if (k.mau <= 0) {
    if (k.loai !== 'Q01' && k.loai !== 'Q02') { k.tt = 'di'; traCa(g, k); }
    else { k.tt = 'met'; k.metT = k.loai === 'Q01' ? 7 : 26; k.cham = 0; k.hut = 0; k.vx *= .2; bao(g, 'met', { ma: k.loai }); }
  }
}
/* quà rơi ra thành xu và ngọc: khách ghé càng muộn, màn càng cao thì quà càng lớn */
function roiQua(g, k) {
  const tong = Math.round(QUA[k.loai] * (k.loai === 'Q02' ? 1 : 1 + .3 * (g.luot - 1)) * (1 + .15 * (g.man - 1))), mieng = [];
  let con = tong; const loai = Object.keys(TIEN).sort((a, b) => TIEN[b] - TIEN[a]).filter(a => TIEN[a] <= tong / 2);
  for (const a of loai) while (con >= TIEN[a] && mieng.length < 7) { mieng.push(a); con -= TIEN[a]; }
  mieng.forEach((a, i) => g.bot.push({ id: g.id++, x: kep(k.x + (i - (mieng.length - 1) / 2) * 78, 70, g.W - 70), y: kep(k.y + (i % 2) * 50, MAT + 60, DAY - 30), anh: a, gia: TIEN[a], t: 0, noi: 0 }));
  const gia = mieng.reduce((s, a) => s + TIEN[a], 0); g.dem.qua += gia; bao(g, 'qua', { x: k.x, y: k.y, gia });
}
function nhaCa(g, k, m) { const f = m.ca; f.x = kep(k.x + (g.r() - .5) * 90, 60, g.W - 60); f.y = kep(k.y - 20, MAT + 40, DAY - 40); f.so = 3; f.vy = -120; g.ca.push(f); g.dem.cuu++; bao(g, 'cuu', { x: f.x, y: f.y }); }
function traCa(g, k) {
  g.dem.duoi++; roiQua(g, k);
  for (const m of k.bung) nhaCa(g, k, m);
  k.bung = []; bao(g, 'duoi', { ma: k.loai, x: k.x, y: k.y });
}

/* ---------- từng nhịp thời gian ---------- */
function buoc(g, dt) {
  if (g.pha === 'thang' || g.pha === 'thua') return;
  g.t += dt; g.cong = Math.max(0, g.cong - dt);
  if (g.congMo > 0) { g.congMo -= dt; g.trong += dt * 33 / 4; }
  let d = .24;                                         // ao tự lắng
  for (const f of g.ca) d -= f.loai === 'C02' ? (f.co === 2 ? -.06 : .015) : .02 + f.co * .014;
  for (const b of g.ban) if (b.loai === 'E03') d += .45;
  g.trong = kep(g.trong + d * dt, 0, 100);

  if (g.trong < 62 && !g.keuDuc) { g.keuDuc = 1; bao(g, 'duc'); } else if (g.trong > 75) g.keuDuc = 0;

  for (let i = g.cam.length - 1; i >= 0; i--) {        // thức ăn rơi qua ba tầng nước
    const c = g.cam[i]; c.t += dt;
    if (c.y < DAY) { c.y += c.v * dt; c.x += Math.sin(c.t * 2.4 + c.id) * 9 * dt; }
    else { c.y = DAY; c.day += dt; if (c.day > 9) { g.cam.splice(i, 1); if (c.loai !== 'rau') { g.trong = Math.max(0, g.trong - (c.loai === 'bot' ? 3 : 6)); g.dem.thua++; bao(g, 'thoi', { x: c.x, y: c.y }); } } }
  }
  for (let i = g.ca.length - 1; i >= 0; i--) buocCa(g, g.ca[i], i, dt);

  for (let i = g.trung.length - 1; i >= 0; i--) {
    const e = g.trung[i]; e.t += dt * (e.nhanh ? 2 : 1); e.nhanh = 0; e.lac = Math.max(0, (e.lac || 0) - dt);
    if (e.t >= 7) {
      g.trung.splice(i, 1); e.cho.trung = null;
      if (!bacNuoc(g)) { g.dem.hong++; bao(g, 'hong', { x: e.x, y: e.y }); }   // nước đục hẳn thì trứng hỏng
      else {
        for (let j = 0; j < (coBan(g, 'E17') && e.id % 3 === 0 ? 2 : 1); j++) g.bot.push({ id: g.id++, x: e.x + (e.cho.ben ? -34 : 34) * (1 + j), y: e.y + j * 26, anh: CA.C00.tien, gia: TIEN[CA.C00.tien], t: 0, noi: 0 });
        bao(g, 'no', { x: e.x, y: e.y });
      }
    }
  }
  for (let i = g.bot.length - 1; i >= 0; i--) {
    const b = g.bot[i]; b.t += dt;
    if (b.y > MAT + 34) { b.y -= 48 * dt; b.x += Math.sin(b.t * 2 + b.id) * 14 * dt; } else { b.noi += dt; if (b.noi > 8) { g.bot.splice(i, 1); g.dem.vo++; bao(g, 'vo', { x: b.x, y: b.y }); } }
  }
  for (const b of g.ban) buocBan(g, b, dt);
  buocQuai(g, dt);
  moKhoa(g);
  // hết sạch tiền thì hàng xóm cho cám, tối đa ba lần mỗi ván
  if (g.tien < 5 && !g.cam.length && !g.bot.length && !g.trung.length && g.ca.length) { g.can = (g.can || 0) + dt; if (g.can > 6 && (g.xin || 0) < 3) { g.xin = (g.xin || 0) + 1; g.can = 0; g.tien += 40; bao(g, 'hangXom'); } } else g.can = 0;
  if (g.t >= g.dai && g.luot >= LUOT.length && !dangDanh(g)) {   // đủ giờ và hết năm lượt quái: qua màn
    for (const b of g.bot) { g.tien += b.gia; g.dem.nhat += b.gia; } g.bot = [];
    g.sao = muc(g).sao; g.pha = 'thang'; bao(g, 'thang'); return;
  }
  const trongAo = !g.ca.length && !g.quai.some(k => k.bung.length); g.vang = trongAo ? g.vang + dt : 0;
  if (trongAo && ((g.tien < CA.C00.gia && !g.trung.length && !g.bot.length) || g.vang > 20)) { g.pha = 'thua'; bao(g, 'thua'); }
}

function buocCa(g, f, i, dt) {
  const k = CA[f.loai], co = k.co[f.co], gan_ = g.quai.filter(q => q.tt === 'san').sort((a, b) => kc(a, f) - kc(b, f)), kh = gan_[0], hut = gan_.find(q => q.hut > 0);
  f.doi += KY[CO[f.co]] * mauDoi(g) * dt; f.cho -= dt; f.nhai = Math.max(0, f.nhai - dt); f.so = Math.max(0, f.so - dt); f.lo = Math.max(0, f.lo - dt);
  if (f.doi <= DOI) f.keu = 0; else if (!f.keu) { f.keu = 1; bao(g, 'doi', { ma: f.loai, san: k.san && f.co === 2 }); }
  if (conSong(f, g) <= 0) { g.ca.splice(i, 1); g.dem.mat++; g.dem.doi++; bao(g, 'chetDoi', { x: f.x, y: f.y, ten: k.ten, ca: f }); return; }
  let toc = k.v, muc = null;
  // sợ khách
  if (kh && kc(f, kh) < 230 && (f.co < 2 || kh.loai !== 'Q02')) { f.so = Math.max(f.so, .8); f.dx = kep(f.x + (f.x - kh.x) * 2, 80, g.W - 80); f.dy = kep(f.y + (f.y - kh.y) * 2, MAT + 40, DAY - 60); f.cho = 1; toc *= f.co < 2 ? 1.75 : 1.4; }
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
      if (f.loai === 'C03' ? c.loai !== 'rau' : c.loai === 'rau') continue;
      if (f.co === 2 && c.loai === 'bot') continue;
      if (c.y < k.tang[0] - 60 || c.y > k.tang[1] + 30) continue;
      const d = Math.hypot(c.x - f.x, c.y - f.y); if (d < gan) { gan = d; muc = c; }
    }
    if (muc) {
      f.dx = muc.x; f.dy = muc.y; toc *= 1.9 + Math.min(1, f.doi / 120);
      if (gan < co * .36) {
        const bo = muc.loai === 'rau' ? RAU.bo : muc.loai === 'bot' ? (f.co === 0 ? 24 : 14) : CAM[muc.lv].bo;
        f.lon += muc.loai === 'bot' && f.co === 0 ? bo * 2 : bo; f.doi = Math.max(0, Math.min(f.doi - bo - 6, 70));   // đang nguy thì một miếng là cứu được
        f.nhai = .45;
        g.cam.splice(g.cam.indexOf(muc), 1); g.dem.an++; bao(g, 'an', { x: f.x, y: f.y });
        if (f.co < 2 && f.lon >= CAN_LON[f.co]) { f.lon = 0; f.co++; f.lo = 1; if (k.san && f.co === 2) f.doi = 62; bao(g, 'lon', { x: f.x, y: f.y, co: f.co, ma: f.loai }); }
      }
    }
  }
  if (f.kc) { f.kc = Math.max(0, f.kc - dt * raTien(g)); if (!f.kc) { g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: k.tien, gia: TIEN[k.tien], t: 0, noi: 0 }); bao(g, 'ngoc', { x: f.x, y: f.y, ma: k.tien }); } }
  const yen = f.co === 2 && f.doi < 85 && !f.so;
  if (yen && f.loai === 'C00') {
    f.de -= dt * raTien(g);
    if (f.de <= 0 && !muc) {
      if (!f.toi || f.toi.trung) f.toi = g.cho.filter(c => !c.trung && !g.ca.some(o => o !== f && o.toi === c)).sort((a, b) => kc(a, f) - kc(b, f))[0] || null;
      if (f.toi) {
        f.dx = f.toi.x + (f.toi.ben ? -40 : 40); f.dy = f.toi.y; f.cho = 1; toc *= 1.4;
        if (Math.hypot(f.dx - f.x, f.dy - f.y) < 55) { const c = f.toi; c.trung = { id: g.id++, x: c.x, y: c.y, t: 0, cho: c }; g.trung.push(c.trung); f.toi = null; f.de = 9; bao(g, 'de', { x: c.x, y: c.y }); }
      }
    }
  } else f.toi = null;
  if (yen && k.nhip) {
    f.ngoc -= dt * raTien(g) * (f.loai === 'C02' && g.ca.filter(o => o.loai === 'C02' && o.co === 2).length >= 3 ? 1.6 : 1);
    if (f.ngoc <= 0) { f.ngoc = k.nhip; g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: k.tien, gia: TIEN[k.tien], t: 0, noi: 0 }); bao(g, 'ngoc', { x: f.x, y: f.y, ma: k.tien }); }
  }
  if (!muc && f.cho <= 0) { f.dx = 110 + g.r() * (g.W - 220); f.dy = k.tang[0] + g.r() * (k.tang[1] - k.tang[0]); f.cho = 2.5 + g.r() * 4; if (!f.toi) toc *= .8; }
  if (hut && kc(f, hut) < 430 && f.y > 560) { f.vx += (hut.x - f.x) * 1.5 * dt; f.vy += (hut.y - f.y) * 1.5 * dt; }
  const ex = f.dx - f.x, ey = f.dy - f.y, d = Math.hypot(ex, ey) || 1, m = Math.min(1, d / 70) * toc, a = 1 - Math.exp(-3.2 * dt);
  f.vx += (ex / d * m - f.vx) * a; f.vy += (ey / d * m * .8 - f.vy) * a;
  f.x = kep(f.x + f.vx * dt, 40, g.W - 40); f.y = kep(f.y + f.vy * dt, MAT + 26, DAY - 8);
  if (Math.abs(f.vx) > 7) f.huong = f.vx > 0 ? 1 : -1;
}

/* mồi của cá săn: cá chưa lớn, chừa lại con cá vàng cuối cùng */
function moiSan(g, f) {
  const vang = g.ca.filter(o => o.loai === 'C00').length;
  return g.ca.filter(o => o.co < 2 && !o.so && !CA[o.loai].san && !(o.loai === 'C00' && vang <= 1)).sort((a, b) => (a.loai !== 'C00') - (b.loai !== 'C00') || kc(a, f) - kc(b, f))[0] || null;
}
function di(b, x, y, v, dt) {
  const ex = x - b.x, ey = y - b.y, d = Math.hypot(ex, ey); if (d < 2) return;
  const m = Math.min(d, v * dt); b.x += ex / d * m; b.y += ey / d * m; if (Math.abs(ex) > 6) b.huong = ex > 0 ? 1 : -1;
}
function buocBan(g, b, dt) {
  b.cho -= dt; b.lam = Math.max(0, b.lam - dt);
  if (b.loai === 'E17') {                              // ốc bươu đen: dọn rêu cuống sen có nhiều trứng hơn
    const d = [0, 0]; g.trung.forEach(e => d[e.cho.ben]++);
    if (b.cho <= 0 && d[1 - b.ben] > d[b.ben] + 1) { b.ben = 1 - b.ben; b.cho = 12; b.di = 1; }
    const muc = g.trung.filter(e => e.cho.ben === b.ben).sort((p, q) => q.t - p.t)[0];
    const tx = b.ben ? g.W - 186 : 186, ty = b.di ? DAY - 10 : muc ? muc.y : 640;
    if (b.di && b.y > DAY - 20) { const s = Math.sign(tx - b.x); b.x += s * 150 * dt; b.huong = s || 1; if (Math.abs(tx - b.x) < 6) { b.x = tx; b.di = 0; } }
    else b.y += kep(ty - b.y, -60 * dt, 60 * dt);
    if (!b.di) for (const e of g.trung) if (e.cho.ben === b.ben) { e.nhanh = 1; b.lam = .3; }
  } else if (b.loai === 'E01') {                       // tôm hất cám
    let c = null; for (const q of g.cam) if (q.y > 560 && q.y < DAY && q.loai !== 'rau' && !q.hat && (!c || q.y > c.y)) c = q;
    if (c) { const s = kep(c.x - b.x, -190 * dt, 190 * dt); b.x += s; if (Math.abs(s) > .3) b.huong = Math.sign(s); }
    if (c && b.cho <= 0 && Math.abs(c.x - b.x) < 60 && c.y > DAY - 75) { c.y = 470; c.hat = 1; c.x += (g.r() - .5) * 120; b.cho = 1.6; b.lam = .5; bao(g, 'hat', { x: b.x, y: b.y }); }
  } else if (b.loai === 'E18') {                       // dộp phụt cột nước
    const k = g.quai.filter(q => q.tt === 'san').sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0];
    if (k && b.cho <= 0 && k.y > 560 && Math.abs(k.x - b.x) < 260) { b.cho = 5; b.lam = 1.1; b.huong = k.x > b.x ? 1 : -1; danh(g, k, 4 + TIA[g.tiaLv].st * 2, b.x, k.y); k.vy -= 160; bao(g, 'phut', { x: b.x, y: b.y }); }
    else if (k && k.y > 560 && b.cho < 3) { const s = kep(k.x - b.x, -40 * dt, 40 * dt); b.x += s; }
  } else if (b.loai === 'E04') {                       // cua đồng: gắp thức ăn đã nằm đáy trước khi thối
    let c = null; for (const q of g.cam) if (q.y >= DAY && (!c || q.day > c.day)) c = q;
    if (c) { const s = kep(c.x - b.x, -150 * dt, 150 * dt); b.x += s; if (Math.abs(s) > .3) b.huong = Math.sign(s);
      if (Math.abs(c.x - b.x) < 45 && b.cho <= 0) { g.cam.splice(g.cam.indexOf(c), 1); b.cho = .8; b.lam = .4; bao(g, 'gap', { x: b.x, y: b.y - 40 }); } }
  } else if (b.loai === 'E06') {                       // vịt cỏ: mò tiền sắp vỡ trên mặt nước
    let c = null; for (const q of g.bot) if (q.noi > 3.5 && (!c || q.noi > c.noi)) c = q;
    if (c) di(b, c.x, b.y, 230, dt); else di(b, g.W * (.5 + .28 * Math.sin(g.t * .12)), b.y, 45, dt);
    if (c && b.cho <= 0 && Math.abs(c.x - b.x) < 70) { g.tien += c.gia; g.dem.nhat += c.gia; g.bot.splice(g.bot.indexOf(c), 1); b.cho = 1.4; b.lam = .4; bao(g, 'nhat', { x: c.x, y: c.y, gia: c.gia, anh: c.anh }); }
  } else if (b.loai === 'E08') {                       // cá cờ: bơi lượn khắp ao
    di(b, g.W * (.5 + .32 * Math.sin(g.t * .19)), 530 + 110 * Math.sin(g.t * .31), 110, dt);
  } else if (b.loai === 'E09') {                       // ba ba: lao tới húc cho quái nhả cá
    const k = g.quai.filter(q => q.tt !== 'di' && q.bung.length).sort((p, q) => p.bung[0].t - q.bung[0].t)[0];
    if (k && b.cho <= 0) {
      di(b, k.x, k.y + 40, 260, dt);
      if (kc(b, k) < 130) { nhaCa(g, k, k.bung.shift()); b.cho = 9; b.lam = .5; k.dau = .3; bao(g, 'huc', { x: k.x, y: k.y }); }
    } else di(b, g.W * (.5 + .25 * Math.sin(g.t * .08)), DAY - 6, 60, dt);
  }
}

/* gọi quái theo lượt rồi cho từng con đi săn */
function buocQuai(g, dt) {
  if (g.bao) { g.bao.t -= dt; if (g.bao.t <= 0) { const l = g.bao.loai; g.bao = null; l.forEach((m, i) => vaoKhach(g, m, i)); } }
  else if (!g.quai.length && g.luot < LUOT.length && g.t >= LUOT[g.luot] * g.dai) { g.bao = { loai: g.dot[g.luot], t: 5 }; g.luot++; bao(g, 'baoKhach', { luot: g.luot }); }
  for (let i = g.quai.length - 1; i >= 0; i--) buocKhach(g, g.quai[i], dt);
}
function buocKhach(g, k, dt) {
  k.t += dt; k.dau = Math.max(0, k.dau - dt); k.nghi -= dt;
  for (let i = k.bung.length - 1; i >= 0; i--) { k.bung[i].t -= dt; if (k.bung[i].t <= 0 && k.tt !== 'met') { k.bung.splice(i, 1); g.dem.mat++; bao(g, 'matCa'); } }
  const q = QUAI[k.loai]; let tx = k.x, ty = k.y, v = 0;
  const an = f => { g.ca.splice(g.ca.indexOf(f), 1); f.toi = null; k.bung.push({ ca: f, t: CUU }); k.an++; k.nghi = k.loai === 'Q02' ? 1.6 : 5 - .5 * g.luot; bao(g, 'nuot', { x: k.x, y: k.y }); };
  const duoc = f => k.an < anToiDa(g) && !(g.luot < 3 && f.loai === 'C00' && g.ca.filter(o => o.loai === 'C00').length <= 1);
  if (k.tt === 'di') {
    if (q.cua === 'mat') { ty = -200; v = 230; } else { tx = g.W + 260; ty = g.congY; v = 330; }
  } else if (k.tt === 'met') {
    k.metT -= dt; k.hut = 0;
    if (k.loai === 'Q01') { ty = 520; v = 30; }
    else { let c = null, d = 1e9; for (const q of g.cam) if (q.loai !== 'rau') { const e = Math.abs(q.x - k.x); if (e < d) { d = e; c = q; } }
      if (c) { tx = kep(c.x, 150, g.W - 130); ty = 700; v = 150; if (d < 95 && c.y > 540) { g.cam.splice(g.cam.indexOf(c), 1); k.nhai = .4; bao(g, 'an', { x: k.x, y: k.y }); } } }
    if (k.metT <= 0) { k.tt = 'san'; k.mau = k.max * .4; bao(g, 'hoiSuc', { ma: k.loai }); }
  } else if (k.loai === 'Q02') {                      // Trê Cụ: há miệng hút tầng đáy
    k.chuKy += dt; const p = k.chuKy % 8; k.hut = p > 5 ? 1 : 0;
    if (!k.hut) { if (k.nghi <= 0 || !k.dich) { k.dich = 260 + g.r() * (g.W - 620); k.nghi = 6; } tx = k.dich; ty = 690; v = 75; }
    else if (g.ca.length) for (const f of g.ca) if (kc(f, k) < 105 && duoc(f) && !k.moi) { an(f); k.moi = 1; break; }
    if (!k.hut) k.moi = 0;
  } else {
    if (k.t > q.o) { k.tt = 'di'; for (const m of k.bung) g.dem.mat++; if (k.bung.length) bao(g, 'matCa'); k.bung = []; k.tuDi = 1; }
    const duoi = g.quai.filter(o => o !== k).map(o => o.nham);   // mỗi con nhắm một con cá khác nhau
    const moi = g.ca.filter(f => duoc(f) && (!q.nho || f.co < 2 || g.luot >= 3)).sort((a, b) => duoi.includes(a.id) - duoi.includes(b.id) || kc(a, k) - kc(b, k))[0]; k.nham = moi && k.nghi <= 0 ? moi.id : 0;
    if (moi && k.nghi <= 0) { tx = moi.x; ty = moi.y; v = q.v * (1 + .07 * (g.luot - 1)); if (kc(moi, k) < 62) an(moi); }
    else { if (!k.dich || Math.abs(k.dich - k.x) < 40) k.dich = 160 + g.r() * (g.W - 320); tx = k.dich; ty = k.loai === 'D01' ? 620 : 560 + Math.sin(k.t * 2) * 60; v = 80; }
  }
  const d = Math.hypot(tx - k.x, ty - k.y) || 1, a = 1 - Math.exp(-3 * dt), m = Math.min(1, d / 40) * v * (k.dau > 0 ? .35 : 1);
  k.vx += ((tx - k.x) / d * m - k.vx) * a; k.vy += ((ty - k.y) / d * m - k.vy) * a; k.x += k.vx * dt; k.y += k.vy * dt;
  if (k.tt !== 'di') { k.x = kep(k.x, 60, g.W - 60); k.y = Math.min(k.y, 745); }
  if (Math.abs(k.vx) > 10) k.huong = k.vx > 0 ? 1 : -1;
  if (k.tt === 'di' && (k.x > g.W + 180 || k.y < -150)) {
    g.quai.splice(g.quai.indexOf(k), 1);
  }
}
function vaoKhach(g, ma, i) {
  g.lanKhach++; const q = QUAI[ma], mau = q.mau * (ma === 'Q02' ? 1 : KHOE[Math.max(0, g.luot - 1)]) * (.8 + .25 * (g.man - 1));
  g.quai.push({ id: g.id++, loai: ma, x: q.cua === 'cong' ? g.W - 90 - i * 40 : q.cua === 'day' ? 70 : 350 + g.r() * (g.W - 700), y: q.cua === 'cong' ? g.congY - i * 45 : q.cua === 'day' ? 690 : 60,
    vx: 0, vy: 0, huong: ma === 'Q02' ? 1 : -1, mau, max: mau, tt: 'san', t: 0, an: 0, bung: [], nghi: (ma === 'Q01' ? 3 : 1.5) + i * .8, dau: 0, cham: 0, metT: 0, hut: 0, chuKy: 0 });
  bao(g, 'vao', { ma, x: g.quai[g.quai.length - 1].x, i });
}
/* tự lưu: đổi ván đang chơi thành chữ và ngược lại. Đổi luật làm ván cũ không chạy được nữa thì tăng BAN_LUU */
const BAN_LUU = 1;
function dongGoi(g) {
  const so = c => c ? g.cho.indexOf(c) : -1, ca = f => Object.assign({}, f, { toi: so(f.toi) });
  return JSON.stringify(Object.assign({}, g, { luuBan: BAN_LUU, sk: [], ca: g.ca.map(ca),
    cho: g.cho.map(c => Object.assign({}, c, { trung: null })), trung: g.trung.map(e => Object.assign({}, e, { cho: so(e.cho) })),
    quai: g.quai.map(k => Object.assign({}, k, { bung: k.bung.map(m => ({ ca: ca(m.ca), t: m.t })) })) }));
}
function moGoi(chu) {
  try {
    const d = JSON.parse(chu); if (!d || d.luuBan !== BAN_LUU || d.pha !== 'choi' || !(d.W > 0)) return null;
    const g = Object.assign(taoVan(d.W, 1, { man: d.man }), d), noi = f => { f.toi = g.cho[f.toi] || null; };
    g.ca.forEach(noi); g.quai.forEach(k => k.bung.forEach(m => noi(m.ca)));
    g.trung.forEach(e => { e.cho = g.cho[e.cho]; e.cho.trung = e; });
    return g;
  } catch (e) { return null; }
}
const DICH_TEN = {}; for (const m in QUAI) DICH_TEN[m] = QUAI[m].ten;
root.Luat = { taoVan, dongGoi, moGoi, dangDanh, SO_DOI, DAI, LUOT, QUAI, daiMan, timQuai,  buoc, thaMoi, mua, gia, moCong, nhat, quet, giucTrung, chamKhach, muc, bacNuoc, soLon, CA, BAN, CAM, BOT, RAU, CHOI, TIA, DICH_TEN, CUU, DOI, HAN, TIEN, conSong, MUC, H, MAT, DAY, CO };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
