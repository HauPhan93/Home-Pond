# Ao Nhà

Game nuôi cá trong ao quê Việt Nam, chạy trên trình duyệt iPad, điện thoại và máy tính. Đây là bản chơi thử.

## Cách chơi
- Chạm xuống nước để thả thức ăn. Cá bột lớn thành cá giống rồi cá lớn.
- Có 20 màn, mỗi màn một nét chơi riêng (mưa, đêm, nước xiết, cống kẹt, nhiệm vụ nuôi cá...), khai báo trong `MAN` ở `js/luat.js`. Màn 1 tới 5 dài 8 phút, từ màn 6 mỗi màn thêm 1,5 phút (`DAI`, `THEM`), riêng màn 20 là 25 phút (`dai` trong `MAN`). Cá còn ít nên 2 phút đầu trên đồng hồ màn chạy nhanh 1,5 lần rồi về tốc độ thường (`NHANH`, `HET_NHANH` ở `js/choi.js`). Hàng thẻ cá hiện đủ các loài dùng trong màn: mua được thì sáng, chưa đủ cá lớn (`canMo`) hoặc thiếu xu thì xám. Màn thường có 3 lượt quái, lượt cuối có Trê Cụ; màn có rô-bốt có 5 lượt (`LUOT`). Quái tới càng trễ thì càng khoẻ (`bac`), màn sau đông hơn.
- Cuộc chiến cửa sông: 12 vòng (1-4: 8 phút, 5-8: 15 phút, 9-12: 18 phút) và Triều vô tận, luật ở `js/luatsong.js`, vẽ ở `js/vesong.js`. Mỗi vòng có đúng 1 lần **nước ròng** (đợt triều xuống cuối, 48 giây): nước rút, đê thấp xuống, quái bơi vào bơi ra nhanh hơn 20%. Hết nước ròng thì biển dâng tràn qua đê vào ao tới hết vòng (chỉ là cảnh). Ván lưu từ bản cũ giữ số phút cũ và không có nước ròng.
- Ngày 3 phút rồi đêm 3 phút; nắng 2 phút rồi mưa 2 phút. Nắng ban ngày làm cá đói nhanh gấp 1,25; mưa thì có thể có quái lạc vào ao. Mặt nước là một hàng cột nước nối nhau (`dapNuoc`, `nuoc` trong `js/ve.js`): giọt mưa hay cá rơi xuống đâu thì gợn sóng ở đó.
- Màn 4, 8, 12, 16, 20 có trùm rô-bốt trộm cá (hình `hinh/R01.webp`). Nó gom 3 con cá rồi bay lên, bắn đủ mạnh lúc đó thì nó làm rơi hết cá.
- Chấm sao: mỗi điều kiện đạt lúc hết màn được một sao, qua màn thì ít nhất một sao. Ba điều kiện là số quái đuổi được, số tiền còn lại, số ký cá trong ao. Mức của từng màn nằm trong `SAO` ở `js/luat.js` (ván đang chơi dở giữ mốc lúc bắt đầu ván, ván lưu từ trước 28/12/2026 dùng `SAO_CU`), cân nặng từng loài ở `CAN`.
- Từ màn 15 phải nuôi lớn đủ số loài cá khác nhau trước khi hết giờ (màn 15 tới 17 là 4 loài, màn 18 tới 20 là 5 loài, mỗi loài 1 con lớn), thiếu là thua (`nv` kiểu `du` trong `MAN`, `dungGio`). Việc riêng của màn 4, 8, 14 thì hết giờ vẫn được làm tiếp. Ván lưu từ bản trước giữ luật cũ.
- Số ký cần đạt bằng khoảng ba phần tư số ký mà máy chơi mức trung bình (`vua` trong `thu/may_choi.js`) nuôi được trong thời gian của màn.
- Qua màn thì ký cá dư (số ký trong ao trừ số ký màn đó cần) bán được 8.000đ một ký (`GIA_KY`, `kyDu`). Tiền đồng này để riêng với xu, dùng trong Tiệm ao.
- Tiệm ao: bản đồ dài có 10 ao, xếp từ bé tới to, kéo ngang (hoặc lăn chuột, bấm mũi tên) để xem tiếp. Mua cảnh ao mới, mua rồi đổi qua đổi lại thoải mái. Trong 20 màn, ao chỉ đổi hình và hoạt ảnh, không đổi luật chơi. Mỗi ao đã mua cũng là một ao nuôi riêng. Giá ở `AO` trong `js/luat.js`, chỗ đèn, trăng, bảng tên và phần chuyển động ở `CANH`, `veCanh` trong `js/ve.js`.

