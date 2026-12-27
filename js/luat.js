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

const CA = {
  C00: { ten: 'Cá vàng',  gia: 100, tang: [400, 690], co: [92, 125, 172], v: 70, sp: 'Đẻ trứng vàng' },
  C01: { ten: 'Cá chép',  gia: 150, tang: [640, 775], co: [88, 122, 178], v: 58, ngoc: 'f05', nhip: 30, sp: 'Ăn cám thừa ở đáy' },
  C02: { ten: 'Cá mè',    gia: 120, tang: [365, 480], co: [86, 118, 168], v: 82, ngoc: 'f04', nhip: 28, sp: 'Lọc nước tầng mặt' },
  C03: { ten: 'Cá trắm',  gia: 200, tang: [420, 720], co: [92, 130, 200], v: 52, ngoc: 'f06', nhip: 30, sp: 'Chỉ ăn rau, nhả ngọc đỏ' },
  C15: { ten: 'Cá bống tượng', gia: 300, tang: [540, 760], co: [92, 130, 196], v: 60, san: 1, sp: 'Lớn lên ăn cá nhỏ, đẻ kim cương' },
};
const BAN = {
  E03: { ten: 'Trai sông',     gia: 250, sp: 'Lọc nước đục' },
  E01: { ten: 'Tôm càng xanh', gia: 280, sp: 'Hất cám rơi lên lại' },
  E17: { ten: 'Ốc bươu đen',   gia: 320, sp: 'Trứng nở nhanh gấp đôi' },
  E18: { ten: 'Dộp',           gia: 360, sp: 'Phụt nước đẩy khách ở đáy' },
};
const CAM = [ // bốn bậc thức ăn chính
  { ten: 'Cám',           anh: 'f01', bo: 26, gia: 4,  nang: 0 },
  { ten: 'Giun quế',      anh: 'f12', bo: 36, gia: 5,  nang: 180 },
  { ten: 'Bánh đậu nành', anh: 'f13', bo: 48, gia: 7,  nang: 380 },
  { ten: 'Ngô ủ',         anh: 'f03', bo: 64, gia: 9,  nang: 700 },
];
const BOT = { ten: 'Bột trứng', anh: 'f11', gia: 3 };
const RAU = { ten: 'Rau cỏ', anh: 'f02', bo: 40, gia: 5 };
const TIA = [
  { ten: 'Ống tre',    st: 1,   nang: 0 },
  { ten: 'Ống đôi',    st: 1.7, nang: 200 },
  { ten: 'Hoa sen',    st: 2.7, nang: 420 },
  { ten: 'Sấm ngọc',   st: 4.2, nang: 800 },
  { ten: 'Long châu',  st: 6.5, nang: 1400 },
];
const QUA = { D01: [50, 20], Q01: [90, 30], Q02: [600, 0] };   // quà khi đuổi được khách: [mức đầu, thêm mỗi lượt ghé]
const DICH = 3 ; // khách ăn nhiều nhất 3 con mỗi lần ghé
const DICH_TEN = { D01: 'Cá lóc', Q01: 'Tí Tách', Q02: 'Trê Cụ' };
const CUU = 8;   // giây còn cứu được cá đã bị nuốt
const MUC = 8;   // số cá lớn cần có

