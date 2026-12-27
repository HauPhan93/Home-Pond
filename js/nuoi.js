/* Ao Nhà - màn hình ao nuôi riêng ("Ao nhà mình"): cho ăn, mua cá, thẻ cá, bảng giá, sao lưu. Luật ở luatnuoi.js, vẽ chung với ve.js. */
(function () {
'use strict';
const L = window.Luat, N = Dich.duLieu(window.LuatNuoi), K = window.Choi, $ = i => document.getElementById(i), VND = K.VND, R = Math.random;
let n = N.moGoi(K.luu.doc('nuoi', null), Date.now()) || N.tao(Date.now()), g = null, mo = false, veDau = 'mo', xem = new Map(), di = [], chon = 0, hoan = null, henNoi = 0, nhip = 0, daLuu = 0, soMua = 1, khoa = false;
const ts = l => N.CA[l].ten ? N.CA[l] : L.CA[l], ten = l => ts(l).ten, ao = () => K.aoNay, dan = () => N.dan(n, ao()), key = () => N.ngayKey(Date.now()), so = v => v.toLocaleString(Dich.vung);
const gon = l => { const t = ten(l).replace(/^Cá /, ''); return t[0].toUpperCase() + t.slice(1); };
const lau = d => d >= 1 ? so(Math.round(d * 10) / 10) + Dich(' ngày') : d * 24 >= 1 ? Math.round(d * 24) + Dich(' giờ') : Math.max(1, Math.round(d * 1440)) + Dich(' phút');
const luuLai = () => { if (!khoa) K.luu.ghi('nuoi', N.dongGoi(n)); daLuu = 0; };
const TO9 = [88, 122, 200];                              // cá chép hoá rồng nuôi từ nhỏ nên có cỡ riêng cho lúc bé

function noi(chu, giay) { const o = $('rNhac'); o.textContent = chu; o.className = 'co'; clearTimeout(henNoi); henNoi = setTimeout(() => { o.className = ''; }, (giay || 4) * 1000); }

/* ---------- đàn cá trên màn hình ---------- */
function xepCa(moiVao) {
  const co = new Set();
  for (const f of dan()) {
    co.add(f.id); const k = ts(f.l), c = f.l === 'C09' ? TO9 : k.co; let v = xem.get(f.id);
    if (!v) { v = { id: f.id, loai: f.l, m: f.m, x: 90 + f.id * .618 % 1 * (g.W - 290), y: moiVao ? k.tang[0] + R() * (k.tang[1] - k.tang[0]) : L.MAT + 30, vx: 0, vy: moiVao ? 0 : 60, huong: R() < .5 ? -1 : 1, dx: 0, dy: 0, cho: 0, nhai: 0, doi: 0, lo: 0, co: 2, v: k.v, tang: k.tang }; v.dx = v.x; v.dy = k.tang[0] + 40; if (!moiVao) { v.cho = 1.5; Ve.song(v.x); } xem.set(f.id, v); }
    v.lon = f.lon; v.h = N.lo(f); v.ban = f.lon >= 1 ? 2 : N.banDuoc(f) ? 1 : 0; v.chon = f.id === chon;
    v.to = (f.lon < N.LO ? c[0] + (c[1] - c[0]) * f.lon / N.LO : c[1] + (c[2] - c[1]) * (f.lon - N.LO) / (1 - N.LO)) * Math.pow(f.k, f.lon < N.LO ? 0 : .7);
  }
  for (const id of xem.keys()) if (!co.has(id)) xem.delete(id);
  g.ca = [...xem.values(), ...di];
}
const cho = v => 90 + v.id * .618 % 1 * (g.W - 290);      // mỗi con có một chỗ quen, đi loanh quanh đó để đàn không túm vào giữa ao
function boi(v, dt) {
  let toc = v.v * .8, muc = null; v.cho -= dt; v.nhai = Math.max(0, v.nhai - dt);
  if (v.di) { v.dx = v.di; v.dy = v.y; toc = 260; }
  else {
    let gan = 1e9; for (const c of g.cam) { const d = Math.hypot(c.x - v.x, c.y - v.y); if (d < gan) { gan = d; muc = c; } }
    if (muc) { v.dx = muc.x; v.dy = muc.y; toc = v.v * 2.2; if (gan < v.to * .36) { g.cam.splice(g.cam.indexOf(muc), 1); v.nhai = .45; v.cho = 0; muc = null; } }
    else if (v.cho <= 0) { v.dx = cho(v) + (R() - .5) * 340; v.dx = Math.max(70, Math.min(g.W - 170, v.dx)); v.dy = v.tang[0] - 20 + ((v.id * .382 + .3) % 1 * .7 + R() * .3) * (v.tang[1] - v.tang[0] + 70); v.cho = 2.5 + R() * 4.5; }
  }
  const ex = v.dx - v.x, ey = v.dy - v.y, d = Math.hypot(ex, ey) || 1, m = Math.min(1, d / 70) * toc, a = 1 - Math.exp(-(muc || v.di ? 3 : 1.3) * dt);
  v.vx += (ex / d * m - v.vx) * a; v.vy += (ey / d * m * .8 - v.vy) * a; v.x += v.vx * dt; v.y = Math.max(L.MAT + 26, Math.min(L.DAY - 8, v.y + v.vy * dt)); if (!v.di) v.x = Math.max(40, Math.min(g.W - 40, v.x));
  if (Math.abs(v.vx) > 7) v.huong = v.vx > 0 ? 1 : -1;
}
function khung(dt) {
  if (document.hidden) return; g.t += dt;
  for (const v of g.ca) boi(v, dt);
  for (let i = g.cam.length - 1; i >= 0; i--) { const c = g.cam[i]; c.t += dt; c.y = Math.min(L.DAY - 10, c.y + 62 * dt); if (c.t > 14) g.cam.splice(i, 1); }
  for (let i = di.length - 1; i >= 0; i--) if (di[i].x < -160 || di[i].x > g.W + 160) { di.splice(i, 1); xepCa(); }
  if ((nhip += dt) > .5) { nhip = 0; troi(); }
  if ((daLuu += dt) > 20) luuLai();
  Ve.ve(g, dt);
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
  $('rTien').textContent = VND(K.vi); $('rTen').textContent = L.AO[ao()].ten; $('rSo').textContent = `${d.length}/${N.SUC}`; $('rTruoc').hidden = $('rSau').hidden = !hai;
  $('rNo').classList.toggle('doi', !no); $('rNoChu').textContent = no ? Dich('No ') + lau(no / N.NGAY) : Dich('Đang đói'); $('rNoThanh').style.transform = `scaleX(${no / N.NO})`; $('rAn').classList.toggle('goi', !no && d.length > 0);
  $('rHet').hidden = !du; $('rHet').querySelector('em').textContent = du; if (hoan && Date.now() > hoan.het) hoan = null; $('rHoan').hidden = !hoan; if (chon) veThe();
}
function choAn() {
  if (N.conNo(n, Date.now()) > N.NO - 6e5) { noi(Dich('Cá còn no lắm, chưa cần ăn thêm.'), 2.5); return; }
  troi(); N.choAn(n, Date.now()); luuLai(); Am.keu('moi'); const so = Math.min(26, 8 + dan().length); for (let i = 0; i < so; i++) g.cam.push({ id: i, x: 130 + R() * (g.W - 380), y: L.MAT + 8 - R() * 30, t: -R(), lv: 0, day: 0 });
  noi(K.aoCo.length > 1 ? Dich('Cá ở tất cả các ao no 12 tiếng, tắt game vẫn lớn.') : Dich('Cả ao no 12 tiếng, tắt game cá vẫn lớn.'), 4); capNhat();
}
function doiAo(b) { const ds = Object.keys(L.AO).filter(m => K.aoCo.includes(m)).sort((a, b) => L.AO[a].gia - L.AO[b].gia); dongThe(); K.aoNay = ds[(ds.indexOf(ao()) + b + ds.length) % ds.length]; Am.keu('nhat'); Ve.datAo(ao()); vaoAo(); }
function vaoAo() { Ve.xoaHet(); xem.clear(); di = []; g.cam = []; xepCa(1); capNhat(); }

/* ---------- thẻ cá: bán, thả đi, x là tắt ---------- */
const lay = () => dan().find(f => f.id === chon);
function moThe(id) { chon = id; $('rThe').classList.toggle('phai', xem.get(id).x < g.W * .5); $('rThe').hidden = false; Am.keu('nhat'); xepCa(); veThe(); }
function dongThe() { chon = 0; $('rThe').hidden = true; if (g) xepCa(); }
const muiTen = p => p > 0 ? `<i class="len">▲ ${p}%</i>` : p < 0 ? `<i class="xuong">▼ ${-p}%</i>` : '<i>0%</i>';
function veThe() {
  const f = lay(); if (!f) return dongThe(); const h = N.lo(f), k = N.CA[f.l], p = N.phanTram(f.l, key()), ban = N.banDuoc(f), tuoi = Math.floor((Date.now() - f.s) / N.NGAY), lech = f.k - 1;
  $('eTen').innerHTML = ten(f.l) + (h ? `<span class="${h === N.RIENG ? 'quy' : ''}">✦ ${N.tenHiem(f)}</span>` : ''); $('eTuoi').textContent = `${f.cai ? Dich('Cái') : Dich('Đực')}, ${tuoi ? tuoi + Dich(' ngày tuổi') : Dich('mới nuôi hôm nay')}`;
  $('eKy').textContent = (N.ky(f) < .1 ? Dich('Chưa tới 0,1 ký') : Dich`${so(N.ky(f))} ký`) + (f.lon < N.LO ? '' : lech > k.lech * .35 ? Dich(', to hơn thường') : lech < -k.lech * .35 ? Dich(', nhỏ hơn thường') : Dich(', cỡ thường'));
  $('eLon').firstChild.style.transform = `scaleX(${f.lon})`; $('eLon').classList.toggle('du', f.lon >= 1); const no = N.conNo(n, Date.now());
  $('eCon').textContent = f.lon >= 1 ? Dich('Đã lớn đủ ký') : !no ? Dich('Đang đói nên chưa lớn thêm') : Dich`Đã lớn ${Math.floor(f.lon * 100)}%`;
  $('eGia').innerHTML = `${ban ? VND(N.giaCa(f, key())) : VND(N.giaKy(f.l, key())) + Dich('/ký')} ${muiTen(p)}`; $('eBan').disabled = !ban;
  const im = Ve.hinhRieng(f.l, f.lon, h, f.m), o = $('eHinh'), x = o.getContext('2d'), ma = f.id + '|' + h + '|' + (f.lon < N.LO) + '|' + !!im + (im ? im.width : 0); if (im && o.dataset.ma !== ma) { o.dataset.ma = ma; x.clearRect(0, 0, o.width, o.height); const q = Math.min(o.width / im.width, o.height / im.height); x.drawImage(im, (o.width - im.width * q) / 2, (o.height - im.height * q) / 2, im.width * q, im.height * q); }
}
function giaoLai(ca, tien, chu) { hoan = { ao: ao(), ca, tien, het: Date.now() + 7000 }; luuLai(); noi(chu, 5); xepCa(); capNhat(); }
function banCa(ds) {
  const tien = ds.reduce((s, f) => s + N.giaCa(f, key()), 0); for (const f of ds) { const v = xem.get(f.id); if (v) { Ve.toe(v.x, v.y, ds.length > 6 ? 3 : 9); if (ds.length < 9) Ve.noi(v.x, v.y - 40, '+' + VND(N.giaCa(f, key())), '#ffe27a'); } }
  const ra = N.layRa(n, ao(), ds.map(f => f.id)); K.vi += tien; Am.keu(ds.length > 1 ? 'lon' : 'mua'); dongThe(); giaoLai(ra, tien, ds.length > 1 ? Dich`Bán ${ds.length} con, được ${VND(tien)}.` : Dich`Bán ${ten(ds[0].l)}, được ${VND(tien)}.`);
}
$('eBan').onclick = () => { const f = lay(); if (f && N.banDuoc(f)) banCa([f]); };
$('eTha').onclick = () => { const f = lay(); if (!f) return; const v = xem.get(f.id), ra = N.layRa(n, ao(), [f.id]); if (v) { v.di = v.x < g.W / 2 ? -260 : g.W + 260; v.ban = 0; v.chon = false; di.push(v); } Am.keu('tha'); dongThe(); giaoLai(ra, 0, Dich`${ten(f.l)} bơi ra khỏi ao rồi.`); };
$('eDong').onclick = () => { Am.keu('nhat'); dongThe(); };
$('rHoan').onclick = () => { const h = hoan; if (!h) return; if (N.SUC - N.dan(n, h.ao).length < h.ca.length || K.vi < h.tien) { noi(Dich('Ao đầy hoặc tiền đã tiêu nên không lấy lại được.'), 3); return; } hoan = null; K.vi -= h.tien; N.dan(n, h.ao).push(...h.ca); di = di.filter(v => !h.ca.some(f => f.id === v.id)); luuLai(); Am.keu('nhat'); noi(Dich('Đã lấy lại cá.'), 2.5); xepCa(1); capNhat(); };
$('rHet').onclick = () => {
  const ds = N.duKy(n, ao()), hiem = dan().filter(f => f.lon >= 1 && f.h).length, tien = ds.reduce((s, f) => s + N.giaCa(f, key()), 0); if (!ds.length) return; dongThe(); Am.keu('nhat');
  K.bang(Dich('Bán hết cá đủ ký'), Dich`Bán ${ds.length} con, được ${VND(tien)} theo giá hôm nay.` + (hiem ? Dich` Chừa lại ${hiem} cá hiếm.` : ''), [[Dich('Bán hết'), () => { const con = N.duKy(n, ao()); if (con.length) banCa(con); }], [Dich('Để sau'), () => {}]]);
};

/* ---------- bảng mua cá, bảng giá ---------- */
function moBang(kieu) { dongThe(); Am.keu('nhat'); $('rBang').dataset.kieu = kieu; $('rBang').hidden = false; veBang(); }
function veBang() {
  const mua = $('rBang').dataset.kieu === 'mua', h = $('bDs'), hop = N.VUNG[ao()], hot = N.datHang(key()); $('bTua').textContent = mua ? Dich('Mua cá con') : Dich('Giá hôm nay'); $('bSo').hidden = !mua; h.textContent = '';
  $('bLoi').textContent = mua ? Dich`Còn ${N.SUC - dan().length} chỗ. Khoảng 10 con có 1 con hiếm, lớn được một phần ba thì lộ ra.` : Dich`Hôm nay ${ten(hot).toLowerCase()} đắt hàng. Giá mỗi ký, đổi lúc 0 giờ.`;
  for (const b of $('bSo').children) b.classList.toggle('co', +b.dataset.so === soMua);
  const ds = N.LOAI.slice().sort((a, b) => mua ? (b === hop) - (a === hop) || N.CA[a].von - N.CA[b].von : N.phanTram(b, key()) - N.phanTram(a, key()));
  for (const l of ds) {
    const k = N.CA[l], b = document.createElement(mua ? 'button' : 'div'); b.className = 'oCa' + (mua && l === hop || !mua && l === hot ? ' noi' : '') + (mua && K.vi < k.von ? ' kho' : ''); b.dataset.ma = l;
    b.innerHTML = `<img src="${Ve.hinh(l + '_lon')}" alt=""><span><b>${gon(l)}</b>` + (mua ? `<u>${VND(k.von)}</u>${l === hop ? `<small>${Dich('Hợp ao này')}</small>` : ''}` : `<u>${VND(N.giaKy(l, key()))}</u>${muiTen(N.phanTram(l, key()))}`) + '</span>';
    if (mua) b.onclick = () => muaCa(l); h.append(b);
  }
}
function muaCa(l) {
  const cho = N.SUC - dan().length, k = N.CA[l], duoc = Math.min(soMua, cho, Math.floor(K.vi / k.von)); if (!cho) { noi(Dich`Ao đầy rồi, tối đa ${N.SUC} con.`, 3); Am.keu('het'); return; } if (duoc < 1) { noi(Dich`Còn thiếu ${VND(k.von - K.vi)} để mua ${ten(l).toLowerCase()}.`, 3); Am.keu('het'); return; }
  troi(); hoan = null; K.vi -= duoc * k.von; N.mua(n, ao(), l, duoc, R, Date.now()); luuLai(); Am.keu('mua'); noi(Dich`Thả ${duoc} ${ten(l).toLowerCase()} con xuống ao.` + (duoc < soMua ? (duoc === cho ? Dich(' Ao vừa đầy.') : Dich(' Hết tiền mua thêm.')) : ''), 3); xepCa(); capNhat(); veBang();
}
for (const b of $('bSo').children) b.onclick = () => { soMua = +b.dataset.so; Am.keu('nhat'); veBang(); };
$('bDong').onclick = () => { $('rBang').hidden = true; Am.keu('nhat'); }; $('rBang').onclick = e => { if (e.target === $('rBang')) $('rBang').hidden = true; };

/* ---------- mã sao lưu: chép cả ao, tiền, màn đã mở sang máy khác ---------- */
const tong = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return (h >>> 0).toString(36); };
function taoMa() { troi(); luuLai(); const kl = {}; for (let i = 1; i <= L.MAN.length; i++) { const v = K.luu.doc('kyLuc' + i, 0); if (v) kl[i] = v; } const b = new TextEncoder().encode(JSON.stringify({ t: K.luu.doc('ten', ''), v: K.vi, c: K.aoCo, a: K.aoNay, m: K.luu.doc('man', 1), s: K.luu.doc('sao', {}), k: kl, n: N.dongGoi(n) })); let s = ''; for (const x of b) s += String.fromCharCode(x); s = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `AONHA1.${s}.${tong(s)}`; }
function docMa(ma) {
  try {
    const m = String(ma).replace(/\s+/g, '').match(/AONHA1\.([\w-]+)\.([0-9a-z]+)/); if (!m || tong(m[1]) !== m[2]) return null; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const nn = N.moGoi(o.n, Date.now()); if (!nn || !Number.isFinite(o.v)) return null; const c = ['b01', ...[].concat(o.c).filter(x => x !== 'b01' && L.AO[x])], nguyen = (x, d) => { const q = {}; for (const i in x || {}) if (+i >= 1 && +i <= L.MAN.length && Number.isFinite(x[i])) q[+i] = Math.max(0, Math.min(d, Math.floor(x[i]))); return q; };
    return { ten: String(o.t || '').slice(0, 14), vi: Math.max(0, Math.min(1e12, Math.floor(o.v))), aoCo: [...new Set(c)], aoNay: c.includes(o.a) ? o.a : 'b01', man: L.kepMan(o.m), sao: nguyen(o.s, 3), kl: nguyen(o.k, 1e9), nuoi: N.dongGoi(nn), soCa: Object.values(nn.ao).reduce((s, d) => s + d.length, 0) };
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
  const m = maMoi; if (!m) return; khoa = true; const w = K.luu.ghi; w('ten', m.ten); w('daHoi', 1); w('vi', m.vi); w('aoCo', m.aoCo); w('aoNay', m.aoNay); w('man', m.man); w('sao', m.sao); for (let i = 1; i <= L.MAN.length; i++) w('kyLuc' + i, m.kl[i] || 0); w('van', null); w('nuoi', m.nuoi); location.reload();
};
$('lDan').onclick = () => { dangDan = !dangDan; veLuu(); if (dangDan) $('oMa').focus(); };
$('lDong').onclick = () => { $('oMa').blur(); $('saoLuu').hidden = true; K.co(); };

/* ---------- vào, ra ---------- */
function moAo(tu) {
  if (!K.roiMan()) return; veDau = tu; Am.mo(); mo = true; $('mo').hidden = $('dsMan').hidden = true; $('nuoi').hidden = false; K.co(); g = { rieng: 1, ca: [], ban: [], trung: [], cam: [], quai: [], bot: [], hop: [], trong: 100, congMo: 0, cong: 0, m: {}, anLv: { moi: 0 }, thuoc: {}, bao: null, t: 0, W: K.W }; Ve.xoaHet(); xem.clear(); di = [];
  const lanDau = !n.tang; if (lanDau) { n.tang = 1; for (let i = 0; i < 3; i++) N.themCa(n, ao(), 'C00', R, Date.now()); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {} luuLai(); }
  troi(1); if (lanDau) noi(Dich('Tặng bạn 3 cá vàng con. Bấm Cho ăn để cá lớn nhé!'), 8);
}
function dong() { luuLai(); dongThe(); hoan = null; mo = false; g = null; $('rBang').hidden = true; $('nuoi').hidden = true; Ve.xoaHet(); if (veDau === 'mo') $('mo').hidden = false; else K.moChon(); demSan(); }
function demSan() { const so = Object.keys(n.ao).reduce((s, a) => s + N.duKy(n, a).length, 0); for (const b of document.querySelectorAll('.vaoNuoi')) { const e = b.querySelector('em'); e.hidden = !so; e.textContent = so; } }
$('nNuoi').onclick = () => { Am.keu('nhat'); moAo('mo'); }; $('dNuoi').onclick = () => { Am.keu('nhat'); moAo('chon'); };
$('rLui').onclick = () => { Am.keu('nhat'); dong(); }; $('rAn').onclick = () => { Am.mo(); choAn(); }; $('rMua').onclick = () => moBang('mua'); $('rGia').onclick = () => moBang('gia'); $('rTiem').onclick = () => { dongThe(); K.moTiem(); }; $('rCai').onclick = () => CaiDat.mo(); $('rTruoc').onclick = () => doiAo(-1); $('rSau').onclick = () => doiAo(1);
$('ao').addEventListener('pointerdown', e => {
  if (!mo) return; e.preventDefault(); Am.mo(); const [x, y] = K.diem(e), tay = 44 / K.s; let gan = null, d0 = 1e9;
  for (const v of xem.values()) { const d = Math.hypot((x - v.x) * .85, y - v.y); if (d < Math.max(tay, v.to * .46) && d < d0) { d0 = d; gan = v; } }
  if (gan) moThe(gan.id); else if (chon) dongThe(); else if (y > L.MAT) Ve.song(x);
});
addEventListener('pagehide', luuLai); document.addEventListener('visibilitychange', () => { if (document.hidden) luuLai(); else if (mo) troi(1); });
troi(); demSan();
/* xoá hết để chơi lại từ đầu; chỉ giữ ngôn ngữ và bật tắt tiếng */
function choiLai() { K.roiMan(); khoa = true; for (const k of Object.keys(localStorage)) if (k.startsWith('aonha.') && k !== 'aonha.ngonNgu' && k !== 'aonha.tieng') localStorage.removeItem(k); location.reload(); }
window.Nuoi = { moLuu, luuLai, choiLai, soCa: () => Object.values(n.ao).reduce((s, d) => s + d.length, 0), get mo() { return mo; }, khung, doiRong(w) { if (g && w !== g.W) { const k = w / g.W; for (const v of g.ca) { v.x *= k; v.dx *= k; } g.W = w; } if (g) Ve.ve(g, 0); }, veLai() { if (mo) vaoAo(); }, moAo, taoMa, docMa, get n() { return n; }, get g() { return g; }, get xem() { return xem; }, troi, moThe };
})();
