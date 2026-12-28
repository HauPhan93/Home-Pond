/* Ao Nhà - bảng Hướng dẫn: nút ? góc phải trên (hình móc câu), hai trang (chơi màn, ao nhà mình), mỗi trang sáu ô có hình. */
(function () {
'use strict';
const K = window.Choi, $ = i => document.getElementById(i);
const TRANG = {
  man: [
    ['C00_lon', Dich('Mua cá'), Dich('Chạm thẻ cá ở trên cùng để mua bằng xu.')],
    ['f01', Dich('Cho ăn'), Dich('Chạm xuống nước để thả thức ăn. Cá đói lâu sẽ chết.')],
    ['f09', Dich('Nhặt xu'), Dich('Cá no nhả xu. Chạm vào bọt xu trước khi bọt vỡ.')],
    ['Q01', Dich('Đuổi quái'), Dich('Quái vào ao thì chạm liên tục vào nó để phun nước.')],
    ['f15', Dich('Giữ nước trong'), Dich('Nước đục thì lấy chổi quét, hoặc chạm cống để thay nước.')],
    ['★', Dich('Qua màn'), Dich('Qua hết lượt quái và hết giờ. Đủ việc bên trái thì được sao.')],
  ],
  nuoi: [
    ['C00_giong', Dich('Mua cá'), Dich('Chạm con cá, bấm − + để chọn số lượng.')],
    ['f01', Dich('Cho ăn'), Dich('Một lần no 12 giờ cho mọi ao. Tắt game cá vẫn lớn.')],
    ['f15', Dich('Quét ao'), Dich('Miễn phí. Ao càng sạch cá càng lớn nhanh, tới 10%.')],
    ['C10_lon', Dich('Bán cá'), Dich('Lớn 70% là bán được, đủ ký thì nhiều tiền hơn. Chạm vào cá, hoặc bấm Xem cá.')],
    ['f08', Dich('Giá cá'), Dich('Giá đổi mỗi ngày. Thấy ▲ là đang được giá.')],
    ['C02_quy', Dich('Cá hiếm'), Dich('10 con có 1 con, lớn một phần ba mới lộ ra. Bán được nhiều tiền hơn.')],
  ],
};
function ve(trang) {
  for (const b of $('gDau').querySelectorAll('button')) b.classList.toggle('co', b.dataset.trang === trang); const h = $('gDs'); h.textContent = '';
  for (const [hinh, ten, chu] of TRANG[trang]) { const o = document.createElement('div'); o.innerHTML = (hinh === '★' ? '<i>★</i>' : `<img src="${Ve.hinh(hinh)}" alt="">`) + '<p><b></b><span></span></p>'; o.querySelector('b').textContent = ten; o.querySelector('span').textContent = chu; h.append(o); }
}
function mo(trang) { Am.keu('nhat'); ve(trang); $('huongDan').hidden = false; }
const dong = () => { $('huongDan').hidden = true; };
$('gDong').onclick = () => { Am.keu('nhat'); dong(); }; $('huongDan').onclick = e => { if (e.target === $('huongDan')) dong(); };
for (const b of $('gDau').querySelectorAll('button')) b.onclick = () => { Am.keu('nhat'); ve(b.dataset.trang); };
/* đang chơi thì tạm nghỉ trước, giống nút Cài đặt */
for (const m of ['mo', 'dsMan', 'chon', 'hud', 'nuoi', 'phu']) { const b = document.createElement('button'); b.className = 'nutHoi'; b.setAttribute('aria-label', Dich('Hướng dẫn')); b.onclick = () => { if (m === 'hud') K.tamNghi(); mo(m === 'nuoi' ? 'nuoi' : 'man'); }; $(m === 'nuoi' ? 'rAo' : m).prepend(b); }
window.HuongDan = { mo };
})();
