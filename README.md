# Ao Nhà

Game nuôi cá trong ao quê Việt Nam, chạy trên trình duyệt iPad, điện thoại và máy tính. Đây là bản chơi thử.

## Cách chơi
- Chạm xuống nước để thả thức ăn. Cá bột lớn thành cá giống rồi cá lớn.
- Có 20 màn, mỗi màn một nét chơi riêng (mưa, đêm, nước xiết, cống kẹt, nhiệm vụ nuôi cá...), khai báo trong `MAN` ở `js/luat.js`. Màn 1 tới 5 dài 8 phút, từ màn 6 mỗi màn thêm 1,5 phút (`DAI`, `THEM`). Màn thường có 3 lượt quái, lượt cuối có Trê Cụ; màn có rô-bốt có 5 lượt (`LUOT`). Quái tới càng trễ thì càng khoẻ (`bac`), màn sau đông hơn.
- Ngày 3 phút rồi đêm 3 phút; nắng 2 phút rồi mưa 2 phút. Nắng ban ngày làm cá đói nhanh gấp 1,25; mưa thì có thể có quái lạc vào ao. Mặt nước là một hàng cột nước nối nhau (`dapNuoc`, `nuoc` trong `js/ve.js`): giọt mưa hay cá rơi xuống đâu thì gợn sóng ở đó.
- Màn 4, 8, 12, 16, 20 có trùm rô-bốt trộm cá (hình `hinh/R01.webp`). Nó gom 3 con cá rồi bay lên, bắn đủ mạnh lúc đó thì nó làm rơi hết cá.
- Chấm sao: mỗi điều kiện đạt lúc hết màn được một sao, qua màn thì ít nhất một sao. Ba điều kiện là số quái đuổi được, số tiền còn lại, số ký cá trong ao. Mức của từng màn nằm trong `SAO` ở `js/luat.js`, cân nặng từng loài ở `CAN`.
- Trước khi vào màn có bảng ghi điều kiện qua màn và điều kiện lấy sao. Trong lúc chơi, danh sách nhỏ bên trái tự tick khi đủ và tự bỏ tick khi tụt xuống.
- Ao nuôi tối đa 38 con (màn Ao nhỏ 13 con). Đông hơn 22 con (`DONG`) thì mỗi con ra tiền chậm lại.
- Ban đêm, kể cả đêm mưa, có đèn bão ở đầu nhà rọi xuống ao và ánh trăng chiếu thành vệt trong nước.
- Cá thấy quái thì tìm hướng trống mà né, nhưng luôn bơi chậm hơn quái rượt (`NE`, `duongNe`).
- Quái rượt cá thì khựng lại lấy đà, lao tới rồi mới ngậm được (`VO` trong `js/luat.js`).
- Quái thường có 9 loại: cá lóc, cá lau kiếng, Bông Gòn, Bạch Tuộc Chum, Tí Tách, Cua Đá, cá mặt trăng, Răng Sún, cá mõm dài. Mỗi ván bốc từ một túi trộn đều (`xepDot`) nên không lặp hoài một con. Màn sau thêm quái dần (`TANG`), nhiều nhất 5 con một lượt, tính cả trùm (`NHIEU`).
- Quái phải chạm nước thì súng mới bắn trúng.
- Trước mỗi màn, chọn 3 trong 13 đồng đội, chia bốn chủng, không tốn tiền:

| Chủng | Đồng đội |
|---|---|
| Tấn công | Cá cờ đâm quái, Ba ba húc quái nhả cá, Tôm càng xanh phân thân đánh quái (rảnh thì thả thức ăn), Cua đồng nhảy lên cạp quái (rảnh thì gắp thức ăn thừa), Lươn chích điện cho quái đứng im 2,5 giây, đàn 6 con Cá lìm kìm chia nhau đâm nhiều quái |
| Nhặt tiền | Vịt cỏ vớt tiền trên mặt nước, Ếch cốm thè lưỡi bắt tiền dưới nước |
| Chăm ao | Trai sông lọc nước, Chuồn chuồn thả thức ăn cho cá đói |
| Sinh lộc | Cá vàng Mẹ đẻ cá con, Ốc bươu đen đẻ hộp quà, Dộp nhả tiền ngẫu nhiên |

