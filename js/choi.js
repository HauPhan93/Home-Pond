/* Ao Nhà - nối luật, hình, tiếng và tay người chơi. */
(function () {
'use strict';
const L = Dich.duLieu(window.Luat), $ = i => document.getElementById(i), khung = $('khung'), ao = $('ao');
let rongCu = 0, xoay = false, g = null, W = 1600, s = 1, moi = 'moi', nghi = true, truoc = 0, khung_ = 0, daNhac = {}, nhacT = 0, hangDoi = [];
const luu = { doc(k, d) { try { const v = localStorage.getItem('aonha.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, ghi(k, v) { try { localStorage.setItem('aonha.' + k, JSON.stringify(v)); } catch (e) {} } };

function co() {
  if ((!$('hoiTen').hidden || !$('saoLuu').hidden) && innerWidth === rongCu) return;   // bàn phím đang mở làm màn hình co lại: giữ nguyên ao
  rongCu = innerWidth; const doc = innerHeight > innerWidth, w = doc ? innerHeight : innerWidth, h = doc ? innerWidth : innerHeight, tl = Math.max(4 / 3, Math.min(2.17, w / h)); let kw = w, kh = w / tl; if (kh > h) { kh = h; kw = h * tl; }
  s = kh / 900; khung.style.width = kw + 'px'; khung.style.height = kh + 'px'; khung.classList.toggle('doc', xoay = doc); khung.classList.toggle('hep', tl < 1.75); khung.classList.toggle('be', kh < 460);   // máy đang dọc thì xoay cả ao nằm ngang; 'be' là màn hình điện thoại, chữ và nút to hơn (cuối giaodien.css)
  for (const o of [$('hoiTen'), $('saoLuu')]) { o.classList.toggle('doc', doc); o.style.width = doc ? w + 'px' : ''; o.style.height = doc ? h + 'px' : ''; o.style.left = doc ? h + 'px' : ''; }   // bảng nhập tên nằm ngang cùng chiều với ao
  const r = document.documentElement.style; r.setProperty('--u', s + 'px'); r.setProperty('--rong', kw + 'px');
  // tai thỏ: chỉ né phần khung chạm mép màn hình
  const lech = (w - kw) / 2; r.setProperty('--l', `max(0px, env(safe-area-inset-${doc ? 'top' : 'left'}) - ${lech}px)`); r.setProperty('--p', `max(0px, env(safe-area-inset-${doc ? 'bottom' : 'right'}) - ${lech}px)`);
  const moiW = Math.round(900 * tl); if (!g) W = moiW; else if (moiW !== g.W) doiRong(moiW);
  Ve.datCo(ao, g ? g.W : W, s, devicePixelRatio || 1); if (g) { doLe(); Ve.ve(g, 0); } if (window.Nuoi) Nuoi.doiRong(W);
}
// cột nút bên phải chiếm bao nhiêu thì đồ trong ao né bấy nhiêu, để tiền không trốn sau nút
function doLe() { const k = $('khay'); if (k.offsetWidth) g.le = Math.min(330, Math.max(190, Math.round(g.W - k.offsetLeft / s + 46))); }
function doiRong(w) { const k = w / g.W; g.ca.concat(g.cam, g.bot, g.ban, g.hop).forEach(o => { o.x *= k; if (o.dx) o.dx *= k; }); g.quai.forEach(q => { q.x *= k; q.dich = null; });
  g.cho.forEach(c => { if (c.ben) c.x += w - g.W; if (c.trung) c.trung.x = c.x; }); g.ban.forEach(b => { if (b.loai === 'E17') b.x = b.ben ? w - 316 : 186; }); g.W = W = w; }

/* ---------- lời nhắc: hiện đúng lúc, mỗi điều một lần ---------- */
/* bảng hướng dẫn chỉ tự hiện ở 3 màn đầu; từ màn 4 chỉ còn câu trả lời ngắn (dap) khi người chơi bấm mà chưa làm được */
const MAN_NHAC = 3;
function nhac(chu, giay, gap, dap) { if (!dap && g && g.man > MAN_NHAC) return; hangDoi.push({ chu, giay: giay || 5, gap }); if (gap) { hangDoi = hangDoi.filter(x => x.gap); nhacT = 0; } }
function mot(k, chu, giay, gap) { if (daNhac[k]) return; daNhac[k] = 1; nhac(chu, giay, gap); }
function chayNhac(dt) { nhacT -= dt; const n = $('nhac'); if (nhacT <= 0) { const q = hangDoi.shift(); if (q) { n.textContent = q.chu; n.className = 'co' + (q.gap ? ' gap' : ''); nhacT = q.giay; } else n.className = ''; } }

/* ---------- bảng cảnh báo khi quái tới ---------- */
let henCanh = 0;
function canhBao() {                                   // không nói là quái nào: người chơi phải tự nhìn mà ứng phó
  giauCanh(); void khung.offsetWidth;                  // bật lại từ đầu nếu hai quái tới sát nhau
  $('canh').hidden = false; khung.classList.add('giat'); Am.keu('canh'); if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
  henCanh = setTimeout(giauCanh, 2600);
}
function giauCanh() { clearTimeout(henCanh); $('canh').hidden = true; khung.classList.remove('giat'); }

/* ---------- tên chủ ao ---------- */
const sachTen = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 14);
let ten_ = sachTen(luu.doc('ten', '')), hoiXong = null;
const tenAo = () => ten_ ? Dich`Ao nhà của ${ten_}` : Dich('Ao Nhà');
/* màn hình đầu có hai bước: người mới đặt tên rồi Thả cá, người đã chơi thì Chơi tiếp hoặc Chơi lại; bấm xong mới hiện hai phần chơi và Tiệm ao */
const choiCu = !!(ten_ || luu.doc('daHoi', 0)); let sanSang = false, buocHai = false;
function hienDau() { $('nChoi').hidden = buocHai; $('nTen').hidden = !sanSang || buocHai || !!ten_; $('nLai').hidden = !sanSang || buocHai || !choiCu; $('mHang').hidden = !buocHai; $('mo').classList.toggle('hai', buocHai); }
function hienTen() { hienDau(); $('tCua').textContent = Dich`của ${ten_}`; $('tCua').hidden = !ten_; $('tCua').classList.toggle('ro', /[gjpqy\u0323]/.test($('tCua').textContent.normalize('NFD'))); document.title = tenAo(); Ve.datTen(ten_ ? tenAo() : ''); }
function xemTen() { const t = sachTen($('oTen').value); $('xemTen').textContent = t ? Dich`Ao nhà của ${t}` : ''; }
function hoiTen(xong) { hoiXong = xong; $('oTen').value = ten_; xemTen(); $('hoiTen').hidden = false; $('oTen').focus(); }
function dongTen() { $('oTen').blur(); $('hoiTen').hidden = true; luu.ghi('daHoi', 1); hienTen(); co(); setTimeout(co, 350); const f = hoiXong; hoiXong = null; if (f) f(); }
$('oTen').addEventListener('input', xemTen);
$('fTen').addEventListener('submit', e => { e.preventDefault(); ten_ = sachTen($('oTen').value); luu.ghi('ten', ten_); dongTen(); });
$('boTen').onclick = dongTen;

/* ---------- tiệm ao: tiền bán cá dư đem mua cảnh ao mới, mua rồi thì đổi qua đổi lại thoải mái ---------- */
const VND = n => Math.round(n).toLocaleString(Dich.vung) + 'đ';
let vi = Math.max(0, +luu.doc('vi', 0) || 0), aoCo = ['b01', ...[].concat(luu.doc('aoCo', [])).filter(m => m !== 'b01' && L.AO[m])], aoNay = luu.doc('aoNay', 'b01'); if (!aoCo.includes(aoNay)) aoNay = 'b01';
const VUNG = { b01: [2, 9, 7, 21, 40, 114], b06: [13, 37, 8.3, 27, 56, 113], b07: [17.3, 16, 9.5, 24, 58, 110], b08: [21.3, 52, 11.3, 38, 50, 109], b12: [35, 4, 13.6, 46, 45, 107], b09: [46, 37, 12, 56, 56, 103], b13: [53.2, 8, 12.8, 43, 52, 104], b10: [68, 9, 12.2, 30, 50, 111], b14: [67.6, 55, 13.6, 42, 50, 94], b11: [80, 10, 20, 84, 46, 96] };   // chỗ mỗi ao trên bản đồ dài (phần trăm) và chỗ đặt nhãn, xếp từ bé tới to
function moTiem() { Am.mo(); $('tiem').hidden = false; $('tXem').hidden = true; dungTiem(); denAo(aoNay); }
/* bản đồ ao dài hơn màn hình: kéo tay, lăn chuột hoặc bấm mũi tên để xem tiếp. Tự cuộn vì máy cầm dọc thì cả khung đang xoay ngang */
const cuon = $('tCuon'); let keoDo = null, daKeo = 0, traiDo = 0, henDo = 0;
const hetDo = () => cuon.scrollWidth - cuon.clientWidth;
function datDo(x) { traiDo = Math.max(0, Math.min(hetDo(), x)); cuon.scrollLeft = traiDo; $('tTrai').hidden = traiDo < 4; $('tPhai').hidden = traiDo > hetDo() - 4; }
function truotDo(dich) { cancelAnimationFrame(henDo); dich = Math.max(0, Math.min(hetDo(), dich)); let cu = performance.now(); const buoc = t => { const k = 1 - Math.exp(-(t - cu) / 130); cu = t; if (Math.abs(dich - traiDo) < 1) return datDo(dich); datDo(traiDo + (dich - traiDo) * k); henDo = requestAnimationFrame(buoc); }; henDo = requestAnimationFrame(buoc); }
function denAo(m) { cancelAnimationFrame(henDo); const [x, , w] = VUNG[m]; datDo((x + w / 2) / 100 * cuon.scrollWidth - cuon.clientWidth / 2); }
const ngang = e => xoay ? e.clientY : e.clientX;
cuon.addEventListener('pointerdown', e => { cancelAnimationFrame(henDo); if (keoDo) return; daKeo = 0; keoDo = { id: e.pointerId, x0: ngang(e), x: ngang(e), trai: traiDo, v: 0, t: e.timeStamp }; });
addEventListener('pointermove', e => { const k = keoDo; if (!k || e.pointerId !== k.id) return; const x = ngang(e); if (!daKeo && Math.abs(x - k.x0) < 9) return; daKeo = 1; const dt = Math.max(1, e.timeStamp - k.t); k.v = k.v * .6 + (k.x - x) / dt * .4; k.x = x; k.t = e.timeStamp; datDo(k.trai + k.x0 - x); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { const k = keoDo; if (!k || e.pointerId !== k.id) return; keoDo = null; if (daKeo && e.timeStamp - k.t < 90 && Math.abs(k.v) > .1) truotDo(traiDo + k.v * 260); });
cuon.addEventListener('click', e => { if (daKeo) { e.stopPropagation(); e.preventDefault(); daKeo = 0; } }, true);   // vừa kéo xong thì không tính là bấm vào ao
cuon.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(henDo); datDo(traiDo + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY)); }, { passive: false });
cuon.addEventListener('scroll', () => { if (Math.abs(cuon.scrollLeft - traiDo) > 2) datDo(cuon.scrollLeft); });   // bấm phím Tab tới ao ngoài màn hình
for (const [i, d] of [['tTrai', -1], ['tPhai', 1]]) $(i).onclick = () => { Am.keu('nhat'); truotDo(traiDo + d * cuon.clientWidth * .7); };
addEventListener('resize', () => { if (!$('tiem').hidden) datDo(traiDo); });
function dungTiem() {
  $('soVi').textContent = VND(vi); $('tGiai').textContent = Dich`Mỗi ao nuôi được ${LuatNuoi.SUC} con cá riêng của bạn. Qua màn, cá dư bán ${VND(L.GIA_KY)} một ký.`; const h = $('tDo'); h.textContent = '';
  for (const m in VUNG) { const a = L.AO[m], [x, y, w, k, nx, ny] = VUNG[m], co = aoCo.includes(m), b = document.createElement('button'); b.dataset.ma = m; b.className = m === aoNay ? 'nay' : co ? 'co' : vi >= a.gia ? 'du' : ''; b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${k}%`;
    b.innerHTML = `<span style="left:${nx}%;top:${ny}%"><b>${a.ten}</b><i>${m === aoNay ? Dich('Đang ở') : co ? Dich('Đã mua') : VND(a.gia)}</i></span>`; b.onclick = () => xemAo(m); h.append(b); }
}
const tenCa = l => (LuatNuoi.CA[l].ten ? LuatNuoi.CA[l] : L.CA[l]).ten;
function xemAo(m) {
  Am.keu('nhat'); Am.vung(m); const a = L.AO[m], co = aoCo.includes(m), o = $('tXem'), thieu = a.gia - vi, n = $('xMua'); o.hidden = false; o.querySelector('img').src = Ve.hinh(m); o.querySelector('h2').textContent = a.ten;
  o.querySelector('p').textContent = Dich`${a.sp} Thêm ${LuatNuoi.SUC} chỗ nuôi, ${tenCa(LuatNuoi.VUNG[m]).toLowerCase()} lớn nhanh hơn.` + (co || thieu <= 0 ? '' : Dich` Còn thiếu ${VND(thieu)}.`);
  n.disabled = m === aoNay || !co && thieu > 0; n.textContent = m === aoNay ? Dich('Đang ở ao này') : co ? Dich('Đổi qua ao này') : Dich`Mua ${VND(a.gia)}`;
  n.onclick = () => { if (!aoCo.includes(m)) { if (vi < a.gia) return; vi -= a.gia; aoCo.push(m); luu.ghi('vi', vi); luu.ghi('aoCo', aoCo); Am.keu('lon'); } else Am.keu('nhat'); aoNay = m; luu.ghi('aoNay', m); Ve.datAo(m); o.hidden = true; dungTiem(); };
}
for (const b of document.querySelectorAll('.tiem')) b.onclick = moTiem;
const dongThe = () => { $('tXem').hidden = true; Am.vung(aoNay); };                      // mở thẻ ao nào thì nghe thử nhạc vùng đó, đóng thẻ thì về nhạc ao đang ở
$('tDong').onclick = () => { $('tiem').hidden = true; Nuoi.veLai(); }; $('xLui').onclick = dongThe; $('tXem').onclick = e => { if (e.target === $('tXem')) dongThe(); };

/* ---------- giao diện ---------- */
const HANG = ['C00', 'C05', 'C19', 'C06', 'C18', 'C02', 'C10', 'C01', 'C17', 'C24', 'C03', 'C21', 'C15'], NANG = ['moi', 'tia'];
function dungHang() {
  const h = $('hang'); h.textContent = '';
  for (const m of HANG) if (m === 'C00' || m === 'C15' || g.mo[m] || g.nhom.includes(m)) theMoi(m);   // hiện đủ các loài dùng trong màn; mua được thì sáng, chưa thì xám
  dungMoi(); dungMuc();
}
function theMoi(m) {
  const b = document.createElement('button'); b.className = 'the'; b.dataset.ma = m; b.innerHTML = `<img alt=""><span>${tenNgan(m)}</span><b></b>` + (L.CA[m] ? `<img class="ra" src="${Ve.hinh(L.CA[m].tien)}" alt="">` : ''); const h = $('hang'), sau = [...h.children].find(x => HANG.indexOf(x.dataset.ma) > HANG.indexOf(m)); h.insertBefore(b, sau || null);
  b.addEventListener('click', () => { Am.mo(); if (nghi) return; if (!g.mo[m]) return nhac(Dich`${ten(m)}: nuôi đủ ${L.canMo(g, m)} cá lớn mới mua được.`, 2.5, 0, 1); if (!L.mua(g, m)) { const t = $('tien'); t.classList.remove('thieu'); void t.offsetWidth; t.classList.add('thieu'); nhac(ten(m) + ': ' + mota(m), 2.5); } });
}
const tenNgan = m => { const n = L.CA[m].ten.replace(/^Cá /, ''); return (n[0].toUpperCase() + n.slice(1)).replace(' ', '<br>'); };   // bỏ chữ Cá cho gọn; tên hai chữ thì mỗi chữ một dòng
const bacKe = m => m === 'tia' ? L.TIA[g.tiaLv + 1] : L.AN[m][g.anLv[m] + 1];
const ten = m => (L.CA[m] || L.BAN[m]).ten, mota = m => (L.CA[m] || L.BAN[m]).sp;
function capNhat() {
  $('soTien').textContent = g.tien;
  for (const b of $('hang').children) {
    const m = b.dataset.ma, p = L.gia(g, m); b.classList.toggle('kho', !g.mo[m] || g.tien < p); b.classList.toggle('khoa', !g.mo[m]);
    if (b.lastP !== p) { b.lastP = p; b.firstChild.src = 'hinh/' + m + '_lon.webp'; b.setAttribute('aria-label', ten(m) + Dich(', giá ') + p); b.querySelector('b').textContent = p; }
  }
  for (const b of $('moi').children) {
    const k = b.dataset.k, e = b.querySelector('em');
    if (k === 'moi') { let n = 0; for (const f of g.ca) if (f.doi > 70 && !(L.CA[f.loai].san && f.co === 2)) n++; if (e.lastN !== n) { e.lastN = n; e.hidden = !n; e.textContent = n; } }   // số đỏ: mấy con đang đợi ăn
    else if (L.THUOC[k]) { const con = Math.ceil(g.thuoc[k]), chu = con ? con + 's' : L.giaThuoc(g, k) + ''; if (b.lastC !== chu) { b.lastC = chu; b.querySelector('b').textContent = chu; b.classList.toggle('dang', con > 0); } b.classList.toggle('kho', !con && g.tien < L.giaThuoc(g, k)); }
  }
  const du = NANG.filter(m => g.mo[m] && L.gia(g, m) !== null && g.tien >= L.gia(g, m)).length, e = $('nNang').querySelector('em'); e.hidden = !du; e.textContent = du; $('nNang').hidden = !NANG.some(m => g.mo[m]);
  $('mNuoc').style.transform = 'scaleX(' + g.trong / 100 + ')'; const bn = L.bacNuoc(g); $('khay').classList.toggle('duc', bn < 2); $('mNuoc').style.background = ['#8a6a2a', '#a98a3a', '#7fb87a', '#4fc3b4'][bn];
  const tr = L.troiGio(g), k = (tr.dem ? 'dem' : 'ngay') + (tr.mua ? ' mua' : ''), o = $('troi'); if (o.className !== k) { o.className = k; o.lastChild.textContent = tr.dem ? (tr.mua ? Dich('Đêm mưa') : Dich('Đêm')) : tr.mua ? Dich('Mưa') : Dich('Nắng'); }
  dungMuc();
}
const gio = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function dungMuc() {                                   // màn mấy, còn bao lâu, qua mấy lượt quái, mấy cá lớn
  const m = L.muc(g), dang = L.dangDanh(g), k = [m.man, gio(m.con), m.qua, dang, m.so].join('|'); dungViec(m); if ($('muc').dataset.k === k) return; $('muc').dataset.k = k;
  $('muc').innerHTML = Dich`<span>Màn ${m.man}</span><span class="gio">${gio(m.con)}</span>`;
  $('muc').setAttribute('aria-label', Dich`Màn ${m.man}, còn ${gio(m.con)}, đã qua ${m.qua} trên ${m.luot} lượt quái, ${m.so} cá lớn`);
}
const so = n => n.toLocaleString(Dich.vung);
/* điều kiện của màn: phần đầu phải xong mới qua màn, phần sau mỗi thứ một sao. ngan: số đang có, cho bảng; nho: chữ cho danh sách bên trái */
function dieuKien(g) {
  const m = L.muc(g), v = m.viec, [q, t, k] = m.cham;
  const qua = [{ chu: Dich`Giữ ao đủ ${Dich.so(g.dai / 60)} phút`, dat: m.con <= 0 }, { chu: Dich`Qua ${m.luot} lượt quái`, dat: m.qua >= m.luot }];
  if (v) qua.push({ ma: 'nv', chu: `${{ lon: Dich('Nuôi'), loai: Dich('Nuôi'), kc: Dich('Nhặt'), du: Dich('Nuôi đủ') }[g.m.nv.kieu]} ${v.can} ${v.ten}${L.dungGio(g) ? Dich(' trước khi hết giờ') : ''}`, nho: `${v.co}/${v.can} ${v.gon || v.ten}`, dat: v.xong });
  return { qua, sao: [{ ma: 'quai', nho: Dich`${q.co}/${q.can} quái`, chu: Dich`Đuổi được ${q.can} con quái`, ngan: Dich`${q.co}/${q.can} quái`, dat: q.dat }, { ma: 'tien', nho: Dich`${so(t.can)} xu`, chu: Dich`Còn lại ${so(t.can)} xu`, ngan: Dich`${so(t.co)}/${so(t.can)} xu`, dat: t.dat }, { ma: 'ky', nho: Dich`${Math.floor(k.co)}/${k.can} ký`, chu: Dich`Cân cá đủ ${k.can} ký`, ngan: Dich`${so(k.co)}/${k.can} ký`, dat: k.dat }] };
}
const khoaViec = () => khung.classList.contains('be') ? 'thuViecDt' : 'thuViec'; let thuViec = 0;   // điện thoại nhớ riêng, lúc đầu gập sẵn cho đỡ che ao; iPad lúc đầu mở
function veNutViec() { const n = $('vNut'), o = khoaViec(); thuViec = luu.doc(o, o === 'thuViecDt' ? 1 : 0); n.classList.toggle('thu', !!thuViec); n.setAttribute('aria-expanded', !thuViec); n.setAttribute('aria-label', Dich`${thuViec ? Dich('Mở ra') : Dich('Thu lại')} nhiệm vụ, đã đủ ${n.children[1].textContent}`); }
$('vNut').onclick = () => { Am.mo(); luu.ghi(khoaViec(), thuViec ? 0 : 1); veNutViec(); };
function dungViec(m) {                                 // danh sách nhỏ bên trái: đủ thì tự tick, tụt xuống thì tự bỏ tick
  const h = $('vieclam'), d = dieuKien(g), ds = [...d.qua.filter(x => x.ma), ...d.sao], k = ds.map(x => x.ma + x.nho + x.dat).join('|'); if (h.dataset.k === k) return; h.dataset.k = k;
  if (h.children.length !== ds.length || h.dataset.van !== String(g.man)) { h.dataset.van = g.man; h.textContent = ''; for (const x of ds) { const o = document.createElement('div'); o.innerHTML = '<i></i><span></span>'; h.append(o); } }
  ds.forEach((x, i) => { const o = h.children[i], cu = o.classList.contains('dat'); o.lastChild.textContent = x.nho; o.classList.toggle('dat', x.dat); o.setAttribute('aria-label', x.nho + (x.dat ? Dich(', đã đủ') : Dich(', chưa đủ'))); if (x.dat && !cu && !nghi) { o.classList.remove('nay'); void o.offsetWidth; o.classList.add('nay'); Am.keu('de'); if (thuViec) { const n = $('vNut'); n.classList.remove('nay'); void n.offsetWidth; n.classList.add('nay'); } } });
  $('vNut').children[1].textContent = ds.filter(x => x.dat).length + '/' + ds.length; veNutViec();
}
function bangViec(tinh) {                              // hai cột điều kiện trong bảng; tinh: bảng lúc chưa chơi, chưa cần so số
  const d = dieuKien(g), o = document.createElement('div'); o.className = 'dk';
  for (const [ten, ds, sao] of [[Dich('Để qua màn'), d.qua, 0], [Dich('Mỗi thứ một sao'), d.sao, 1]]) { const c = document.createElement('section'); c.innerHTML = `<h3>${ten}</h3>` + ds.map(x => `<p class="${!tinh && x.dat ? 'dat' : ''}"><i></i><span>${x.chu}${!tinh && sao ? `<small>${x.ngan}</small>` : ''}</span></p>`).join(''); o.append(c); }
  return o;
}
function dungMoi() {                                   // cột nút bên phải: thức ăn, nâng cấp, hai lọ thuốc, chổi
  const h = $('moi'), an = L.AN.moi[g.anLv.moi]; h.textContent = '';
  const nut = (k, lop, anh, chu, gia, ten, bam) => { const b = document.createElement('button'); b.className = lop; b.dataset.k = k; b.setAttribute('aria-label', ten); b.innerHTML = `<img src="hinh/${anh}.webp" alt=""><span${chu.length > 9 ? ' class="dai"' : ''}>${chu}</span><b>${gia}</b>` + (k === 'moi' ? '<em hidden></em>' : ''); b.onclick = () => { Am.mo(); if (!nghi) { tui(false); bam(); } }; h.append(b); return b; };
  const chon = k => () => { moi = k; dungMoi(); capNhat(); nhac(k === 'moi' ? Dich`${an.ten}: con nào cũng ăn được, mỗi lần ${an.gia} xu` : Dich`Chổi quét: chạm xuống nước để quét, mỗi nhát ${L.giaChoi(g)} xu`, 2.2); };
  nut('moi', 'an' + (moi === 'moi' ? ' chon' : ''), an.anh, Dich('Cho ăn'), an.gia, an.ten, chon('moi')).setAttribute('aria-pressed', moi === 'moi');
  for (const k in L.THUOC) { const d = L.THUOC[k]; nut(k, 'thuoc ' + k, d.anh, d.nut, L.giaThuoc(g, k), d.ten, () => { if (!L.uong(g, k) && !g.thuoc[k]) nhac(Dich`${d.ten}: ${d.sp}, giá ${L.giaThuoc(g, k)} xu`, 3, 0, 1); xuLy(); capNhat(); }); }
  nut('choi', 'cong' + (moi === 'choi' ? ' chon' : ''), L.CHOI.anh, Dich('Quét'), L.giaChoi(g), L.CHOI.ten, chon('choi')).setAttribute('aria-pressed', moi === 'choi');
}
/* ---------- bảng nâng cấp: ao đứng yên trong lúc xem ---------- */
function moNang() { if (nghi || !g) return; nghi = true; $('nang').hidden = false; dungNang(); }
function dongNang() { if ($('nang').hidden) return; $('nang').hidden = true; nghi = false; }
function dungNang() {
  const h = $('nDs'); h.textContent = '';
  for (const m of NANG) {
    const sung = m === 'tia', lv = sung ? g.tiaLv : g.anLv[m], ds = sung ? L.TIA : L.AN[m], nay = ds[lv], ke = ds[lv + 1], p = L.gia(g, m), anh = i => sung ? 'sung' + (i + 1) : ds[i].anh;
    const o = document.createElement('div'); o.className = 'oNang';
    o.innerHTML = `<b>${sung ? Dich('Súng nước') : Dich('Thức ăn cho cả ao')}</b><div class="bac">${ds.map((d, i) => `<i class="${i < lv ? 'co' : i === lv ? 'co nay' : i === lv + 1 ? 'ke' : ''}"><img src="hinh/${anh(i)}.webp" alt="${d.ten}"></i>`).join('<u></u>')}</div><strong>${ke ? nay.ten + ' → ' + ke.ten : nay.ten}</strong><span>${!ke ? Dich('Đã cao nhất') : sung ? ke.sp : Dich`Mau lớn gấp ${(ke.bo / ds[0].bo).toFixed(1).replace('.', Dich.en ? '.' : ',')} lần, ra tiền nhanh thêm ${(lv + 1) * 5}%`}</span>`;
    if (ke) { const b = document.createElement('button'); b.className = 'mua'; const khoa = !g.mo[m]; b.disabled = khoa || g.tien < p; b.textContent = khoa ? Dich('Chưa mở') : p + Dich(' xu'); b.onclick = () => { if (L.mua(g, m)) { xuLy(); capNhat(); dungNang(); } }; o.append(b); }
    h.append(o);
  }
}
/* điện thoại: thuốc và chổi nằm trong ngăn gập; lọ đang dùng, chổi đang cầm hoặc lúc nước đục thì vẫn hiện */
function tui(mo) { $('khay').classList.toggle('mo', mo); $('nTui').setAttribute('aria-expanded', mo); }
$('nTui').onclick = () => { Am.mo(); Am.keu('nhat'); tui(!$('khay').classList.contains('mo')); };
$('nNang').onclick = moNang; $('nDong').onclick = dongNang; $('nang').addEventListener('click', e => { if (e.target === $('nang')) dongNang(); });
function bang(tieude, noi, nut, coTieng, them, coTiem) { $('nTieng').hidden = !coTieng; $('bTiem').hidden = !coTiem; $('bTen').textContent = tieude.replace(/[★☆]+/, ''); if (/[★☆]/.test(tieude)) { const o = document.createElement('i'); o.innerHTML = tieude.replace(/[^★☆]/g, '').replace(/★/g, '<u class="co"></u>').replace(/☆/g, '<u></u>'); $('bTen').append(o); } $('bNoi').textContent = noi; if (them) $('bNoi').append(them); $('bNut').textContent = ''; for (const [t, f] of nut) { const b = document.createElement('button'); b.className = 'nut'; b.textContent = t; b.onclick = () => { $('phu').hidden = true; f(); }; $('bNut').append(b); } $('phu').hidden = false; }
function tamNghi() { if (nghi || !g) return; nghi = true; giauCanh(); luuVan(); bang(Dich('Nghỉ tay'), Dich`Màn ${g.man}, ${g.m.ten}. Ván này được tự lưu.`, [[Dich('Chơi tiếp'), () => { nghi = false; }], [Dich('Màn khác'), moChon]], 1, bangViec()); }

/* ---------- sự kiện từ luật ---------- */
const TIENG = { nuot: 'bat', cap: 'trung', tha2: 'moi', baoKhach: 'bao', gap: 'an', huc: 'trung', hong: 'thoi', hangXom: 'mua', dongVien: 'trung', chamBau: 'trung', chetDoi: 'thua', san: 'nuot', giuc: 'de', qua: 'ngoc', nuocTrong: 'het', duc: 'thoi', doi: 'het', matCa: 'thua', quaiRut: 'thua', tha: 'cong', deCa: 'lon', deHop: 'de', nhaTien: 'no', phanThan: 'lon', congKet: 'het', robotChay: 'bao', robotRoi: 'lon', robotThoat: 'thua', troi: 'mo', hoaRong: 'lon', thuoc: 'mua', conThuoc: 'het', tien: 'cong', chuaCong: 'het' };
function xuLy() {
  for (const e of g.sk) {
    Ve.suKien(e); if (e.loai === 'tha') Am.keu('vo'); else Am.keu(TIENG[e.loai] || e.loai);
    switch (e.loai) {
      case 'mo': if (HANG.includes(e.ma)) { const b = document.querySelector(`#hang [data-ma=${e.ma}]`); if (!b) theMoi(e.ma); else { b.classList.remove('moMoi'); void b.offsetWidth; b.classList.add('moMoi'); } if (e.ma !== 'C00') nhac(Dich('Mới: ') + ten(e.ma) + '. ' + mota(e.ma), 4); } else if (e.ma === 'moi') mot('nang', Dich('Có thể nâng thức ăn rồi. Bấm nút Nâng cấp ở bên phải.'), 5); else if (e.ma === 'tia') mot('nangSung', Dich('Súng nước nâng được rồi. Bấm Nâng cấp để quái mau chạy.'), 5); break;
      case 'mua': if (L.AN[e.ma]) dungMoi(); break;
      case 'hoaRong': mot('hoaRong', Dich('Cá vàng nuôi đủ 5 phút đã hoá rồng! Từ giờ nó nhả xu vàng.'), 6, 1); break;
      case 'thuoc': nhac(Dich`${L.THUOC[e.ma].ten}: ${L.THUOC[e.ma].sp}.`, 3); break;
      case 'conThuoc': nhac(Dich`${L.THUOC[e.ma].ten} còn tác dụng ${Math.ceil(g.thuoc[e.ma])} giây nữa.`, 2, 0, 1); break;
      case 'deHop': mot('deHop', Dich('Ốc bươu đẻ hộp quà! Chạm vào hộp để mở.'), 5, 1); break;
      case 'deCa': mot('deCa', Dich('Cá vàng Mẹ vừa đẻ cá con. Nhớ cho cá bé ăn nhé.'), 5); break;
      case 'chich': mot('chich', Dich('Lươn chích điện! Quái đứng im 2,5 giây, phun nước lẹ lên.'), 5); break;
      case 'tha2': mot('tha2', Dich('Chuồn chuồn thả đồ ăn phụ bạn. Cá đông thì bạn vẫn phải cho ăn thêm.'), 5); break;
      case 'nhaTien': mot('nhaTien', Dich('Dộp nhả tiền! Mỗi lần một loại khác nhau, có khi ra vàng thỏi.'), 5); break;
      case 'congKet': nhac(Dich('Màn này cống bị kẹt, dùng chổi quét nhé.'), 2.5, 0, 1); break;
      case 'an': mot('an', Dich('Cá ăn no sẽ lớn. Chỉ cá vàng lớn mới đẻ trứng vàng.'), 5); break;
      case 'doi': if (e.san) mot('doiSan', Dich('Cá bống tượng đói! Mua cá vàng bột thả xuống cho nó ăn.'), 5, 1); else mot('doi', Dich('Cá đói rồi! Cho ăn trước khi số đếm về 0, không thì cá chết.'), 5, 1); break;
      case 'nuocTrong': nhac(Dich('Nước đang trong rồi, khỏi quét.'), 2, 0, 1); break;
      case 'duc': mot('duc', Dich('Nước đục: cá mau đói, lâu ra tiền. Lấy chổi quét hoặc mở cống.'), 5, 1); break;
      case 'qua': mot('qua', Dich('Đuổi được khách thì có quà! Chạm nhặt xu và ngọc nhé.'), 4, 1); break;
      case 'giuc': mot('giuc', Dich('Đây là trứng, chưa phải xu. Chạm để giục trứng nở nhanh hơn.'), 4); break;
      case 'san': mot('san', Dich('Cá bống tượng vừa ăn một con cá nhỏ. Chờ chút, nó sẽ đẻ vàng thỏi!'), 5); break;
      case 'ngoc': if (e.ma === 'f14') mot('kc', Dich('Vàng thỏi 300 xu! Chạm nhặt ngay kẻo vỡ.'), 4, 1); break;
      case 'chetDoi': nhac(e.ten + Dich(' chết đói rồi. Thấy số đếm là phải cho ăn ngay nhé.'), 3.5, 1); break;
      case 'de': mot('de', Dich('Trứng bám ở cuống sen, nở ra xu đồng. Cá đắt hơn thì ra tiền quý hơn.'), 5); break;
      case 'no': mot('no', Dich('Chạm vào bọt để nhặt xu trước khi bọt vỡ.'), 5); break;
      case 'thoi': mot('thoi', Dich('Thức ăn thừa thối làm nước đục. Thả vừa đủ thôi.'), 5); break;
      case 'baoKhach': canhBao(); break;
      case 'vao': if (e.i) break; if (e.lac) { nhac(Dich('Mưa làm quái lạc vào ao! Phun nước đuổi nó.'), 4, 1); break; } if (e.ma === 'R01') { nhac(Dich('Rô-bốt trộm cá! Phun nước liên tục cho nó hỏng máy.'), 6, 1); break; } nhac(g.quai.length > 1 || g.dot[g.luot - 1].length > 1 ? Dich('Cả đàn quái nhảy vào ao! Phun con đang ôm cá trước.') : { Q08: Dich('Bạch Tuộc Chum rớt xuống ao! Chạm liên tục vào nó để phun nước.'), Q09: Dich('Răng Sún bơi rất nhanh! Chạm liên tục để phun nước.'), Q10: Dich('Cá mõm dài phóng rất nhanh! Chạm liên tục để phun nước.'), Q07: Dich('Cá mặt trăng bơi chậm mà lì đòn! Phun nước liên tục.'), Q04: Dich('Cua Đá bò dưới đáy, mai cứng lắm! Phun nước liên tục.'), Q01: Dich('Tí Tách! Phun nước cho nó mệt, rồi chạm vào nó 3 lần.'), Q02: Dich('Trê Cụ! Phun cho cụ mệt, rải thức ăn dụ về cống, rồi mở cống.') }[e.ma] || L.DICH_TEN[e.ma] + Dich('! Chạm liên tục vào nó để phun nước.'), e.ma === 'Q02' ? 7 : 5, 1); break;
      case 'robotChay': nhac(Dich('Rô-bốt ôm cá bay lên! Bắn thật nhanh để nó làm rơi cá.'), 5, 1); break;
      case 'robotRoi': nhac(Dich('Giỏi quá! Rô-bốt làm rơi hết cá rồi.'), 3, 1); break;
      case 'robotThoat': nhac(Dich`Rô-bốt cuỗm mất ${e.so} con cá. Nó sẽ quay lại đó!`, 4, 1); break;
      case 'troi': mot('troi' + e.ma, { nang: Dich('Trời nắng gắt: cá mau đói hơn, cho ăn sớm nhé.'), mua: Dich('Trời mưa: coi chừng quái lạc vào ao.'), dem: Dich('Trời tối rồi, nhìn kỹ kẻo quái tới gần.') }[e.ma], 4); break;
      case 'nuot': mot('nuot', Dich('Cá bị bắt vẫn cứu được trong 8 giây. Phun nhanh lên!'), 4, 1); break;
      case 'met': nhac(e.ma === 'Q01' ? Dich('Chạm ba lần cho bầu kính nổi lên!') : Dich('Cụ mệt rồi. Rải thức ăn dụ cụ về phía cống, rồi chạm vào cống.'), 6, 1); break;
      case 'hoiSuc': nhac(L.DICH_TEN[e.ma] + Dich(' lại sức rồi, phun tiếp!'), 3, 1); break;
      case 'hangXom': nhac(Dich('Hàng xóm sang cho 40 xu mua thức ăn.'), 4); break;
      case 'chat': nhac(Dich`Ao chật rồi, tối đa ${L.sucChua(g)} con.`, 2.5, 0, 1); break;
      case 'chuaCong': nhac(Dich('Cống vừa mở, chờ ') + Math.ceil(g.cong) + Dich(' giây nữa.'), 2, 0, 1); break;
      case 'quaiRut': nhac((e.het ? Dich('Hết giờ! ') : Dich('Đuổi không kịp! ')) + (e.so ? Dich`Quái ôm ${e.so} con cá bỏ đi.` : Dich('Quái bỏ đi.')), 4, 1); break;
      case 'matCa': nhac(Dich('Mất một con cá rồi. Lần sau phun sớm hơn nhé.'), 3); break;
      case 'thang': {
        xoaVan();
        const khoa = 'kyLuc' + g.man, cu = luu.doc(khoa, 0), kyLuc = g.dem.nhat > cu; if (kyLuc) luu.ghi(khoa, g.dem.nhat);
        luu.ghi('man', L.kepMan(Math.max(luu.doc('man', 1), g.man + 1))); { const s = luu.doc('sao', {}); s[g.man] = Math.max(s[g.man] || 0, g.sao); luu.ghi('sao', s); }
        const du = L.kyDu(g), ban = Math.round(du * L.GIA_KY); vi += ban; if (ban) luu.ghi('vi', vi);
        setTimeout(() => { nghi = true; bang(Dich('Qua màn ') + g.man + '! ' + '★'.repeat(g.sao) + '☆'.repeat(3 - g.sao), Dich`${tenAo()} kiếm được ${so(g.dem.nhat)} xu. ` + (kyLuc ? Dich('Kỷ lục mới!') : Dich('Kỷ lục: ') + so(cu) + Dich(' xu.')) + (ban ? Dich` Bán ${so(du)} ký cá dư: +${VND(ban)}.` : Dich(' Chưa dư ký cá nào để bán.')) + HANG.filter(m => L.CA[m].sau === g.man).map(m => Dich` Từ màn sau có thêm ${ten(m).toLowerCase().replace(/ /g, '\u00a0')}!`).join(''), [g.man < L.MAN.length ? [Dich('Màn ') + (g.man + 1), () => { man = g.man + 1; moBan(); }] : [Dich('Chọn màn'), moChon], [Dich('Chơi lại'), moBan]], 0, bangViec(), 1); }, 900); break; }
      case 'thua': xoaVan(); setTimeout(() => { nghi = true; bang(e.thieu ? Dich('Hết giờ rồi') : Dich('Ao vắng quá'), e.thieu ? Dich`Còn thiếu ${e.thieu} loài cá lớn. Lần sau mua đủ loài sớm hơn để cá kịp lớn nhé.` : Dich('Trong ao không còn con cá nào. ') + (g.dem.doi ? Dich`Có ${g.dem.doi} con chết đói. Thấy số đếm trên đầu cá thì cho ăn ngay.` : g.dem.mat ? Dich`Quái bắt mất ${g.dem.mat} con. Nâng súng nước sớm hơn nhé.` : Dich('Thử thả ít thức ăn hơn, và nhớ mở cống khi nước đục.')), [[Dich('Thử lại'), moBan], [Dich('Chọn màn'), moChon]]); }, 900); break;
    }
  }
  g.sk.length = 0;
}

/* ---------- tay chạm ---------- */
const keo = {};
function diem(e) { const rong = g ? g.W : W, r = ao.getBoundingClientRect(); if (xoay) return [(e.clientY - r.top) / r.height * rong, (r.right - e.clientX) / r.width * 900]; return [(e.clientX - r.left) / r.width * rong, (e.clientY - r.top) / r.height * 900]; }
ao.addEventListener('pointerdown', e => {
  if (nghi || !g) return; e.preventDefault(); Am.mo(); const [x, y] = diem(e); keo[e.pointerId] = 1;
  const tay = Math.max(85, 38 / s);                    // vùng chạm luôn to bằng đầu ngón tay, kể cả trên điện thoại
  if (L.nhat(g, x, y, tay)) return;                    // tiền luôn được ưu tiên trước mọi thứ khác
  if (L.moHop(g, x, y, Math.max(70, 34 / s))) return;
  if (!L.timQuai(g, x, y) && L.giucTrung(g, x, y, Math.max(56, 28 / s))) return;
  if (g.quai.some(k => k.loai === 'Q02' && k.tt === 'met') && Math.hypot(x - g.congX, y - g.congY) < 105) { L.moCong(g); return; }
  if (L.chamKhach(g, x, y)) return;
  if (L.timQuai(g, x, y, 0, 1)) { nhac(Dich('Nó chưa chạm nước, chờ nó xuống rồi hãy bắn.'), 2, 1, 1); return; }
  if (Math.hypot(x - g.congX, y - g.congY) < 100) { L.moCong(g); return; }
  if (moi === 'choi') { if (y > 280) L.quet(g, x, y); return; }
  if (y > 215) L.thaMoi(g, x, Math.min(y, 640));
});
ao.addEventListener('pointermove', e => { if (!nghi && g && keo[e.pointerId]) { const [x, y] = diem(e); L.nhat(g, x, y, Math.max(70, 32 / s)); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => delete keo[e.pointerId]);
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'touchmove']) document.addEventListener(t, e => { if (!e.target.closest || !e.target.closest('textarea,input')) e.preventDefault(); }, { passive: false });

/* ---------- tự lưu ván đang chơi ---------- */
let henLuu = 0;
function luuVan() { henLuu = 0; if (g && g.pha === 'choi') luu.ghi('van', { g: L.dongGoi(g), nhac: daNhac }); }
const xoaVan = () => { try { localStorage.removeItem('aonha.van'); } catch (e) {} };
function moVanCu() {                                   // còn ván dở thì mở lại đúng chỗ cũ, đứng yên chờ người chơi bấm
  const v = luu.doc('van', null), cu = v && L.moGoi(v.g); if (!cu) return false;
  g = cu; W = g.W; man = g.man; daNhac = v.nhac || {}; batDau(); co(); const m = L.muc(g);
  bang(Dich('Ao đang nuôi dở'), Dich`Màn ${m.man}, còn ${gio(m.con)}. Ao có ${g.ca.length} con cá và ${g.tien} xu, đã qua ${m.qua}/${m.luot} lượt quái.`, [[Dich('Chơi tiếp'), () => { nghi = false; }], [Dich('Màn mới'), moChon]]);
  return true;
}
addEventListener('pagehide', luuVan);

/* ---------- chọn đồng đội trước mỗi màn ---------- */
let man = L.kepMan(luu.doc('man', 1)), doi = [].concat(luu.doc('doi', [])).filter(m => L.BAN[m]).slice(0, L.SO_DOI);
function moChon() {                                    // bảng 20 màn
  nghi = true; $('dsMan').hidden = false; $('chon').hidden = true; $('hud').hidden = true; const cao = L.kepMan(luu.doc('man', 1)), sao = luu.doc('sao', {}), h = $('oMan'); h.textContent = '';
  L.MAN.forEach((m, i) => { const n = i + 1, b = document.createElement('button'), khoa = n > cao; b.disabled = khoa; b.className = n === cao ? 'moi' : ''; b.innerHTML = `<b>${n}</b><span>${m.ten}</span>${m.robot ? Dich('<em>Trùm</em>') : ''}<i>${khoa ? '' : [1, 2, 3].map(k => `<u class="${k <= (sao[n] || 0) ? 'co' : ''}">★</u>`).join('')}</i>`; b.setAttribute('aria-label', Dich`Màn ${n}, ${m.ten}` + (khoa ? Dich(', chưa mở') : '')); b.onclick = () => { Am.mo(); man = n; moBan(); }; h.append(b); });
}
function moBan() { nghi = true; $('dsMan').hidden = true; $('chon').hidden = false; $('hud').hidden = true; hienChon(); }
function hienChon() {
  const du = doi.length === L.SO_DOI, m = L.MAN[man - 1];
  $('cMan').textContent = Dich`Màn ${man}: ${m.ten}`; $('cMo').textContent = Dich`${m.sp} ${Dich.so(L.daiMan(man) / 60)} phút, ${L.soLuot(man)} lượt quái.`;
  $('cVao').disabled = !du; $('cVao').textContent = du ? Dich('Vào ao') : Dich('Chọn ') + (L.SO_DOI - doi.length) + Dich(' bạn');
  if (!$('cBan').children.length) for (const c in L.CHUNG) {
    const k = L.CHUNG[c], o = document.createElement('section'); o.className = c; o.style.setProperty('--m', k.mau); o.style.setProperty('--n', Object.values(L.BAN).filter(x => x.chung === c).length); o.innerHTML = `<h3>${k.ten}</h3><div></div>`; $('cBan').append(o);
    for (const m in L.BAN) if (L.BAN[m].chung === c) {
      const b = document.createElement('button'); b.dataset.ma = m; b.innerHTML = `<img src="hinh/${m}.webp" alt=""><b>${L.BAN[m].ten}</b><span>${L.BAN[m].sp}</span>`;
      b.onclick = () => { Am.mo(); if (doi.includes(m)) doi = doi.filter(x => x !== m); else { if (doi.length >= L.SO_DOI) doi.shift(); doi.push(m); } Am.keu('nhat'); hienChon(); };   // chọn bạn thứ tư thì thay bạn chọn đầu tiên
      o.lastChild.append(b);
    }
  }
  for (const b of $('cBan').querySelectorAll('button')) { const c = doi.includes(b.dataset.ma); b.classList.toggle('co', c); b.setAttribute('aria-pressed', c); }
}
$('cLui').onclick = moChon;
$('cVao').onclick = () => { Am.mo(); luu.ghi('doi', doi); $('chon').hidden = true; vanMoi(); };

function batDau() { Ve.xoaHet(); hangDoi = []; nhacT = 0; moi = 'moi'; $('nhac').className = ''; $('hud').hidden = false; dungHang(); capNhat(); doLe(); window.VAN = g; }
function vanMoi() {
  giauCanh(); g = null; co(); g = L.taoVan(W, (Date.now() % 1e9) | 0, { man, doi }); g.sk.length = 0; daNhac = {}; batDau(); luuVan(); nghi = true;
  bang(Dich`Màn ${man}: ${g.m.ten}`, g.m.sp, [[Dich('Bắt đầu'), () => { nghi = false; if (man > 1) nhac(Dich`Màn ${man}, ${g.m.ten}. ${g.m.sp}`, 6); else nhac(Dich('Chạm xuống nước để cho cá ăn.'), 6); }]], 0, bangViec(1));
}
/* đầu màn cá còn ít: 2 phút đầu trên đồng hồ màn chạy nhanh 1,5 lần, 5 giây cuối giảm dần về tốc độ thường */
const NHANH = 1.5, HET_NHANH = 120, tocDo = t => 1 + (NHANH - 1) * Math.max(0, Math.min(1, (HET_NHANH - t) / 5));
function lap(t) {
  requestAnimationFrame(lap); const dt = Math.min(.05, (t - truoc) / 1000 || 0); truoc = t; if (window.Nuoi && Nuoi.mo) return Nuoi.khung(dt); if (!g) return;
  const di = dt * tocDo(g.t);
  if (!nghi) { if (di > .05) L.buoc(g, di / 2); L.buoc(g, di > .05 ? di / 2 : di); xuLy(); chayNhac(dt); if (++khung_ % 4 === 0) capNhat(); if ((henLuu += dt) > 5) luuVan(); }
  if (!nghi || khung_ % 6 === 0) Ve.ve(g, nghi ? 0 : di); if (nghi) khung_++;
}
/* cửa cho ao riêng (nuoi.js) dùng chung ví tiền, ao đã mua và bảng thông báo */
window.Choi = { hoiTen, veNha: () => veNha(), tamNghi, get ten() { return ten_; }, tiengNut: () => tiengNut(), luu, VND, bang, diem, co, moTiem, moChon, get W() { return W; }, get s() { return s; }, get vi() { return vi; }, set vi(v) { vi = Math.max(0, Math.round(v)); luu.ghi('vi', vi); }, get aoCo() { return aoCo; }, get aoNay() { return aoNay; }, set aoNay(m) { aoNay = m; luu.ghi('aoNay', m); },
  roiMan() { luuVan(); g = null; nghi = true; giauCanh(); $('hud').hidden = true; return true; } };   // ván đang chơi dở vẫn được lưu
const tiengNut = () => { $('nTieng').textContent = Am.on ? Dich('Tiếng: bật') : Dich('Tiếng: tắt'); };
$('nTieng').onclick = () => { Am.doi(); tiengNut(); }; tiengNut();
$('nNghi').onclick = tamNghi; document.addEventListener('visibilitychange', () => { if (document.hidden) tamNghi(); });
addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 250)); co();
/* về màn hình chọn hai kiểu chơi, bấm được từ mọi chỗ; ván đang chơi dở được lưu lại */
function veNha() { window.Choi.roiMan(); if (window.Nuoi && Nuoi.mo) return Nuoi.dong(); for (const m of ['tiem', 'phu', 'nang', 'dsMan', 'chon']) $(m).hidden = true; Ve.xoaHet(); $('mo').hidden = false; sangHai(); }
const vaoAo = () => { $('mo').hidden = true; if (!moVanCu()) moChon(); };
const sangHai = () => { buocHai = true; hienDau(); };
$('nChoi').onclick = () => { Am.mo(); Am.keu('nhat'); if (!ten_ && !luu.doc('daHoi', 0)) hoiTen(sangHai); else sangHai(); };   // chưa đặt tên thì hỏi một lần
$('nTen').onclick = () => hoiTen(); $('nGiu').onclick = () => { Am.keu('nhat'); vaoAo(); };
hienTen(); if (aoNay !== 'b01') Ve.datAo(aoNay); setTimeout(() => { new Image().src = 'hinh/u10.webp'; }, 3000);   // tải sẵn bản đồ ao để mở Tiệm là thấy ngay
Ve.nap(() => { $('nChoi').disabled = false; $('nChoi').firstChild.textContent = choiCu ? Dich('Chơi tiếp') : Dich('Thả cá'); sanSang = true; hienDau(); requestAnimationFrame(lap); }, p => { $('nChoi').firstChild.textContent = Dich('Đào ao ') + Math.round(p * 100) + '%'; });
try { if (/^https?:$/.test(location.protocol)) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.ready.then(r => setTimeout(() => r.active.postMessage('luuHet'), 4000)); } } catch (e) {}
})();
