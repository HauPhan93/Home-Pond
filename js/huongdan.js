/* Ao Nhà - bảng Hướng dẫn: nút ? góc phải trên, hai trang (chơi màn, ao nhà mình), mỗi trang sáu ô có hình. */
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
/* dấu ? là thân tre uốn cong, có mắt tre và chiếc lá, viền nâu cùng nét với bánh răng */
const NET = 'd="M6.600 8.300C6.600 4.700 9 2.900 12.100 2.900c3.200 0 5.500 1.900 5.500 4.700 0 2.400-1.500 3.500-3.200 4.700-1.500 1.100-2.200 1.900-2.200 3.900"', TRE = `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path ${NET} stroke="#4a2a12" stroke-width="6.200"/><path ${NET} stroke="#c9822b" stroke-width="4"/><path d="M7.200 6.600C8 4.400 9.900 3.300 12.100 3.300c1.700 0 3 .5 3.900 1.400" stroke="#f7cf78" stroke-width="1"/><path d="M10.700 1.500l.5 3M15.800 9.200l2.600 1.400M10.700 14.100l3 .5" stroke="#7a4413" stroke-width=".9"/></g><path d="M17.300 4.900c.6-2.600 2.800-4 5.900-3.800-.2 3-2.200 5-5.900 3.800z" fill="#6aa83a" stroke="#4a2a12" stroke-width="1" stroke-linejoin="round"/><circle cx="12.200" cy="20.900" r="2.300" fill="#c9822b" stroke="#4a2a12" stroke-width="1.100"/><path d="M11.100 20.300c.3-.6.800-.8 1.400-.8" fill="none" stroke="#f7cf78" stroke-width=".8" stroke-linecap="round"/></svg>`;
/* đang chơi thì tạm nghỉ trước, giống nút Cài đặt */
for (const m of ['mo', 'dsMan', 'chon', 'hud', 'nuoi']) { const b = document.createElement('button'); b.className = 'nutHoi'; b.innerHTML = TRE; b.setAttribute('aria-label', Dich('Hướng dẫn')); b.onclick = () => { if (m === 'hud') K.tamNghi(); mo(m === 'nuoi' ? 'nuoi' : 'man'); }; $(m === 'nuoi' ? 'rAo' : m).prepend(b); }
window.HuongDan = { mo };
})();