- Cả ao ăn chung một món, nâng dần năm bậc: Thức ăn cá, Sơ ri, Rau cải, Sa-bô-chê, Hủ tăng trọng (`AN` trong `js/luat.js`). Riêng cá bống tượng lớn chỉ ăn cá con.
- Hai lọ thuốc hỗ trợ (`THUOC`): Thuốc no lâu (90 giây, cá lâu đói gấp đôi) và Thuốc mau ra tiền (60 giây, ra tiền nhanh gấp rưỡi). Ao đông cá thì tốn nhiều thuốc hơn.
- Cá vàng nuôi đủ 5 phút (`HOA_RONG`) và đã lớn thì hoá thành cá chép hoá rồng (`hinh/C09_lon.webp`), nhả xu vàng.

- Mỗi loài cá ra một loại tiền, cá càng đắt tiền càng quý:

| Cá | Giá mua | Ra tiền |
|---|---|---|
| Cá vàng | 50 | xu đồng 8 (đẻ trứng ở cuống sen) |
| Cá rô phi | 90 | xu bạc 15 |
| Cá chép đỏ | 160 | xu vàng 24 |
| Cá mè | 260 | ngọc trắng 55 |
| Cá chép | 380 | ngọc xanh 75 |
| Cá trắm | 520 | ngọc đỏ 100 |
| Cá bống tượng | 800 | vàng thỏi 300 |

- Cá đói thì hiện số đếm ngược: cá bột 15 giây, cá giống 20 giây, cá lớn 25 giây. Hết giờ mà chưa ăn thì cá chết, ăn kịp một miếng là sống.
- Cá bống tượng lúc nhỏ ăn như cá khác, lớn lên chỉ ăn cá bột và cá giống. Mỗi con cá ăn được đổi ra một thỏi vàng.
- Súng nước có 5 bậc: sức bắn 1, 2, 3,5, 6, 10; giá nâng 750, 1750, 3750, 7000 xu. Từ bậc 3 tia nước bắn lan sang quái đứng gần. Quái lượt sau trâu hơn, nhanh hơn và bắt được nhiều cá hơn.
- Thức ăn thừa thối làm nước đục. Chạm vào cống để thay nước.
- Khách háu ăn tới thì chạm liên tục vào nó để phun nước, cứu cá trong 8 giây.
- Đuổi được quái thì quái rơi quà là xu và ngọc. Lượt sau và màn sau thì quà lớn hơn (`QUA` trong `js/luat.js`).
- Chạm vào trứng để giục nở. Chạm gần tiền thì luôn nhặt tiền trước.
- Quái sắp tới thì hiện bảng dấu chấm than và màn hình giật, không cho biết là quái nào. Máy đặt chế độ giảm chuyển động thì không giật.
- Lần đầu chơi, game hỏi tên để đổi thành "Ao nhà của ...". Tên chỉ lưu trên máy của người chơi.
- Nước đục (dưới 70) làm cá mau đói hơn, tối đa 1,6 lần, và ra tiền chậm hơn, tối đa còn một nửa. Cống thay nước miễn phí nhưng phải chờ; chổi quét dùng ngay, 100 xu một nhát.
- Game tự lưu ván đang chơi mỗi 5 giây và khi rời trang, chỉ trên máy của người chơi. Mở lại thì được chơi tiếp.
- Qua màn khi giữ ao đủ giờ, đuổi hết 5 lượt quái và xong nhiệm vụ của màn (nếu có; hết giờ vẫn được làm tiếp). Thua khi ao không còn con cá nào.

## Mã nguồn
| File | Việc |
|---|---|
| `js/luat.js` | Luật chơi, giá, độ khó |
| `js/ca3d.js` | Thổi phồng hình cá thành khối, quay đầu, vẫy đuôi (WebGL) |
| `js/khop.js` | Khớp chân, càng, tay máy, hàm và cách xoay người của quái và đồng đội |
| `js/ve.js` | Vẽ ao, dáng bơi, chiều sâu, hiệu ứng |
| `js/am.js` | Nhạc và tiếng động tạo bằng code |
| `js/choi.js` | Tay chạm, giao diện, lời nhắc |
| `thu/may_choi.js` | Máy tự chơi để chỉnh độ khó: `node thu/may_choi.js 40` |

Phông chữ Baloo 2 dùng theo giấy phép SIL OFL 1.1 (`font/OFL.txt`).
