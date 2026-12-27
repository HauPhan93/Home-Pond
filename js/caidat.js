/* Ao Nhà - bảng Cài đặt: tên ao, ngôn ngữ, tiếng, đổi máy, chơi lại từ đầu. Game vẫn tự lưu, bảng này không có nút lưu. */
(function () {
'use strict';
const K = window.Choi, $ = i => document.getElementById(i); let dem = 0;
function hien() { $('kTen').textContent = K.ten || Dich('Chưa đặt tên'); $('kTieng').textContent = Am.on ? Dich('Đang bật') : Dich('Đang tắt'); $('kTieng').classList.toggle('co', Am.on); for (const b of document.querySelectorAll('[data-tieng]')) b.classList.toggle('co', b.dataset.tieng === Dich.ma); }
function dong() { clearInterval(dem); $('caiDat').hidden = true; }
function mo() { Am.keu('nhat'); hien(); $('kBang').hidden = false; $('kChac').hidden = true; $('caiDat').hidden = false; }
$('nCai').onclick = mo; $('kDong').onclick = () => { Am.keu('nhat'); dong(); }; $('caiDat').onclick = e => { if (e.target === $('caiDat')) dong(); };
$('kDoi').onclick = () => K.hoiTen(hien);
$('kTieng').onclick = () => { Am.doi(); K.tiengNut(); hien(); };
$('kMa').onclick = () => { dong(); Nuoi.moLuu(); };
for (const b of document.querySelectorAll('[data-tieng]')) b.onclick = () => { if (b.dataset.tieng === Dich.ma) return; Nuoi.luuLai(); K.luu.ghi('ngonNgu', b.dataset.tieng); location.reload(); };
/* xoá là mất hẳn nên hỏi lại, ghi rõ mất gì, và nút xoá chờ 3 giây mới bấm được để khỏi lỡ tay */
$('kXoa').onclick = () => {
  Am.keu('nhat'); $('kBang').hidden = true; $('kChac').hidden = false; $('kMat').textContent = Dich`${K.aoCo.length} ao, ${Nuoi.soCa()} con cá, ${K.VND(K.vi)} và các màn đã mở sẽ mất hết, không lấy lại được.`;
  let con = 3; const b = $('kDung'), ve = () => { b.disabled = con > 0; b.textContent = Dich('Xoá hết') + (con > 0 ? ` (${con})` : ''); }; ve(); clearInterval(dem); dem = setInterval(() => { con--; ve(); if (con <= 0) clearInterval(dem); }, 1000);
};
$('kGiu').onclick = mo; $('kDung').onclick = () => Nuoi.choiLai();
window.CaiDat = { mo };
})();