function taoVan(W, seed) {
  let s = (seed || 1) >>> 0;
  const g = {
    W, H, MAT, DAY, man: 1, t: 0, tien: 200, trong: 92, ca: [], cam: [], trung: [], bot: [], ban: [],
    khach: null, bao: null, lanKhach: 0, choKhach: 95, camLv: 0, tiaLv: 0, cong: 0, congMo: 0,
    pha: 'choi', mo: {}, sk: [], id: 1, dem: { an: 0, nhat: 0, vo: 0, hong: 0, mat: 0, doi: 0, moi: 0, qua: 0, duoi: 0, cuu: 0, thua: 0 },
    r() { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
  g.cho = [];
  for (let i = 0; i < 6; i++) {
    g.cho.push({ x: 186 + Math.sin(i * 1.9) * 26, y: 385 + i * 62, ben: 0, trung: null });
    g.cho.push({ x: W - 186 + Math.sin(i * 1.7 + 1) * 26, y: 385 + i * 62, ben: 1, trung: null });
  }
  g.congX = W - 105; g.congY = 742;
  themCa(g, 'C00', 60); themCa(g, 'C00', 30);
  g.ca[0].co = 1; g.ca[0].lon = 90; g.ca[1].co = 1; g.ca[1].lon = 20;
  g.sk.length = 0;
  moKhoa(g);
  return g;
}
const bao = (g, loai, d) => g.sk.push(Object.assign({ loai }, d));
const kc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const kep = (v, a, b) => v < a ? a : v > b ? b : v;
const conSong = f => HAN[CO[f.co]] - (f.doi - DOI) / KY[CO[f.co]];   // giây còn lại trước khi chết đói
const soLon = g => g.ca.filter(f => f.co === 2).length;
const coLon = (g, l) => g.ca.some(f => f.loai === l && f.co === 2);
const bacNuoc = g => g.trong >= 70 ? 3 : g.trong >= 45 ? 2 : g.trong >= 22 ? 1 : 0;

function themCa(g, loai, doi) {
  const k = CA[loai], f = { id: g.id++, loai, co: 0, lon: 0, doi: doi === undefined ? 45 : doi,
    x: 300 + g.r() * (g.W - 600), y: MAT + 30, vx: 0, vy: 60, huong: g.r() < .5 ? -1 : 1, dx: 0, dy: 0, cho: 0, de: 5, ngoc: k.nhip, so: 0, nhai: 0, lo: 0 };
  f.dx = f.x; f.dy = k.tang[0] + 60; f.cho = 1.5; g.ca.push(f); bao(g, 'tha', { x: f.x }); return f;
}
function moKhoa(g) {
  const n = Math.max(soLon(g), g.dinh || 0); g.dinh = n;
  const mo = k => { if (!g.mo[k]) { g.mo[k] = 1; bao(g, 'mo', { ma: k }); } };
  mo('C00');
  if (n >= 1) mo('C01');
  if (n >= 2) { mo('C02'); mo('cam'); }
  if (n >= 3) { mo('C03'); mo('rau'); mo('tia'); mo('C15'); }
  if (n >= 3 || g.lanKhach >= 1) mo('tia');
  if (n >= 4) { mo('E03'); mo('E17'); }
  if (n >= 5) { mo('E01'); mo('E18'); }
}
function muc(g) { return { so: soLon(g), can: MUC, loai: ['C01', 'C02', 'C03'].map(l => [l, coLon(g, l)]) }; }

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
  if (BAN[ma]) return g.ban.some(b => b.loai === ma) || g.ban.length >= 3 ? null : BAN[ma].gia;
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
  else if (BAN[ma]) g.ban.push({ id: g.id++, loai: ma, x: ma === 'E17' ? 186 : 400 + g.ban.length * 230, y: ma === 'E17' ? 700 : DAY - 6, cho: 0, huong: 1, ben: 0, lam: 0 });
  else if (ma === 'cam') g.camLv++; else g.tiaLv++;
  bao(g, 'mua', { ma }); return true;
}
function moCong(g) {
  const k = g.khach;
  if (k && k.loai === 'Q02' && k.tt === 'met' && Math.abs(k.x - g.congX) < 270) {
    k.tt = 'di'; g.congMo = 4; traCa(g, k); bao(g, 'tien'); return true;
  }
  if (g.cong > 0) { bao(g, 'chuaCong'); return false; }
  g.cong = 50; g.congMo = 4; bao(g, 'cong'); return true;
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
/* chạm vào khách: phun nước, hoặc thao tác riêng khi nó đã mệt */
function chamKhach(g, x, y) {
  const k = g.khach; if (!k || k.tt === 'di') return false;
  const r = k.loai === 'Q02' ? 175 : 115;
  if (Math.hypot(k.x - x, (k.y - y) * 1.15) > r) return false;
  if (k.tt === 'met') {
    if (k.loai === 'Q01') {
      k.cham++; bao(g, 'chamBau', { x: k.x, y: k.y, n: k.cham });
      if (k.cham >= 3) { k.tt = 'di'; traCa(g, k); }
      return true;
    }
    bao(g, 'dongVien', { x: k.x, y: k.y }); return true;
  }
  danh(g, k, TIA[g.tiaLv].st, x, y); return true;
}
function danh(g, k, st, x, y) {
  k.mau -= st; k.dau = .25; k.vx = kep(k.vx + (k.x > x ? 1 : -1) * 26, -170, 170);
  bao(g, 'trung', { x, y, lv: g.tiaLv });
  if (k.mau <= 0) {
    if (k.loai === 'D01') { k.tt = 'di'; traCa(g, k); }
    else { k.tt = 'met'; k.metT = k.loai === 'Q01' ? 7 : 26; k.cham = 0; k.hut = 0; k.vx *= .2; bao(g, 'met', { ma: k.loai }); }
  }
}
/* quà rơi ra thành xu và ngọc: khách ghé càng muộn, màn càng cao thì quà càng lớn */
function roiQua(g, k) {
  const [dau, them] = QUA[k.loai], tong = Math.round((dau + them * Math.max(0, g.lanKhach - 1)) * (1 + .5 * (g.man - 1))), mieng = [];
  let con = tong; const loai = Object.keys(TIEN).sort((a, b) => TIEN[b] - TIEN[a]).filter(a => TIEN[a] <= tong / 2);
  for (const a of loai) while (con >= TIEN[a] && mieng.length < 7) { mieng.push(a); con -= TIEN[a]; }
  mieng.forEach((a, i) => g.bot.push({ id: g.id++, x: kep(k.x + (i - (mieng.length - 1) / 2) * 78, 70, g.W - 70), y: kep(k.y + (i % 2) * 50, MAT + 60, DAY - 30), anh: a, gia: TIEN[a], t: 0, noi: 0 }));
  const gia = mieng.reduce((s, a) => s + TIEN[a], 0); g.dem.qua += gia; bao(g, 'qua', { x: k.x, y: k.y, gia });
}
function traCa(g, k) {
  g.dem.duoi++; roiQua(g, k);
  for (const m of k.bung) { const f = m.ca; f.x = kep(k.x + (g.r() - .5) * 90, 60, g.W - 60); f.y = kep(k.y - 20, MAT + 40, DAY - 40); f.so = 3; f.vy = -120; g.ca.push(f); g.dem.cuu++; bao(g, 'cuu', { x: f.x, y: f.y }); }
  k.bung = []; bao(g, 'duoi', { ma: k.loai, x: k.x, y: k.y });
}

/* ---------- từng nhịp thời gian ---------- */
function buoc(g, dt) {
  if (g.pha === 'thang' || g.pha === 'thua') return;
  g.t += dt; g.cong = Math.max(0, g.cong - dt);
  if (g.congMo > 0) { g.congMo -= dt; g.trong += dt * 33 / 4; }
  let d = .24;                                         // ao tự lắng
  for (const f of g.ca) d -= f.loai === 'C02' ? (f.co === 2 ? -.06 : .02) : .035 + f.co * .022;
  for (const b of g.ban) if (b.loai === 'E03') d += .45;
  g.trong = kep(g.trong + d * dt, 0, 100);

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
      const b = bacNuoc(g);
      if (!b) { g.dem.hong++; bao(g, 'hong', { x: e.x, y: e.y }); }
      else { g.bot.push({ id: g.id++, x: e.x + (e.cho.ben ? -34 : 34), y: e.y, anh: 'f0' + (6 + b), gia: TIEN['f0' + (6 + b)], t: 0, noi: 0 }); bao(g, 'no', { x: e.x, y: e.y, b }); }
    }
  }
  for (let i = g.bot.length - 1; i >= 0; i--) {
    const b = g.bot[i]; b.t += dt;
    if (b.y > MAT + 34) { b.y -= 48 * dt; b.x += Math.sin(b.t * 2 + b.id) * 14 * dt; } else { b.noi += dt; if (b.noi > 8) { g.bot.splice(i, 1); g.dem.vo++; bao(g, 'vo', { x: b.x, y: b.y }); } }
  }
  for (const b of g.ban) buocBan(g, b, dt);
  buocKhach(g, dt);
  moKhoa(g);
  // hết sạch tiền thì hàng xóm cho cám, tối đa ba lần mỗi ván
  if (g.tien < 5 && !g.cam.length && !g.bot.length && !g.trung.length && g.ca.length) { g.can = (g.can || 0) + dt; if (g.can > 6 && (g.xin || 0) < 3) { g.xin = (g.xin || 0) + 1; g.can = 0; g.tien += 40; bao(g, 'hangXom'); } } else g.can = 0;
  const m = muc(g);
  if (g.pha === 'choi' && !g.khach && !g.bao && m.so >= m.can && m.loai.every(l => l[1])) { g.pha = 'trum'; g.bao = { loai: 'Q02', t: 7, ben: -1 }; bao(g, 'baoTrum'); }
  if (!g.ca.some(f => f.loai === 'C00') && g.tien < 100 && !g.trung.length && !g.bot.length && !(g.khach && g.khach.bung.length)) { g.pha = 'thua'; bao(g, 'thua'); }
}