| Ao | Giá | Hoạt ảnh riêng |
|---|---|---|
| Ao Nhà | có sẵn | |
| Ao Đình | 1.000.000đ | rễ đa đung đưa, lá đa rơi |
| Ao Vùng Cao | 9.168.800đ | nước chảy máng tre, sương trôi |
| Đìa Miền Tây | 12.225.100đ | bông điên điển đung đưa, cánh hoa rơi |
| Ao Tây Nguyên | 16.300.100đ | thác đổ thẳng xuống ao, bọt cuộn dưới nước, sóng lan, cầu vồng |
| Đầm Phá | 21.733.500đ | cò bay, vó cá đung đưa |
| Ao Tháp Chăm | 28.978.000đ | hoa giấy rơi, chim bay, cát lấp lánh |
| Ao Hội Làng | 38.637.400đ | cờ hội phất, cánh sen trôi |
| Ao Phố Hội | 51.516.500đ | hoa đăng trôi, ban đêm đèn lồng và hoa đăng sáng rực |
| Ao Cung Đình Huế | 68.688.688đ | vua, quan văn, quan võ, lính hầu đi qua lại trên cầu đá, hoa sứ rơi |

- Mỗi ao có nhạc riêng theo vùng (`VUNG` trong `js/am.js`): giai điệu soạn mới, viết bằng dãy số, đàn tạo bằng code. Mở thẻ ao trong Tiệm thì nghe thử được.

- Trước khi vào màn có bảng ghi điều kiện qua màn và điều kiện lấy sao. Trong lúc chơi, danh sách nhỏ bên trái tự tick khi đủ và tự bỏ tick khi tụt xuống. Có nút thu lại, mở ra danh sách này, máy nhớ lựa chọn cho lần sau.
- Ao nuôi tối đa 38 con (màn Ao nhỏ 13 con). Đông hơn 22 con (`DONG`) thì mỗi con ra tiền chậm lại.
- Ban đêm, kể cả đêm mưa, có đèn bão ở đầu nhà rọi xuống ao và ánh trăng chiếu thành vệt trong nước.
- Cá thấy quái thì tìm hướng trống mà né, nhưng luôn bơi chậm hơn quái rượt (`NE`, `duongNe`).
- Quái rượt cá thì khựng lại lấy đà, lao tới rồi mới bắt được (`VO` trong `js/luat.js`).
- Quái không nuốt cá mà bắt cá: quái cá kẹp nách dưới vây, bạch tuộc quàng xúc tu, cua kẹp càng, Bông Gòn giấu trong bông, Tí Tách và rô-bốt nhốt trong bình kính (`OM`, `TAY` và `veMoi` trong `js/ve.js`).
- Quái thường có 9 loại: cá lóc, cá lau kiếng, Bông Gòn, Bạch Tuộc Chum, Tí Tách, Cua Đá, cá mặt trăng, Răng Sún, cá mõm dài. Mỗi ván bốc từ một túi trộn đều (`xepDot`) nên không lặp hoài một con. Màn sau thêm quái dần (`TANG`), nhiều nhất 5 con một lượt, tính cả trùm (`NHIEU`). Quái chia 5 cấp mạnh (`cap` trong `QUAI`): cấp 1 cá lóc, cá lau kiếng; cấp 2 Bông Gòn, Bạch Tuộc Chum; cấp 3 Răng Sún, cá mõm dài; cấp 4 Tí Tách, cá mặt trăng, Cua Đá; cấp 5 hai trùm Trê Cụ, rô-bốt. Máu cấp 1 tới 4 chỉnh ở bảng `CAP`: máu gốc cộng phần thêm theo màn (`themMau`: 2 máu mỗi 2 màn, từ màn 15 mỗi màn 4 máu) nhân với `tang` của cấp. Từ màn 15, trong màn cứ qua một lượt quái thì các lượt sau thêm 1 máu (`themLuot`). Từ màn 15, máu còn nhân thêm theo từng màn (`NANG_MAU`).
- Quái phải chạm nước thì súng mới bắn trúng.
- Trước mỗi màn, chọn 3 trong 13 đồng đội, chia bốn chủng, không tốn tiền:

