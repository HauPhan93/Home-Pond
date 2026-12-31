/* Ao Nhà - bảng Cài đặt: tên ao, nhân vật, ngôn ngữ, tiếng, đổi máy, chơi lại từ đầu. Game vẫn tự lưu, bảng này không có nút lưu. */
(function () {
'use strict';
if (!document.querySelector('link[href*=giaodien]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'js/giaodien.css'; document.head.append(l); }   // máy còn giữ trang cũ trong vài phút sau khi cập nhật
const K = window.Choi, $ = i => document.getElementById(i); let dem = 0;
/* nhân vật của người chơi: 0..11, lưu ở aonha.nhanVat; chưa chọn thì -1. Chỗ câu cá chung lấy đúng nhân vật này */
const SO_NV = 12, nv = () => { const v = K.luu.doc('nhanVat', -1); return Number.isInteger(v) && v >= 0 && v < SO_NV ? v : -1; }, coNv = !!$('kChon'); let tam = -1, sauNv = null;
function veNv() { for (const b of $('vDs').children) b.classList.toggle('co', +b.dataset.nv === tam); $('vXong').disabled = tam < 0; }
function moNv(xong) {
  if (!$('vDs').children.length) for (let i = 0; i < SO_NV; i++) { const b = document.createElement('button'), m = new Image(); m.alt = ''; m.src = `hinh/nvm${i}.webp`; b.dataset.nv = i; b.setAttribute('aria-label', Dich`Nhân vật ${i + 1}`); b.append(m); b.onclick = () => { Am.keu('nhat'); tam = i; veNv(); }; $('vDs').append(b); }
  sauNv = xong || null; tam = nv(); veNv(); $('kBang').hidden = $('kChac').hidden = true; $('kChon').hidden = $('caiDat').hidden = false;
}
function dongNv(luu) { if (luu && tam >= 0) K.luu.ghi('nhanVat', tam); K.luu.ghi('daHoiNv', 1); Am.keu('nhat'); const f = sauNv; sauNv = null; if (f) { dong(); f(); } else { hien(); $('kChon').hidden = true; $('kBang').hidden = false; } }
/* hỏi một lần lúc bấm Thả cá hay Chơi tiếp; đóng bảng thì thôi, sau này chọn trong Cài đặt */
function hoiNv(xong) { if (!coNv || nv() >= 0 || K.luu.doc('daHoiNv', 0)) xong(); else moNv(xong); }
function hien() { if (coNv) { const v = nv(); $('kMat2').hidden = v < 0; $('kNv').hidden = false; $('kNv').textContent = v < 0 ? Dich('Chọn hình') : Dich('Đổi hình'); if (v >= 0) $('kMat2').firstChild.src = `hinh/nvm${v}.webp`; } $('kTen').textContent = K.ten || Dich('Chưa đặt tên'); $('kTieng').textContent = Am.on ? Dich('Khi chơi: bật') : Dich('Khi chơi: tắt'); $('kTieng').classList.toggle('co', Am.on); if ($('kCho')) { $('kCho').textContent = Am.cho ? Dich('Nhạc chờ: bật') : Dich('Nhạc chờ: tắt'); $('kCho').classList.toggle('co', Am.cho); } if ($('kPin')) { $('kPin').textContent = K.tietPin ? Dich('Đang bật') : Dich('Đang tắt'); $('kPin').classList.toggle('co', K.tietPin); } for (const b of document.querySelectorAll('[data-tieng]')) b.classList.toggle('co', b.dataset.tieng === Dich.ma); }
function dong() { clearInterval(dem); $('caiDat').hidden = true; }
function mo() { Am.keu('nhat'); hien(); $('kBang').hidden = false; $('kChac').hidden = true; if (coNv) $('kChon').hidden = true; $('caiDat').hidden = false; }
if (coNv) { $('kMat2').onclick = $('kNv').onclick = () => { Am.keu('nhat'); moNv(); }; $('vXong').onclick = () => dongNv(1); $('vDong').onclick = () => dongNv(0); }
/* nút bánh răng luôn ở bên trái, màn nào cũng có; đang chơi thì tạm nghỉ trước */
for (const m of ['mo', 'dsMan', 'chon', 'hud', 'nuoi', 'tDau', 'phu']) { const b = document.createElement('button'); b.className = 'nutCai'; b.setAttribute('aria-label', Dich('Cài đặt')); b.onclick = () => { if (m === 'hud') K.tamNghi(); mo(); }; $(m).prepend(b); }
/* nút quay lại: ở bảng chọn màn, trong màn chơi, lúc tạm nghỉ và trong Tiệm ao đều về thẳng màn hình chọn hai kiểu chơi */
for (const m of ['dsMan', 'hud', 'tDau', 'phu']) { const b = document.createElement('button'); b.className = 'nutVe'; b.textContent = '‹'; b.setAttribute('aria-label', Dich('Về màn hình chọn kiểu chơi')); b.onclick = () => { Am.mo(); Am.keu('nhat'); K.veNha(); }; const c = $(m).querySelector('.nutCai'); if (c) c.after(b); else $(m).prepend(b); }
$('kDong').onclick = () => { Am.keu('nhat'); dong(); }; $('caiDat').onclick = e => { if (e.target === $('caiDat')) { if (coNv && !$('kChon').hidden) dongNv(0); else dong(); } };
$('kDoi').onclick = () => K.hoiTen(hien);
$('kTieng').onclick = () => { Am.doi(); K.tiengNut(); hien(); }; if ($('kCho')) $('kCho').onclick = () => { Am.doiCho(); hien(); };
if ($('kPin')) $('kPin').onclick = () => { Am.keu('nhat'); K.tietPin = !K.tietPin; hien(); };
$('kMa').onclick = () => { dong(); Nuoi.moLuu(); };
for (const b of document.querySelectorAll('[data-tieng]')) b.onclick = () => { if (b.dataset.tieng === Dich.ma) return; Nuoi.luuLai(); K.luu.ghi('ngonNgu', b.dataset.tieng); location.reload(); };
/* xoá là mất hẳn nên hỏi lại, ghi rõ mất gì, và nút xoá chờ 3 giây mới bấm được để khỏi lỡ tay */
let tuDau = false;                                       // hỏi từ nút Chơi lại ở màn hình đầu thì Giữ lại là đóng bảng, không mở Cài đặt
function hoiXoa(dau) {
  tuDau = dau; $('caiDat').hidden = false; Am.keu('nhat'); $('kBang').hidden = true; if (coNv) $('kChon').hidden = true; $('kChac').hidden = false; $('kMat').textContent = Dich`${K.aoCo.length} ao, ${Nuoi.soCa()} con cá, ${K.VND(K.vi)} và các màn đã mở sẽ mất hết, không lấy lại được.`;
  let con = 3; const b = $('kDung'), ve = () => { b.disabled = con > 0; b.textContent = Dich('Xoá hết') + (con > 0 ? ` (${con})` : ''); }; ve(); clearInterval(dem); dem = setInterval(() => { con--; ve(); if (con <= 0) clearInterval(dem); }, 1000);
}
$('kXoa').onclick = () => hoiXoa(false); $('nLai').onclick = () => { Am.mo(); hoiXoa(true); };
$('kGiu').onclick = () => tuDau ? dong() : mo(); $('kDung').onclick = () => Nuoi.choiLai();
window.CaiDat = { mo, hoiNv, nv };
})();
