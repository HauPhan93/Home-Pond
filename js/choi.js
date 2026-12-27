/* Ao Nhà - nối luật, hình, tiếng và tay người chơi. */
(function () {
'use strict';
const L = window.Luat, $ = i => document.getElementById(i), khung = $('khung'), ao = $('ao');
let xoay = false, g = null, W = 1600, s = 1, moi = 'cam', nghi = true, truoc = 0, khung_ = 0, daNhac = {}, nhacT = 0, hangDoi = [];
const luu = { doc(k, d) { try { const v = localStorage.getItem('aonha.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, ghi(k, v) { try { localStorage.setItem('aonha.' + k, JSON.stringify(v)); } catch (e) {} } };

function co() {
  if (!$('hoiTen').hidden) return;                     // bàn phím đang mở làm màn hình co lại: giữ nguyên ao
  const doc = innerHeight > innerWidth, w = doc ? innerHeight : innerWidth, h = doc ? innerWidth : innerHeight, tl = Math.max(4 / 3, Math.min(2.17, w / h)); let kw = w, kh = w / tl; if (kh > h) { kh = h; kw = h * tl; }
  s = kh / 900; khung.style.width = kw + 'px'; khung.style.height = kh + 'px'; khung.classList.toggle('doc', xoay = doc);   // máy đang dọc thì xoay cả ao nằm ngang
  const r = document.documentElement.style; r.setProperty('--u', s + 'px');
  // tai thỏ: chỉ né phần khung chạm mép màn hình
  const lech = (w - kw) / 2; r.setProperty('--l', `max(0px, env(safe-area-inset-${doc ? 'top' : 'left'}) - ${lech}px)`); r.setProperty('--p', `max(0px, env(safe-area-inset-${doc ? 'bottom' : 'right'}) - ${lech}px)`);
  const moiW = Math.round(900 * tl); if (!g) W = moiW; else if (moiW !== g.W) doiRong(moiW);
  Ve.datCo(ao, g ? g.W : W, s, devicePixelRatio || 1); if (g) Ve.ve(g, 0);
}
function doiRong(w) { const k = w / g.W; g.ca.concat(g.cam, g.bot, g.ban).forEach(o => { o.x *= k; if (o.dx) o.dx *= k; }); g.quai.forEach(q => { q.x *= k; q.dich = null; });
  g.cho.forEach(c => { if (c.ben) c.x += w - g.W; if (c.trung) c.trung.x = c.x; }); g.ban.forEach(b => { if (b.loai === 'E17') b.x = b.ben ? w - 186 : 186; }); g.congX = w - 105; g.W = W = w; }

/* ---------- lời nhắc: hiện đúng lúc, mỗi điều một lần ---------- */
function nhac(chu, giay, gap) { hangDoi.push({ chu, giay: giay || 5, gap }); if (gap) { hangDoi = hangDoi.filter(x => x.gap); nhacT = 0; } }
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
const tenAo = () => ten_ ? 'Ao nhà của ' + ten_ : 'Ao Nhà';
function hienTen() { $('tDau').textContent = ten_ ? 'Ao nhà' : 'Ao Nhà'; $('tCua').textContent = 'của ' + ten_; $('tCua').hidden = !ten_; $('ten').classList.toggle('coTen', !!ten_); $('nTen').textContent = ten_ ? 'Đổi tên' : 'Đặt tên cho ao'; document.title = tenAo(); Ve.datTen(ten_ ? tenAo() : ''); }
function xemTen() { const t = sachTen($('oTen').value); $('xemTen').textContent = t ? 'Ao nhà của ' + t : ''; }
function hoiTen(xong) { hoiXong = xong; $('oTen').value = ten_; xemTen(); $('hoiTen').hidden = false; $('oTen').focus(); }
function dongTen() { $('oTen').blur(); $('hoiTen').hidden = true; luu.ghi('daHoi', 1); hienTen(); co(); setTimeout(co, 350); const f = hoiXong; hoiXong = null; if (f) f(); }
$('oTen').addEventListener('input', xemTen);
$('fTen').addEventListener('submit', e => { e.preventDefault(); ten_ = sachTen($('oTen').value); luu.ghi('ten', ten_); dongTen(); });
$('boTen').onclick = dongTen;
$('nTen').onclick = () => hoiTen(null);

/* ---------- giao diện ---------- */
const HANG = ['C00', 'C05', 'C06', 'C02', 'C01', 'C03', 'C15', 'cam', 'tia'];
function dungHang() {
  const h = $('hang'); h.textContent = '';
  for (const m of HANG) if (g.mo[m]) theMoi(m);
  dungMoi(); dungMuc();
}
function theMoi(m) {
  const b = document.createElement('button'); b.className = 'the'; b.dataset.ma = m; b.innerHTML = '<img alt=""><b></b>' + (L.CA[m] ? `<img class="ra" src="hinh/${L.CA[m].tien}.webp" alt="">` : ''); const h = $('hang'), sau = [...h.children].find(x => HANG.indexOf(x.dataset.ma) > HANG.indexOf(m)); h.insertBefore(b, sau || null);
  b.addEventListener('click', () => { Am.mo(); if (nghi) return; if (!L.mua(g, m)) { const t = $('tien'); t.classList.remove('thieu'); void t.offsetWidth; t.classList.add('thieu'); nhac(ten(m) + ': ' + mota(m), 2.5); } });
}
const ten = m => (L.CA[m] || L.BAN[m] || (m === 'cam' ? L.CAM[Math.min(3, g.camLv + 1)] : L.TIA[Math.min(4, g.tiaLv + 1)])).ten;
const mota = m => (L.CA[m] || L.BAN[m] || { sp: m === 'cam' ? 'Thức ăn bổ hơn, cá mau lớn' : L.TIA[Math.min(4, g.tiaLv + 1)].sp }).sp;
function capNhat() {
  $('soTien').textContent = g.tien;
  for (const b of $('hang').children) {
    const m = b.dataset.ma, p = L.gia(g, m); if (p === null) { b.hidden = true; continue; } b.hidden = false; b.classList.toggle('kho', g.tien < p);
    const im = b.firstChild, a = 'hinh/' + (L.CA[m] ? m + '_lon' : L.BAN[m] ? m : m === 'cam' ? L.CAM[g.camLv + 1].anh : 'sung' + (g.tiaLv + 2)) + '.webp'; if (b.dataset.a !== a) { im.src = a; b.dataset.a = a; b.setAttribute('aria-label', ten(m) + ', giá ' + p); if (!L.CA[m] && !L.BAN[m] && !b.querySelector('em')) { b.append(document.createElement('em')); } const e = b.querySelector('em'); if (e) e.textContent = (m === 'cam' ? g.camLv : g.tiaLv) + 2; }
    if (b.lastP !== p) { b.lastP = p; b.querySelector('b').textContent = p; }
  }
  $('mNuoc').style.transform = 'scaleX(' + g.trong / 100 + ')'; const bn = L.bacNuoc(g); $('mNuoc').style.background = ['#8a6a2a', '#a98a3a', '#7fb87a', '#4fc3b4'][bn];
  dungMuc();
}
const gio = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function dungMuc() {                                   // màn mấy, còn bao lâu, qua mấy lượt quái, mấy cá lớn
  const m = L.muc(g), dang = L.dangDanh(g), k = [m.man, gio(m.con), m.qua, dang, m.so].join('|'); if ($('muc').dataset.k === k) return; $('muc').dataset.k = k;
  $('muc').innerHTML = `<span>Màn ${m.man}</span><span class="gio">${gio(m.con)}</span>` + [...Array(m.luot).keys()].map(i => `<i class="${i < m.qua ? 'qua' : i === m.qua && dang ? 'dang' : ''}"></i>`).join('') + `<span>${m.so} cá lớn</span>`;
  $('muc').setAttribute('aria-label', `Màn ${m.man}, còn ${gio(m.con)}, đã qua ${m.qua} trên ${m.luot} lượt quái, ${m.so} cá lớn`);
}
function dungMoi() {
  const h = $('moi'); h.textContent = '';
  for (const [k, d] of [['bot', L.BOT], ['cam', L.CAM[g.camLv]], ['rau', L.RAU], ['choi', L.CHOI]]) { if (k === 'rau' && !g.mo.rau) continue; const b = document.createElement('button'); b.className = k === moi ? 'chon' : ''; b.setAttribute('aria-label', d.ten); b.innerHTML = `<img src="hinh/${d.anh}.webp" alt=""><b>${d.gia}</b>`; b.onclick = () => { moi = k; dungMoi(); nhac(k === 'bot' ? 'Bột trứng: cho cá bột mau lớn' : k === 'rau' ? 'Rau cỏ: chỉ cá trắm ăn' : k === 'choi' ? 'Chổi: chạm hoặc miết trong nước để quét, mỗi nhát ' + d.gia + ' xu' : d.ten + ': cho cá giống và cá lớn', 2.2); }; h.append(b); }
}
function bang(tieude, noi, nut) { $('bTen').textContent = tieude; $('bNoi').textContent = noi; $('bNut').textContent = ''; for (const [t, f] of nut) { const b = document.createElement('button'); b.className = 'nut'; b.textContent = t; b.onclick = () => { $('phu').hidden = true; f(); }; $('bNut').append(b); } $('phu').hidden = false; }
function tamNghi() { if (nghi || !g) return; nghi = true; giauCanh(); luuVan(); bang('Nghỉ tay', `Giữ ao đủ ${g.dai / 60} phút và qua 5 lượt quái là xong màn. Nuôi 8 cá lớn được thêm một sao, đủ cả 7 loài cá lớn thêm một sao nữa. Ván này được tự lưu, đóng trang rồi mở lại vẫn chơi tiếp được.`, [['Chơi tiếp', () => { nghi = false; }], ['Làm ao mới', moChon]]); }

/* ---------- sự kiện từ luật ---------- */
const TIENG = { baoKhach: 'bao', gap: 'an', huc: 'trung', hong: 'thoi', hangXom: 'mua', dongVien: 'trung', chamBau: 'trung', chetDoi: 'thua', san: 'nuot', giuc: 'de', qua: 'ngoc', nuocTrong: 'het', duc: 'thoi', doi: 'het', matCa: 'thua', tha: 'cong', tien: 'cong', chuaCong: 'het' };
function xuLy() {
  for (const e of g.sk) {
    Ve.suKien(e); if (e.loai === 'tha') Am.keu('vo'); else Am.keu(TIENG[e.loai] || e.loai);
    switch (e.loai) {
      case 'mo': if (e.ma === 'rau') dungMoi(); else if (HANG.includes(e.ma) && !document.querySelector(`[data-ma=${e.ma}]`)) { theMoi(e.ma); if (e.ma !== 'C00') nhac('Mới: ' + ten(e.ma) + '. ' + mota(e.ma), 4); } break;
      case 'mua': if (e.ma === 'cam') dungMoi(); if (e.ma === 'tia') { const q = L.TIA[g.tiaLv]; nhac('Súng bậc ' + (g.tiaLv + 1) + ', ' + q.ten + ': ' + q.sp + '.', 4, 1); } break;
      case 'an': mot('an', 'Cá ăn no sẽ lớn. Chỉ cá vàng lớn mới đẻ trứng vàng.', 5); break;
      case 'doi': if (e.san) mot('doiSan', 'Cá bống tượng đói! Mua cá vàng bột thả xuống cho nó ăn.', 5, 1); else mot('doi' + (e.ma === 'C03'), e.ma === 'C03' ? 'Cá trắm đói! Thả rau cỏ trước khi số đếm về 0, không thì cá chết.' : 'Cá đói rồi! Cho ăn trước khi số đếm về 0, không thì cá chết.', 5, 1); break;
      case 'nuocTrong': nhac('Nước đang trong rồi, khỏi quét.', 2); break;
      case 'duc': mot('duc', 'Nước đục: cá mau đói, lâu ra tiền. Lấy chổi quét hoặc mở cống.', 5, 1); break;
      case 'qua': mot('qua', 'Đuổi được khách thì có quà! Chạm nhặt xu và ngọc nhé.', 4, 1); break;
      case 'giuc': mot('giuc', 'Đây là trứng, chưa phải xu. Chạm để giục trứng nở nhanh hơn.', 4); break;
      case 'san': mot('san', 'Cá bống tượng vừa ăn một con cá nhỏ. Chờ chút, nó sẽ đẻ kim cương!', 5); break;
      case 'ngoc': if (e.ma === 'f14') mot('kc', 'Kim cương 300 xu! Chạm nhặt ngay kẻo vỡ.', 4, 1); break;
      case 'chetDoi': nhac(e.ten + ' chết đói rồi. Thấy số đếm là phải cho ăn ngay nhé.', 3.5, 1); break;
      case 'de': mot('de', 'Trứng bám ở cuống sen, nở ra xu đồng. Cá đắt hơn thì ra tiền quý hơn.', 5); break;
      case 'no': mot('no', 'Chạm vào bọt để nhặt xu trước khi bọt vỡ.', 5); break;
      case 'thoi': mot('thoi', 'Thức ăn thừa thối làm nước đục. Thả vừa đủ thôi.', 5); break;
      case 'baoKhach': canhBao(); break;
      case 'vao': if (e.i) break; nhac(g.quai.length > 1 || g.dot[g.luot - 1].length > 1 ? 'Cả đàn quái nhảy vào ao! Phun con đang ngậm cá trước.' : { D01: 'Cá lóc! Chạm liên tục vào nó để phun nước.', D03: 'Rắn nước! Chạm liên tục vào nó để phun nước.', Q09: 'Răng Sún bơi rất nhanh! Chạm liên tục để phun nước.', Q01: 'Tí Tách! Phun nước cho nó mệt, rồi chạm vào nó 3 lần.', Q02: 'Trê Cụ! Phun cho cụ mệt, rải cám dụ về cống, rồi mở cống.' }[e.ma], e.ma === 'Q02' ? 7 : 5, 1); break;
      case 'nuot': mot('nuot', 'Cá bị nuốt vẫn cứu được trong 8 giây. Phun nhanh lên!', 4, 1); break;
      case 'met': nhac(e.ma === 'Q01' ? 'Chạm ba lần cho bầu kính nổi lên!' : 'Cụ mệt rồi. Rải cám dụ cụ về phía cống, rồi chạm vào cống.', 6, 1); break;
      case 'hoiSuc': nhac(L.DICH_TEN[e.ma] + ' lại sức rồi, phun tiếp!', 3, 1); break;
      case 'hangXom': nhac('Hàng xóm sang cho 40 xu mua cám.', 4); break;
      case 'chat': nhac('Ao chật rồi, tối đa 22 con.', 2.5); break;
      case 'chuaCong': nhac('Cống vừa mở, chờ ' + Math.ceil(g.cong) + ' giây nữa.', 2); break;
      case 'matCa': nhac('Mất một con cá rồi. Lần sau phun sớm hơn nhé.', 3); break;
      case 'thang': {
        xoaVan();
        const khoa = 'kyLuc' + g.man, cu = luu.doc(khoa, 0), kyLuc = g.dem.nhat > cu; if (kyLuc) luu.ghi(khoa, g.dem.nhat);
        luu.ghi('man', Math.max(luu.doc('man', 1), g.man + 1));
        setTimeout(() => { nghi = true; bang('Qua màn ' + g.man + '! ' + '★'.repeat(g.sao) + '☆'.repeat(3 - g.sao), `${tenAo()} giữ được ${L.soLon(g)} cá lớn, cứu ${g.dem.cuu} con, kiếm ${g.dem.nhat} xu. ` + (kyLuc ? 'Kỷ lục mới! ' : 'Kỷ lục: ' + cu + ' xu. ') + (g.sao < 3 ? 'Muốn đủ sao: nuôi 8 cá lớn và đủ 7 loài.' : 'Giỏi quá!'), [['Màn ' + (g.man + 1), () => { man = g.man + 1; moChon(); }], ['Chơi lại', moChon]]); }, 900); break; }
      case 'thua': xoaVan(); setTimeout(() => { nghi = true; bang('Ao vắng quá', 'Trong ao không còn con cá nào. ' + (g.dem.doi ? `Có ${g.dem.doi} con chết đói. Thấy số đếm trên đầu cá thì cho ăn ngay.` : g.dem.mat ? `Quái bắt mất ${g.dem.mat} con. Nâng súng nước sớm hơn nhé.` : 'Thử thả ít cám hơn, và nhớ mở cống khi nước đục.'), [['Thử lại', moChon]]); }, 900); break;
    }
  }
  g.sk.length = 0;
}

/* ---------- tay chạm ---------- */
const keo = {};
function diem(e) { const r = ao.getBoundingClientRect(); if (xoay) return [(e.clientY - r.top) / r.height * g.W, (r.right - e.clientX) / r.width * 900]; return [(e.clientX - r.left) / r.width * g.W, (e.clientY - r.top) / r.height * 900]; }
ao.addEventListener('pointerdown', e => {
  if (nghi || !g) return; e.preventDefault(); Am.mo(); const [x, y] = diem(e); keo[e.pointerId] = 1;
  const tay = Math.max(85, 38 / s);                    // vùng chạm luôn to bằng đầu ngón tay, kể cả trên điện thoại
  if (L.nhat(g, x, y, tay)) return;                    // tiền luôn được ưu tiên trước mọi thứ khác
  if (!L.timQuai(g, x, y) && L.giucTrung(g, x, y, Math.max(56, 28 / s))) return;
  if (g.quai.some(k => k.loai === 'Q02' && k.tt === 'met') && Math.hypot(x - g.congX, y - g.congY) < 105) { L.moCong(g); return; }
  if (L.chamKhach(g, x, y)) return;
  if (Math.hypot(x - g.congX, y - g.congY) < 100) { L.moCong(g); return; }
  if (moi === 'choi') { if (y > 280 && L.quet(g, x, y)) keo[e.pointerId] = [x, y]; return; }
  if (y > 215) L.thaMoi(g, x, Math.min(y, 640), moi);
});
ao.addEventListener('pointermove', e => { if (!nghi && g && keo[e.pointerId]) { const [x, y] = diem(e); L.nhat(g, x, y, Math.max(70, 32 / s)); const q = keo[e.pointerId]; if (q.length && moi === 'choi' && y > 280 && Math.hypot(x - q[0], y - q[1]) > 260) keo[e.pointerId] = L.quet(g, x, y) ? [x, y] : 1; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => delete keo[e.pointerId]);
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'touchmove']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

/* ---------- tự lưu ván đang chơi ---------- */
let henLuu = 0;
function luuVan() { henLuu = 0; if (g && g.pha === 'choi') luu.ghi('van', { g: L.dongGoi(g), nhac: daNhac }); }
const xoaVan = () => { try { localStorage.removeItem('aonha.van'); } catch (e) {} };
function moVanCu() {                                   // còn ván dở thì mở lại đúng chỗ cũ, đứng yên chờ người chơi bấm
  const v = luu.doc('van', null), cu = v && L.moGoi(v.g); if (!cu) return false;
  g = cu; W = g.W; man = g.man; daNhac = v.nhac || {}; batDau(); co(); const m = L.muc(g);
  bang('Ao đang nuôi dở', `Màn ${m.man}, còn ${gio(m.con)}. Ao có ${g.ca.length} con cá và ${g.tien} xu, đã qua ${m.qua}/${m.luot} lượt quái.`, [['Chơi tiếp', () => { nghi = false; }], ['Màn mới', moChon]]);
  return true;
}
addEventListener('pagehide', luuVan);

/* ---------- chọn đồng đội trước mỗi màn ---------- */
let man = Math.max(1, luu.doc('man', 1) | 0), doi = [].concat(luu.doc('doi', [])).filter(m => L.BAN[m]).slice(0, L.SO_DOI);
function moChon() { nghi = true; $('chon').hidden = false; $('hud').hidden = true; hienChon(); }
function hienChon() {
  const cao = Math.max(1, luu.doc('man', 1) | 0), du = doi.length === L.SO_DOI; man = Math.min(man, cao);
  $('cMan').textContent = 'Màn ' + man; $('cLui').disabled = man <= 1; $('cToi').disabled = man >= cao;
  $('cMo').textContent = `${L.daiMan(man) / 60} phút, 5 lượt quái. Chọn 3 đồng đội (${doi.length}/3)`;
  $('cVao').disabled = !du; $('cVao').textContent = du ? 'Vào ao' : 'Còn ' + (L.SO_DOI - doi.length) + ' bạn';
  if (!$('cBan').children.length) for (const m in L.BAN) {
    const b = document.createElement('button'); b.dataset.ma = m; b.innerHTML = `<img src="hinh/${m}.webp" alt=""><b>${L.BAN[m].ten}</b><span>${L.BAN[m].sp}</span>`;
    b.onclick = () => { Am.mo(); if (doi.includes(m)) doi = doi.filter(x => x !== m); else { if (doi.length >= L.SO_DOI) doi.shift(); doi.push(m); } Am.keu('nhat'); hienChon(); };   // chọn bạn thứ tư thì thay bạn chọn đầu tiên
    $('cBan').append(b);
  }
  for (const b of $('cBan').children) { const c = doi.includes(b.dataset.ma); b.classList.toggle('co', c); b.setAttribute('aria-pressed', c); }
}
$('cLui').onclick = () => { man--; hienChon(); }; $('cToi').onclick = () => { man++; hienChon(); };
$('cVao').onclick = () => { Am.mo(); luu.ghi('doi', doi); $('chon').hidden = true; vanMoi(); };

function batDau() { Ve.xoaHet(); hangDoi = []; nhacT = 0; moi = 'cam'; $('nhac').className = ''; $('hud').hidden = false; dungHang(); capNhat(); window.VAN = g; }
function vanMoi() {
  giauCanh(); g = null; co(); g = L.taoVan(W, (Date.now() % 1e9) | 0, { man, doi }); g.sk.length = 0; daNhac = {}; batDau(); luuVan(); nghi = false; nhac('Chạm xuống nước để thả cám cho cá vàng.', 6);
}
function lap(t) {
  requestAnimationFrame(lap); const dt = Math.min(.05, (t - truoc) / 1000 || 0); truoc = t; if (!g) return;
  if (!nghi) { L.buoc(g, dt); xuLy(); chayNhac(dt); if (++khung_ % 4 === 0) capNhat(); if ((henLuu += dt) > 5) luuVan(); }
  if (!nghi || khung_ % 6 === 0) Ve.ve(g, nghi ? 0 : dt); if (nghi) khung_++;
}
const tiengNut = () => { $('nTieng').textContent = Am.on ? 'Có tiếng' : 'Tắt tiếng'; };
$('nTieng').onclick = () => { Am.doi(); tiengNut(); }; tiengNut();
$('nNghi').onclick = tamNghi; document.addEventListener('visibilitychange', () => { if (document.hidden) tamNghi(); });
addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 250)); co();
const vaoAo = () => { $('mo').hidden = true; if (!moVanCu()) moChon(); };
$('nChoi').onclick = () => { Am.mo(); if (!ten_ && !luu.doc('daHoi', 0)) hoiTen(vaoAo); else vaoAo(); };   // lần đầu hỏi tên, lần sau vào thẳng
hienTen();
Ve.nap(() => { $('nChoi').disabled = false; $('nChoi').firstChild.textContent = 'Thả cá'; requestAnimationFrame(lap); }, p => { $('nChoi').firstChild.textContent = 'Đào ao ' + Math.round(p * 100) + '%'; });
try { if (/^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
})();
