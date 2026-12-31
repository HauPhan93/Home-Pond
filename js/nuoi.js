/* Ao Nhà - màn hình ao nuôi riêng ("Ao nhà mình"): cho ăn, mua cá, thẻ cá, bảng giá, sao lưu. Luật ở luatnuoi.js, vẽ chung với ve.js. */
(function () {
'use strict';
const L = window.Luat, N = Dich.duLieu(window.LuatNuoi), K = window.Choi, $ = i => document.getElementById(i), VND = K.VND, R = Math.random;
let n = N.moGoi(K.luu.doc('nuoi', null), Date.now()) || N.tao(Date.now()), g = null, mo = false, xem = new Map(), di = [], chon = 0, hoan = null, henNoi = 0, nhip = 0, daLuu = 0, khoa = false;
const ts = l => N.CA[l].ten ? N.CA[l] : L.CA[l], ten = l => ts(l).ten, ao = () => K.aoNay, dan = () => N.dan(n, ao()), key = () => N.ngayKey(Date.now()), so = v => v.toLocaleString(Dich.vung);
const gon = l => { const t = (ts(l).gon || ten(l)).replace(/^Cá /, ''); return t[0].toUpperCase() + t.slice(1); };
const luuLai = () => { if (!khoa) K.luu.ghi('nuoi', N.dongGoi(n)); daLuu = 0; };
const TO9 = [88, 122, 200];                              // cá chép rồng nuôi từ nhỏ nên có cỡ riêng cho lúc bé

function noi(chu, giay) { const o = $('rNhac'); o.textContent = chu; o.className = 'co'; clearTimeout(henNoi); henNoi = setTimeout(() => { o.className = ''; }, (giay || 4) * 1000); }

/* ---------- đàn cá trên màn hình ---------- */
function xepCa(moiVao) {
  const co = new Set();
  for (const f of dan()) {
    co.add(f.id); const k = ts(f.l), c = f.l === 'C09' ? TO9 : k.co; let v = xem.get(f.id);
    if (!v) { v = { id: f.id, loai: f.l, m: f.m, x: 90 + f.id * .618 % 1 * (g.W - 290), y: moiVao ? k.tang[0] + R() * (k.tang[1] - k.tang[0]) : L.MAT + 30, vx: 0, vy: moiVao ? 0 : 60, huong: R() < .5 ? -1 : 1, dx: 0, dy: 0, cho: 0, nhai: 0, doi: 0, lo: 0, co: 2, v: k.v, tang: k.tang }; v.dx = v.x; v.dy = k.tang[0] + 40; if (!moiVao) { v.cho = 1.5; Ve.song(v.x); } xem.set(f.id, v); }
    v.lon = f.lon; v.h = N.lo(f); v.mac = window.TiemCa ? TiemCa.macCua(f) : null; v.ban = f.lon >= 1 ? 2 : N.banDuoc(f) ? 1 : 0; v.chon = f.id === chon;
    v.to = (f.lon < N.LO ? c[0] + (c[1] - c[0]) * f.lon / N.LO : c[1] + (c[2] - c[1]) * (f.lon - N.LO) / (1 - N.LO)) * Math.pow(f.k, f.lon < N.LO ? 0 : .7);
  }
  for (const id of xem.keys()) if (!co.has(id)) xem.delete(id); if (window.TiemCa) TiemCa.gapDan();
  g.ca = [...xem.values(), ...di];
}
const cho = v => 90 + v.id * .618 % 1 * (g.W - 290);      // mỗi con có một chỗ quen, đi loanh quanh đó để đàn không túm vào giữa ao
function boi(v, dt) {
  let toc = v.v * .8, muc = null; v.cho -= dt; v.nhai = Math.max(0, v.nhai - dt);
  if (v.di) { v.dx = v.di; v.dy = v.y; toc = 260; }
  else {
    let gan = 1e9; for (const c of g.cam) { if (!c.ai.includes(v.id)) continue; const d = Math.hypot(c.x - v.x, c.y - v.y); if (d < gan) { gan = d; muc = c; } }
    if (muc) { v.dx = muc.x; v.dy = muc.y; toc = v.v * 2.2; if (gan < v.to * .36) { g.cam.splice(g.cam.indexOf(muc), 1); v.nhai = .45; v.cho = 0; muc = null; } }
    else if (v.cho <= 0) { v.dx = cho(v) + (R() - .5) * 340; v.dx = Math.max(70, Math.min(g.W - 170, v.dx)); v.dy = v.tang[0] - 20 + ((v.id * .382 + .3) % 1 * .7 + R() * .3) * (v.tang[1] - v.tang[0] + 70); v.cho = 2.5 + R() * 4.5; }
  }
  const ex = v.dx - v.x, ey = v.dy - v.y, d = Math.hypot(ex, ey) || 1, m = Math.min(1, d / 70) * toc, a = 1 - Math.exp(-(muc || v.di ? 3 : 1.3) * dt);
  v.vx += (ex / d * m - v.vx) * a; v.vy += (ey / d * m * .8 - v.vy) * a; v.x += v.vx * dt; v.y = Math.max(L.MAT + 26, Math.min(L.DAY - 8, v.y + v.vy * dt)); if (!v.di) v.x = Math.max(40, Math.min(g.W - 40, v.x));
  if (Math.abs(v.vx) > 7) v.huong = v.vx > 0 ? 1 : -1;
}
/* đồng đội ở ao riêng: chỉ đi dạo cho vui mắt, mỗi bạn một nhịp riêng; không dùng luật đánh quái, nhặt tiền của màn chơi */
const NEO = { E17: 120, E02: 150, E03: .3, E18: .64 }, CAO = { E17: 600, E06: L.MAT - 34, E02: 262, E08: 520, E00: 560, E19: 226, E20: 500, E07: 690 }, DAO = { E08: [.19, 110, .31, 110], E00: [.1, 70, .17, 70], E07: [.13, 90, .21, 60], E20: [.15, 120, .23, 90], E19: [.21, 130, .5, 26], E06: [.12, 45, 0, 0], E01: [.09, 55, 0, 0], E04: [.11, 45, 0, 0], E09: [.08, 60, 0, 0] };
const cuaAo = () => (n.ban[ao()] || []).filter(m => L.BAN[m]), choDi = (b, t) => { const d = DAO[b.loai], k = b.id * 1.9; return [g.W * (.46 + .3 * Math.sin(t * d[0] + k)), (CAO[b.loai] || L.DAY - 6) + d[3] * Math.sin(t * d[2] + k)]; };
function xepBan() {
  const ds = cuaAo(); g.ban = g.ban.filter(b => ds.includes(b.loai));
  for (const m of ds) if (!g.ban.some(b => b.loai === m)) { const b = { id: 9e5 + Object.keys(L.BAN).indexOf(m), loai: m, x: 0, y: CAO[m] || L.DAY - 6, huong: 1, ben: 0, lam: 0, cho: 4 + R() * 8 }; if (DAO[m]) [b.x, b.y] = choDi(b, g.t); else b.x = NEO[m] < 1 ? NEO[m] * g.W : NEO[m]; if (m === 'E20') b.dan = Array.from({ length: 6 }, (_, j) => ({ x: b.x - 40 + j % 3 * 40, y: b.y + (j >> 1) * 30, huong: 1, kep: j * .4, lam: 0 })); g.ban.push(b); }
}
function den(o, x, y, v, dt) { const ex = x - o.x, ey = y - o.y, d = Math.hypot(ex, ey) || 1, m = Math.min(d, v * dt); o.x += ex / d * m; o.y += ey / d * m; if (Math.abs(ex) > 8 || Math.abs(ex / d * m) > 12 * dt) o.huong = ex > 0 ? 1 : -1; }
function dao(b, dt) {
  const m = b.loai; b.lam = Math.max(0, b.lam - dt); if ((b.cho -= dt) < 0) { b.cho = 7 + R() * 9; if (m === 'E18' || m === 'E02' || m === 'E04') b.lam = m === 'E18' ? 1 : .4; }
  if (m === 'E17' && g.sen === false) { b.y = L.DAY - 10; den(b, 330 + 110 * Math.sin(g.t * .05), L.DAY - 10, 60, dt); } else if (m === 'E17') { b.x = NEO.E17; den(b, b.x, 560 + 100 * Math.sin(g.t * .14), 60, dt); } else if (DAO[m]) { const [x, y] = choDi(b, g.t); den(b, x, y, DAO[m][1], dt); } else if (m === 'E02') L.nhayLa(g, b, dt); else L.nhayDay(g, b, dt);
  if (b.dan) b.dan.forEach((t, i) => { t.lam = Math.max(0, t.lam - dt); den(t, b.x + (i % 3 - 1) * 78 - b.huong * (i >> 1) * 12, b.y + ((i >> 1) - 1) * 46 + 8 * Math.sin(g.t * 1.6 + i), 150, dt); });
}
function khung(dt) {
  if (document.hidden) return; g.t += dt;
  for (const v of g.ca) boi(v, dt); for (const b of g.ban) dao(b, dt);
  for (let i = g.cam.length - 1; i >= 0; i--) { const c = g.cam[i]; c.t += dt; c.y = Math.min(L.DAY - 10, c.y + 62 * dt); if (c.t > 14) g.cam.splice(i, 1); }
  for (let i = di.length - 1; i >= 0; i--) if (di[i].x < -160 || di[i].x > g.W + 160) { di.splice(i, 1); xepCa(); }
  if ((nhip += dt) > .5) { nhip = 0; troi(); const f = chon && lay(); if (f) veCa($('eHinh'), f, .1); }
  { const v = chon && xem.get(chon); if (v && v.mac && v.mac.hu) { TiemCa.veThe($('eHinh'), v.mac.hu, g.t); $('eHinh').dataset.ma = ''; } }
  if ((daLuu += dt) > 20) luuLai();
  if ($('tiem').hidden) Ve.ve(g, dt);          // tiệm đang che kín ao thì khỏi vẽ ao
}
/* cho giờ thật trôi; vang: gộp những gì xảy ra lúc tắt game thành một câu */
function troi(vang) {
  const sk = N.troi(n, Date.now(), R), dem = { lo: 0, du: 0, de: 0 }; for (const e of sk) dem[e.loai] += e.so || 1;
  if (!mo) return dem; if (sk.length) luuLai();
  if (vang) { const ds = [dem.du && Dich`${dem.du} con đã đủ ký`, dem.de && Dich`cá mẹ đẻ ${dem.de} con`, dem.lo && Dich`lộ ra ${dem.lo} cá hiếm`].filter(Boolean); if (ds.length) noi(Dich('Lúc bạn vắng: ') + ds.join(', ') + '!', 7); }
  xepCa(vang); if (!vang) for (const e of sk) if (e.ao === ao()) { const v = xem.get(e.f.id); if (e.loai === 'lo') { noi(Dich`${ten(e.f.l)} lộ ra là cá hiếm: ${N.tenHiem(e.f)}!`, 6); Am.keu('lon'); if (v) Ve.toe(v.x, v.y, 16); } else if (e.loai === 'de') { noi(Dich`Cá mẹ vừa đẻ ${e.so} con!`, 5); Am.keu('de'); } else if (v) Ve.noi(v.x, v.y - 60, Dich('Đủ ký!'), '#ffe27a'); }
  capNhat();
}

/* ---------- thanh trên và cột nút ---------- */
function capNhat() {
  const no = N.conNo(n, Date.now()), d = dan(), du = N.duKy(n, ao()).length, hai = K.aoCo.length > 1;
  $('rTien').textContent = K.QUAN(K.vi); $('rTen').textContent = L.AO[ao()].ten; $('rSo').textContent = `${d.length}/${N.SUC}`; $('rTruoc').hidden = $('rSau').hidden = !hai;
  $('rAn').classList.toggle('goi', !no && d.length > 0);
  { const s = N.sach(n, Date.now()); if (g) g.trong = 52 + 48 * s; $('rQuet').querySelector('u').style.transform = `scaleX(${s})`; $('rQuet').classList.toggle('goi', !s && d.length > 0); $('rQuet').setAttribute('aria-label', Dich`Quét ao, đang sạch ${Math.round(s * 100)}%`); }
  { const e = $('rXem').querySelector('em'); e.hidden = !du; e.textContent = du; } if (hoan && Date.now() > hoan.het) hoan = null; $('rHoan').hidden = !hoan; if (chon) veThe(); if (!$('rBang').hidden && $('rBang').dataset.kieu === 'dan') hinhDan();
}
/* mỗi lần bấm thả đúng một cục, ba con gần nhất ra đón; cục đầu lúc đói làm cả đàn no 12 giờ, các cục sau chỉ cho vui */
let soCuc = 0;
function choAn() {
  if (g.cam.length > 7) { noi(Dich('Cá còn no lắm, chưa cần ăn thêm.'), 2.5); return; }
  const doi = N.conNo(n, Date.now()) <= N.NO - 6e5; if (doi) { troi(); N.choAn(n, Date.now()); luuLai(); }
  const x = 130 + (++soCuc * .618 % 1) * (g.W - 420), y = L.MAT + 8; g.cam.push({ id: soCuc, x, y, t: 0, lv: 0, day: 0, ai: g.ca.filter(v => !v.di).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 3).map(v => v.id) }); Am.keu('moi'); if (!doi) return;
  noi(K.aoCo.length > 1 ? Dich('Cá ở tất cả các ao no 12 tiếng, tắt game vẫn lớn.') : Dich('Cả ao no 12 tiếng, tắt game cá vẫn lớn.'), 4); capNhat();
}
function quetAo() {
  if (N.sach(n, Date.now()) > .95) { noi(Dich('Ao còn sạch lắm, chưa cần quét.'), 2.5); return; }
  troi(); N.quetAo(n, Date.now()); luuLai(); for (let i = 0; i < 6; i++) setTimeout(() => { if (!mo) return; Ve.suKien({ loai: 'quet', x: g.W * (.12 + i * .145), y: 560 + (i % 2) * 130 }); if (i % 2 === 0) Am.keu('quet'); }, i * 170);
  noi(Dich('Ao sạch bong! Cá lớn nhanh hơn 10%.'), 4); capNhat();
}
function doiAo(b) { const ds = Object.keys(L.AO).filter(m => K.aoCo.includes(m)).sort((a, b) => L.AO[a].gia - L.AO[b].gia); dongThe(); K.aoNay = ds[(ds.indexOf(ao()) + b + ds.length) % ds.length]; Am.keu('nhat'); Ve.datAo(ao()); vaoAo(); }
function vaoAo() { Ve.xoaHet(); xem.clear(); di = []; g.cam = []; g.ban = []; xepBan(); xepCa(1); capNhat(); }

/* hình cá có viền trống dày, nên cắt sát con cá rồi mới vẽ cho vừa khung */
const sat = new WeakMap();
function vien(im) {
  let b = sat.get(im); if (b) return b; const w = 85, h = Math.max(1, Math.round(w * im.height / im.width)), o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 24) { const p = i % w, q = i / w | 0; if (p < x0) x0 = p; if (p > x1) x1 = p; if (q < y0) y0 = q; if (q > y1) y1 = q; }
  const k = im.width / w; b = x1 < x0 ? [0, 0, im.width, im.height] : [Math.max(0, x0 - 1) * k, Math.max(0, y0 - 1) * k, 0, 0]; if (x1 >= x0) { b[2] = Math.min(im.width, (x1 + 2) * k) - b[0]; b[3] = Math.min(im.height, (y1 + 2) * k) - b[1]; } sat.set(im, b); return b;
}
function veVua(o, im, le) { const x = o.getContext('2d'), [a, b, w, h] = vien(im), q = Math.min(o.width * (1 - le) / w, o.height * (1 - le) / h); x.clearRect(0, 0, o.width, o.height); x.drawImage(im, a, b, w, h, (o.width - w * q) / 2, (o.height - h * q) / 2, w * q, h * q); }
function veCa(o, f, le) { const h = N.lo(f), mac = window.TiemCa && TiemCa.macCua(f), a = mac && Ve.hinhMac(mac), im = a || Ve.hinhRieng(f.l, f.lon, h, f.m), ma = (a ? mac.ten : '') + f.id + '|' + h + '|' + (f.lon < N.LO) + '|' + !!im + (im ? im.width : 0); if (im && im.width && o.dataset.ma !== ma) { o.dataset.ma = ma; veVua(o, im, le); } }