| Chủng | Đồng đội |
|---|---|
| Tấn công | Cá cờ đâm quái, Ba ba húc quái nhả cá, Tôm càng xanh phân thân đánh quái (rảnh thì thả thức ăn), Cua đồng nhảy lên cạp quái (rảnh thì gắp thức ăn thừa), Lươn chích điện cho quái đứng im 2,5 giây rồi hồi sức 5 giây, đàn 6 con Cá lìm kìm chia nhau đâm nhiều quái |
| Nhặt tiền | Vịt cỏ vớt tiền trên mặt nước, Ếch cốm thè lưỡi bắt tiền dưới nước |
| Chăm ao | Trai sông lọc nước, Chuồn chuồn thả thức ăn cho cá đói |
| Sinh lộc | Cá vàng Mẹ đẻ cá con, Ốc bươu đen đẻ hộp quà, Dộp nhả tiền ngẫu nhiên |

- Cả ao ăn chung một món, nâng dần năm bậc: Thức ăn cá, Sơ ri, Rau cải, Sa-bô-chê, Hủ tăng trọng (`AN` trong `js/luat.js`). Riêng cá bống tượng lớn chỉ ăn cá con.
- Hai lọ thuốc hỗ trợ (`THUOC`): Thuốc no nê (90 giây, cá no lâu thêm 30%) và Thuốc tăng sản lượng (60 giây, ra tiền thêm 25%; cá trong ao lúc đó nặng thêm 10% ký, giữ tới hết màn, mỗi con một lần). Ao đông cá thì tốn nhiều thuốc hơn.
- Cá vàng nuôi đủ 5 phút (`HOA_RONG`) và đã lớn thì hoá thành cá chép rồng (`hinh/C09_lon.webp`), nhả xu vàng.

- Mỗi loài cá ra một loại tiền, cá càng đắt tiền càng quý. Cứ qua 3 màn lại có thêm một loài (`sau` trong `CA`), điều kiện qua màn không đổi.
- Mỗi màn bán cá vàng, cá bống tượng và 6 loài khác (`NHOM`, `chonNhom`), xào lại mỗi lần chơi. Loài màn đó cần và loài vừa mở thì chắc chắn có, và mỗi loại tiền có ít nhất một loài:

| Cá | Giá mua | Ra tiền |
|---|---|---|
| Cá vàng | 50 | xu đồng 9 (đẻ trứng ở cuống sen) |
| Cá rô phi | 90 | xu bạc 17 |
| Cá lia thia (từ màn 4) | 125 | xu bạc 17, nhanh hơn cá rô phi |
| Cá chép đỏ | 160 | xu vàng 28 |
| Cá sặc gấm (từ màn 7) | 210 | xu vàng 28, nhanh hơn cá chép đỏ |
| Cá mè | 260 | ngọc trắng 63 |
| Cá thát lát (từ màn 10) | 320 | ngọc trắng 63, nhanh hơn cá mè |
| Cá chép | 380 | ngọc xanh 86 |
| Cá măng rổ (từ màn 13) | 415 | ngọc xanh 86 |
| Cá tai tượng (từ màn 16) | 460 | ngọc xanh 86, nhanh hơn cá chép |
| Cá trắm | 520 | ngọc đỏ 115 |
| Cá hô (từ màn 19) | 650 | ngọc đỏ 115, nhanh hơn cá trắm |
| Cá bống tượng | 800 | vàng thỏi 300 |

