/* Sáu loài cá hiếm chỉ có ở buổi câu cá chung (thư mục cau). Dùng chung cho bộ sưu tập và màn câu.
   Đã kéo được con nào thì ghi vào caHo = { loài: số lần }. Hình: cau/hinh/<loài>.webp */
(function () {
'use strict';
const CON = {
  tra_dau: { ten: 'Cá tra dầu', chuyen: 'Dài tới gần 3 mét, nặng gần 300 ký. Cá hiền, lớn lên không có răng, chỉ ăn rong.' },
  ho: { ten: 'Cá hô', chuyen: 'Loài cá chép lớn nhất thế giới, có con dài gần 3 mét. Cá thích ăn rong và trái cây rụng xuống sông.' },
  duoi: { ten: 'Cá đuối nước ngọt', chuyen: 'Thân dẹt tròn như cái nia, đuôi dài như sợi roi. Con lớn nhất từng gặp ở sông Mê Kông nặng 300 ký.' },
  vo_co: { ten: 'Cá vồ cờ', chuyen: 'Có vây lưng dài như lá cờ, sống ở sông Mê Kông. Ngoài tự nhiên còn rất ít.' },
  su_vang: { ten: 'Cá sủ vàng', chuyen: 'Vảy vàng óng, sống ở cửa sông miền Bắc và miền Tây. Giờ hiếm lắm mới gặp.' },
  anh_vu: { ten: 'Cá anh vũ', chuyen: 'Môi dày để gặm rong trên đá, sống ở sông Lô, sông Gâm. Ngày xưa là cá tiến vua.' },
};
const LOAI = Object.keys(CON), sach = o => { const r = {}; if (o && typeof o === 'object') for (const l of LOAI) if (Object.hasOwn(o, l) && Number.isFinite(o[l]) && o[l] >= 1) r[l] = Math.min(99999, Math.floor(o[l])); return r; };
let co = {}; try { co = sach(JSON.parse(localStorage.getItem('aonha.caHo'))); } catch (e) {}
/* giờ câu: tt là 'sap' (từ 20:15), 'mo' (từ 20:20), hay rỗng; con: còn mấy giây nữa thì đổi. Nửa phút cuối không nhận người vào nữa.
   Hồ mở từ 20:20 tới 20:35 giờ Việt Nam, khớp với lichMo trong cau/js/luatcau.js */
const gio = (ms = Date.now()) => { const p = (ms / 6e4 + 420) % 1440, den = p < 1220 ? 1220 : 1234.5, tt = p >= 1215 && p < 1220 ? 'sap' : p >= 1220 && p < 1234.5 ? 'mo' : ''; return { tt, con: tt ? Math.ceil((den - p) * 60) : 0 }; };
window.CaHo = { CON, LOAI, co, sach, gio, anh: l => `cau/hinh/${l}.webp` };
})();
