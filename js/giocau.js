/* Giờ câu cá chung. Trước giờ mở 5 phút, nút vào hồ câu hiện ở góc trên bên phải của các màn có tiệm; hết giờ thì tự mất.
   Đúng giờ mở thì mọi màn đều hiện thông báo một lần, kể cả lúc đang chơi; không dừng ván, một lát thì tự ẩn */
(function () {
'use strict';
const $ = i => document.getElementById(i), khung = $('khung'), HIEN = 15e3, nut = [];
/* đi câu: cất ao trước; ván đang chơi dở thì choi.js tự lưu lúc rời trang */
function vao() { Am.keu('nhat'); if (window.Nuoi && Nuoi.mo) Nuoi.luuLai(); location.href = 'cau/index.html'; }
for (const m of ['mo', 'dsMan', 'chon', 'nuoi', 'tiem']) { const b = document.createElement('button'); b.className = 'nutCau'; b.hidden = true; b.innerHTML = '<img src="cau/hinh/phao.webp" alt=""><span><b></b><small></small></span>'; b.onclick = vao; $(m === 'nuoi' ? 'rAo' : m).prepend(b); nut.push(b); }
const bao = document.createElement('div'); bao.id = 'baoCau'; bao.hidden = true; bao.setAttribute('role', 'alert'); bao.innerHTML = `<img src="cau/hinh/phao.webp" alt=""><b>${Dich('Tới giờ câu cá rồi!')}</b><button class="vao">${Dich('Vào câu')}</button><button class="dong" aria-label="${Dich('Đóng')}">×</button>`; khung.append(bao);
let hen = 0; const an = () => { clearTimeout(hen); bao.hidden = true; khung.classList.remove('coBao'); }; bao.querySelector('.vao').onclick = vao; bao.querySelector('.dong').onclick = () => { Am.keu('nhat'); an(); };
/* mỗi tối báo một lần; đi câu về hay tải lại trang thì không báo nữa */
let daBao = Choi.luu.doc('baoCau', ''); const ngay = () => String(Math.floor((Date.now() / 6e4 + 420) / 1440));
function xem() {
  const { tt, con } = CaHo.gio(), g = `${con / 60 | 0}:${String(con % 60).padStart(2, '0')}`; khung.classList.toggle('gioCau', !!tt);
  for (const b of nut) { b.hidden = !tt; if (!tt) continue; b.classList.toggle('mo', tt === 'mo'); b.querySelector('b').textContent = tt === 'mo' ? Dich('Vào câu') : Dich('Câu cá'); b.querySelector('small').textContent = tt === 'mo' ? Dich('Đang mở') : g; }
  if (tt !== 'mo') return an(); if (daBao === ngay() || document.hidden || $('nChoi').disabled) return; daBao = ngay(); Choi.luu.ghi('baoCau', daBao); bao.hidden = false; khung.classList.add('coBao'); Am.keu('lon'); hen = setTimeout(an, HIEN);
}
xem(); setInterval(xem, 1000); document.addEventListener('visibilitychange', xem);
})();
