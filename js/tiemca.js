/* Tiệm cá: chạm loài nào là mua đồ cho loài đó, đồng giá, ra một bộ bất kỳ. Đồ để mặc cho cá cùng loài đang nuôi trong Ao Nhà Mình, giá bán cá không đổi. Mua rồi vẫn trả lại được nửa tiền. */
(function () {
'use strict';
const K = window.Choi, $ = i => document.getElementById(i), GIA = 1e5, TRA = GIA / 2;
/* năm bậc, bậc 5 hay gặp nhất, bậc 1 hiếm nhất; trong một bậc thì các kiểu chia đều nhau. Tổng tỉ lệ là 100 */
const BAC = { 5: 35, 4: 25, 3: 17.5, 2: 15, 1: 7.5 }, THU = [5, 4, 3, 2, 1], DO = window.DoCa, H = window.HieuUng, chu = p => p[Dich.en ? 1 : 0];
const LOAI = ['C00', 'C02', 'C06', 'C03', 'C19', 'C28', 'C05', 'C18', 'C10', 'C01', 'C17', 'C27', 'C25', 'C24', 'C29', 'C21', 'C26', 'C30', 'C09', 'C15', 'C31', 'C32', 'C33', 'C34', 'C35', 'C36'], ten = l => (LuatNuoi.CA[l].ten ? LuatNuoi.CA[l] : Luat.CA[l]).ten;
const gon = l => { const t = ten(l).replace(/^Cá /, ''); return t[0].toUpperCase() + t.slice(1); };
/* bậc 1 là hiệu ứng riêng của loài. Bậc 2 có thêm 'trang' (Trăng rằm): thân màu thật, chỉ đi với một bộ định sẵn của loài, có trăng bay quanh.
   Bậc 3 của các loài không vảy có thêm 'bong' (Bóng bảy màu), cũng một bộ định sẵn, có bảy bóng màu nối phía đuôi. DB cho biết hai loại này đi với bộ nào; TR là số ghi trong hu.tr */
const DB = { trang: DO.TRANG, bong: DO.BONG }, TR = { trang: 1, bong: 2 };
const kieuCua = (l, b) => b === 1 ? ['bac1'] : b === 2 ? [...DO.LOAI[l].bac[2], 'trang'] : b === 3 && DO.BONG[l] ? [...DO.LOAI[l].bac[3], 'bong'] : DO.LOAI[l].bac[b], coHu = c => c.k === 'bac1' || !!DB[c.k], nenCua = (l, k) => k === 'bac1' ? DO.LOAI[l].nen : DB[k] ? 'goc' : k, bacCua = c => laHx(c.k) ? 3 : THU.find(b => kieuCua(c.l, b).includes(c.k)), tenMau = c => chu(c.k === 'bac1' ? DO.LOAI[c.l].ten : c.k === 'trang' ? ['Trăng rằm', 'Full moon'] : c.k === 'bong' ? ['Bóng bảy màu', 'Rainbow shadow'] : DO.MAU[c.k]);
/* cá hiếm Hên Xui (hx1 tới hx6 theo số trong LuatNuoi.HIEM): bậc 3, không bán trong bịch, nuôi hay chơi mà gặp thì tự vào bộ sưu tập. Màu lạ nhớ màu gặp đầu tiên */
const HX = [1, 2, 3, 4, 5, 6].map(h => 'hx' + h), laHx = k => /^hx[1-6]$/.test(k), tenHx = c => { const h = +c.k[2]; return h === LuatNuoi.RIENG ? LuatNuoi.CA[c.l].rieng : LuatNuoi.HIEM[h].ten; };
const hinh = c => `hinh/skin/${c.l}_${c.b + 1}_${nenCua(c.l, c.k)}.webp`, tenBo = c => chu(DO.LOAI[c.l].bo[c.b]), tenThe = c => laHx(c.k) ? `${ten(c.l)}: ${tenHx(c)}` : tenDu(c), tenDu = c => Dich.en ? `${ten(c.l)}: ${tenBo(c)}` : `${ten(c.l)} ${tenBo(c)[0].toLowerCase() + tenBo(c).slice(1)}`;
const dung_ = c => c && DO.LOAI[c.l] && DO.LOAI[c.l].bo[c.b] && THU.some(b => kieuCua(c.l, b).includes(c.k)) && (!DB[c.k] || c.b === DB[c.k][c.l].b);
/* ba bịch đầu tặng mọi người chơi, kể cả người chơi từ trước; đồ tặng thì không trả lại lấy tiền */
const TANG = 3; let daTang = Math.max(0, Math.min(TANG, K.luu.doc('tuTang', 0) | 0)); const conTang = () => TANG - daTang, gia = () => conTang() > 0 ? 0 : GIA;
let ca = [].concat(K.luu.doc('tuCa', []) || []).filter(dung_), the = 'mua', ban = false, may = Math.random;
/* quay: chọn bậc theo tỉ lệ, rồi chọn màu của loài đó trong bậc, rồi chọn một trong năm bộ của loài */
function quay(l, r = may) { let x = r() * 100, b = 1; for (const t of THU) { if (x < BAC[t]) { b = t; break; } x -= BAC[t]; } const ds = kieuCua(l, b), k = ds[Math.floor(r() * ds.length)]; return { l, k, b: DB[k] ? DB[k][l].b : Math.floor(r() * 5) }; }
/* khung bao con cá trong hình, để thẻ canh cá vừa khít; Trăng rằm chừa thêm chỗ cho trăng bay phía trên, Bóng bảy màu chừa phía đuôi */
const canh = c => { let [a, b, x, y] = DO.VIEN[c.l][c.b]; if (c.k === 'trang') { const [ox, oy, w] = DO.LOAI[c.l].khung; b = Math.min(b, (Math.max(.09, DO.TRANG[c.l].y0 - .078) - .115 - oy) / w); } if (c.k === 'bong') a -= .13; return ` style="--bw:${(x - a).toFixed(3)};--bh:${(y - b).toFixed(3)};--cx:${((a + x) / 2).toFixed(3)};--cy:${((b + y) / 2).toFixed(3)}"`; };
const sao = b => '<i class="cSao">' + '<u></u>'.repeat(6 - b) + '</i>', luuCa = () => K.luu.ghi('tuCa', ca), khung = c => laHx(c.k) ? `<div class="cHinh hx"><canvas data-l="${c.l}" data-h="${c.k[2]}" data-m="${c.m || 0}"></canvas></div>` : coHu(c) ? `<div class="cHinh"${canh(c)}><canvas class="hu" width="8" height="8" data-l="${c.l}" data-b="${c.b}"${DB[c.k] ? ` data-tr="${TR[c.k]}"` : ''} style="background:url(${hinh(c)}) center/contain no-repeat"></canvas></div>` : `<div class="cHinh"${canh(c)}><img src="${hinh(c)}" alt=""></div>`;

/* loại cá chưa từng ra thì chỉ thấy bóng xám; ra rồi mới hiện hình con đã ra, trả lại tiệm vẫn còn nhớ */
const gap = K.luu.doc('daGap', {}) || {}, nho = c => { const m = c.l + '_' + c.k; if (gap[m] === undefined) { gap[m] = c.b; K.luu.ghi('daGap', gap); } }, daRa = (l, k) => { if (laHx(k)) return gap[l + '_' + k] === undefined ? null : { l, k, m: gap[l + '_' + k], b: 0 }; const c = { l, k, b: gap[l + '_' + k] }; return dung_(c) ? c : null; }; ca.forEach(nho);
/* ưa thích: mỗi loài chọn một kiểu trong bộ sưu tập, vào màn thì cá hiếm của loài đó luôn ra đúng kiểu ấy. Bộ đã trả lại tiệm thì thôi ưa thích.
   thich[loài] = { k: kiểu, b: bộ, m: màu của cá Hên Xui màu lạ }, lưu trong caThich */
let thich = (o => o && typeof o === 'object' && !Array.isArray(o) ? o : {})(K.luu.doc('caThich', {}));
const conThich = (t, l, ds, g) => t && (laHx(t.k) ? g[l + '_' + t.k] !== undefined : ds.some(c => c.l === l && c.k === t.k && c.b === t.b));
const thichCua = l => { const t = Object.hasOwn(thich, l) && thich[l]; return conThich(t, l, ca, gap) ? t : null; }, laThich = c => { const t = thichCua(c.l); return !!t && t.k === c.k && (laHx(c.k) || t.b === c.b); };
function doiThich(c) { const bo = laThich(c); if (bo) delete thich[c.l]; else thich[c.l] = laHx(c.k) ? { k: c.k, m: c.m | 0 } : { k: c.k, b: c.b }; K.luu.ghi('caThich', thich); return !bo; }
/* nút trái tim ở góc thẻ: chạm để chọn, chạm lần nữa để bỏ */
const nutThich = c => `<button class="cThich${laThich(c) ? ' co' : ''}" aria-pressed="${laThich(c)}" aria-label="${Dich('Ưa thích')}"><img src="hinh/i_tim.webp" alt=""></button>`;
function ganThich(o, c) { const n = o.querySelector('.cThich'); n.onclick = () => { const co = doiThich(c), t = ten(c.l).toLowerCase(); n.classList.toggle('co', co); n.setAttribute('aria-pressed', co); Am.keu(co ? 'lon' : 'nhat'); bao(co ? Dich`Vào màn chơi, ${t} hiếm sẽ luôn ra kiểu này.` : Dich`Đã bỏ ưa thích, ${t} hiếm lại ra Hên Xui.`); }; }
/* gặp cá hiếm: ghi vào bộ sưu tập, bán hay thả đi rồi vẫn còn nhớ */
function gapHiem(l, h, m) { const k = l + '_hx' + h; if (!DO.LOAI[l] || !laHx('hx' + h) || gap[k] !== undefined) return false; gap[k] = m | 0; K.luu.ghi('daGap', gap); return true; }
const gapDan = () => { for (const f of dan()) if (LuatNuoi.lo(f)) gapHiem(f.l, f.h, f.m); }, soThe = () => ca.length + LOAI.reduce((t, l) => t + HX.filter(k => gap[l + '_' + k] !== undefined).length, 0) + coHo();
const xam = l => `<img class="an" src="hinh/the/${l}.webp" alt="">`;
/* thanh bậc: chỉ ghi bậc và sao, chạm vào mới mở bảng các loại của bậc đó */
function veLe() {
  $('cLe').innerHTML = THU.map(b => `<button class="bac${b}"><b>${Dich('Bậc')} ${b}</b>${sao(b)}</button>`).join(''); [...$('cLe').querySelectorAll('button')].forEach((b, i) => { b.onclick = () => xemBac(THU[i]); });
}

let san = null; function mo() { san = san || ['tui_bi_an', 'tui_co', 'tay_dua'].map(n => { const i = new Image(); i.src = `hinh/${n}.webp`; return i; }); $('tiem').classList.add('ca'); the = 'mua'; loc = ''; dung(); }
function dong() { BichCa.thoi(); $('tiem').classList.remove('ca'); $('cBang').hidden = true; ban = false; $('tGiai').textContent = giaiCu; dauTang(); }
let giaiCu = '';
/* lọc bộ sưu tập theo loài: loc rỗng là xem tất cả. Mỗi loài có 18 loại (loài không vảy 19, thêm Bóng bảy màu): mười màu, Trăng rằm, một hiệu ứng bậc 1 và sáu dạng cá hiếm Hên Xui, không nhân với năm bộ phụ kiện */
let loc = ''; const moiLoai = l => THU.slice().reverse().flatMap(n => n === 3 ? [...kieuCua(l, n), ...HX] : kieuCua(l, n)), soRa = l => moiLoai(l).filter(k => daRa(l, k)).length;
/* cá hiếm của hồ câu chung nằm ở ô lọc riêng, loc = 'ho' */
const HO = CaHo.LOAI, coHo = () => HO.filter(l => CaHo.co[l]).length, theHo = l => { const co = CaHo.co[l], b = document.createElement(co ? 'button' : 'div'); b.className = 'cO bac1' + (co ? '' : ' chua'); b.innerHTML = `<div class="cHinh ${co ? 'ho' : 'an'}"><img src="${CaHo.anh(l)}" alt=""></div><b>${co ? Dich(CaHo.CON[l].ten).replace(/^Cá /, '').replace(/^./, x => x.toUpperCase()) : '?'}</b>${sao(1)}`; if (co) b.onclick = () => { Am.keu('nhat'); xemHo(l); }; return b; };
function cauLoc() { if (loc === 'ho') return coHo() < HO.length ? Dich`Cá hiếm ở hồ câu chung: đã kéo được ${coHo()}/${HO.length}.` : Dich('Bạn đã kéo được đủ cá hiếm ở hồ câu chung!'); const ds = loc ? [loc] : LOAI, co = ds.reduce((t, l) => t + soRa(l), loc ? 0 : coHo()), het = ds.reduce((t, l) => t + moiLoai(l).length, loc ? 0 : HO.length), t = loc ? ten(loc) : Dich('Tất cả'); return co < het ? Dich`${t}: đã ra ${co}/${het}, còn ${het - co} loại chưa xuất hiện.` : Dich`${t}: đã ra đủ ${het} loại!`; }
function veLoc() {
  const o = $('cLoc'), cu = o.scrollLeft; o.hidden = the !== 'tu'; if (o.hidden) return;
  o.innerHTML = `<button data-l=""><b>${Dich('Tất cả')}</b></button>` + `<button data-l="ho" class="loHo" aria-label="${Dich('Cá hiếm hồ câu')}"><img src="${CaHo.anh('ho')}" alt=""><b>${coHo()}/${HO.length}</b></button>` + LOAI.map(l => `<button data-l="${l}" aria-label="${ten(l)}"><img src="hinh/the/${l}.webp" alt=""><b>${soRa(l)}/${moiLoai(l).length}</b></button>`).join('');
  for (const b of o.children) { b.classList.toggle('co', b.dataset.l === loc); b.onclick = () => { Am.keu('nhat'); loc = b.dataset.l; dung(); }; } o.scrollLeft = cu; const lo = () => { o.classList.toggle('conTrai', o.scrollLeft > 4); o.classList.toggle('conPhai', o.scrollLeft < o.scrollWidth - o.clientWidth - 4); }; o.onscroll = lo; requestAnimationFrame(lo);   // còn loài khuất bên nào thì mép bên đó mờ dần
}
function dung(giu) {
  gapDan();
  const cu = giu ? $('cDs').scrollLeft : 0;
  $('soVi').textContent = K.QUAN(K.vi); $('tGiai').textContent = the === 'tu' ? cauLoc() : conTang() ? Dich`Tiệm tặng bạn ${conTang()} bịch. Chọn một loài treo trên tường nhé!` : Dich('Chọn một loài treo trên tường, tiệm đưa bạn một bọc bí ẩn.');
  for (const [i, t] of [['cMua', 'mua'], ['cTu', 'tu']]) $(i).className = the === t ? 'co' : ''; $('cMua').textContent = conTang() ? Dich`Tặng bạn ${conTang()} bịch` : Dich`Mua đồ: ${K.VND(GIA)}`; $('cTu').textContent = Dich`Bộ sưu tập: ${soThe()}`; $('cLe').hidden = the !== 'mua'; veLe(); veLoc(); const o = $('cDs'); o.textContent = ''; o.className = the; o.scrollTop = 0; const lat = () => { const m = the === 'mua'; o.classList.toggle('daCuon', !m && o.scrollTop > 4); $('cTrai').hidden = !m || o.scrollLeft < 8; $('cPhai').hidden = !m || o.scrollLeft > o.scrollWidth - o.clientWidth - 8; }; o.onscroll = lat; requestAnimationFrame(() => { o.scrollLeft = cu; lat(); });
  if (the === 'mua') for (const l of LOAI) { const b = document.createElement('button'), co = K.vi >= gia(); b.className = 'cTreo' + (co ? '' : ' kho'); b.dataset.ma = l; b.innerHTML = BichCa.the(l) + `<b>${gon(l)}</b>`; b.onclick = () => mua(l, b); o.append(b); }
  else if (!soThe() && !loc) o.innerHTML = '<p>' + Dich('Bộ sưu tập còn trống. Qua thẻ Mua đồ, chọn loài mình thích trên tường nhé!') + '</p>';
  else { if (!loc || loc === 'ho') for (const l of HO) if (loc || CaHo.co[l]) o.append(theHo(l));
  [...ca, ...LOAI.flatMap(l => HX.map(k => daRa(l, k)).filter(Boolean))].filter(c => !loc || c.l === loc).sort((a, b) => bacCua(a) - bacCua(b) || (b.id || 0) - (a.id || 0)).forEach(c => { const b = document.createElement('button'), n = bacCua(c); b.className = 'cO bac' + n; b.innerHTML = (laThich(c) ? '<img class="cTim" src="hinh/i_tim.webp" alt="">' : '') + khung(c) + `<b>${tenThe(c).replace(/^Cá /, '').replace(/^./, x => x.toUpperCase())}</b>${sao(n)}`; b.onclick = () => { Am.keu('nhat'); xem(c); }; o.append(b); }); }
  if (the === 'tu' && loc && loc !== 'ho') for (const k of moiLoai(loc)) if (!(laHx(k) && daRa(loc, k)) && !ca.some(c => c.l === loc && c.k === k)) { const c = daRa(loc, k), b = document.createElement('div'), n = bacCua({ l: loc, k }); b.className = 'cO ' + (c ? 'tra' : 'chua') + ' bac' + n; b.innerHTML = (c ? khung(c) : `<div class="cHinh an">${xam(loc)}</div>`) + `<b>${c ? Dich('Đã trả lại') : '?'}${laHx(k) ? `<small>${Dich('Hên Xui')}</small>` : ''}</b>${sao(n)}`; o.append(b); }   // loại chưa ra thì bóng xám, ra rồi mà trả lại thì hình mờ
  if (the === 'mua') BichCa.chay(o); else BichCa.thoi(); chayHu(); chayHx(); dauTang();
}
let hBao = 0; function bao(t) { const n = $('cBao'); n.textContent = t; n.hidden = false; Am.keu('thoi'); clearTimeout(hBao); hBao = setTimeout(() => { n.hidden = true; }, 2600 + Math.max(0, t.length - 50) * 60); }

/* mua: trừ tiền và cất cá vào bộ sưu tập ngay, rồi mới diễn cảnh; tắt máy giữa chừng cũng không mất cá.
   Cảnh: gỡ bọc trên tường, tay cầm bọc mờ chìa thẳng về phía mình (từ chỗ con cá vừa chọn, to dần), bọc lắc, mờ tan ra thì cá hiện rõ, tay buông rồi rút vào quầy, cất thì bọc bay vào bộ sưu tập. Chạm một cái là qua nhanh */
const cham = ms => new Promise(r => setTimeout(r, ms)), EM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function mua(l, o_) {
  if (ban) return; if (K.vi < gia()) return bao(Dich`Còn thiếu ${K.VND(GIA - K.vi)}. Bán cá trong ao để thêm tiền nhé.`);
  ban = true; const c = { ...quay(l), id: 1 + Math.max(0, ...ca.map(x => x.id)) }; if (conTang()) { daTang++; c.tang = 1; K.luu.ghi('tuTang', daTang); } else K.vi -= GIA; ca.push(c); luuCa(); nho(c); $('soVi').textContent = K.QUAN(K.vi); Am.keu('mua'); if (o_) o_.classList.add('go');
  const o = $('cBang'), n = bacCua(c), im = new Image(); im.src = hinh(c); if (coHu(c)) kHu(c.l, c.b, 0, TR[c.k]); o.className = 'canh bac' + n;
  o.innerHTML = `<div id="cSan"><div id="cBoc"><div class="tia"></div><img src="hinh/tui_co.webp" alt=""><div class="ca">${khung(c)}</div><img class="guong" src="hinh/tui_co.webp" alt=""><img class="mo" src="hinh/tui_bi_an.webp" alt=""><i>?</i></div><img id="cTay" src="hinh/tay_dua.webp" alt=""></div><div id="cKe"><div class="cBac"><b>${Dich('Bậc')} ${n}</b>${sao(n)}</div><h2>${tenDu(c)}</h2><p>${tenMau(c)}</p><div class="cNut"><button class="cTra"${c.tang ? ' hidden' : ''}>${Dich`Trả lại, nhận ${K.VND(TRA)}`}</button><button class="cGiu">${Dich('Cất vào bộ sưu tập')}</button></div></div>`;
  let nhanh = 0, ho = null; const doi = ms => nhanh || EM ? cham(0) : Promise.race([cham(ms), new Promise(r => { ho = r; })]); o.onclick = () => { nhanh = 1; if (ho) ho(); };
  (async () => {
    await doi(350); o.hidden = false; const s = $('cSan').getBoundingClientRect(), v = o_ ? o_.getBoundingClientRect() : s; $('cSan').style.setProperty('--x0', v.left + v.width / 2 - s.left - s.width / 2 + 'px'); $('cSan').style.setProperty('--y0', v.top + v.height / 2 - s.top - s.height / 2 + 'px'); o.classList.add('dua'); await doi(1250); o.classList.add('lac'); Am.keu('nhat'); await doi(1500); await Promise.race([im.decode().catch(() => 0), cham(2500)]);
    o.classList.remove('lac'); o.classList.add('hien'); if (o_) o_.classList.remove('go'); Am.keu(n <= 2 ? 'ngoc' : 'lon'); o.onclick = null; chayHu(); await cham(EM ? 0 : 650); o.classList.add('xong'); ban = false;
  })();
  const t = o.querySelector('.cTra'); let chac = 0, roi = 0;
  o.querySelector('.cGiu').onclick = async () => {
    if (roi || ban) return; roi = 1; Am.keu('nhat'); o.classList.add('cat'); const a = $('cBoc').getBoundingClientRect(), b = $('cTu').getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    if (!EM) await $('cBoc').animate([{ transform: 'none' }, { transform: `translate(${x * .35}px,${y * .2 + a.height * .12}px) scale(.72)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.1)`, opacity: .9 }], { duration: 750, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => 0);
    o.hidden = true; dung(1); const v = $('cTu'); v.classList.remove('nay'); void v.offsetWidth; v.classList.add('nay'); Am.keu('cong'); if (!K.luu.doc('nhacDo', 0)) { K.luu.ghi('nhacDo', 1); bao(Dich('Chạm vào cá trong Ao Nhà Mình để thay đồ. Vào màn chơi, cá hiếm cũng có khi mặc bộ này.')); }
  };
  t.onclick = () => { if (roi || ban || c.tang) return; if (!chac) { chac = 1; t.classList.add('chac'); t.textContent = Dich('Chạm lần nữa để trả'); Am.keu('nhat'); return; } roi = 1; const i = ca.findIndex(x => x.id === c.id); if (i >= 0) { ca.splice(i, 1); luuCa(); K.vi += TRA; } Am.keu('mua'); o.hidden = true; dung(1); bao(Dich`Đã trả lại, bạn nhận ${K.VND(TRA)}.`); };
}
/* thẻ cá hiếm Hên Xui: chỉ để xem, không có gì để trả lại */
function xemHx(c) {
  const o = $('cBang'), n = bacCua(c), con = dan().filter(f => f.l === c.l && LuatNuoi.lo(f) === +c.k[2]).length; o.hidden = false; o.className = 'bac' + n;
  o.innerHTML = `<div class="cThe"><button class="cDong" aria-label="${Dich('Đóng')}">×</button>${nutThich(c)}<div class="cTia">${khung(c)}</div><div class="cBac"><b>${Dich('Bậc')} ${n}</b>${sao(n)}</div><h2>${tenThe(c)}</h2><p>${con ? Dich`Cá hiếm Hên Xui, trong ao đang có ${con} con` : Dich('Cá hiếm Hên Xui, bạn đã từng gặp')}</p><div class="cNut"><button class="cGiu">${Dich('Đóng')}</button></div></div>`;
  const dongLai = () => { Am.keu('nhat'); o.hidden = true; dung(1); }; o.querySelector('.cGiu').onclick = o.querySelector('.cDong').onclick = dongLai; o.onclick = e => { if (e.target === o) dongLai(); }; ganThich(o, c); chayHx();
}
function xemHo(l) {
  const o = $('cBang'), c = CaHo.CON[l]; o.hidden = false; o.className = 'bac1';
  o.innerHTML = `<div class="cThe"><button class="cDong" aria-label="${Dich('Đóng')}">×</button><div class="cTia"><div class="cHinh ho"><img src="${CaHo.anh(l)}" alt=""></div></div><h2>${Dich(c.ten)}</h2><p>${Dich(c.chuyen)}</p><p>${Dich`Bạn đã cùng cả hồ kéo được ${CaHo.co[l]} lần`}</p><div class="cNut"><button class="cGiu">${Dich('Đóng')}</button></div></div>`;
  const dongLai = () => { Am.keu('nhat'); o.hidden = true; dung(1); }; o.querySelector('.cGiu').onclick = o.querySelector('.cDong').onclick = dongLai; o.onclick = e => { if (e.target === o) dongLai(); };
}
function xem(c, moiMua) {
  if (laHx(c.k)) return xemHx(c);
  const o = $('cBang'), n = bacCua(c); o.hidden = false; o.className = 'bac' + n + (moiMua ? ' moi' : ''); o.innerHTML = `<div class="cThe"><button class="cDong" aria-label="${Dich('Đóng')}">×</button>${nutThich(c)}<div class="cTia">${khung(c)}</div><div class="cBac"><b>${Dich('Bậc')} ${n}</b>${sao(n)}</div><h2>${tenDu(c)}</h2><p>${tenMau(c)}</p><div class="cNut"><button class="cTra"${c.tang ? ' hidden' : ''}>${Dich`Trả lại, nhận ${K.VND(TRA)}`}</button><button class="cGiu">${Dich('Giữ lại')}</button></div></div>`;
  const dongLai = () => { o.hidden = true; dung(); if (moiMua && !K.luu.doc('nhacDo', 0)) { K.luu.ghi('nhacDo', 1); bao(Dich('Chạm vào cá trong Ao Nhà Mình để thay đồ. Vào màn chơi, cá hiếm cũng có khi mặc bộ này.')); } }, t = o.querySelector('.cTra'); o.querySelector('.cGiu').onclick = o.querySelector('.cDong').onclick = () => { Am.keu('nhat'); dongLai(); }; o.onclick = e => { if (e.target === o && !moiMua) dongLai(); };
  let chac = 0; t.onclick = () => { if (c.tang) return; if (!chac) { chac = 1; t.classList.add('chac'); t.textContent = Dich('Chạm lần nữa để trả'); Am.keu('nhat'); return; } const i = ca.findIndex(x => x.id === c.id); if (i < 0) return; ca.splice(i, 1); luuCa(); K.vi += TRA; Am.keu('mua'); dongLai(); bao(Dich`Đã trả lại, bạn nhận ${K.VND(TRA)}.`); };
  ganThich(o, c); if (c.tang) o.querySelector('p').textContent += c.tang === 2 ? Dich(', câu được ở hồ câu chung') : Dich(', quà tặng'); if (dangMac(c)) o.querySelector('p').textContent += Dich(', đang mặc');
  chayHu();
}
function xemBac(n) {
  Am.keu('nhat'); const o = $('cBang'), ds = LOAI.flatMap(l => kieuCua(l, n).map(k => [l, daRa(l, k)])), dong_ = () => { o.hidden = true; dung(1); }; o.hidden = false; o.className = 'bac' + n;
  o.innerHTML = `<div class="cThe rong"><button class="cDong" aria-label="${Dich('Đóng')}">×</button><div class="cBac"><b>${Dich('Bậc')} ${n}</b>${sao(n)}<em>${Dich`Đã ra ${ds.filter(x => x[1]).length}/${ds.length}`}</em></div><div class="cMau">${ds.map(([l, c]) => c ? `<div>${khung(c)}<b>${tenMau(c)}</b></div>` : `<div><div class="cHinh an">${xam(l)}</div><b>?</b></div>`).join('')}</div></div>`;
  o.querySelector('.cDong').onclick = dong_; o.onclick = e => { if (e.target === o) dong_(); }; chayHu();
}

/* ---------- hình cá hiếm: dựng từ hình cá thường, mỗi lần một con đang thấy, rải ra nhiều khung hình cho khỏi khựng; dựng xong thu nhỏ rồi mới giữ lại ---------- */
const nhoHx = {}; let hHx = 0, dangHx = null;
function catHx(im) {                                     // cắt sát con cá, thu về tối đa 360 điểm ngang
  const w = 120, h = Math.round(w * im.height / im.width), o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 40) { const p = i % w, q = i / w | 0; if (p < a) a = p; if (p > e) e = p; if (q < b) b = q; if (q > f) f = q; } const k = im.width / w; a = Math.max(0, a - 1) * k; b = Math.max(0, b - 1) * k; e = Math.min(w, e + 2) * k - a; f = Math.min(h, f + 2) * k - b;
  const s = Math.min(1, 360 / e), r = document.createElement('canvas'); r.width = Math.max(1, Math.round(e * s)); r.height = Math.max(1, Math.round(f * s)); r.getContext('2d').drawImage(im, a, b, e, f, 0, 0, r.width, r.height); return r;
}
function chayHx() {
  cancelAnimationFrame(hHx); const buoc = () => {
    const cs = [...document.querySelectorAll('#tCaHang .hx canvas:not(.co)')]; if (!cs.length || !$('tiem').offsetParent && !$('tiem').offsetWidth) return; hHx = requestAnimationFrame(buoc);
    for (const o of cs) {
      const v = o.parentNode.getBoundingClientRect(); if (!v.width || v.bottom < 0 || v.top > innerHeight) continue; const { l, h, m } = o.dataset, ma = l + h + (h === '1' ? m : '');
      if (nhoHx[ma]) { const r = nhoHx[ma]; o.width = r.width; o.height = r.height; o.getContext('2d').drawImage(r, 0, 0); o.classList.add('co'); continue; }
      const im = napAnh(`hinh/${l}_${h === '6' ? 'quy' : 'lon'}.webp`); if (!im) continue; if (!CaHiem.can(+h)) { nhoHx[ma] = catHx(im); break; }
      if (dangHx && dangHx.ma !== ma) { if (!cs.some(x => x.dataset.l + x.dataset.h + (x.dataset.h === '1' ? x.dataset.m : '') === dangHx.ma)) dangHx = null; else if (cs.indexOf(o) >= 0) { const k = dangHx.lam(6); if (k) { nhoHx[dangHx.ma] = catHx(k); dangHx = null; } break; } }
      dangHx = dangHx || { ma, lam: CaHiem.dungDan(im, l, +h, +m) }; const k = dangHx.lam(6); if (k) { nhoHx[ma] = catHx(k); dangHx = null; } break;
    }
  }; hHx = requestAnimationFrame(buoc);
}

/* ---------- hiệu ứng của bộ bậc 1 và Trăng rằm: hình tải khi cần, vẽ lại chừng 30 lần mỗi giây, chỉ vẽ con đang thấy ---------- */
const anh = {}, napAnh = s => { let i = anh[s]; if (!i) { i = anh[s] = new Image(); i.onerror = () => setTimeout(() => { if (anh[s] === i) delete anh[s]; }, 2000); i.src = s; } return i.complete && i.naturalWidth ? i : null; };
const CO_MAT = ['vay_sao', 'dom_sao', 'vay_chop', 'ngoc', 'ngoc_trai', 'chay'], kho = {};
function kHu(l, b, nhe, tr) {                                // số liệu để vẽ một bộ bậc 1; hình chưa tải xong thì trả về null
  const m = l + b + (nhe ? 'n' : '') + (tr || ''); if (kho[m]) return kho[m]; const d = DO.LOAI[l], im = napAnh(hinh({ l, b, k: tr ? 'trang' : 'bac1' })), can = tr ? tr === 1 : CO_MAT.includes(d.hu.kieu), mat = can ? napAnh(`hinh/skin/${l}_${tr ? 'trang' : b + 1 + '_mat'}.webp`) : null; if (!im || can && !mat) return null;
  return kho[m] = { ...(tr === 2 ? { kieu: 'bong', ...DO.BONG[l] } : tr ? { kieu: 'trang', ...DO.TRANG[l] } : d.hu), khung: d.khung, dinh: d.dinh[b], img: im, imgMat: mat, nhe, dong: can };
}
let hHu = 0, luc = 0; function chayHu() {
  cancelAnimationFrame(hHu); const ds = () => [...document.querySelectorAll('#tCaHang canvas.hu, #dMac canvas.hu')];
  const ve = t => { const cs = ds(); if (!cs.length) return; hHu = requestAnimationFrame(ve); if (t - luc < 30) return; luc = t; for (const o of cs) { const v = o.getBoundingClientRect(); if (v.width && v.bottom > 0 && v.top < innerHeight && v.right > 0 && v.left < innerWidth) veO(o, t / 1000); } }; hHu = requestAnimationFrame(ve);
}
/* cá bậc 1: thêm một lớp bay quanh cho nổi (hieuung5.js), sau lưng rồi trước mặt; Trăng rằm, Bóng bảy màu, cá con, lúc tiết kiệm pin hay máy giảm chuyển động thì không có */
const lop5 = (c, l, tr, k, t, S, truoc) => { if (!tr && !EM && !K.tietPin) HieuUng5.ve(c, l, k, t, S, truoc); };
/* trên thẻ: lớp sau lưng mờ dần ở mép ô cho khỏi bị cắt thẳng và khỏi chạm cột sao */
function moMep(c) {
  const w = c.canvas.width, h = c.canvas.height; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in';
  for (const g of [c.createLinearGradient(0, 0, w, 0), c.createLinearGradient(0, 0, 0, h)]) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.16, '#000'); g.addColorStop(.8, '#000'); g.addColorStop(.97, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  c.restore();
}
const sau5 = (c, l, tr, k, t, S) => { if (tr || EM || K.tietPin) return; lop5(c, l, tr, k, t, S, false); moMep(c); };
function veO(o, t) {                                     // ô vẽ có cùng khung với hình của các bộ khác nên đặt vào đâu cũng vừa
  const k = kHu(o.dataset.l, +o.dataset.b, 0, +o.dataset.tr || 0); if (!k) return; if (o.style.background) o.style.background = ''; const [ox, oy, w] = k.khung, S = Math.round(Math.max(60, Math.min(560, Math.min(o.clientWidth, o.clientHeight) * Math.min(2, devicePixelRatio))) / w), px = Math.round(S * w);
  if (o.width !== px) o.width = o.height = px; const c = o.getContext('2d'); c.clearRect(0, 0, px, px); c.save(); c.translate(-ox * S, -oy * S); const l = o.dataset.l, tr = +o.dataset.tr || 0; sau5(c, l, tr, k, t, S); H.veCa(c, k, t, S); lop5(c, l, tr, k, t, S, true); c.restore();
}
for (const [i, d] of [['cTrai', -1], ['cPhai', 1]]) $(i).onclick = () => { Am.keu('nhat'); const o = $('cDs'), c = o.children; o.scrollBy({ left: d * 4 * (c[2].offsetLeft - c[0].offsetLeft), behavior: 'smooth' }); };   // mỗi hàng bốn con, bấm một lần sang bốn con kế tiếp
$('cMua').onclick = () => { Am.keu('nhat'); the = 'mua'; dung(); }; $('cTu').onclick = () => { Am.keu('nhat'); the = 'tu'; dung(); };
/* hai ngăn của tiệm: Ao và Cá, ngăn đang mở thì sáng; bấm lại ngăn đang mở thì đứng yên. Màn hình đầu có nút vào thẳng từng ngăn */
const oCa = () => $('tiem').classList.contains('ca'), veAo = () => { if (oCa()) dong(); };
$('tCa').onclick = () => { if (oCa()) return; Am.keu('nhat'); giaiCu = $('tGiai').textContent; mo(); }; $('tNganAo').onclick = () => { if (!oCa()) return; Am.keu('nhat'); veAo(); }; $('nTiemCa').onclick = () => { K.moTiem(); $('tCa').onclick(); }; const dongTiem = $('tDong').onclick; $('tDong').onclick = e => { if ($('tiem').classList.contains('ca')) dong(); dongTiem(e); };
/* ---------- mặc đồ: mỗi bộ cho một con mặc. Bộ đồ nhớ dấu riêng của con cá; bán hay thả cá đi thì đồ tự về tủ ---------- */
const N = LuatNuoi, GOC = Date.UTC(2026, 0, 1), dau = f => [f.l, f.h, f.m, f.cai, Math.round(f.k * 1000), Math.round((f.s - GOC) / 6e4)].join('.'), dan = () => window.Nuoi && Nuoi.n ? Object.values(Nuoi.n.ao).flat() : [], dangMac = c => !!c.cho && dan().some(f => dau(f) === c.cho), boCua = f => { const d = dau(f); return ca.find(c => c.cho === d); };
const macHu = c => { const tr = TR[c.k] || 0, h = { l: c.l, b: c.b, tr }; return { ten: `hu_${c.l}_${c.b}${tr ? 't' + tr : ''}`, rong: 1, hu: h, hat: h }; };
/* hình cá đang mặc cho ao vẽ. ten: tên hình; hu: bộ có hiệu ứng (loài, bộ, tr: 1 Trăng rằm, 2 Bóng bảy màu); rong: hình nằm trong khung rộng; hat: có gì bay quanh. Cá con chỉ đổi màu, lớn lên mới có phụ kiện */
function macCua(f) {
  if (!f || !DO.LOAI[f.l]) return null; const c = boCua(f); if (!c) return null; const mau = nenCua(f.l, c.k), b1 = c.k === 'bac1';
  if (f.lon < N.LO) return { ten: mau === 'goc' ? '' : `skin/be/${f.l}_${f.l !== 'C00' ? 'con' : f.lon < .15 ? 'bot' : 'giong'}_${mau}`, hat: b1 ? { l: f.l, con: 1 } : null };
  return coHu(c) ? macHu(c) : { ten: hinh(c).slice(5, -5), rong: 1 };
}
/* trong màn chơi: cá hiếm chỉ là những con đã có trong bộ sưu tập (bộ đồ đang giữ, cá Hên Xui đã từng gặp ở Ao Nhà) hoặc đã thả tim. Loài chưa có con nào thì luôn ra cá thường, và chơi màn không mở thêm con mới. Tỉ lệ gặp ở bocHiem (luat.js), số xu không đổi.
   Có kiểu ưa thích thì luôn ra kiểu đó, đổi ưa thích giữa ván thì con đang bơi cũng đổi theo; chưa chọn thì ra một con bất kỳ trong các con đã có.
   Bộ được chọn ghi vào f.bo để lưu ván rồi chơi tiếp vẫn đúng con đó; cá Hên Xui thì f.bo là 0, dạng nằm ở f.h và f.m. Cỡ một chưa lộ, cỡ hai đổi màu, cỡ ba đeo đủ phụ kiện */
const daCo = l => ca.filter(c => c.l === l && dung_(c)).concat(HX.filter(k => gap[l + '_' + k] !== undefined).map(k => ({ l, k, m: gap[l + '_' + k] })));
Luat.coDo = l => !!DO.LOAI[l] && (!!thichCua(l) || daCo(l).length > 0);
function macMan(f) {
  if (!f.h) return null; if (!Luat.coDo(f.loai)) { f.h = f.m = f.bo = 0; return null; }
  let t = thichCua(f.loai); if (!t && !(f.bo ? ca.some(c => c.l === f.loai && c.l === f.bo.l && c.b === f.bo.b && c.k === f.bo.k) : f.bo === 0 && gap[f.loai + '_hx' + f.h] !== undefined)) { const ds = daCo(f.loai); t = ds[Math.floor(may() * ds.length)]; }
  if (t) { if (laHx(t.k)) { f.h = +t.k[2]; f.m = t.m | 0; f.bo = 0; } else if (!f.bo || f.bo.l !== f.loai || f.bo.k !== t.k || f.bo.b !== t.b) f.bo = { l: f.loai, b: t.b, k: t.k }; }
  const c = f.bo; if (!c || !dung_(c)) return null; const m = [c.l, c.b, c.k, f.co].join(); if (nhoMac[m] !== undefined) return nhoMac[m];
  const mau = nenCua(c.l, c.k), b1 = c.k === 'bac1', nho_ = f.co < 2 && c.l !== 'C09';
  return nhoMac[m] = nho_ ? { ten: mau === 'goc' ? '' : `skin/be/${c.l}_${c.l === 'C00' ? 'giong' : 'con'}_${mau}`, hat: b1 ? { l: c.l, con: 1 } : null } : coHu(c) ? macHu(c) : { ten: hinh(c).slice(5, -5), rong: 1 };
}
const nhoMac = {}, tenMan = f => macMan(f) ? tenDu(f.bo) : '';
const RONG = 1.5, LECH = (.36 + .5) / RONG - .5, tamHu = {};
/* thân cá bậc 1 vẽ sẵn ra tấm 512 để dán lên cá bơi; con có thân chuyển màu thì ve.js gọi lại đều đều */
function thanHu({ l, b, tr }, t) { const k = kHu(l, b, 1, tr), m = l + b + (tr || ''); if (!k) return null; const o = tamHu[m] || (tamHu[m] = document.createElement('canvas')); if (o.width !== 512) o.width = o.height = 512; const S = Math.round(512 / k.khung[2]), c = o.getContext('2d'); c.clearRect(0, 0, 512, 512); c.save(); c.translate(-k.khung[0] * S, -k.khung[1] * S); H.veCa(c, k, t, S, 'than'); c.restore(); o.dong = k.dong; return o; }
/* ve.js báo một bộ bậc 1 lâu rồi không vẽ: bỏ hình của nó. Đang mở tiệm hay tủ đồ thì để đó, lát dọn sau */
function boHu(t) {
  if (!$('tiem').hidden || !$('dMac').hidden) return false; const q = /^hu_(C\d\d)_(\d+?)(?:t(\d))?$/.exec(t); if (!q) return true; const tr = q[3] || ''; delete tamHu[q[1] + q[2] + tr]; delete kho[q[1] + q[2] + 'n' + tr];
  for (const m in kho) if (!kho[m].nhe) delete kho[m]; const con = new Set(Object.values(kho).flatMap(k => [k.img, k.imgMat])); for (const s in anh) if (anh[s].complete && anh[s].naturalWidth && !con.has(anh[s])) delete anh[s]; return true;
}
const sanHu = h => !!kHu(h.l, h.b, 1, h.tr);   // tải hình trước, chưa vẽ
const conHu = {}, SAC = { chay: k => k.mau, may: k => k.may.map(m => m[1]), sao_choi: k => k.ds.flatMap(d => [d[2], d[1]]), vay_chop: k => k.mau, ngoc: k => k.mau };
/* phần bay quanh cá trong ao: x, y là giữa con cá, co là bề rộng cá, ngang từ -1 (quay trái) tới 1 (quay phải) */
/* cá 5 sao: các con cùng một bộ có phần bay quanh giống hệt nhau, nên mỗi bộ chỉ vẽ sẵn ra hai tấm (sau lưng, trước mặt) chừng 15 lần một giây rồi dán cho từng con; mỗi khung hình vẽ lại nhiều nhất 4 bộ. Bộ nào 10 giây không thấy thì bỏ tấm */
const tamHat = {}, BIEN = .9, DON = 10; let luotHat = 0, conLuot = 0;
function donHat(t) { for (const m in tamHat) if (Math.abs(t - tamHat[m].dung) > DON) { for (const o of tamHat[m].o) o.width = o.height = 0; delete tamHat[m]; } }   // ve.js gọi mỗi giây
function layHat(l, b, k, t, cx, cy) {
  if (t !== luotHat) { luotHat = t; conLuot = 4; }
  const m = l + b; let q = tamHat[m]; if (!q) { q = tamHat[m] = { luc: -9, o: [0, 1].map(() => document.createElement('canvas')) }; const p = Math.min(innerWidth, innerHeight) < 460 ? 300 : 440; for (const o of q.o) o.width = o.height = p; } q.dung = t;
  if (q.luc < 0 || Math.abs(t - q.luc) > .062 && conLuot > 0) {
    conLuot--; q.luc = t; HieuUng5.dam = .68; const p = q.o[0].width, S = p / BIEN / 2;
    q.o.forEach((o, i) => { const c = o.getContext('2d'); c.clearRect(0, 0, p, p); c.save(); c.translate(p / 2 - cx * S, p / 2 - cy * S); if (!i) lop5(c, l, 0, k, t, S, false); H.veCa(c, k, t, S, i ? 'truoc' : 'sau'); if (i) lop5(c, l, 0, k, t, S, true); c.restore(); }); HieuUng5.dam = 1;
  }
  return q.o;
}
function veHat(c, { l, b, con, tr }, t, x, y, co, ngang, chui, phan) {
  let k, S, cx = .5, cy = .5; if (con) { const h = DO.LOAI[l].hu; k = conHu[l] || (conHu[l] = { kieu: 'bui', nhe: 1, con: 1, x0: .05, x1: .95, y0: .24, y1: .78, sac: SAC[h.kieu] ? SAC[h.kieu](h) : null }); S = co; }
  else { k = kHu(l, b, 1, tr); if (!k) return; const w = k.khung[2] / RONG; S = co / w; cx = k.khung[0] + .86 * w; cy = k.khung[1] + .75 * w; }
  c.save(); c.translate(x, y); c.scale(Math.abs(ngang) < .3 ? (ngang < 0 ? -.3 : .3) : ngang, 1); c.rotate(chui || 0);
  if (con || tr || EM || K.tietPin) { c.translate(-cx * S, -cy * S); H.veCa(c, k, t, S, phan); } else c.drawImage(layHat(l, b, k, t, cx, cy)[phan === 'sau' ? 0 : 1], -BIEN * S, -BIEN * S, BIEN * 2 * S, BIEN * 2 * S);
  c.restore();
}
/* con cá trên thẻ: đủ hiệu ứng */
function veThe(o, { l, b, tr }, t) { const k = kHu(l, b, 0, tr); if (!k) return false; const c = o.getContext('2d'), S = Math.round(o.height / (tr === 1 ? .88 : .76)); c.clearRect(0, 0, o.width, o.height); c.save(); c.translate((o.width - S) / 2, o.height * .5 - S * (tr === 1 ? .46 : .49)); sau5(c, l, tr, k, t, S); H.veCa(c, k, t, S); lop5(c, l, tr, k, t, S, true); c.restore(); return true; }
let cho = null, xongMac = null;
function thayDo(f, xong) { cho = f; xongMac = xong; $('dMac').hidden = false; veDo(); }
function veDo() {
  const f = cho, o = $('dDs'), nay = boCua(f), ds = ca.filter(c => c.l === f.l).sort((a, b) => bacCua(a) - bacCua(b) || b.id - a.id), t = ten(f.l).toLowerCase(); $('dTua').textContent = Dich('Đồ của ') + t; o.textContent = ''; $('dTiem').hidden = ds.length > 0;
  $('dLoi').textContent = !ds.length ? Dich`Chưa có bộ nào cho ${t}. Ghé Tiệm cá mua một bộ nhé!` : f.lon < N.LO ? Dich('Cá con chỉ đổi màu, lớn lên mới đeo phụ kiện.') : Dich('Chạm vào bộ đồ để mặc.'); if (!ds.length) return;
  const them = (lop, trong, chu, c) => { const b = document.createElement('button'); b.className = 'cO ' + lop; b.innerHTML = trong + `<b>${chu}</b>` + (c ? sao(bacCua(c)) : ''); b.onclick = () => { for (const x of ca) if (x.cho === dau(f)) delete x.cho; if (c) c.cho = dau(f); luuCa(); Am.keu(c ? 'lon' : 'nhat'); veDo(); xongMac(); }; o.append(b); return b; };
  them(nay ? '' : 'nay', `<img src="hinh/the/${f.l}.webp" alt="">`, Dich('Không mặc')); for (const c of ds) { const b = them(c === nay ? 'nay' : '', khung(c), tenBo(c), c); if (c !== nay && dangMac(c)) b.insertAdjacentHTML('beforeend', `<small>${Dich('Con khác mặc')}</small>`); } chayHu();
}
$('dDong').onclick = () => { Am.keu('nhat'); $('dMac').hidden = true; }; $('dMac').onclick = e => { if (e.target === $('dMac')) $('dDong').onclick(); }; $('dTiem').onclick = () => { $('dMac').hidden = true; K.moTiem(); $('tCa').onclick(); };
/* mở thẳng bộ sưu tập từ Ao Nhà Mình; bấm dấu x là về lại ao */
function moTu(l = '') { K.moTiem(); $('tCa').onclick(); the = 'tu'; loc = l; dung(); }
/* mã đổi máy: gói bộ sưu tập, và đọc lại từ máy kia; món lạ thì bỏ qua */
const goi = () => ca.length || daTang || Object.keys(gap).length || coHo() ? { c: ca.map(c => [c.l, c.b, c.k, c.id, c.cho || 0, c.tang || 0]), g: gap, t: daTang, h: coHo() ? CaHo.co : undefined, u: Object.fromEntries(LOAI.map(l => [l, thichCua(l)]).filter(x => x[1])) } : undefined;
function doc(o) {
  const r = { ca: [], gap: {}, tang: 0, thich: {}, ho: {} }, co = new Set(); if (!o || typeof o !== 'object') return r; r.tang = Math.max(0, Math.min(TANG, o.t | 0)); r.ho = CaHo.sach(o.h);
  for (const x of [].concat(o.c || [])) { if (!Array.isArray(x)) continue; const c = { l: x[0], b: x[1], k: x[2], id: x[3] }; if (!dung_(c) || !Number.isSafeInteger(c.id) || co.has(c.id)) continue; co.add(c.id); if (typeof x[4] === 'string') c.cho = x[4]; if (x[5]) c.tang = x[5] === 2 ? 2 : 1;   // 1: tiệm tặng, 2: câu được
    r.ca.push(c); }
  for (const m in o.g || {}) if (DO.LOAI[m.slice(0, 3)] && laHx(m.slice(4)) ? Number.isInteger(o.g[m]) && o.g[m] >= 0 && o.g[m] < Luat.SO_MAU : dung_({ l: m.slice(0, 3), k: m.slice(4), b: o.g[m] })) r.gap[m] = o.g[m];
  for (const l of LOAI) { const t = o.u && typeof o.u === 'object' && Object.hasOwn(o.u, l) && o.u[l]; if (t && typeof t.k === 'string' && conThich(t, l, r.ca, r.gap)) r.thich[l] = laHx(t.k) ? { k: t.k, m: r.gap[l + '_' + t.k] } : { k: t.k, b: t.b }; } return r;
}
const dauTang = () => { const ca = oCa(); for (const [i, an] of [['tCa', ca], ['nTiemCa', 0]]) if (conTang() && !an) $(i).dataset.tang = conTang(); else delete $(i).dataset.tang; $('tNganAo').className = ca ? '' : 'co'; $('tCa').className = ca ? 'co' : ''; }; dauTang();
gapDan();
window.TiemCa = { tenMac: f => { const c = boCua(f); return c ? tenDu(c) : ''; }, gapHiem, gapDan, moTu, veAo, dauTang, macCua, macMan, thichCua, doiThich, tenMan, thayDo, thanHu, sanHu, boHu, veHat, donHat, veThe, RONG, LECH, BAC, kieuCua, LOAI, quay, goi, doc, get ca() { return ca; }, set may(r) { may = r; }, xem, mua, xemBac };
})();