- Trong màn, ăn no xong thì cá bột 29 giây báo đói, cá giống 38 giây, cá lớn 64 giây (nước trong, không nắng; trời nắng hoặc nước đục thì mau hơn).
- Từ cá bột tới cá lớn mất 90, 75, 60, 50, 40 giây theo năm bậc thức ăn (`lon` trong `AN`), tính từ miếng đầu tiên. Cá đang báo đói thì ngừng lớn.
- Cá đói thì hiện số đếm ngược: cá bột 15 giây, cá giống 20 giây, cá lớn 25 giây. Hết giờ mà chưa ăn thì cá chết, ăn kịp một miếng là sống.
- Cỡ hình cá lúc lớn trong màn: vẽ bằng 85% số `co` trong `CA`, riêng cá lia thia 80% (`coVe` trong `js/ve.js`). Tầm ăn và số ký vẫn theo số `co` gốc.
- Cá bống tượng lúc nhỏ ăn như cá khác, lớn lên chỉ ăn cá bột và cá giống. Con cá vàng cuối cùng chỉ được chừa lại khi ao chưa có cá lớn nào khác và cá bống tượng chưa báo đói. Mỗi con cá ăn được đổi ra một thỏi vàng.
- Súng nước có 5 bậc: sức bắn 1, 2, 3, 4, 5; giá nâng 350, 475, 600, 800 xu. Từ bậc 3 tia nước bắn lan sang quái đứng gần. Quái lượt sau trâu hơn, nhanh hơn và bắt được nhiều cá hơn.
- Thức ăn thừa thối làm nước đục. Chạm vào cống để thay nước.
- Khách háu ăn tới thì chạm liên tục vào nó để phun nước, cứu cá trong 8 giây.
- Đuổi không kịp thì tới lượt quái kế, hoặc hết giờ, quái tự bỏ đi và mỗi con ôm theo 2 con cá bất kỳ (`quaiRut`, `RUT`), nên màn luôn kết thúc đúng giờ. Từ màn 15, quái thường bơi hết giờ của nó (`o` trong `QUAI`) mà chưa bị đuổi thì cũng ôm 2 con cá đi (`omDi`). Màn có nhiệm vụ thì chờ xong nhiệm vụ.
- Đuổi được quái thì quái rơi quà là xu và ngọc. Lượt sau và màn sau thì quà lớn hơn (`QUA` trong `js/luat.js`).
- Chạm vào trứng để giục nở. Chạm gần tiền thì luôn nhặt tiền trước.
- Quái sắp tới thì hiện bảng dấu chấm than và màn hình giật, không cho biết là quái nào. Máy đặt chế độ giảm chuyển động thì không giật.
- Lần đầu chơi, game hỏi tên để đổi thành "Ao nhà của ...". Tên chỉ lưu trên máy của người chơi.
- Nước dơ vì đâu: mỗi con cá làm dơ một ít mỗi giây, ao đông hơn 10 con thì mỗi con thêm nữa làm dơ hơn 25% (`AO_DONG`; cá mè lớn thì lọc nước). Thức ăn chỉ tính là đồ thừa khi chìm qua 70% chiều sâu hồ (`THUA`): dơ từ từ, tổng cộng 5 điểm nếu để thiu hẳn, có con ăn mất giữa chừng thì thôi. Ván lưu từ bản trước giữ luật cũ (nằm đáy 9 giây mới trừ 5 điểm).
- Nước đục (dưới 70) làm cá mau đói hơn, tối đa 1,6 lần, và ra tiền chậm hơn, tối đa còn một nửa. Cống thay nước miễn phí nhưng phải chờ; chổi quét dùng ngay, 100 xu một nhát.
- Game tự lưu ván đang chơi mỗi 5 giây và khi rời trang, chỉ trên máy của người chơi. Mở lại thì được chơi tiếp.
- Qua màn khi giữ ao đủ giờ, qua hết các lượt quái và xong nhiệm vụ của màn (nếu có; hết giờ vẫn được làm tiếp). Thua khi ao không còn con cá nào.

## Ao nhà mình
Ao nuôi riêng, lâu dài, không liên quan tới 20 màn. Luật ở `js/luatnuoi.js`.

