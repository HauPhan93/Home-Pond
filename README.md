# Ao Nhà

Game nuôi cá trong ao quê Việt Nam, chạy trên trình duyệt iPad, điện thoại và máy tính. Đây là bản chơi thử của ao đầu tiên.

## Cách chơi
- Chạm xuống nước để thả thức ăn. Cá bột lớn thành cá giống rồi cá lớn.
- Cá vàng lớn đẻ trứng vàng lên cuống sen. Trứng nở ra xu, nước càng trong xu càng quý.
- Cá đói thì hiện số đếm ngược: cá bột 15 giây, cá giống 20 giây, cá lớn 25 giây. Hết giờ mà chưa ăn thì cá chết, ăn kịp một miếng là sống.
- Cá bống tượng lúc nhỏ ăn cám, lớn lên chỉ ăn cá bột và cá giống. Mỗi con cá ăn được đổi ra một viên kim cương.
- Giá tiền: xu đồng 8, xu bạc 15, xu vàng 24, ngọc trắng 55, ngọc xanh 75, ngọc đỏ 100, kim cương 300.
- Thức ăn thừa thối làm nước đục. Chạm vào cống để thay nước.
- Khách háu ăn tới thì chạm liên tục vào nó để phun nước, cứu cá trong 8 giây.
- Đuổi được khách thì khách rơi quà là xu và ngọc. Ghé càng muộn, màn càng cao thì quà càng lớn (`QUA` và `g.man` trong `js/luat.js`).
- Chạm vào trứng để giục nở. Chạm gần tiền thì luôn nhặt tiền trước.
- Thắng khi có 8 cá lớn, đủ chép, mè, trắm, rồi tiễn được Trê Cụ ra cống.

## Mã nguồn
| File | Việc |
|---|---|
| `js/luat.js` | Luật chơi, giá, độ khó |
| `js/ve.js` | Vẽ ao, uốn thân cá, hiệu ứng |
| `js/am.js` | Nhạc và tiếng động tạo bằng code |
| `js/choi.js` | Tay chạm, giao diện, lời nhắc |
| `thu/may_choi.js` | Máy tự chơi để chỉnh độ khó: `node thu/may_choi.js 40` |

Phông chữ Baloo 2 dùng theo giấy phép SIL OFL 1.1 (`font/OFL.txt`).