function buocCa(g, f, i, dt) {
  const k = CA[f.loai], co = k.co[f.co], kh = g.khach;
  f.doi += KY[CO[f.co]] * dt; f.cho -= dt; f.nhai = Math.max(0, f.nhai - dt); f.so = Math.max(0, f.so - dt); f.lo = Math.max(0, f.lo - dt);
  if (f.doi <= DOI) f.keu = 0; else if (!f.keu) { f.keu = 1; bao(g, 'doi', { ma: f.loai, san: k.san && f.co === 2 }); }
  if (conSong(f) <= 0) { g.ca.splice(i, 1); g.dem.mat++; g.dem.doi++; bao(g, 'chetDoi', { x: f.x, y: f.y, ten: k.ten, ca: f }); return; }
  let toc = k.v, muc = null;
  // sợ khách
  if (kh && kh.tt === 'san' && kc(f, kh) < 230 && f.co < 2) { f.so = Math.max(f.so, .8); f.dx = kep(f.x + (f.x - kh.x) * 2, 80, g.W - 80); f.dy = kep(f.y + (f.y - kh.y) * 2, MAT + 40, DAY - 60); f.cho = 1; toc *= 1.75; }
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
  if (f.kc) { f.kc = Math.max(0, f.kc - dt); if (!f.kc) { g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: 'f14', gia: TIEN.f14, t: 0, noi: 0 }); bao(g, 'ngoc', { x: f.x, y: f.y, ma: 'f14' }); } }
  const yen = f.co === 2 && f.doi < 85 && !f.so;
  if (yen && f.loai === 'C00') {
    f.de -= dt;
    if (f.de <= 0 && !muc) {
      if (!f.toi || f.toi.trung) f.toi = g.cho.filter(c => !c.trung && !g.ca.some(o => o !== f && o.toi === c)).sort((a, b) => kc(a, f) - kc(b, f))[0] || null;
      if (f.toi) {
        f.dx = f.toi.x + (f.toi.ben ? -40 : 40); f.dy = f.toi.y; f.cho = 1; toc *= 1.4;
        if (Math.hypot(f.dx - f.x, f.dy - f.y) < 55) { const c = f.toi; c.trung = { id: g.id++, x: c.x, y: c.y, t: 0, cho: c }; g.trung.push(c.trung); f.toi = null; f.de = 13; bao(g, 'de', { x: c.x, y: c.y }); }
      }
    }
  } else f.toi = null;
  if (yen && k.ngoc) {
    f.ngoc -= dt * (f.loai === 'C02' && g.ca.filter(o => o.loai === 'C02' && o.co === 2).length >= 3 ? 1.6 : 1);
    if (f.ngoc <= 0) { f.ngoc = k.nhip; g.bot.push({ id: g.id++, x: f.x, y: f.y, anh: k.ngoc, gia: TIEN[k.ngoc], t: 0, noi: 0 }); bao(g, 'ngoc', { x: f.x, y: f.y }); }
  }
  if (!muc && f.cho <= 0) { f.dx = 110 + g.r() * (g.W - 220); f.dy = k.tang[0] + g.r() * (k.tang[1] - k.tang[0]); f.cho = 2.5 + g.r() * 4; if (!f.toi) toc *= .8; }
  if (kh && kh.hut > 0 && kc(f, kh) < 430 && f.y > 560) { f.vx += (kh.x - f.x) * 1.5 * dt; f.vy += (kh.y - f.y) * 1.5 * dt; }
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
    const k = g.khach;
    if (k && b.cho <= 0 && (k.tt === 'san' || k.tt === 'vao') && k.y > 560 && Math.abs(k.x - b.x) < 260) { b.cho = 5; b.lam = 1.1; b.huong = k.x > b.x ? 1 : -1; danh(g, k, 4 + g.tiaLv * 1.5, b.x, k.y); k.vy -= 160; bao(g, 'phut', { x: b.x, y: b.y }); }
    else if (k && k.y > 560 && b.cho < 3) { const s = kep(k.x - b.x, -40 * dt, 40 * dt); b.x += s; }
  }
}

