/* Hình cá trong hồ câu: cá thường, cá mặc đồ của tiệm (đủ hiệu ứng bậc 1, Trăng rằm, Bóng bảy màu), sáu loài hiếm. Hình lấy của game (../hinh), dùng tới đâu tải tới đó.
   Cũng ở đây: cất bộ đồ câu được vào bộ sưu tập của game */
(function () {
'use strict';
/* khung bao con cá trong hình; Trăng rằm chừa thêm chỗ cho trăng, Bóng bảy màu chừa phía đuôi */
const DO = window.DoCa, H = window.HieuUng, G = '../hinh/', RONG = 1.5, LECH = .86 / RONG - .5, THAN = .74;      // THAN: thân cá chiếm bấy nhiêu bề ngang hình cá thường
const anh = {}, tam = {}, so = {}; let T = 0;
function nap(s) { let i = anh[s]; if (!i) { i = anh[s] = new Image(); i.onerror = () => setTimeout(() => { if (anh[s] === i) delete anh[s]; }, 2500); i.src = s; } i.luc = T; return i.complete && i.naturalWidth ? i : null; }
const nen = (l, k) => k === 'bac1' ? DO.LOAI[l].nen : k === 'trang' || k === 'bong' ? 'goc' : k, tep = c => c.nhom ? `hinh/${c.l}.webp` : c.k ? `${G}skin/${c.l}_${c.b + 1}_${nen(c.l, c.k)}.webp` : `${G}${c.l}_lon.webp`;
const CO_MAT = ['vay_sao', 'dom_sao', 'vay_chop', 'ngoc', 'ngoc_trai', 'chay'];
/* số liệu hiệu ứng của một bộ; hình chưa tải xong thì chưa có */
function hieuUng(c) {
  const m = c.l + c.b + c.k; if (so[m]) { so[m].luc = T; return so[m]; } const d = DO.LOAI[c.l], im = nap(tep(c)), can = c.k === 'trang' || c.k === 'bac1' && CO_MAT.includes(d.hu.kieu), mat = can ? nap(`${G}skin/${c.l}_${c.k === 'trang' ? 'trang' : c.b + 1 + '_mat'}.webp`) : null; if (!im || can && !mat) return null;
  return so[m] = { ...(c.k === 'bong' ? { kieu: 'bong', ...DO.BONG[c.l] } : c.k === 'trang' ? { kieu: 'trang', ...DO.TRANG[c.l] } : d.hu), khung: d.khung, dinh: d.dinh[c.b], img: im, imgMat: mat, nhe: 1, dong: can, luc: T };
}
/* hình để vẽ thân: { im, rong: bề ngang hình so với thân, lech }. Bộ có hiệu ứng thì vẽ sẵn ra tấm riêng, thân chuyển màu thì chừng 12 lần mỗi giây vẽ lại */
function hinh(c) {
  if (c.nhom) { const im = nap(tep(c)); return im && { im, rong: 1, lech: 0 }; } if (!c.k) { const im = nap(tep(c)); return im && { im, rong: 1 / THAN, lech: .05 }; }
  if (!LuatCau.coHieuUng(c.k)) { const im = nap(tep(c)); return im && { im, rong: RONG / THAN, lech: LECH }; }
  const k = hieuUng(c); if (!k) return null; const m = c.l + c.b + c.k; let o = tam[m]; if (!o || k.dong && T - o.ve > .08) { o = o || (tam[m] = document.createElement('canvas')); if (o.width !== 384) o.width = o.height = 384; const S = 384 / k.khung[2], x = o.getContext('2d'); x.clearRect(0, 0, 384, 384); x.save(); x.translate(-k.khung[0] * S, -k.khung[1] * S); H.veCa(x, k, T, Math.round(S), 'than'); x.restore(); o.ve = T; } return { im: o, rong: RONG / THAN, lech: LECH, k };
}
/* phần bay quanh cá; phan: 'sau' vẽ trước thân, 'truoc' vẽ sau thân. dai: bề dài thân */
function hat(x, h, X, Y, dai, huong, phan, chui = 0) { if (!h || !h.k) return; const w = h.k.khung[2] / RONG, S = dai / THAN / w; x.save(); x.translate(X, Y); x.scale(huong, 1); if (chui) x.rotate(chui); x.translate(-(h.k.khung[0] + .86 * w) * S, -(h.k.khung[1] + .75 * w) * S); H.veCa(x, h.k, T, S, phan); x.restore(); }
const vien = c => { let [a, b, x, y] = DO.VIEN[c.l][c.b]; if (c.k === 'trang') b -= .16; if (c.k === 'bong') a -= .1; return [a, b, x, y]; };
function don(t) { T = t; for (const s in anh) if (T - anh[s].luc > 25 && !/hinh\/[a-z_]+\.webp$/.test(s)) delete anh[s]; for (const m in so) if (T - so[m].luc > 25) { delete so[m]; delete tam[m]; } }

const chuDo = c => DO.LOAI[c.l].bo[c.b][Dich.en ? 1 : 0], hoa = t => t[0].toUpperCase() + t.slice(1), ten = c => { if (c.nhom) return Dich(CaHo.CON[c.l].ten); const t = Dich(hoa(LuatCau.LOAI[c.l].ten)); return !c.k ? t : Dich.en ? t + ': ' + chuDo(c) : t + ' ' + chuDo(c)[0].toLowerCase() + chuDo(c).slice(1); };
/* ---------- cất vào bộ sưu tập của game: cùng chỗ lưu với Tiệm cá (tuCa, daGap). tang: 2 là câu được, không trả lại tiệm lấy tiền. Có rồi thì thôi ---------- */
const doc = (k, d) => { try { const v = JSON.parse(localStorage.getItem('aonha.' + k)); return v === null ? d : v; } catch (e) { return d; } }, ghi = (k, v) => { try { localStorage.setItem('aonha.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
function cat(c) { const ds = [].concat(doc('tuCa', []) || []), gap = doc('daGap', {}) || {}, m = c.l + '_' + c.k; if (gap[m] === undefined) { gap[m] = c.b; ghi('daGap', gap); } if (ds.some(x => x && x.l === c.l && x.k === c.k && x.b === c.b)) return false; ds.push({ l: c.l, k: c.k, b: c.b, id: 1 + Math.max(0, ...ds.map(x => x && x.id || 0)), tang: 2 }); ghi('tuCa', ds); return true; }
/* cá hiếm: nhớ đã kéo được mấy lần */
function catHiem(l) { const o = doc('caHo', {}) || {}, moi = !o[l]; o[l] = (o[l] | 0) + 1; ghi('caHo', o); return moi; }
window.HinhCa = { hinh, vien, hat, don, tep, ten, hoa, cat, catHiem, doc, nap };
})();