/* ---------- thẻ cá: bán, thả đi, x là tắt ---------- */
const lay = () => dan().find(f => f.id === chon);
function moThe(id) { chon = id; $('rThe').classList.toggle('phai', xem.get(id).x < g.W * .5); $('rThe').hidden = false; hoiTha(0); Am.keu('nhat'); xepCa(); veThe(); }
function hoiTha(b) { $('eHoi').hidden = !b; for (const i of ['eNut', 'eGia', 'eCon']) $(i).hidden = !!b; }
function dongThe() { chon = 0; $('rThe').hidden = true; if (g) xepCa(); }
const muiTen = p => p > 0 ? `<i class="len">▲ ${p}%</i>` : p < 0 ? `<i class="xuong">▼ ${-p}%</i>` : '<i>0%</i>';
function veThe() {
  const f = lay(); if (!f) return dongThe(); const h = N.lo(f), k = N.CA[f.l], p = N.phanTram(f.l, key()), ban = N.banDuoc(f), tuoi = Math.floor((Date.now() - f.s) / N.NGAY), lech = f.k - 1;
  $('eTen').innerHTML = (window.TiemCa && TiemCa.tenMac(f) || ten(f.l)) + (h ? `<span class="${h === N.RIENG ? 'quy' : ''}">✦ ${N.tenHiem(f)}</span>` : ''); $('eTuoi').textContent = `${f.cai ? Dich('Cái') : Dich('Đực')}, ${tuoi ? tuoi + Dich(' ngày tuổi') : Dich('mới nuôi hôm nay')}`;
  $('eKy').textContent = (N.ky(f) < .1 ? Dich('Chưa tới 0,1 ký') : Dich`${so(N.ky(f))} ký`) + (f.lon < N.LO ? '' : lech > k.lech * .35 ? Dich(', to hơn thường') : lech < -k.lech * .35 ? Dich(', nhỏ hơn thường') : Dich(', cỡ thường'));
  $('eLon').firstChild.style.transform = `scaleX(${f.lon})`; $('eLon').classList.toggle('du', f.lon >= 1); const no = N.conNo(n, Date.now());
  { const s = Math.ceil(N.choBan(n, f, ao(), Date.now()) / 1e3), hai = v => String(v).padStart(2, '0'), o = $('eGio'); o.hidden = ban; o.className = no ? '' : 'dung'; o.textContent = `${Math.floor(s / 3600)}:${hai(Math.floor(s / 60) % 60)}:${hai(s % 60)}`; }   // đếm ngược tới mốc bán được; cá đói thì đồng hồ đứng lại
  $('eCon').textContent = f.lon >= 1 ? Dich('Đã lớn đủ ký') : !no ? Dich('Đang đói nên chưa lớn thêm') : Dich`Đã lớn ${Math.floor(f.lon * 100)}%`;
  $('eGia').innerHTML = `${ban ? VND(N.giaCa(f, key())) : VND(N.giaKy(f.l, key(), N.giaCua(f))) + Dich('/ký')} ${muiTen(p)}`; $('eBan').disabled = !ban; $('eChuyen').hidden = K.aoCo.length < 2;
  veCa($('eHinh'), f, .1);
}
function giaoLai(ca, tien, chu) { hoan = { ao: ao(), ca, tien, het: Date.now() + 7000 }; luuLai(); noi(chu, 5); xepCa(); capNhat(); }
/* chuyển sang ao khác: chọn ao trong bảng; bộ đồ đang mặc, tuổi, ký đi theo con cá. Hoàn tác thì bơi về */
let idChuyen = 0;
$('eChuyen').onclick = () => { idChuyen = chon; if (lay()) moBang('chuyen'); };
function veChuyen() {
  const f = dan().find(f => f.id === idChuyen), h = $('bDs'); if (!f) { $('rBang').hidden = true; return; }
  $('bTua').textContent = Dich`Chuyển ${(TiemCa.tenMac(f) || ten(f.l)).replace(/^Cá /, 'cá ')}`; $('bLoi').textContent = Dich('Chạm vào ao muốn đưa cá sang. Ao hợp thì cá lớn nhanh hơn.'); $('bHet').hidden = true; h.textContent = ''; h.className = 'chuyen';
  const ds = Object.keys(L.AO).filter(m => m !== ao() && K.aoCo.includes(m)).sort((a, b) => N.hopAo(b, f.l) - N.hopAo(a, f.l) || L.AO[a].gia - L.AO[b].gia);
  for (const m of ds) {
    const so = N.dan(n, m).length, kin = !N.duocNuoi(n, m, ao()), day = so >= N.SUC || kin, hop = N.hopAo(m, f.l), b = document.createElement('button'), im = new Image(); b.className = 'oCa' + (hop && !day ? ' noi' : '') + (day ? ' dayAo' : ''); b.disabled = day;
    b.innerHTML = `<canvas width="300" height="150"></canvas><b${L.AO[m].ten.length > 17 ? ' class="dai"' : ''}>${L.AO[m].ten}</b><span><u>${so}/${N.SUC}</u>${day ? `<small class="day_">${kin ? Dich`Đủ ${N.SO_AO} ao` : Dich('Đầy')}</small>` : hop ? `<small>${Dich('Hợp cá này')}</small>` : ''}</span>`;
    im.onload = () => { const w = im.width, c = Math.min(im.height, w / 2); b.firstChild.getContext('2d').drawImage(im, 0, (im.height - c) * .3, w, c, 0, 0, 300, 150); }; im.src = Ve.hinh(m); b.onclick = () => chuyenCa(f.id, m); h.append(b);
  }
}
const duAo = () => { noi(Dich`Đang nuôi đủ ${N.SO_AO} ao rồi. Bán hoặc chuyển hết cá ở một ao thì nuôi được ao mới.`, 5); Am.keu('het'); };
function chuyenCa(id, toi) {
  if (N.dan(n, toi).length >= N.SUC) { noi(Dich`${L.AO[toi].ten} đầy rồi, tối đa ${N.SUC} con.`, 3); Am.keu('het'); return; }
  if (!N.duocNuoi(n, toi, ao())) { duAo(); return; }
  troi(); const v = xem.get(id), f = N.chuyen(n, ao(), toi, id); $('rBang').hidden = true; if (!f) return;
  if (v) { v.di = v.x < g.W / 2 ? -260 : g.W + 260; v.ban = 0; v.chon = false; di.push(v); } Am.keu('tha'); dongThe(); giaoLai([f], 0, Dich`${TiemCa.tenMac(f) || ten(f.l)} đã sang ${L.AO[toi].ten}.`); hoan.toi = toi;
}
function banCa(ds) {
  const tien = ds.reduce((s, f) => s + N.giaCa(f, key()), 0); for (const f of ds) { const v = xem.get(f.id); if (v) { Ve.toe(v.x, v.y, ds.length > 6 ? 3 : 9); if (ds.length < 9) Ve.noi(v.x, v.y - 40, '+' + VND(N.giaCa(f, key())), '#ffe27a', .7); } }
  const ra = N.layRa(n, ao(), ds.map(f => f.id)); K.vi += tien; Am.keu(ds.length > 1 ? 'lon' : 'mua'); dongThe(); giaoLai(ra, tien, ds.length > 1 ? Dich`Bán ${ds.length} con, được ${VND(tien)}.` : Dich`Bán ${ten(ds[0].l)}, được ${VND(tien)}.`);
}
$('eBan').onclick = () => { const f = lay(); if (f && N.banDuoc(f)) banCa([f]); };
$('eTha').onclick = () => { const f = lay(); if (!f) return; Am.keu('nhat'); $('eMat').textContent = (N.lo(f) ? Dich('Đây là cá hiếm! ') : '') + (N.banDuoc(f) ? Dich`Thả đi là mất ${VND(N.giaCa(f, key()))} tiền bán. Thả thật không?` : Dich('Thả đi là không nuôi nữa. Thả thật không?')); hoiTha(1); };
$('eGiu').onclick = () => { Am.keu('nhat'); hoiTha(0); };
$('eThat').onclick = () => { const f = lay(); if (!f) return; const v = xem.get(f.id), ra = N.layRa(n, ao(), [f.id]); if (v) { v.di = v.x < g.W / 2 ? -260 : g.W + 260; v.ban = 0; v.chon = false; di.push(v); } Am.keu('tha'); dongThe(); giaoLai(ra, 0, Dich`${ten(f.l)} bơi ra khỏi ao rồi.`); };
$('eHinh').onclick = () => { const f = lay(); if (!f) return; Am.keu('nhat'); TiemCa.thayDo(f, () => { xepCa(); veThe(); }); };
$('eDong').onclick = () => { Am.keu('nhat'); dongThe(); };
$('rHoan').onclick = () => { const h = hoan; if (!h) return; if (N.SUC - N.dan(n, h.ao).length < h.ca.length || K.vi < h.tien) { noi(Dich('Ao đầy hoặc tiền đã tiêu nên không lấy lại được.'), 3); return; } hoan = null; if (h.toi) h.ca = N.layRa(n, h.toi, h.ca.map(f => f.id)); K.vi -= h.tien; N.dan(n, h.ao).push(...h.ca); di = di.filter(v => !h.ca.some(f => f.id === v.id)); luuLai(); Am.keu('nhat'); noi(Dich('Đã lấy lại cá.'), 2.5); xepCa(1); capNhat(); };
/* chọn nhiều con để bán một lần: chạm từng con, hoặc chạm tên loài để chọn cả loài. Cá hiếm phải tự chạm mới bán */
let lua = null;                                        // null: đang xem thường; có Set: đang chọn, giữ id các con đã chọn
const daLua = () => dan().filter(f => lua && lua.has(f.id) && N.banDuoc(f));
function doiLua(b) { lua = b ? new Set() : null; Am.keu('nhat'); $('bDs').scrollTop = 0; veDan(); }
function banLua() {
  const ds = daLua(), hiem = ds.filter(N.lo).length; if (!ds.length) return; const ban = () => { const con = daLua(); lua = null; $('rBang').hidden = true; if (con.length) banCa(con); };
  if (!hiem) return ban(); Am.keu('nhat'); K.bang(Dich('Bán cả cá hiếm'), Dich`Bán ${ds.length} con, được ${VND(ds.reduce((s, f) => s + N.giaCa(f, key()), 0))}, trong đó có ${hiem} cá hiếm.`, [[Dich('Bán'), ban], [Dich('Để sau'), () => {}]]);
}
function veLua(ds) {
  const h = $('bLoai'), cu = h.scrollLeft, loai = N.LOAI.map(l => [l, ds.filter(f => f.l === l && N.banDuoc(f) && !N.lo(f))]).filter(x => x[1].length), moi = loai.flatMap(x => x[1]); h.textContent = '';
  const them = (chu, ca) => { const b = document.createElement('button'), du = ca.every(f => lua.has(f.id)); b.className = du ? 'co' : ''; b.setAttribute('aria-pressed', du); b.innerHTML = `${chu} <b>${ca.length}</b>`; b.onclick = () => { for (const f of ca) du ? lua.delete(f.id) : lua.add(f.id); Am.keu('nhat'); veDan(); }; h.append(b); };
  if (loai.length > 1) them(Dich('Tất cả'), moi); for (const [l, ca] of loai) them(gon(l), ca); h.scrollLeft = cu;
  const da = daLua(); $('bTua').textContent = Dich('Chọn cá để bán'); $('bHet').hidden = false; $('bHet').disabled = !da.length; $('bHet').textContent = da.length ? Dich`Bán ${da.length} con, ${VND(da.reduce((s, f) => s + N.giaCa(f, key()), 0))}` : Dich('Chưa chọn con nào');
}
$('bChon').onclick = () => doiLua(!lua);
$('bHet').onclick = () => { if (lua) return banLua();
  const ds = N.duKy(n, ao()), hiem = dan().filter(f => f.lon >= 1 && f.h).length, tien = ds.reduce((s, f) => s + N.giaCa(f, key()), 0); if (!ds.length) return; Am.keu('nhat');
  K.bang(Dich('Bán hết cá đủ ký'), Dich`Bán ${ds.length} con, được ${VND(tien)} theo giá lúc này.` + (hiem ? Dich` Chừa lại ${hiem} cá hiếm.` : ''), [[Dich('Bán hết'), () => { const con = N.duKy(n, ao()); $('rBang').hidden = true; if (con.length) banCa(con); }], [Dich('Để sau'), () => {}]]);
};

