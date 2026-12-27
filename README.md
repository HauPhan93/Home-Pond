# Ao Nhà

Game nuôi cá trong ao quê Việt Nam, chạy trên trình duyệt iPad, điện thoại và máy tính. Đây là bản chơi thử.

## Cách chơi
- Chạm xuống nước để thả thức ăn. Cá bột lớn thành cá giống rồi cá lớn.
- Trước mỗi màn, chọn 3 trong 8 đồng đội (không tốn tiền).
- Màn 1 dài 20 phút, mỗi màn sau thêm 3 phút. Màn nào cũng có 5 lượt quái, lượt cuối có Trê Cụ. Màn sau mỗi lượt đông quái hơn và trộn nhiều loại, cùng nhảy vào ao.
- Mỗi loài cá ra một loại tiền, cá càng đắt tiền càng quý:

| Cá | Giá mua | Ra tiền |
|---|---|---|
| Cá vàng | 50 | xu đồng 8 (đẻ trứng ở cuống sen) |
| Cá rô phi | 90 | xu bạc 15 |
| Cá chép đỏ | 160 | xu vàng 24 |
| Cá mè | 260 | ngọc trắng 55 |
| Cá chép | 380 | ngọc xanh 75 |
| Cá trắm | 520 | ngọc đỏ 100 |
| Cá bống tượng | 800 | kim cương 300 |

- Cá đói thì hiện số đếm ngược: cá bột 15 giây, cá giống 20 giây, cá lớn 25 giây. Hết giờ mà chưa ăn thì cá chết, ăn kịp một miếng là sống.
- Cá bống tượng lúc nhỏ ăn cám, lớn lên chỉ ăn cá bột và cá giống. Mỗi con cá ăn được đổi ra một viên kim cương.
- Súng nước có 5 bậc: sức bắn 1, 2, 3,5, 6, 10. Từ bậc 3 tia nước bắn lan sang quái đứng gần. Quái lượt sau trâu hơn, nhanh hơn và bắt được nhiều cá hơn.
- Thức ăn thừa thối làm nước đục. Chạm vào cống để thay nước.
- Khách háu ăn tới thì chạm liên tục vào nó để phun nước, cứu cá trong 8 giây.
- Đuổi được quái thì quái rơi quà là xu và ngọc. Lượt sau và màn sau thì quà lớn hơn (`QUA` trong `js/luat.js`).
- Chạm vào trứng để giục nở. Chạm gần tiền thì luôn nhặt tiền trước.
- Quái sắp tới thì hiện bảng dấu chấm than và màn hình giật, không cho biết là quái nào. Máy đặt chế độ giảm chuyển động thì không giật.
- Lần đầu chơi, game hỏi tên để đổi thành "Ao nhà của ...". Tên chỉ lưu trên máy của người chơi.
- Nước đục (dưới 70) làm cá mau đói hơn, tối đa 1,6 lần, và ra tiền chậm hơn, tối đa còn một nửa. Cống thay nước miễn phí nhưng phải chờ; chổi quét dùng ngay, 15 xu một nhát.
- Game tự lưu ván đang chơi mỗi 5 giây và khi rời trang, chỉ trên máy của người chơi. Mở lại thì được chơi tiếp.
- Qua màn khi giữ ao đủ giờ và đuổi hết 5 lượt quái. Thêm một sao nếu có 8 cá lớn, thêm một sao nữa nếu đủ 7 loài cá lớn. Thua khi ao không còn con cá nào.

## Mã nguồn
| File | Việc |
|---|---|
| `js/luat.js` | Luật chơi, giá, độ khó |
| `js/ve.js` | Vẽ ao, uốn thân cá, hiệu ứng |
| `js/am.js` | Nhạc và tiếng động tạo bằng code |
| `js/choi.js` | Tay chạm, giao diện, lời nhắc |
| `thu/may_choi.js` | Máy tự chơi để chỉnh độ khó: `node thu/may_choi.js 40` |

Phông chữ Baloo 2 dùng theo giấy phép SIL OFL 1.1 (`font/OFL.txt`).
