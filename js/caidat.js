/* Ao Nhà - bảng Cài đặt: tên ao, ngôn ngữ, tiếng, đổi máy, chơi lại từ đầu. Game vẫn tự lưu, bảng này không có nút lưu. */
(function () {
'use strict';
if (!document.querySelector('link[href*=giaodien]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'js/giaodien.css'; document.head.append(l); }   // máy còn giữ trang cũ trong vài phút sau khi cập nhật
const K = window.Choi, $ = i => document.getElementById(i); let dem = 0;
function hien() { $('kTen').textContent = K.ten || Dich('Chưa đặt tên'); $('kTieng').textContent = Am.on ? Dich('Đang bật') : Dich('Đang tắt'); $('kTieng').classList.toggle('co', Am.on); if ($('kPin')) { $('kPin').textContent = K.tietPin ? Dich('Đang bật') : Dich('Đang tắt'); $('kPin').classList.toggle('co', K.tietPin); } for (const b of document.querySelectorAll('[data-tieng]')) b.classList.toggle('co', b.dataset.tieng === Dich.ma); }
function dong() { clearInterval(dem); $('caiDat').hidden = true; }
function mo() { Am.keu('nhat'); hien(); $('kBang').hidden = false; $('kChac').hidden = true; $('caiDat').hidden = false; }
/* nút bánh răng luôn ở bên trái, màn nào cũng có; đang chơi thì tạm nghỉ trước */
for (const m of ['mo', 'dsMan', 'chon', 'hud', 'nuoi', 'tDau', 'phu']) { const b = document.createElement('button'); b.className = 'nutCai'; b.setAttribute('aria-label', Dich('Cài đặt')); b.onclick = () => { if (m === 'hud') K.tamNghi(); mo(); }; $(m).prepend(b); }
/* nút quay lại: ở bảng chọn màn, trong màn chơi, lúc tạm nghỉ và trong Tiệm ao đều về thẳng màn hình chọn hai kiểu chơi */
for (const m of ['dsMan', 'hud', 'tDau', 'phu']) { const b = document.createElement('button'); b.className = 'nutVe'; b.textContent = '‹'; b.setAttribute('aria-label', Dich('Về màn hình chọn kiểu chơi')); b.onclick = () => { Am.mo(); Am.keu('nhat'); K.veNha(); }; const c = $(m).querySelector('.nutCai'); if (c) c.after(b); else $(m).prepend(b); }
$('kDong').onclick = () => { Am.keu('nhat'); dong(); }; $('caiDat').onclick = e => { if (e.target === $('caiDat')) dong(); };
$('kDoi').onclick = () => K.hoiTen(hien);
$('kTieng').onclick = () => { Am.doi(); K.tiengNut(); hien(); };
if ($('kPin')) $('kPin').onclick = () => { Am.keu('nhat'); K.tietPin = !K.tietPin; hien(); };
$('kMa').onclick = () => { dong(); Nuoi.moLuu(); };
for (const b of document.querySelectorAll('[data-tieng]')) b.onclick = () => { if (b.dataset.tieng === Dich.ma) return; Nuoi.luuLai(); K.luu.ghi('ngonNgu', b.dataset.tieng); location.reload(); };
/* xoá là mất hẳn nên hỏi lại, ghi rõ mất gì, và nút xoá chờ 3 giây mới bấm được để khỏi lỡ tay */
let tuDau = false;                                       // hỏi từ nút Chơi lại ở màn hình đầu thì Giữ lại là đóng bảng, không mở Cài đặt
function hoiXoa(dau) {
  tuDau = dau; $('caiDat').hidden = false; Am.keu('nhat'); $('kBang').hidden = true; $('kChac').hidden = false; $('kMat').textContent = Dich`${K.aoCo.length} ao, ${Nuoi.soCa()} con cá, ${K.VND(K.vi)} và các màn đã mở sẽ mất hết, không lấy lại được.`;
  let con = 3; const b = $('kDung'), ve = () => { b.disabled = con > 0; b.textContent = Dich('Xoá hết') + (con > 0 ? ` (${con})` : ''); }; ve(); clearInterval(dem); dem = setInterval(() => { con--; ve(); if (con <= 0) clearInterval(dem); }, 1000);
}
$('kXoa').onclick = () => hoiXoa(false); $('nLai').onclick = () => { Am.mo(); hoiXoa(true); };
$('kGiu').onclick = () => tuDau ? dong() : mo(); $('kDung').onclick = () => Nuoi.choiLai();
window.CaiDat = { mo };
})();