/* ---------- bảng mua cá, bảng giá, bảng xem cả ao ---------- */
const anh = {};
function moBang(kieu) { lua = null; for (const k in anh) if (anh[k].complete && !anh[k].width) delete anh[k]; dongThe(); $('rNhac').className = ''; Am.keu('nhat'); $('rBang').dataset.kieu = kieu; $('rBang').hidden = false; veBang(); $('bDs').scrollTop = 0; }
/* báo cho người chơi biết danh sách còn cá phía dưới */
const conDuoi = () => { const h = $('bDs'); h.classList.toggle('conDuoi', h.scrollHeight - h.clientHeight - h.scrollTop > 6); h.classList.toggle('quaTren', h.scrollTop > 6); };
$('bDs').addEventListener('scroll', conDuoi, { passive: true }); new ResizeObserver(conDuoi).observe($('bDs')); new MutationObserver(conDuoi).observe($('bDs'), { childList: true });
const hinhDan = () => { for (const o of $('bDs').querySelectorAll('canvas')) { const f = dan().find(f => f.id === +o.dataset.id); if (f) veCa(o, f, .02); } };
/* mỗi con một ô, con sắp bán được đứng trước; bấm vào ô là mở thẻ con đó */
function veDan() {
  const h = $('bDs'), ds = dan().slice().sort((a, b) => b.lon - a.lon || a.id - b.id), ban = ds.filter(N.banDuoc), tien = ban.reduce((s, f) => s + N.giaCa(f, key()), 0); $('bTua').textContent = Dich('Cá trong ao'); const du = N.duKy(n, ao()).length; $('bHet').hidden = !du; $('bHet').textContent = Dich`Bán hết ${du} con`; h.textContent = ''; h.className = (ds.length > 20 ? 'dan day' : 'dan') + (lua ? ' lua' : ''); $('bChon').hidden = !ban.length && !lua; $('bChon').textContent = lua ? Dich('Thôi') : Dich('Chọn để bán'); $('bLoai').hidden = !lua; $('bLoi').hidden = !!lua; if (lua) veLua(ds);
  $('bLoi').textContent = !ds.length ? Dich('Ao chưa có cá. Bấm Mua cá để thả nhé.') : ban.length ? Dich`${ds.length} con, bán được ${ban.length} con, tổng ${VND(tien)}.` : Dich`${ds.length} con, chưa con nào bán được.`;
  for (const f of ds) {
    const b = document.createElement('button'), hi = N.lo(f); b.className = 'oCa' + (f.lon >= 1 ? ' du' : '') + (hi ? ' hiem' : ''); b.innerHTML = `<canvas width="300" height="150" data-id="${f.id}"></canvas><b>${hi ? '✦ ' : ''}${gon(f.l)}</b><span><u>${N.banDuoc(f) ? VND(N.giaCa(f, key())) : Math.floor(f.lon * 100) + '%'}</u></span><s><i style="width:${Math.round(f.lon * 100)}%"></i></s>`;
    if (lua) { const co = lua.has(f.id), duoc = N.banDuoc(f); if (co && duoc) b.classList.add('co'); if (!duoc) b.classList.add('chua'); b.setAttribute('aria-pressed', co); }
    b.onclick = () => { if (lua) { if (!N.banDuoc(f)) { noi(Dich`${ten(f.l)} này chưa bán được, lớn ${Math.floor(f.lon * 100)}% thôi.`, 2.5); Am.keu('het'); return; } if (!lua.delete(f.id)) lua.add(f.id); Am.keu('nhat'); return veDan(); } $('rBang').hidden = true; if (xem.has(f.id)) moThe(f.id); }; h.append(b);
  }
  hinhDan();
}
function veDoi() {
  const h = $('bDs'), ds = cuaAo(); $('bTua').textContent = Dich('Đồng đội trong ao'); $('bLoi').textContent = Dich`Đang có ${ds.length}/${N.SO_BAN} bạn. Các bạn chỉ dạo chơi cho đẹp ao, chạm để chọn hoặc cất đi.`; $('bHet').hidden = true; h.textContent = ''; h.className = '';
  for (const m in L.BAN) {
    const co = ds.includes(m), b = document.createElement('button'), im = anh[m] || (anh[m] = new Image()), ve = () => veVua(b.firstChild, im, .02); b.className = 'oCa doi' + (co ? ' co' : ''); b.setAttribute('aria-pressed', co); b.innerHTML = `<canvas width="300" height="150"></canvas><b>${L.BAN[m].ten}</b>`; if (!im.src) im.src = Ve.hinh(m); if (im.complete && im.width) ve(); else im.addEventListener('load', ve, { once: true });
    b.onclick = () => { if (!co && ds.length >= N.SO_BAN) { noi(Dich`Mỗi ao tối đa ${N.SO_BAN} bạn, cất bớt một bạn trước nhé.`, 3); Am.keu('het'); return; } n.ban[ao()] = co ? ds.filter(x => x !== m) : [...ds, m]; luuLai(); Am.keu('nhat'); xepBan(); veDoi(); }; h.append(b);
  }
}
function veBang() {
  $('bChon').hidden = $('bLoai').hidden = true; $('bLoi').hidden = false; $('bHet').disabled = false;
  if ($('rBang').dataset.kieu === 'dan') return veDan(); if ($('rBang').dataset.kieu === 'ban') return veDoi(); if ($('rBang').dataset.kieu === 'chuyen') return veChuyen();
  const mua = $('rBang').dataset.kieu === 'mua', h = $('bDs'), hop = l => N.hopAo(ao(), l), hot = N.datHang(key()); $('bTua').textContent = mua ? Dich('Mua cá con') : Dich('Giá lúc này'); $('bHet').hidden = true; h.textContent = ''; h.className = '';
  $('bLoi').textContent = mua && !N.duocNuoi(n, ao()) ? Dich`Đang nuôi đủ ${N.SO_AO} ao rồi. Bán hoặc chuyển hết cá ở một ao thì nuôi được ao mới.` : mua ? Dich`Còn ${N.SUC - dan().length} chỗ. Cá hiếm thì Hên Xui, lớn được một phần ba mới lộ ra.` : Dich`${ten(hot)} đang đắt hàng. Giá mỗi ký, đổi tiếp lúc ${N.gioDoi(Date.now())} giờ.`;
  const ds = N.LOAI.slice().sort((a, b) => mua ? hop(b) - hop(a) || N.CA[a].von - N.CA[b].von : N.phanTram(b, key()) - N.phanTram(a, key()));
  for (const l of ds) {
    const k = N.CA[l], b = document.createElement(mua ? 'button' : 'div'); b.className = 'oCa' + (mua && hop(l) || !mua && l === hot ? ' noi' : '') + (mua && (K.vi < k.von || !N.duocNuoi(n, ao())) ? ' kho' : ''); b.dataset.ma = l;
    b.innerHTML = `<canvas width="300" height="150"></canvas><b>${gon(l)}</b><span>` + (mua ? `<u>${VND(k.von)}</u>${hop(l) ? `<small>${Dich('Hợp ao này')}</small>` : ''}` : `<u>${VND(N.giaKy(l, key()))}</u>${muiTen(N.phanTram(l, key()))}`) + '</span>';
    const im = anh[l] || (anh[l] = new Image()), ve = () => veVua(b.firstChild, im, .02); if (!im.src) im.src = Ve.hinh(l + '_lon'); if (im.complete && im.width) ve(); else im.addEventListener('load', ve, { once: true });
    if (mua) b.onclick = () => moChonSo(l); h.append(b);
  }
}
/* bấm vào cá để chọn số lượng: − + từng con, giữ tay thì chạy nhanh; không quá chỗ trống và số tiền đang có */
let muaL = '', muaSo = 1, henGiu = 0;
const toiDa = l => !N.duocNuoi(n, ao()) ? 0 : Math.max(0, Math.min(N.SUC - dan().length, Math.floor(K.vi / N.CA[l].von)));
function moChonSo(l) {
  if (!N.duocNuoi(n, ao())) { duAo(); return; }
  if (N.SUC - dan().length < 1) { noi(Dich`Ao đầy rồi, tối đa ${N.SUC} con.`, 3); Am.keu('het'); return; } if (!toiDa(l)) { noi(Dich`Còn thiếu ${VND(N.CA[l].von - K.vi)} để mua ${ten(l).toLowerCase()}.`, 3); Am.keu('het'); return; }
  Am.keu('nhat'); muaL = l; muaSo = 1; { const im = anh[l], ve = () => { if (muaL === l) veVua($('qHinh'), im, .1); }; if (im.complete && im.width) ve(); else im.addEventListener('load', ve, { once: true }); } $('rChon').hidden = false; veChonSo();
}
function veChonSo() {
  const von = N.CA[muaL].von, d = toiDa(muaL); muaSo = Math.max(1, Math.min(muaSo, d)); $('qTen').textContent = ten(muaL); $('qGia').textContent = Dich`${VND(von)} một con`; $('qCon').textContent = muaSo;
  $('qBot').disabled = muaSo <= 1; $('qThem').disabled = muaSo >= d; $('qMua').textContent = Dich`Mua ${VND(muaSo * von)}`;
}
function thoiGiu() { clearTimeout(henGiu); henGiu = 0; }
function dongChonSo() { thoiGiu(); $('rChon').hidden = true; }
for (const [i, b] of [['qBot', -1], ['qThem', 1]]) {
  const o = $(i), doi = () => { const cu = muaSo; muaSo += b; veChonSo(); if (muaSo !== cu) Am.keu('nhat'); return muaSo !== cu; }, giu = cho => { henGiu = setTimeout(() => { if (doi()) giu(90); }, cho); };
  o.addEventListener('pointerdown', () => { thoiGiu(); doi(); giu(420); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) o.addEventListener(e, thoiGiu);
  o.addEventListener('click', e => { if (e.detail === 0) doi(); }); o.addEventListener('contextmenu', e => e.preventDefault());   // detail 0: bấm bằng bàn phím
}
$('qMua').onclick = () => { const l = muaL, duoc = Math.min(muaSo, toiDa(l)); dongChonSo(); if (duoc > 0) muaCa(l, duoc); }; $('qDong').onclick = () => { Am.keu('nhat'); dongChonSo(); }; $('rChon').onclick = e => { if (e.target === $('rChon')) dongChonSo(); };
function muaCa(l, duoc) {
  const day = duoc === N.SUC - dan().length; troi(); hoan = null; K.vi -= duoc * N.CA[l].von; N.mua(n, ao(), l, duoc, R, Date.now()); luuLai(); Am.keu('mua'); noi(Dich`Thả ${duoc} ${ten(l).toLowerCase()} con xuống ao.` + (day ? Dich(' Ao vừa đầy.') : ''), 3); xepCa(); capNhat(); veBang();
}
$('bDong').onclick = () => { $('rBang').hidden = true; Am.keu('nhat'); }; $('rBang').onclick = e => { if (e.target === $('rBang')) $('rBang').hidden = true; };

/* ---------- mã sao lưu: chép cả ao, tiền, màn đã mở sang máy khác ---------- */
const tong = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return (h >>> 0).toString(36); };
function taoMa() { troi(); luuLai(); const kl = {}; for (let i = 1; i <= L.MAN.length; i++) { const v = K.luu.doc('kyLuc' + i, 0); if (v) kl[i] = v; } const b = new TextEncoder().encode(JSON.stringify({ t: K.luu.doc('ten', ''), v: K.vi, c: K.aoCo, a: K.aoNay, m: K.luu.doc('man', 1), s: K.luu.doc('sao', {}), k: kl, g: K.luu.doc('song', null) || undefined, r: K.thayRong ? 1 : undefined, h: window.CaiDat && CaiDat.nv() >= 0 ? CaiDat.nv() : undefined, d: window.TiemCa ? TiemCa.goi() : undefined, n: N.dongGoi(n) })); let s = ''; for (const x of b) s += String.fromCharCode(x); s = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `AONHA1.${s}.${tong(s)}`; }
function maSong(g) {                                     // tiến độ cửa sông trong mã; mã cũ không có thì bỏ qua
  if (!g || typeof g !== 'object') return null; const S = L.song, so = (o, d, ks) => { const q = {}; for (const k in o || {}) if ((ks ? ks[k] : +k >= 1 && +k <= S.SO_MAN) && Number.isFinite(o[k])) q[k] = Math.max(0, Math.min(d, Math.floor(o[k]))); return q; };
  return { man: Math.max(1, Math.min(S.SO_MAN + 1, g.man | 0)), sao: so(g.sao, 3), kyLuc: so(g.kyLuc, 1e9), tim: so(g.tim, 1e6, S.CON), ban: [].concat(g.ban || []).filter(m => S.BAN[m] && m !== 'C16b'), vo: Math.max(0, Math.min(9999, g.vo | 0)), thuong: so(g.thuong, 1), doi: [].concat(g.doi || []).filter(m => typeof m === 'string').slice(0, 3), bao: g.bao ? 1 : 0 };
}
function docMa(ma) {
  try {
    const m = String(ma).replace(/\s+/g, '').match(/AONHA1\.([\w-]+)\.([0-9a-z]+)/); if (!m || tong(m[1]) !== m[2]) return null; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const nn = N.moGoi(o.n, Date.now()); if (!nn || !Number.isFinite(o.v)) return null; const c = ['b01', ...[].concat(o.c).filter(x => x !== 'b01' && L.AO[x])], nguyen = (x, d) => { const q = {}; for (const i in x || {}) if (+i >= 1 && +i <= L.MAN.length && Number.isFinite(x[i])) q[+i] = Math.max(0, Math.min(d, Math.floor(x[i]))); return q; };
    return { ten: String(o.t || '').slice(0, 14), vi: Math.max(0, Math.min(1e12, Math.floor(o.v))), aoCo: [...new Set(c)], aoNay: c.includes(o.a) ? o.a : 'b01', man: L.kepMan(o.m), sao: nguyen(o.s, 3), kl: nguyen(o.k, 1e9), song: maSong(o.g), rong: o.r ? 1 : 0, nv: Number.isInteger(o.h) && o.h >= 0 && o.h < 12 ? o.h : -1, bo: TiemCa.doc(o.d), nuoi: N.dongGoi(nn), soCa: Object.values(nn.ao).reduce((s, d) => s + d.length, 0) };
  } catch (e) { return null; }
}
let maMoi = null, dangDan = false;
function moLuu() { dongThe(); Am.keu('nhat'); dangDan = false; veLuu(); $('saoLuu').hidden = false; }
function veLuu() {
  maMoi = null; $('oMa').readOnly = !dangDan; $('oMa').value = dangDan ? '' : taoMa(); $('lTua').textContent = dangDan ? Dich('Dán mã từ máy khác') : Dich('Mã đổi máy'); $('lChep').textContent = dangDan ? Dich('Dùng mã này') : Dich('Chép mã'); $('lChep').disabled = dangDan; $('lDan').textContent = dangDan ? Dich('Quay lại') : Dich('Nhập mã');
  $('lLoi').textContent = dangDan ? Dich('Dán mã vào ô trên.') : Dich('Chép mã này rồi gửi qua máy kia. Ở máy kia mở Cài đặt, bấm Lấy mã, rồi Nhập mã.');
}
$('oMa').addEventListener('input', () => { if (!dangDan) return; maMoi = docMa($('oMa').value); $('lChep').disabled = !maMoi; $('lLoi').textContent = maMoi ? Dich`Ao của ${maMoi.ten || Dich('bạn')}: ${maMoi.aoCo.length} ao, ${maMoi.soCa} con cá, ${VND(maMoi.vi)}, tới màn ${maMoi.man}. Dùng mã này thì ao trên máy đang cầm sẽ bị thay hết.` : $('oMa').value.trim() ? Dich('Mã chưa đúng hoặc bị thiếu chữ.') : Dich('Dán mã vào ô trên.'); });
$('lChep').onclick = async () => {
  if (!dangDan) { const o = $('oMa'); let duoc = false; try { await navigator.clipboard.writeText(o.value); duoc = true; } catch (e) { o.focus(); o.select(); try { duoc = document.execCommand('copy'); } catch (e2) {} } $('lLoi').textContent = duoc ? Dich('Đã chép. Dán vào tin nhắn để gửi qua máy kia nhé.') : Dich('Máy không cho chép tự động. Giữ tay vào mã rồi chọn Sao chép.'); return; }
  const m = maMoi; if (!m) return; khoa = true; const w = K.luu.ghi; w('ten', m.ten); w('daHoi', 1); if (m.nv >= 0) w('nhanVat', m.nv); else localStorage.removeItem('aonha.nhanVat'); w('vi', m.vi); w('aoCo', m.aoCo); w('aoNay', m.aoNay); w('man', m.man); w('sao', m.sao); for (let i = 1; i <= L.MAN.length; i++) w('kyLuc' + i, m.kl[i] || 0); w('van', null); w('vanSong', null); w('song', m.song || {}); w('thayRong', m.rong); w('tuCa', m.bo.ca); w('daGap', m.bo.gap); w('tuTang', m.bo.tang); w('caHo', m.bo.ho); w('caThich', m.bo.thich); w('nuoi', m.nuoi); location.reload();
};
$('lDan').onclick = () => { dangDan = !dangDan; veLuu(); if (dangDan) $('oMa').focus(); };
$('lDong').onclick = () => { $('oMa').blur(); $('saoLuu').hidden = true; K.co(); };

