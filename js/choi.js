/* Ao Nhà - nối luật, hình, tiếng và tay người chơi. */
(function () {
'use strict';
const L = window.Luat, $ = i => document.getElementById(i), khung = $('khung'), ao = $('ao');
let xoay = false, g = null, W = 1600, s = 1, moi = 'cam', nghi = true, truoc = 0, khung_ = 0, daNhac = {}, nhacT = 0, hangDoi = [];
const luu = { doc(k, d) { try { const v = localStorage.getItem('aonha.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, ghi(k, v) { try { localStorage.setItem('aonha.' + k, JSON.stringify(v)); } catch (e) {} } };

function co() {
  const doc = innerHeight > innerWidth, w = doc ? innerHeight : innerWidth, h = doc ? innerWidth : innerHeight, tl = Math.max(4 / 3, Math.min(2.17, w / h)); let kw = w, kh = w / tl; if (kh > h) { kh = h; kw = h * tl; }
  s = kh / 900; khung.style.width = kw + 'px'; khung.style.height = kh + 'px'; khung.classList.toggle('doc', xoay = doc);   // máy đang dọc thì xoay cả ao nằm ngang
  const r = document.documentElement.style; r.setProperty('--u', s + 'px');
  // tai thỏ: chỉ né phần khung chạm mép màn hình
  const lech = (w - kw) / 2; r.setProperty('--l', `max(0px, env(safe-area-inset-${doc ? 'top' : 'left'}) - ${lech}px)`); r.setProperty('--p', `max(0px, env(safe-area-inset-${doc ? 'bottom' : 'right'}) - ${lech}px)`);
  const moiW = Math.round(900 * tl); if (!g) W = moiW; else if (moiW !== g.W) doiRong(moiW);
  Ve.datCo(ao, g ? g.W : W, s, devicePixelRatio || 1); if (g) Ve.ve(g, 0);
}
function doiRong(w) { const k = w / g.W; g.ca.concat(g.cam, g.bot, g.ban).forEach(o => { o.x *= k; if (o.dx) o.dx *= k; }); if (g.khach) { g.khach.x *= k; g.khach.dich = null; }
  g.cho.forEach(c => { if (c.ben) c.x += w - g.W; if (c.trung) c.trung.x = c.x; }); g.ban.forEach(b => { if (b.loai === 'E17') b.x = b.ben ? w - 186 : 186; }); g.congX = w - 105; g.W = W = w; }

/* ---------- lời nhắc: hiện đúng lúc, mỗi điều một lần ---------- */
function nhac(chu, giay, gap) { hangDoi.push({ chu, giay: giay || 5, gap }); if (gap) { hangDoi = hangDoi.filter(x => x.gap); nhacT = 0; } }
function mot(k, chu, giay, gap) { if (daNhac[k]) return; daNhac[k] = 1; nhac(chu, giay, gap); }
function chayNhac(dt) { nhacT -= dt; const n = $('nhac'); if (nhacT <= 0) { const q = hangDoi.shift(); if (q) { n.textContent = q.chu; n.className = 'co' + (q.gap ? ' gap' : ''); nhacT = q.giay; } else n.className = ''; } }

/* ---------- giao diện ---------- */
const HANG = ['C00', 'C01', 'C02', 'C03', 'C15', 'E03', 'E17', 'E01', 'E18', 'cam', 'tia'];
function dungHang() {
  const h = $('hang'); h.textContent = '';
  for (const m of HANG) if (g.mo[m]) theMoi(m);
  dungMoi(); dungMuc();
}
function theMoi(m) {
  const b = document.createElement('button'); b.className = 'the'; b.dataset.ma = m; b.innerHTML = '<img alt=""><b></b>'; const h = $('hang'), sau = [...h.children].find(x => HANG.indexOf(x.dataset.ma) > HANG.indexOf(m)); h.insertBefore(b, sau || null);
  b.addEventListener('click', () => { Am.mo(); if (nghi) return; if (!L.mua(g, m)) { const t = $('tien'); t.classList.remove('thieu'); void t.offsetWidth; t.classList.add('thieu'); nhac(ten(m) + ': ' + mota(m), 2.5); } });
}
const ten = m => (L.CA[m] || L.BAN[m] || (m === 'cam' ? L.CAM[Math.min(3, g.camLv + 1)] : L.TIA[Math.min(4, g.tiaLv + 1)])).ten;
const mota = m => (L.CA[m] || L.BAN[m] || { sp: m === 'cam' ? 'Thức ăn bổ hơn, cá mau lớn' : 'Tia nước mạnh hơn' }).sp;
function capNhat() {
  $('soTien').textContent = g.tien;
  for (const b of $('hang').children) {
    const m = b.dataset.ma, p = L.gia(g, m); if (p === null) { b.hidden = true; continue; } b.hidden = false; b.classList.toggle('kho', g.tien < p);
    const im = b.firstChild, a = 'hinh/' + (L.CA[m] ? m + '_lon' : L.BAN[m] ? m : m === 'cam' ? L.CAM[g.camLv + 1].anh : 'sung' + (g.tiaLv + 2)) + '.webp'; if (b.dataset.a !== a) { im.src = a; b.dataset.a = a; b.setAttribute('aria-label', ten(m) + ', giá ' + p); if (!L.CA[m] && !L.BAN[m] && !b.querySelector('em')) { const e = document.createElement('em'); e.textContent = '+'; b.append(e); } }
    if (b.lastP !== p) { b.lastP = p; b.querySelector('b').textContent = p; }
  }
  $('mNuoc').style.transform = 'scaleX(' + g.trong / 100 + ')'; const bn = L.bacNuoc(g); $('mNuoc').style.background = ['#8a6a2a', '#a98a3a', '#7fb87a', '#4fc3b4'][bn]; const x = ['f10', 'f07', 'f08', 'f09'][bn]; if ($('xuNuoc').dataset.a !== x) { $('xuNuoc').dataset.a = x; $('xuNuoc').src = 'hinh/' + x + '.webp'; }
  const m = L.muc(g), k = m.so + '|' + m.loai.map(l => l[1]).join() + g.pha; if ($('muc').dataset.k !== k) { $('muc').dataset.k = k; dungMuc(); }
}
function dungMuc() { const m = L.muc(g); $('muc').innerHTML = `<span>${Math.min(m.so, 99)}/${m.can} cá lớn</span>` + m.loai.map(l => `<span class="${l[1] ? '' : 'chua'}"><img src="hinh/${l[0]}_lon.webp" alt="${L.CA[l[0]].ten}${l[1] ? ' đã có' : ' chưa có'}"></span>`).join(''); }
function dungMoi() {
  const h = $('moi'); h.textContent = '';
  for (const [k, d] of [['bot', L.BOT], ['cam', L.CAM[g.camLv]], ['rau', L.RAU]]) { if (k === 'rau' && !g.mo.rau) continue; const b = document.createElement('button'); b.className = k === moi ? 'chon' : ''; b.setAttribute('aria-label', d.ten); b.innerHTML = `<img src="hinh/${d.anh}.webp" alt=""><b>${d.gia}</b>`; b.onclick = () => { moi = k; dungMoi(); nhac(k === 'bot' ? 'Bột trứng: cho cá bột mau lớn' : k === 'rau' ? 'Rau cỏ: chỉ cá trắm ăn' : d.ten + ': cho cá giống và cá lớn', 2.2); }; h.append(b); }
}
function bang(tieude, noi, nut) { $('bTen').textContent = tieude; $('bNoi').textContent = noi; $('bNut').textContent = ''; for (const [t, f] of nut) { const b = document.createElement('button'); b.className = 'nut'; b.textContent = t; b.onclick = () => { $('phu').hidden = true; f(); }; $('bNut').append(b); } $('phu').hidden = false; }
function tamNghi() { if (nghi || !g) return; nghi = true; bang('Nghỉ tay', 'Cá đang chờ bạn. Mục tiêu: 8 cá lớn, có đủ chép, mè, trắm, rồi tiễn Trê Cụ ra cống.', [['Chơi tiếp', () => { nghi = false; }], ['Làm ao mới', vanMoi]]); }

/* ---------- sự kiện từ luật ---------- */
const TIENG = { baoKhach: 'bao', baoTrum: 'bao', hong: 'thoi', hangXom: 'mua', dongVien: 'trung', chamBau: 'trung', chetDoi: 'thua', san: 'nuot', giuc: 'de', qua: 'ngoc', doi: 'het', matCa: 'thua', tha: 'cong', tien: 'cong', chuaCong: 'het' };
function xuLy() {
  for (const e of g.sk) {
    Ve.suKien(e); if (e.loai === 'tha') Am.keu('vo'); else Am.keu(TIENG[e.loai] || e.loai);
    switch (e.loai) {
      case 'mo': if (e.ma === 'rau') dungMoi(); else if (HANG.includes(e.ma) && !document.querySelector(`[data-ma=${e.ma}]`)) { theMoi(e.ma); if (e.ma !== 'C00') nhac('Mới: ' + ten(e.ma) + '. ' + mota(e.ma), 4); } break;
      case 'mua': if (e.ma === 'cam') dungMoi(); break;
      case 'an': mot('an', 'Cá ăn no sẽ lớn. Chỉ cá vàng lớn mới đẻ trứng vàng.', 5); break;
      case 'doi': if (e.san) mot('doiSan', 'Cá bống tượng đói! Mua cá vàng bột thả xuống cho nó ăn.', 5, 1); else mot('doi' + (e.ma === 'C03'), e.ma === 'C03' ? 'Cá trắm đói! Thả rau cỏ trước khi số đếm về 0, không thì cá chết.' : 'Cá đói rồi! Cho ăn trước khi số đếm về 0, không thì cá chết.', 5, 1); break;
      case 'qua': mot('qua', 'Đuổi được khách thì có quà! Chạm nhặt xu và ngọc nhé.', 4, 1); break;
      case 'giuc': mot('giuc', 'Đây là trứng, chưa phải xu. Chạm để giục trứng nở nhanh hơn.', 4); break;
      case 'san': mot('san', 'Cá bống tượng vừa ăn một con cá nhỏ. Chờ chút, nó sẽ đẻ kim cương!', 5); break;
      case 'ngoc': if (e.ma === 'f14') mot('kc', 'Kim cương 300 xu! Chạm nhặt ngay kẻo vỡ.', 4, 1); break;
      case 'chetDoi': nhac(e.ten + ' chết đói rồi. Thấy số đếm là phải cho ăn ngay nhé.', 3.5, 1); break;
      case 'de': mot('de', 'Trứng bám ở cuống sen. Nước càng trong, xu càng quý.', 5); break;
      case 'no': mot('no', 'Chạm vào bọt để nhặt xu trước khi bọt vỡ.', 5); break;
      case 'thoi': mot('thoi', 'Thức ăn thừa thối làm nước đục. Thả vừa đủ thôi.', 5); break;
      case 'baoKhach': nhac(e.ma === 'D01' ? 'Cá lóc sắp chui qua cống! Chạm liên tục vào nó để phun nước.' : 'Tí Tách sắp nhảy xuống ao! Phun nước cho nó mệt đã.', 5, 1); break;
      case 'baoTrum': nhac('Trê Cụ tới xin ăn! Phun cho cụ mệt, rải cám dụ về cống, rồi mở cống.', 7, 1); break;
      case 'nuot': mot('nuot', 'Cá bị nuốt vẫn cứu được trong 8 giây. Phun nhanh lên!', 4, 1); break;
      case 'met': nhac(e.ma === 'Q01' ? 'Chạm ba lần cho bầu kính nổi lên!' : 'Cụ mệt rồi. Rải cám dụ cụ về phía cống, rồi chạm vào cống.', 6, 1); break;
      case 'hoiSuc': nhac(L.DICH_TEN[e.ma] + ' lại sức rồi, phun tiếp!', 3, 1); break;
      case 'hangXom': nhac('Hàng xóm sang cho 40 xu mua cám.', 4); break;
      case 'chat': nhac('Ao chật rồi, tối đa 22 con.', 2.5); break;
      case 'chuaCong': nhac('Cống vừa mở, chờ ' + Math.ceil(g.cong) + ' giây nữa.', 2); break;
      case 'matCa': nhac('Mất một con cá rồi. Lần sau phun sớm hơn nhé.', 3); break;
      case 'thang': { const t = Math.round(g.t), cu = luu.doc('nhanh', 0), moiKL = !cu || t < cu; if (moiKL) luu.ghi('nhanh', t); const p = x => Math.floor(x / 60) + ' phút ' + (x % 60) + ' giây'; setTimeout(() => { nghi = true; bang('Ao Nhà đầy cá!', `Trê Cụ no bụng, bơi về sông. Bạn nuôi được ${L.soLon(g)} cá lớn, cứu ${g.dem.cuu} con, kiếm ${g.dem.nhat} xu, trong ${p(t)}. ` + (moiKL ? 'Kỷ lục mới!' : 'Nhanh nhất: ' + p(cu) + '.'), [['Chơi lại', vanMoi]]); }, 900); break; }
      case 'thua': setTimeout(() => { nghi = true; bang('Ao vắng quá', 'Hết cá vàng rồi. ' + (g.dem.doi ? `Có ${g.dem.doi} con chết đói. Thấy số đếm trên đầu cá thì cho ăn ngay.` : 'Thử thả ít cám hơn, và nhớ mở cống khi nước đục.'), [['Thử lại', vanMoi]]); }, 900); break;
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
  if (!(g.khach && Math.hypot(g.khach.x - x, g.khach.y - y) < 120) && L.giucTrung(g, x, y, Math.max(56, 28 / s))) return;
  if (g.khach && g.khach.loai === 'Q02' && g.khach.tt === 'met' && Math.hypot(x - g.congX, y - g.congY) < 105) { L.moCong(g); return; }
  if (L.chamKhach(g, x, y)) return;
  if (Math.hypot(x - g.congX, y - g.congY) < 100) { L.moCong(g); return; }
  if (y > 215) L.thaMoi(g, x, Math.min(y, 640), moi);
});
ao.addEventListener('pointermove', e => { if (!nghi && g && keo[e.pointerId]) { const [x, y] = diem(e); L.nhat(g, x, y, Math.max(70, 32 / s)); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => delete keo[e.pointerId]);
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'touchmove']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

function vanMoi() {
  g = null; co(); g = L.taoVan(W, (Date.now() % 1e9) | 0); Ve.xoaHet(); g.sk.length = 0; daNhac = {}; hangDoi = []; nhacT = 0; moi = 'cam'; $('hud').hidden = false; dungHang(); capNhat(); nghi = false; nhac('Chạm xuống nước để thả cám cho cá vàng.', 6); window.VAN = g;
}
function lap(t) {
  requestAnimationFrame(lap); const dt = Math.min(.05, (t - truoc) / 1000 || 0); truoc = t; if (!g) return;
  if (!nghi) { L.buoc(g, dt); xuLy(); chayNhac(dt); if (++khung_ % 4 === 0) capNhat(); }
  if (!nghi || khung_ % 6 === 0) Ve.ve(g, nghi ? 0 : dt); if (nghi) khung_++;
}
const tiengNut = () => { $('nTieng').textContent = Am.on ? 'Có tiếng' : 'Tắt tiếng'; };
$('nTieng').onclick = () => { Am.doi(); tiengNut(); }; tiengNut();
$('nNghi').onclick = tamNghi; document.addEventListener('visibilitychange', () => { if (document.hidden) tamNghi(); });
addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 250)); co();
$('nChoi').onclick = () => { Am.mo(); $('mo').hidden = true; vanMoi(); };
Ve.nap(() => { $('nChoi').disabled = false; $('nChoi').firstChild.textContent = 'Thả cá'; requestAnimationFrame(lap); }, p => { $('nChoi').firstChild.textContent = 'Đào ao ' + Math.round(p * 100) + '%'; });
try { if (/^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
})();