- Cá lớn theo giờ thật, tắt game vẫn lớn. Bấm Cho ăn một lần thì cá ở mọi ao no 12 giờ. Cá đói chỉ ngừng lớn, không chết. Không có quái.
- Mỗi ao nuôi 40 con. Mỗi ao có một loài hợp vùng, lớn nhanh gấp 1,2.
- Lần đầu vào được tặng 3 cá vàng con. Tiền bán cá dùng chung với tiền ở Tiệm ao.
- Lớn 70% là bán được, 100% là đủ ký. Số ký mỗi con hên xui quanh mức của loài, không quá 1,5 lần.
- Giá mỗi ký đổi lúc 0 giờ, trong khoảng 20% lên xuống; mỗi ngày có một loài đắt hàng, giá tăng 40%. Cùng ngày thì ai cũng thấy giá giống nhau.
- Cá hiếm 10%, lớn được một phần ba thì lộ ra: màu lạ 2,5%, vây đẹp 2%, đuôi to 2%, khổng lồ 1,5%, cá mẹ biết đẻ 1,2%, dạng quý của loài 0,8% (giá gấp 5).
- Mua cá: chạm vào cá rồi bấm − + để chọn số lượng (giữ tay thì chạy nhanh), không quá chỗ trống và số tiền đang có.
- Quét ao: miễn phí, quét một lần sạch mọi ao. Ao dơ dần trong 24 giờ (`DO`); sạch hẳn thì cá lớn nhanh thêm 10% (`SACH`), dơ thì lớn như thường.
- Đồng đội: mỗi ao chọn tối đa 6 bạn (`SO_BAN`) đi dạo cho đẹp, miễn phí, chưa giúp gì cho cá. Chạm vào thì bạn ấy nhúc nhích.
- Xem cá: bảng gom hết cá trong ao, con sắp bán được đứng trước, chạm vào ô là mở thẻ con đó. Nút Bán hết nằm trong bảng này; số trên nút Xem cá là số con đã đủ ký.
- Chạm cá để xem thẻ: Bán, Thả đi, dấu × để tắt. Thả đi thì hỏi lại một lần. Bán hoặc thả xong có vài giây để Hoàn tác. Bán hết chỉ bán cá đủ ký và chừa cá hiếm.
- Mọi thứ tự lưu trên máy của người chơi, không có nút lưu.

| Loài | Cá con | Lớn | Nặng | Giá mỗi ký | Ao hợp | Dạng quý |
|---|---|---|---|---|---|---|
| Cá vàng | 4.000đ | 1 ngày | 1 ký | 10.000đ | Ao Nhà | Mào hồng ngọc |
| Cá rô phi | 4.500đ | 1,5 ngày | 1,5 ký | 9.000đ |  | Vằn hoàng kim |
| Cá lia thia | 5.000đ | 1,5 ngày | 2 ký | 7.000đ |  | Đuôi trăng rằm |
| Cá mè | 6.500đ | 2 ngày | 4 ký | 5.000đ |  | Vảy cánh sen |
| Cá chép đỏ | 7.000đ | 2 ngày | 3 ký | 6.500đ | Ao Đình | Vây lửa |
| Cá sặc gấm | 7.500đ | 2,5 ngày | 3,5 ký | 7.000đ |  | Bảy sắc cầu vồng |
| Cá chép | 10.000đ | 3 ngày | 5 ký | 6.500đ | Ao Hội Làng | Vảy tiền vàng |
| Cá thát lát | 12.000đ | 2,5 ngày | 4,5 ký | 6.500đ |  | Đốm sao đêm |
| Cá măng rổ | 14.500đ | 4 ngày | 5,5 ký | 8.000đ |  | Da beo |
| Cá trắm | 15.000đ | 4,5 ngày | 8 ký | 6.500đ |  | Ngọc bích |
| Cá dìa | 15.000đ | 2,5 ngày | 1,5 ký | 22.000đ | Đầm Phá | Ngọc trai hồng |
| Cá hồi vân | 18.000đ | 3 ngày | 3 ký | 13.500đ | Ao Vùng Cao | Cực quang |
| Cá tai tượng | 20.000đ | 4,5 ngày | 6 ký | 9.000đ |  | Mây phát tài |
| Cá koi | 24.000đ | 4 ngày | 5 ký | 11.000đ | Ao Phố Hội | Mặt trời đỏ |
| Cá hô | 25.000đ | 5,5 ngày | 9 ký | 8.000đ | Đìa Miền Tây | Vảy bạch kim |
| Cá lăng đuôi đỏ | 26.000đ | 5 ngày | 8 ký | 8.500đ | Ao Tây Nguyên | Áo thổ cẩm |
| Cá anh vũ | 32.000đ | 5 ngày | 3,5 ký | 21.500đ | Ao Cung Đình Huế | Áo long bào |
| Cá chép rồng | 35.000đ | 5,5 ngày | 5 ký | 16.500đ |  | Rồng ngũ sắc |
| Cá chình bông | 38.000đ | 5,5 ngày | 4 ký | 22.000đ | Ao Tháp Chăm | Hoa mai vàng |
| Cá bống tượng | 42.000đ | 6 ngày | 6 ký | 16.000đ |  | Cẩm thạch |