/* ---------- vào, ra ---------- */
const neBang = () => { const k = $('rKhay'); if (k.offsetWidth) Ve.leBien(k.offsetLeft / K.s - 24); };   // bảng tên ao đứng ngoài cột nút
function moAo() {
  if (!K.roiMan()) return; Am.mo(); mo = true; $('mo').hidden = $('dsMan').hidden = true; $('nuoi').hidden = false; K.co(); g = { rieng: 1, ca: [], ban: [], trung: [], cam: [], quai: [], bot: [], hop: [], trong: 100, congMo: 0, cong: 0, m: {}, anLv: { moi: 0 }, thuoc: {}, bao: null, t: 0, W: K.W }; neBang(); Ve.xoaHet(); xem.clear(); di = [];
  const lanDau = !n.tang; if (lanDau) { n.tang = 1; for (let i = 0; i < 3; i++) N.themCa(n, ao(), 'C00', R, Date.now()); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {} luuLai(); }
  xepBan(); troi(1); if (lanDau) noi(Dich('Tặng bạn 3 cá vàng con. Bấm Cho ăn để cá lớn nhé!'), 8);
}
function dong() { luuLai(); dongThe(); hoan = null; mo = false; g = null; $('rBang').hidden = true; dongChonSo(); $('nuoi').hidden = true; Ve.xoaHet(); K.veNha(); demSan(); }
function demSan() { const so = Object.keys(n.ao).reduce((s, a) => s + N.duKy(n, a).length, 0); for (const b of document.querySelectorAll('.vaoNuoi')) { const e = b.querySelector('em'); e.hidden = !so; e.textContent = so; } }
$('nNuoi').onclick = () => { Am.keu('nhat'); moAo(); }; $('dNuoi').onclick = () => { Am.keu('nhat'); moAo(); };
$('rLui').onclick = () => { Am.keu('nhat'); dong(); }; $('rAn').onclick = () => { Am.mo(); choAn(); }; $('rQuet').onclick = () => { Am.mo(); quetAo(); }; $('rMua').onclick = () => moBang('mua'); $('rGia').onclick = () => moBang('gia'); $('rXem').onclick = () => moBang('dan'); $('rBan').onclick = () => moBang('ban'); $('rTu').onclick = () => { dongThe(); TiemCa.moTu(); }; $('rTruoc').onclick = () => doiAo(-1); $('rSau').onclick = () => doiAo(1);
$('ao').addEventListener('pointerdown', e => {
  if (!mo) return; e.preventDefault(); Am.mo(); const [x, y] = K.diem(e), tay = 44 / K.s; let gan = null, d0 = 1e9;
  for (const v of xem.values()) { const d = Math.hypot((x - v.x) * .85, y - v.y); if (d < Math.max(tay, v.to * .46) && d < d0) { d0 = d; gan = v; } }
  let ban = null; if (!gan && !chon) for (const b of g.ban) for (const o of b.dan || [b]) if (Math.hypot(o.x - x, (b.dan ? o.y : o.y - 30) - y) < Math.max(tay, 62)) ban = b;
  if (gan) moThe(gan.id); else if (chon) dongThe(); else if (ban) { ban.lam = .6; if (ban.dan) for (const o of ban.dan) o.lam = .3; Am.keu('nhat'); Ve.toe(ban.x, ban.y - 40, 6); } else if (y > L.MAT) Ve.song(x);
});
addEventListener('pagehide', luuLai); document.addEventListener('visibilitychange', () => { if (document.hidden) luuLai(); else if (mo) troi(1); });
troi(); demSan();
/* xoá hết để chơi lại từ đầu; chỉ giữ ngôn ngữ và bật tắt tiếng */
function choiLai() { K.roiMan(); khoa = true; for (const k of Object.keys(localStorage)) if (k.startsWith('aonha.') && k !== 'aonha.ngonNgu' && k !== 'aonha.tieng' && k !== 'aonha.nhacCho' && k !== 'aonha.tietPin') localStorage.removeItem(k); location.reload(); }
window.Nuoi = { dong, moLuu, luuLai, choiLai, soCa: () => Object.values(n.ao).reduce((s, d) => s + d.length, 0), get mo() { return mo; }, khung, doiRong(w) { if (g) neBang(); if (g && w !== g.W) { const k = w / g.W; for (const v of g.ca) { v.x *= k; v.dx *= k; } g.W = w; } if (g) Ve.ve(g, 0); }, veLai() { if (mo) vaoAo(); }, moAo, taoMa, docMa, get n() { return n; }, get g() { return g; }, get xem() { return xem; }, troi, moThe };
})();