function buocKhach(g, dt) {
  if (g.bao) { g.bao.t -= dt; if (g.bao.t <= 0) { vaoKhach(g, g.bao); g.bao = null; } }
  const k = g.khach;
  if (!k) {
    if (g.pha !== 'choi' || g.bao) return;
    if (soLon(g) >= 1) g.choKhach -= dt * (g.trong < 45 ? 2 : 1);   // nước đục thì khách mò tới nhanh gấp đôi
    if (g.choKhach <= 0) { g.choKhach = 70 + g.r() * 22; const loai = g.lanKhach >= 1 && g.lanKhach % 2 === 1 ? 'Q01' : 'D01'; g.bao = { loai, t: 5, ben: loai === 'D01' ? 1 : 0 }; bao(g, 'baoKhach', { ma: loai }); }
    return;
  }
  k.t += dt; k.dau = Math.max(0, k.dau - dt); k.nghi -= dt;
  for (let i = k.bung.length - 1; i >= 0; i--) { k.bung[i].t -= dt; if (k.bung[i].t <= 0 && k.tt !== 'met') { k.bung.splice(i, 1); g.dem.mat++; bao(g, 'matCa'); } }
  let tx = k.x, ty = k.y, v = 0;
  const an = f => { g.ca.splice(g.ca.indexOf(f), 1); f.toi = null; k.bung.push({ ca: f, t: CUU }); k.an++; k.nghi = k.loai === 'Q02' ? 1.6 : 4.5; bao(g, 'nuot', { x: k.x, y: k.y }); };
  const duoc = f => k.an < DICH && !(f.loai === 'C00' && g.ca.filter(o => o.loai === 'C00').length <= 1);
  if (k.tt === 'di') {
    if (k.loai === 'Q01') { ty = -200; v = 210; } else { tx = g.W + 260; ty = g.congY; v = 330; }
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
    if (k.t > (k.loai === 'D01' ? 24 : 28)) { k.tt = 'di'; for (const m of k.bung) g.dem.mat++; if (k.bung.length) bao(g, 'matCa'); k.bung = []; k.tuDi = 1; }
    const moi = g.ca.filter(f => duoc(f) && (k.loai !== 'D01' || f.co < 2)).sort((a, b) => kc(a, k) - kc(b, k))[0];
    if (moi && k.nghi <= 0) { tx = moi.x; ty = moi.y; v = k.loai === 'D01' ? 148 : 105; if (kc(moi, k) < 62) an(moi); }
    else { if (!k.dich || Math.abs(k.dich - k.x) < 40) k.dich = 160 + g.r() * (g.W - 320); tx = k.dich; ty = k.loai === 'D01' ? 620 : 560 + Math.sin(k.t * 2) * 60; v = 80; }
  }
  const d = Math.hypot(tx - k.x, ty - k.y) || 1, a = 1 - Math.exp(-3 * dt), m = Math.min(1, d / 40) * v * (k.dau > 0 ? .35 : 1);
  k.vx += ((tx - k.x) / d * m - k.vx) * a; k.vy += ((ty - k.y) / d * m - k.vy) * a; k.x += k.vx * dt; k.y += k.vy * dt;
  if (k.tt !== 'di') { k.x = kep(k.x, 60, g.W - 60); k.y = Math.min(k.y, 745); }
  if (Math.abs(k.vx) > 10) k.huong = k.vx > 0 ? 1 : -1;
  if (k.tt === 'di' && (k.x > g.W + 180 || k.y < -150)) {
    g.khach = null;
    if (k.loai === 'Q02') { for (const b of g.bot) { g.tien += b.gia; g.dem.nhat += b.gia; } g.bot = []; g.pha = 'thang'; bao(g, 'thang'); }
  }
}
function vaoKhach(g, b) {
  const n = g.lanKhach++, mau = { D01: 9 + n * 2, Q01: 15 + n * 2.5, Q02: 75 }[b.loai];
  g.khach = { loai: b.loai, x: b.loai === 'D01' ? g.W - 90 : b.loai === 'Q02' ? 70 : 350 + g.r() * (g.W - 700), y: b.loai === 'D01' ? g.congY : b.loai === 'Q02' ? 690 : 60,
    vx: 0, vy: 0, huong: b.loai === 'Q02' ? 1 : -1, mau, max: mau, tt: 'san', t: 0, an: 0, bung: [], nghi: b.loai === 'Q01' ? 3 : 1.5, dau: 0, cham: 0, metT: 0, hut: 0, chuKy: 0 };
  bao(g, 'vao', { ma: b.loai, x: g.khach.x });
}
root.Luat = { taoVan, buoc, thaMoi, mua, gia, moCong, nhat, giucTrung, chamKhach, muc, bacNuoc, soLon, CA, BAN, CAM, BOT, RAU, TIA, DICH_TEN, CUU, DOI, HAN, TIEN, conSong, MUC, H, MAT, DAY, CO };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