## Cài đặt
Khung, nút và biểu tượng nằm chung ở `js/giaodien.css` (nạp sau `kieu.css`): khung co giãn bằng `border-image` từ `hinh/n_*` (nút đỏ, xanh, rơm), `o_*` (ô vuông), `t_*` (nhãn gỗ), `k_bang` (bảng lớn), biểu tượng `hinh/i_*`. Tựa và nút viết hoa. Các hình này nạp sẵn trong `TEN` ở `js/ve.js`. Khung ao thấp hơn 460px (điện thoại) có lớp `be`: chữ và nút to hơn, khai báo ở cuối file.

Nút Cài đặt (hình bánh răng) nằm bên trái ở mọi màn hình (`js/caidat.js`). Đang chơi mà bấm thì ván tạm nghỉ và được lưu.

- Đổi tên ao, bật tắt nhạc và tiếng.
- Tiết kiệm pin (`tietPin`, mặc định tắt): vẽ 30 hình một giây, độ nét tối đa 1,5, đêm và mưa bớt lớp (`gon` trong `js/ve.js`).
- Ngôn ngữ: tiếng Việt (mặc định) hoặc tiếng Anh. Đổi xong game mở lại, dữ liệu giữ nguyên.
- Đổi sang máy khác: chép mã ở máy cũ, nhập mã ở máy mới.
- Chơi lại từ đầu: xoá ao, cá, tiền, màn đã mở. Có hỏi lại và chờ 3 giây mới bấm được.

Đỡ hao pin cho mọi máy: `denLuot` trong `js/choi.js` giữ chừng 60 hình một giây dù màn hình 90 hay 120 Hz; bộ máy tiếng trong `js/am.js` ngủ khi tắt tiếng, tạm nghỉ hoặc ẩn game.

Thêm câu mới vào game thì viết tiếng Việt trong `Dich('...')`, thêm bản tiếng Anh vào `js/tieng.js`, rồi chạy `python -X utf8 thu/kiem_dich.py` để soát câu còn thiếu.

## Chơi khi mất mạng
Mở game có mạng một lần, chờ khoảng một phút, máy sẽ lưu đủ hình (khoảng 8 MB). Sau đó mất mạng vẫn mở và chơi được. Thêm hay bớt file thì chạy `python thu/ke_file.py` để cập nhật danh sách trong `sw.js`.

## Mã nguồn
| File | Việc |
|---|---|
| `js/luat.js` | Luật chơi, giá, độ khó |
| `js/ca3d.js` | Thổi phồng hình cá thành khối, quay đầu, vẫy đuôi (WebGL) |
| `js/khop.js` | Khớp chân, càng, tay máy, hàm và cách xoay người của quái và đồng đội |
| `js/ve.js` | Vẽ ao, dáng bơi, chiều sâu, hiệu ứng |
| `js/am.js` | Nhạc và tiếng động tạo bằng code |
| `js/choi.js` | Tay chạm, giao diện, lời nhắc (chỉ tự hiện ở 3 màn đầu, `MAN_NHAC`) |
| `js/luatnuoi.js` | Luật ao nuôi riêng: loài, giá, cá hiếm, lớn theo giờ thật |
| `js/nuoi.js` | Màn hình ao nuôi riêng |
| `js/caidat.js` | Bảng Cài đặt |
| `js/huongdan.js` | Bảng Hướng dẫn (nút ? góc phải trên) |
| `js/tieng.js` | Bản tiếng Anh |
| `sw.js` | Lưu sẵn file để chơi khi mất mạng |
| `js/cahiem.js` | Dựng hình cá hiếm (đổi màu, vây dài, đuôi to) từ hình cá thường |
| `thu/may_nuoi.js` | Máy nuôi thử để cân giá ao riêng, chạy trong trình duyệt |
| `thu/may_choi.js` | Máy tự chơi để chỉnh độ khó: `node thu/may_choi.js 40` |

Phông chữ Barlow Condensed dùng theo giấy phép SIL OFL 1.1 (`font/OFL.txt`).
