# Tiêu chí chế tạo thật robot ThingBot thi FANROC Robotics THCS

> Tài liệu để giáo viên và học sinh chế tạo một robot thật: lấy bóng, nhả bóng, cắm cờ và leo Thang Cứu Hỏa trong thể lệ FANROC 2026–2027.
>
> Lập ngày 17/12/2026. Đây là **bản tiêu chí và phương án chế tạo**, chưa phải robot đã chế tạo, chưa có số đo thử nghiệm thật. Mọi con số trong tài liệu đều ghi rõ thuộc loại nào:
>
> - **Luật** — số bắt buộc trong thể lệ/Luật V4 như đang ghi trong web đội.
> - **Sân thật** — số trong hồ sơ chế tạo sân V3 của đội.
> - **Mô phỏng** — số lấy từ ThingBot FanRoc Game v0.1.0 và các bài học trên web đội; chỉ để tham khảo, không tự động đúng với robot thật.
> - **Đề xuất** — số thiết kế của tài liệu này; phải làm mẫu thử và đo lại trước khi cắt vật liệu cuối cùng.
> - **Chưa có số chính thức** — phải đo trên sân thật hoặc xin ban tổ chức (BTC) xác nhận, không được đoán.

## Nguồn đã dùng

1. `~/workspace/fanroc-2627/index.html` — web đội: nhánh 1 Cài Robot, nhánh 2 Luật & Điểm, nhánh 3 12 Nhiệm vụ, nhánh 5 Chiến thuật, nhánh 6 Xưởng Code, nhánh 7 Bot mẫu A/B/C, nhánh 8 Cách chơi, phần Sân & Tài liệu. Nhánh 2 ghi nguồn của nó là thể lệ Bảng Robotics THCS hạng mục Mở rộng trên fanroc2627open.vercel.app và Luật thi đấu robot V4 của HO.
2. `~/workspace/fanroc-2627/2.3. THIẾT BỊ & SÂN ĐẤU/Bảng Robotics/Bộ game FAnRoC 26-27/FANROC2026_Tong_hop_gia_va_che_tao_V3.xlsx` — hồ sơ sân thật V3: bóng, núi, thang, các ô sân. Hồ sơ này ghi sân làm theo Luật V4, dung sai lắp đặt ±25 mm (luật R07).
3. Bản đồ hướng dẫn Robotics 1 trang của đội và ghi nhớ FANROC trong `~/MEMORY.md` — để đối chiếu các điểm còn chờ BTC.

Khi các nguồn lệch nhau, tài liệu này theo nhánh 2 Luật & Điểm cho phần luật, theo hồ sơ sân V3 cho kích thước sân thật, và ghi rõ chỗ lệch ở mục 0.2.

---

## 0. Chốt nhanh trước khi chế tạo

### 0.1. Một mẫu robot chính duy nhất

Chế tạo mẫu sau đây, gọi tắt là **ThingBot HG-1**:

> **Xe 2 bánh chủ động, con lăn hút bóng ở phía trước, khay chứa một màu bóng mỗi lượt nghiêng xả về phía trước, tay cắm cờ riêng ở một bên, và tay móc dài có tời kéo để leo thanh xà.**

| Hạng mục | Chốt thiết kế |
|---|---|
| Kích thước xuất phát | **Đề xuất:** rộng 275 × dài 265 × cao khoảng 700 mm, chưa tính cờ. Nằm trong luật ≤ 300 × 300 mm, cao ≤ 850 mm |
| Mở rộng khi thi | **Đề xuất:** chỉ vươn về phía trước, tổng chiều dài lớn nhất ≤ 490 mm, để an toàn với luật mở rộng một chiều tối đa 500 mm |
| Di chuyển | 2 bánh chủ động trái/phải + bánh bi hoặc bánh phụ bị động; quay tại chỗ được |
| Lấy bóng | Con lăn ngang rộng ở mũi xe, hút bóng bàn Ø40 mm lên dốc ngắn vào khay |
| Chứa bóng | **Đề xuất:** 10–12 bóng, chỉ chứa **một màu trong một lượt** |
| Nhả bóng | Khay nghiêng theo nấc + cửa xả, máng xả vươn về phía trước, thả bóng sát mặt đích, không bắn bóng |
| Cắm cờ | Tay riêng một bên, kẹp cờ ở đầu tay, chân cờ dạng nút côn vừa lỗ Ø45 mm trên đỉnh núi |
| Leo thang | Tay móc dài có con lăn bám thanh xà Ø20 mm + tời động cơ DC kéo nâng thân; lái dọc thanh xà sang đoạn Nước trước khi nâng hẳn bánh khỏi sàn |
| Động cơ DC | Đúng 4: 2 bánh + 1 con lăn + 1 tời leo |
| Servo | Đúng 5: nghiêng khay, kẹp cờ, cửa xả, tay cờ, móc leo |
| Khối lượng mục tiêu | **Đề xuất:** ≤ 2,2 kg cả pin và cờ. Đây là mục tiêu để tời kéo nổi, không phải giới hạn trong luật đang có |

Lý do chọn mẫu này, so với ba bot mẫu của đội và bảy mẫu trong mô phỏng, trình bày đầy đủ ở mục 3. Điểm cốt lõi: Mẫu A và Mẫu C của đội ghi rõ **không leo**, Mẫu B ghi **leo đang hoãn**. Nếu làm nguyên một trong ba mẫu đó, đội gần như bỏ hệ số thang. HG-1 giữ phần lấy bóng đơn giản nhất của Mẫu A, bỏ băng tải dài và vít tải tốn động cơ, dành động cơ DC thứ tư cho tời leo thật.

### 0.2. Những điểm nguồn đang lệch nhau — phải biết trước khi cắt vật liệu

| Điểm lệch | Nguồn nói gì | Tài liệu này xử lý thế nào |
|---|---|---|
| Mức phạt P12 và P10 | Nhánh 2: P12 leo núi lần 1 cảnh cáo, sau −5; P10 cán cờ cảnh cáo; S02 thẻ vàng −10; G15 thẻ vàng −10/cảnh cáo. Bản tóm tắt phổ biến thường nói gọn “thẻ vàng −10” | Thiết kế để tránh cả bốn lỗi như nhau; bảng phạt ở mục 10 ghi đúng nhánh 2 |
| Hệ số thang | Nhánh 2, máy tính điểm: mỗi robot cộng riêng Không leo 0, Chạm +0,05, Đất +0,10, Nước +0,20; bốn robot tối đa ×1,8. Không phải chỉ lấy robot leo cao nhất | Mỗi robot leo được đều có giá trị; kể cả chỉ chạm thanh xà cũng đáng làm |
| Cuối trận | Luật V4: leo Thang Cứu Hỏa. Nhánh 3 nhiệm vụ 11 và Bài 7 Xưởng Code còn nội dung v0.1.0: đỗ Vùng Bảo Vệ +10/robot, +10 thưởng nếu cả hai robot đỗ hẳn. Hồ sơ sân V3 không có ô Vùng Bảo Vệ trong danh sách dán sàn, chỉ có Chữa Cháy, Rừng, Thang, Tiếp tế, Xuất phát, Điều khiển | Thiết kế chính là leo thang. Robot vẫn đỗ gọn được trong một ô nếu BTC giữ Vùng Bảo Vệ. **Chờ BTC xác nhận** |
| Số núi | Luật chữ nói “Ngọn Núi Xanh”; sơ đồ sân và hồ sơ V3 có **4 núi** A/B/C/D, mỗi núi giữa một tấm thảm; cờ tính +20/núi, +40/núi đủ ba rãnh | Thiết kế theo 4 núi thật. Tay cờ phải tới được tâm một núi bất kỳ |
| Chiều dài thanh xà | Hồ sơ V3: bản 3D ≈ 1.400 mm, luật ghi 1.300 mm, chính hồ sơ ghi “chốt lại trước khi cắt”. Đoạn Đất ≈ 430 mm, Nước ≈ 870 mm, số mm chỉ tham khảo, lấy theo ranh giới thực tế | Móc và cách lái không phụ thuộc một con số cố định; phải đo sân thi thật |
| Số bài học cũ | Bài 5 Xưởng Code ghi cờ +40 nếu cả hai cờ liên minh cùng cắm; Bài 6 ghi bóng xanh/vàng/đỏ 5/10/15. Hai cách ghi này khác nhánh 2 | Không dùng hai số đó. Theo nhánh 2: cờ 20, đủ ba rãnh 40; bóng xanh 5/10/15 theo rãnh |
| Động cơ TT và cảm biến | Nhánh 2 chỉ ghi tối đa 4 động cơ DC, 5 servo; không ghi rõ chỉ được dùng động cơ TT và không nhắc cảm biến. Bản tóm tắt luật của đội ghi ≤ 4 động cơ DC TT, cảm biến tự do | Tài liệu thiết kế trong giới hạn chặt hơn: động cơ TT, và cảm biến chỉ là phần phụ tháo được. **Xin BTC xác nhận** |

### 0.3. Việc tuyệt đối chưa chốt cứng

Chưa cắt cố định ba thứ sau trước khi đo sân thật hoặc có trả lời của BTC:

1. **Chiều cao đúng của ba rãnh và đỉnh núi khi lắp xong.** Hồ sơ V3 cho kích thước từng tầng in rời, chưa cho chiều cao mặt rãnh sau lắp ráp.
2. **Điều kiện tính Chạm / Đất / Nước.** Chưa có văn bản trong nguồn đang giữ nói bánh phải rời sàn hoàn toàn hay chưa, tính theo vị trí móc hay vị trí thân robot, và robot phải giữ tới lúc nào.
3. **Nghĩa chính xác của “mở rộng một chiều tối đa 500 mm”.** Tài liệu này hiểu theo cách chặt nhất là tổng kích thước theo chiều đó ≤ 500 mm. Nếu BTC hiểu là phần vươn thêm tối đa 500 mm thì robot còn dư địa, nhưng không cần dùng hết.

Danh sách câu hỏi gửi BTC ở mục 13.

---

## 1. Mục tiêu thiết kế và thứ tự ưu tiên điểm

### 1.1. Trận đấu và điểm theo luật

- **Luật:** sân vuông 2.400 × 2.400 mm, rào cao 300 mm, mặt thảm EVA.
- **Luật:** một trận 4 đội, 2 liên minh Đỏ – Xanh, mỗi liên minh 2 đội. Điểm trận là điểm chung của cả 4 đội, thể thức hợp tác.
- **Luật:** 10 giây khởi động xả bóng, robot đứng yên, Human Player mở Hộp Phân Phối; sau đó 3 phút thi đấu bằng tay cầm PS2.
- **Sân thật V3:** Hộp Phân Phối nạp 100 bóng cam tầng trên và 200 bóng xanh tầng dưới. Bóng là bóng bàn Ø40 mm. Tổng 300 bóng trên sân 2,4 × 2,4 m: bóng không thiếu, **thời gian mỗi lượt đi — lấy — xả mới là thứ thiếu**.
- **Sân thật V3:** hai Khu Chữa Cháy 600 × 600 mm ở hai góc phía Hộp Phân Phối, phủ decal, **không có thành chắn**; khu Rừng 1.200 × 1.200 mm giữa sân với 4 núi; hai ô Thang Cứu Hỏa 375 × 375 mm viền vàng sát rào hai bên, ngay dưới Khu Chữa Cháy; hai ô Tiếp tế 375 × 375 mm; hai ô Xuất phát 700 × 300 mm.

| Việc ghi điểm | Điểm (luật) |
|---|---:|
| Bóng cam trong Khu Chữa Cháy | +5 / quả |
| Bóng xanh Rãnh 1 / Rãnh 2 / Rãnh 3 | +5 / +10 / +15 mỗi quả |
| Cắm cờ trên đỉnh một núi | +20 / núi |
| Cắm cờ trên núi có bóng xanh ở cả 3 rãnh | +40 / núi, thay cho +20 |
| Leo thang, tính riêng từng robot | Chạm +0,05; Đất +0,10; Nước +0,20 vào hệ số |
| Bóng sai chỗ, cam trên núi hoặc xanh ở Khu Chữa Cháy | −3 / quả |
| Thẻ vàng | −10 / lỗi |

Công thức trong máy tính điểm của nhánh 2:

```text
Tổng nhiệm vụ = 5×cam + 5×Rãnh1 + 10×Rãnh2 + 15×Rãnh3
              + 20×cờ thường + 40×cờ đủ 3 rãnh − 3×bóng sai chỗ
Hệ số k       = 1 + tổng phần leo của 4 robot        (tối đa 1,8)
Điểm trận     = làm tròn lên (Tổng nhiệm vụ × k)
Điểm sau phạt  = Điểm trận − 5×lỗi nhẹ − 10×thẻ vàng
```

Lưu ý thứ tự này: bóng sai chỗ bị trừ **trước khi nhân hệ số**, còn lỗi nhẹ và thẻ vàng trừ **sau khi nhân** theo máy tính điểm trên web đội. Cách tính chính thức của trọng tài vẫn nên xin BTC xác nhận, nhưng hướng thiết kế không đổi: bóng sai màu đắt hơn vẻ ngoài của nó.

### 1.2. Vì sao leo thang quyết định

Một robot leo tới Nước cộng +0,20 vào hệ số của **toàn bộ** điểm nhiệm vụ của cả bốn đội. Giá trị của riêng việc đó:

| Tổng nhiệm vụ cả trận | 1 robot Chạm +0,05 | 1 robot Đất +0,10 | 1 robot Nước +0,20 | Cả 4 robot Nước, ×1,8 |
|---:|---:|---:|---:|---:|
| 150 | +7,5 | +15 | +30 | 270 |
| 180, ví dụ mặc định trên web | +9 | +18 | +36 | 324 |
| 250 | +12,5 | +25 | +50 | 450 |
| 350 | +17,5 | +35 | +70 | 630 |

Đọc bảng này theo việc phải làm:

- Ở tổng 250 điểm, một robot leo Nước đáng **50 điểm**, bằng 10 bóng cam đúng chỗ, hoặc hơn một lá cờ đủ ba rãnh. Bỏ leo để gom thêm vài bóng trong 20 giây cuối gần như luôn lỗ.
- Kể cả chỉ **Chạm** thanh xà cũng đáng 7,5–17,5 điểm tùy tổng. Vì vậy cơ cấu leo phải có nấc dự phòng: tời hỏng vẫn giơ móc chạm được thanh.
- Điểm thang phụ thuộc điểm nhiệm vụ của cả trận. Robot chỉ biết leo mà không làm bóng cũng không tốt. Thứ tự đúng là: làm bóng chắc tay trước, cắm cờ, rồi chừa giờ leo.

### 1.3. Thứ tự ưu tiên khi thiết kế và khi thiếu thời gian

| Ưu tiên | Khả năng | Vì sao | Tiêu chí tối thiểu phải đạt |
|---:|---|---|---|
| 1 | Chạy ổn định đủ trận, không kẹt, không mất điều khiển | Robot đứng im thì mọi cơ cấu khác bằng 0 | 3 phút liên tục, quay tại chỗ, không tuột dây, không sập nguồn |
| 2 | Lấy và xả bóng một màu, nhanh, ít rơi | Nguồn điểm nền của cả trận; 300 bóng trên sân | Một lượt 8–12 bóng, xả đúng đích, gần như không bóng sai màu |
| 3 | Móc được thanh xà và nâng thân | Hệ số nhân toàn bộ điểm | Ít nhất Chạm/Đất chắc chắn; mục tiêu Nước |
| 4 | Đưa bóng xanh lên đủ ba rãnh | Mở khóa cờ 40 và bóng Rãnh 3 gấp ba Rãnh 1 | Thả được từng ít bóng sát rãnh, không đổ tràn một chỗ |
| 5 | Cắm cờ đứng vững | 20–40 điểm một lần làm, nhưng chỉ một cờ cho một núi | Cắm được trong thời gian ngắn, cờ không đổ tới hết trận |
| 6 | Cảm biến, tự động hóa, phân loại màu | Chỉ có ích sau khi năm việc trên chắc | Tháo ra robot vẫn thi được |

Nguyên tắc cắt giảm nếu sắp tới ngày thi: bỏ cảm biến trước, rồi bỏ nấc xả tự động, rồi giảm mục tiêu leo Nước xuống Đất/Chạm. **Không bỏ con lăn, không bỏ khả năng chạm thanh xà, không hy sinh độ ổn định điện.**

### 1.4. Mục tiêu hiệu quả một trận cho một robot

Đây là **đề xuất mục tiêu tập luyện**, không phải số đã đo và không phải cam kết điểm:

- 3–5 lượt bóng có ích trong khoảng 2 phút 20 giây đầu, mỗi lượt một màu.
- Ít nhất một núi được góp bóng xanh đủ ba rãnh cùng robot đồng minh, hoặc tự làm đủ nếu đồng minh lo bóng cam.
- Một lần cắm cờ, chỉ thử lại tối đa một lần nếu trượt; quá hai lần thử là ăn mất giờ leo.
- Có mặt ở ô thang khi còn 30–40 giây, móc xong khi còn khoảng 20 giây, nâng và giữ tới hết giờ.
- 0 bóng sai màu do chính robot này xả, 0 thẻ vàng.

Ba bot mẫu của đội tự ghi khoảng 95–110 điểm/trận trên web, nhưng đó là ước lượng của từng mẫu mô hình, không có biên bản chạy thật kèm theo. Không dùng các số đó làm chuẩn nghiệm thu; dùng bảng thử ở mục 9.

---

## 2. Tiêu chí bắt buộc của cuộc thi và cách tự kiểm

### 2.1. Bảng tiêu chí bắt buộc

| Hạng mục | Tiêu chí | Loại số | Cách tự đo/kiểm trước khi nộp kiểm tra |
|---|---|---|---|
| Kích thước xuất phát | ≤ 300 × 300 mm | Luật | Làm khung đo cứng 300 × 300 mm hoặc kẻ ô trên bàn; robot ở tư thế xuất phát, cờ đã gắn, dây không thò ra ngoài. Đo cả bánh, con lăn, đầu vít, dây tời |
| Chiều cao | ≤ 850 mm, không tính lá cờ | Luật | Thước đứng từ mặt sàn tới điểm cao nhất của tay móc và cột. Kiểm cả khi tay móc ở tư thế xuất phát |
| Mở rộng khi thi | Chỉ mở rộng một chiều, tối đa 500 mm | Luật; cách hiểu chờ BTC | Cho từng cơ cấu vươn hết cỡ lần lượt và cùng lúc; đo tổng chiều dài. HG-1 giữ ≤ 490 mm và chỉ vươn về trước |
| Mạch điều khiển | Đúng 1 mạch ThingBot | Luật | Chụp ảnh sơ đồ đấu dây; không gắn mạch điều khiển thứ hai |
| Tay cầm | 1 tay cầm PS2 | Luật | Thử đủ mọi phím trong bảng ở mục 6; mang tay cầm dự phòng nếu BTC cho phép thay trước trận |
| Pin | 2 pin 18650 đặt trong khay pin | Luật | Khay cố định, pin không lăn, không treo bằng dây. Ghi rõ cực, kiểm pin không phồng, không rách vỏ |
| Công tắc nguồn | Bắt buộc có | Luật | Công tắc tới được bằng một tay, có nhãn BẬT/TẮT, tắt là toàn bộ động cơ và servo mất nguồn |
| Động cơ DC | Tối đa 4 | Luật | Đếm cả động cơ dự phòng gắn trên xe. HG-1 dùng đúng 4, không gắn động cơ thứ năm dù không đấu dây |
| Servo | Tối đa 5 | Luật | Đếm cả servo 360 nếu có. HG-1 dùng đúng 5 servo góc |
| Kiểm tra | Qua đủ 24 mục kiểm tra | Luật; danh sách đủ 24 mục chưa có trong nguồn đang giữ | Dùng danh sách tự kiểm ở mục 12 và xin phiếu 24 mục gốc của BTC |
| Tài liệu | Engineering Notebook bắt buộc cho Bảng Robotics | Kế hoạch trong web đội | Ghi quá trình đo, thử, sửa ngay từ buổi lắp đầu tiên, kèm ảnh và bảng kết quả mục 9 |
| Đội thi | 3–4 học sinh + tối đa 1 HLV; HLV không trực tiếp điều khiển robot | Kế hoạch trong web đội | Phân vai lái chính, quan sát/gọi giờ, Human Player, kỹ thuật trước trận |
| Cờ | Các đội tự chế tạo lá cờ; lỗ cắm cờ Ø45 mm, sâu 45 mm | Sân thật V3 | Làm dưỡng lỗ Ø45 sâu 45 để thử chân cờ; cờ phải đứng vững mới tính điểm theo luật |
| An toàn cơ khí | Sân không cạnh sắc là yêu cầu với rào; với robot, nguồn đang giữ chưa liệt kê chi tiết | Chưa đủ số chính thức | Tự áp dụng: bo cạnh, che đầu vít, không lưỡi sắc, dây tời không vắt qua cạnh cắt, pin có khay kín |

Những thứ **chưa thấy trong nguồn đang giữ**, không tự bịa là luật: giới hạn khối lượng robot, điện áp/dung lượng pin 18650, hãng động cơ và servo được phép, vật liệu khung được phép, kích thước và khối lượng lá cờ, có được thay pin giữa các trận hay không, có được dùng cảm biến và mạch phụ hay không. Hỏi BTC ở mục 13.

### 2.2. Kích thước sân thật quyết định thiết kế

| Hạng mục sân | Số trong hồ sơ V3 | Hệ quả cho robot |
|---|---|---|
| Bóng cam và xanh | Bóng bàn Ø40 mm; 100 cam + 200 xanh thi đấu | Khe hút phải qua được bóng 40 mm nhưng không rộng tới mức bóng nảy ngược. Bóng bàn rất nhẹ và nảy: thả từ cao là văng khỏi rãnh và khỏi ô phẳng |
| Núi tầng 1, chân núi/Rãnh 1 | 415 × 413 × 15 mm | Chân núi rộng hơn robot. Bánh leo lên mép 15 mm rất dễ và có thể bị coi là P12; cần cữ dừng trước chân núi |
| Núi tầng 2 | 304 × 302 × 45 mm | Mép tầng lùi vào khoảng 55 mm mỗi phía so với chân núi |
| Núi tầng 3 | 246 × 250 × 55 mm | Mép tầng lùi vào khoảng 82–85 mm so với chân núi; máng xả phải vươn qua chân núi |
| Đỉnh núi, lỗ cắm cờ | 149 × 142 × 80 mm; lỗ Ø45 mm, sâu 45 mm | Tâm lỗ cách mép chân núi khoảng 207 mm nếu lỗ ở tâm. Đây là bài toán tầm với khó nhất của robot |
| Chiều cao núi | Cộng bốn tầng in rời: 15 + 45 + 55 + 80 = 195 mm | Chỉ là **ước tính suy ra** nếu các tầng chồng khít không lồng nhau. Phải đo núi lắp xong. Dù vậy, núi thấp hơn nhiều so với giới hạn robot 850 mm: không cần tháp nâng cao |
| Thanh xà | 2 ống nhôm Ø20 mm, dài ≈ 1.400 mm theo bản 3D, luật ghi 1.300 mm; nằm ngang, cao 650 mm; 4 cột 20 × 20 dài 638 mm | Móc phải qua được ống Ø20 ở cao 650 mm. Tay móc và cột là phần cao nhất của robot |
| Đường đi của thanh xà | Mỗi thanh nối cột cạnh bệ Hộp Phân Phối với cột trên rào bên hông, đi chéo phía trên Khu Chữa Cháy và ô Thang | Thanh xà **nằm chéo**, không song song rào. Robot phải quay mũi xuôi theo thanh trước khi móc |
| Đất và Nước | Đất ≈ 430 mm phía rào, Nước ≈ 870 mm phía Hộp Phân Phối; vạch chia ngay trên ranh giới Khu Chữa Cháy | Muốn sang Nước phải di chuyển dọc thanh về phía Hộp Phân Phối, tức đi qua phía trên Khu Chữa Cháy |
| Ô thang | 375 × 375 mm, sát rào | Robot 275 × 265 mm vào được, nhưng hai robot cùng liên minh không thể cùng xoay thoải mái trong một ô. Phải hẹn thứ tự |
| Khu Chữa Cháy | 600 × 600 mm, decal phẳng, không thành chắn | Xả bóng cam nhẹ và thấp ở giữa ô; đổ từ cao hoặc xả khi đang chạy nhanh sẽ làm bóng lăn ra ngoài |
| Dung sai lắp sân | ±25 mm, luật R07 theo hồ sơ V3 | Mọi cữ cơ khí phải có khoảng chỉnh ít nhất ±25 mm; không làm cơ cấu chỉ đúng ở một kích thước duy nhất |

Một mẹo trong mô phỏng ghi thanh xà lệch về phía rào khoảng 9 cm so với giữa ô vàng. Đó là số của game, chưa phải số đo sân thật. Chỉ dùng để nhắc học sinh nhìn thanh thật khi lái, không dùng để cắt cột.

### 2.3. Ba phép tính kích thước phải làm trước khi cắt

**Tầm với cắm cờ.** Nếu lỗ cờ ở tâm núi, tâm cách mép chân núi khoảng 415/2 ≈ 208 mm. Robot dừng cách chân núi 15 mm thì đầu tay phải với tới khoảng 223 mm tính từ mũi xe, chưa kể khoảng dư căn chỉnh.

```text
Tổng chiều dài khi cắm cờ ≈ chiều dài xe 265 + tầm với ngoài mũi 225 = 490 mm
```

Đây là lý do HG-1 dài 265 mm thay vì dùng hết 300 mm. Xe dài 300 mm cộng tầm với 225 mm thành 525 mm, vượt cách hiểu chặt của luật 500 mm. Nếu BTC xác nhận cách hiểu rộng hơn, vẫn nên giữ xe ngắn: xe ngắn quay nhanh và ít kẹt giữa bốn núi.

**Tầm với máng xả.** Mép tầng 3 lùi khoảng 82–85 mm sau mép chân núi. Máng xả vươn ngoài mũi xe **đề xuất 120–150 mm** là đủ đưa miệng máng qua chân núi tới phía trên rãnh cao, đồng thời tổng chiều dài vẫn khoảng 385–415 mm.

**Chiều cao móc.** Thanh xà cao 650 mm, ống Ø20 mm. Miệng móc phải mở qua được mặt trên thanh, nên điểm cao nhất của tay móc khi giơ **đề xuất khoảng 690–720 mm**. Vẫn thấp hơn giới hạn 850 mm, còn khoảng dư cho dung sai sân ±25 mm và sai số lắp.

---

## 3. Kiến trúc robot chính và phương án dự phòng

### 3.1. Vì sao không làm nguyên Mẫu A, B hoặc C

| Mẫu của đội trên web | Điểm mạnh giữ lại | Điểm không dùng cho robot thật này |
|---|---|---|
| Mẫu A: băng nghiêng 35°, tay 2 bậc vai–khuỷu 160/140 mm, 23 mảnh, khoảng 110 điểm/trận theo ước lượng web | Con lăn hút phía trước là cách lấy bóng bàn đơn giản và nhanh nhất; dốc khoảng 35° là góc khởi đầu tốt để thử | Web ghi rõ không súng, không leo. Băng tải dài chiếm động cơ và chiều dài; tay 2 bậc gắp từng bóng chậm hơn xả khay khi sân có 300 bóng |
| Mẫu B: vít tải đứng Ø50, ống Ø56, tháp xoay ±180°, tay 328,5 mm, 24 mảnh, khoảng 100 điểm/trận | Ý tưởng đưa bóng lên khay chờ và tay dài tới tâm núi là đúng bài toán | Web ghi leo đang hoãn. Vít tải bóng Ø40 trong ống Ø56 dễ kẹt nếu bóng móp hoặc hai bóng chen nhau; tháp xoay thêm một trục phải căn chỉnh, tốn servo và thời gian lái |
| Mẫu C: hút gầm 46 mm, băng racetrack, tay thò thụt 3 đoạn duỗi tới 460 mm, 14 mô-đun, khoảng 95 điểm/trận | Lái đè lên đống bóng rất nhanh; tay thò thụt cho thấy tầm với là việc phải tính | Web ghi không leo. Hút gầm làm gầm cao, bóng dễ chui và kẹt dưới xe; băng racetrack và tay ba đoạn nhiều chi tiết trượt, khó sửa giữa các trận. Duỗi 460 mm cũng phải kiểm lại với luật mở rộng 500 mm |

Bảy mẫu trong mô phỏng cho thêm bốn bài học thực tế:

- **Maker Hút**, 240 × 300 × 350 mm, con lăn M3 và lồng tới 8 bóng: một động cơ hút riêng là đủ, không cần băng tải thứ hai nếu dốc ngắn.
- **Maker Nâng**: servo MG996R ở S1 nâng cửa lồng tới Rãnh 2 và Rãnh 3. Núi thật thấp khoảng hai trăm mi-li-mét, nên servo nâng/nghiêng khay là khả thi; không cần dành động cơ DC cho thanh trượt nâng.
- **Xe Cắm Cờ**: tay cờ và kẹp cờ tách riêng khỏi cơ cấu bóng. Đúng: cờ không được nằm chung khay bóng.
- **Xe Phân Loại** hai ngăn 5 + 5: nghe hay nhưng tốn servo gạt, giảm dung tích mỗi màu và vẫn phụ thuộc người lái chọn ngăn. Với 100 bóng cam và 200 bóng xanh xả từ hai tầng hộp, lái theo lượt một màu đơn giản và chắc hơn.

Mô phỏng cũng có đế Omni/Mecanum. Robot thật chỉ có tối đa 4 động cơ DC: đế Mecanum bốn bánh chủ động sẽ ăn hết động cơ, không còn động cơ cho con lăn và tời. Vì vậy HG-1 dùng 2 bánh chủ động. Đây là đánh đổi bắt buộc, không phải lựa chọn thẩm mỹ.

### 3.2. Sơ đồ khối của HG-1

Nhìn từ trên xuống, mũi xe ở phía trên:

```text
                    PHÍA TRƯỚC  ->  hướng vươn duy nhất
        [ máng xả vươn ra khi xả bóng ]   [ tay cờ vươn ra khi cắm ]
        +------------------------------------------------+
        |  con lăn hút ngang M3, rộng khoảng 240 mm     |
        |  dốc ngắn lên khay                             |
        | +-----------------------------+  tay cờ S4    |
        | | khay bóng mica trong        |  kẹp cờ S2    |
        | | nghiêng bằng S1, cửa S3     |                |
        | +-----------------------------+                |
        | bánh trái M1          pin thấp     bánh phải M2|
        |        mạch ThingBot, công tắc nguồn           |
        |   tời M4 ở thấp, giữa xe                       |
        |   chân tay móc leo, tay móc dựng lên cao        |
        +------------------------------------------------+
                    PHÍA SAU
```

Nhìn ngang, các cao độ đề xuất để làm mẫu thử đầu tiên:

```text
700 mm  đầu tay móc khi dựng        650 mm  thanh xà Ø20 của sân
        |
        |  tay móc dài, con lăn móc ở đầu
        |
300 mm  trục tay cờ / mép trên khay
220 mm  miệng máng xả ở nấc cao
150 mm  đáy khay bóng
 40 mm  trục con lăn hút
  0     mặt thảm EVA
```

Các cao độ trên là **đề xuất khởi đầu**, trừ thanh xà 650 mm là số sân V3. Sau khi đo núi thật, chỉnh nấc khay và trục tay cờ theo số đo, không cắt lại khung.

### 3.3. Nguyên tắc kiến trúc không được phá

1. **Chỉ vươn về phía trước.** Máng xả, tay cờ và móc khi làm việc đều nằm trong cùng một chiều mở rộng. Không có tay thò ngang hoặc thò sau trong lúc thi.
2. **Nặng ở thấp, nhẹ ở cao.** Pin, tời và mạch ở đáy; khay bóng ở giữa; tay móc bằng thanh nhẹ. Robot cao khoảng 700 mm mà nặng ở trên sẽ lật khi quay gấp hoặc khi tời kéo lệch.
3. **Một màu bóng mỗi lượt.** Khay không có vách phân loại. Người lái chỉ bật con lăn khi mũi xe hướng vào vùng bóng đúng màu.
4. **Không bắn, không ném bóng.** Bóng bàn nảy rất mạnh. Mọi lần xả đều đưa miệng máng sát đích rồi mở cửa từ từ.
5. **Cơ cấu nào cũng thu về được bằng một phím.** Gần rào, gần núi và khi chạy đường dài, robot phải trở lại dáng gọn.
6. **Hỏng một cụm không chết cả xe.** Tời hỏng vẫn chạm thanh được; tay cờ hỏng vẫn làm bóng và leo; servo khay hỏng vẫn xả thấp vào Khu Chữa Cháy được.
7. **Chỉnh được bằng lỗ và rãnh, không chỉnh bằng cắt.** Trục con lăn, góc dốc, nấc khay, chiều dài tay cờ, điểm buộc dây tời đều có nhiều lỗ bắt vít trong bản đầu tiên.

### 3.4. Phương án dự phòng theo từng cụm

| Nếu cụm chính khó làm | Phương án dự phòng | Mất gì, còn gì |
|---|---|---|
| Con lăn hút không đưa bóng lên dốc | Hạ góc dốc, thêm cánh gạt mềm trên con lăn, giảm chiều cao đáy khay; nếu vẫn không được, đổi thành gàu hớt thấp phía trước do S1 nâng, con lăn chỉ gạt bóng vào gàu | Chậm hơn và ít bóng mỗi lượt, nhưng vẫn lấy bóng thật |
| Servo S1 không nghiêng nổi khay đầy bóng | Giảm số bóng mỗi lượt, đưa trục nghiêng gần trọng tâm khay, thêm lò xo trợ lực; nếu vẫn yếu, bỏ servo móc S5, làm móc cố định chỉnh tay trước trận và dùng S1 + S5 đồng bộ hai bên khay | Mất khả năng giơ móc bằng phím, nhưng giữ được bóng và leo cơ bản |
| Tay cờ căn lỗ quá khó | Đổi đầu tay thành phễu dẫn hướng và chân cờ nút côn lớn hơn; tập cắm từ một vị trí chuẩn duy nhất, có cữ chạm chân núi | Chậm hơn một chút, đổi lại cắm trúng đều hơn |
| Tời không nâng nổi thân | Giảm khối lượng, thu nhỏ tang tời, thêm ròng rọc động 2:1, tăng tỉ số truyền. Nếu vẫn không kịp, khóa tay móc ở tư thế chạm/Đất và tập lấy chắc +0,05 hoặc +0,10 | Mất một phần hệ số, không mất toàn bộ leo |
| Không lái dọc thanh xà sang Nước được | Móc và nâng ở Đất, hoặc móc ngay vị trí gần vạch chia nhất mà luật cho phép | Ít hơn Nước 0,10 hệ số, nhưng tránh rơi và tránh hết giờ |
| PS2 hoặc điện chập chờn | Không có phương án cơ khí thay thế. Dừng mọi nâng cấp, sửa điện và dây trước | Đây là lỗi phải sửa bằng mọi giá |

Không làm phương án dự phòng kiểu súng bắn bóng, tháp xoay hoặc vít tải trong cùng một robot. Mỗi cơ cấu thêm vào đều lấy động cơ, servo, khối lượng và thời gian tập của cơ cấu chính.

---

## 4. Từng cụm cơ khí chi tiết

### 4.1. Khung, gầm, bánh và lái

**Nhiệm vụ:** chạy nhanh trên thảm EVA có 300 bóng, quay tại chỗ giữa bốn núi, dừng đúng chỗ trước núi và dưới thanh xà, không kẹt bóng dưới gầm, không lật khi tay móc dựng cao.

| Hạng mục | Tiêu chí đề xuất | Lý do và cách kiểm |
|---|---|---|
| Kích thước khung | Rộng khoảng 275 mm, dài khoảng 265 mm; mọi chi tiết xuất phát nằm trong 285 × 275 mm để còn dư so với luật 300 × 300 | Đo bằng khung dưỡng. Chừa dư vì dây, đầu vít và bánh thường là thứ thò ra ngoài |
| Vật liệu | Nhôm định hình nhẹ hoặc tấm nhựa/mica dày có gân tăng cứng; đáy phẳng, tháo được | Chưa có luật vật liệu trong nguồn. Chọn vật liệu trường sửa được bằng dụng cụ sẵn có |
| Bánh chủ động | 2 bánh hai bên, đường kính đề xuất 65–80 mm, mặt bám thảm EVA, trục đặt gần trọng tâm | Bánh quá nhỏ vấp mép thảm và bóng; bánh quá lớn nâng trọng tâm và giảm lực kéo |
| Bánh phụ | Bánh bi hoặc bánh phụ nhỏ ở trước/sau, chỉnh được chiều cao | Robot không được gật gù khi con lăn chạm bóng hoặc khi tời bắt đầu kéo |
| Khoảng sáng gầm | Đề xuất 10–15 mm ở phần giữa, có váy chắn bóng quanh gầm trừ miệng hút | Bóng Ø40 không chui được dưới xe. Kiểm bằng cách lái qua đống bóng và qua mép tấm thảm |
| Váy chắn bóng | Tấm mỏng, bo tròn, mép dưới cách sàn khoảng 5–10 mm, không sắc | Đẩy bóng sang bên thay vì cho bóng kẹt dưới khung. Không làm váy chạm sàn gây ma sát |
| Trọng tâm | Thấp và hơi lùi sau trục bánh một chút khi khay rỗng; pin ở đáy giữa xe | Khay đầy bóng phía trước và tay móc cao sẽ kéo trọng tâm đi. Thử quay gấp cả khi khay đầy |
| Cữ trước núi | Hai điểm chạm mềm ở mũi xe, thấp hơn miệng hút, để người lái biết xe đã tới chân núi mà bánh chưa leo lên tầng 1 | Chống P12. Cữ không được là lưỡi chọc vào núi |
| Tay xách | Một điểm xách chắc ở khung thấp, không xách bằng tay móc hay khay | Học sinh mang robot nhiều lần; hỏng thường xảy ra lúc mang, không phải lúc thi |

Số mô phỏng để tham khảo: ở tốc độ 60, bài học ghi v ≈ 0,55 m/s và ω ≈ 163,6°/s, quay 180° trong khoảng 1,1 giây. Robot thật phải tự đo lại trên thảm EVA với pin thi thật; không chép hai số này vào chương trình rồi tin là đúng.

Tiêu chí lái tối thiểu: đi thẳng 2 m không lệch quá một thân xe khi hai cần bằng nhau, quay tại chỗ 360° không kẹt, dừng từ tốc độ thi đấu mà bóng trong khay không văng ra, lái qua vùng nhiều bóng mà không có bóng kẹt dưới gầm trong 10 lần thử.

### 4.2. Cơ cấu lấy bóng

**Nhiệm vụ:** lấy bóng bàn Ø40 mm nằm rời và nằm thành đống, chỉ lấy màu đang cần, không đẩy bóng chạy mất, không hút bóng của khu đích ra ngoài.

| Hạng mục | Tiêu chí đề xuất |
|---|---|
| Con lăn | Trục ngang rộng khoảng 230–250 mm, đường kính lõi và cánh gạt tổng khoảng 45–60 mm, chạy bằng M3 |
| Bề mặt con lăn | Cánh gạt mềm bằng cao su/silicone hoặc ống mềm có gờ; không dùng trục cứng trơn. Bóng bàn nhẹ, trục cứng chỉ đá bóng đi |
| Khe hút | Khoảng trống cho bóng qua đề xuất 43–48 mm, chỉnh được bằng rãnh bắt trục. Nhỏ hơn thì bóng móp nhẹ cũng kẹt; lớn hơn nhiều thì con lăn không ép được bóng lên dốc |
| Mép hớt | Tấm mỏng sát sàn ở trước dốc, bo tròn, không sắc, có thể thay khi mòn |
| Dốc lên khay | Góc khởi đầu 30–35°, mặt dốc trơn, hai thành bên giữ bóng không rơi ngang |
| Thành dẫn bóng | Hai má phễu ở mũi xe, mở rộng ở miệng và thu về bề rộng con lăn; vẫn nằm trong chiều rộng xuất phát |
| Đảo chiều | Con lăn chạy ngược được bằng phím riêng để nhả bóng kẹt hoặc đẩy bóng sai màu ra trước khi vào khay |
| Bảo vệ | Che đầu trục, dây điện M3 đi trong khung, không để dây nằm trong đường bóng |

Chọn lọc màu bằng cách lái, không bằng máy phân loại:

1. Trước mỗi lượt, người lái và bạn quan sát gọi rõ màu của lượt: “cam” hoặc “xanh”.
2. Chỉ giữ phím hút khi mũi xe đang vào vùng nhiều bóng đúng màu. Tới vùng lẫn màu thì nhả phím hút, lái qua rồi mới hút tiếp.
3. Khay làm bằng mica trong hoặc lưới thưa để bạn quan sát nhìn thấy màu trong khay từ Khu Điều Khiển.
4. Nếu lỡ có một bóng sai màu, không xả cả khay lên núi. Xả ở chỗ trống an toàn theo luật và làm lại lượt, hoặc chỉ xả khi chắc bóng sai không rơi vào đích. Một bóng sai chỗ −3 trước hệ số, nhưng xả cả khay sai còn làm mất lượt và có thể để lại nhiều bóng sai.

Dung tích: khay chứa được nhiều hơn 12 bóng về thể tích không có nghĩa nên chở nhiều hơn. Bóng bàn Ø40, khay khoảng 240 × 170 mm chứa một lớp khoảng 6 × 4 quả nếu xếp khít, nhưng bóng trong khay thật không xếp khít và còn phải lăn ra cửa. **Mục tiêu vận hành đề xuất 8–12 bóng một lượt.** Nhiều hơn làm khay cao, servo nghiêng nặng, bóng đè nhau không ra đều và một lần xả sai mất nhiều hơn.

### 4.3. Khay chứa và cơ cấu nhả bóng

**Nhiệm vụ:** giữ bóng khi chạy và quay, xả nhanh bóng cam xuống ô phẳng, xả chậm và đúng chỗ bóng xanh lên ba rãnh thấp của núi.

| Hạng mục | Tiêu chí đề xuất |
|---|---|
| Khay | Mica trong hoặc khung nhẹ có thành trong, đáy nghiêng nhẹ về phía cửa, góc trong bo tròn để bóng không kẹt góc |
| Trục nghiêng S1 | Đặt gần trọng tâm khay để servo không phải nâng toàn bộ tải ở cánh tay dài; có cữ cơ khí ở hai đầu hành trình |
| Nấc khay | Ít nhất 4 nấc lập trình: chạy, xả thấp, xả rãnh giữa, xả rãnh cao. Góc từng nấc chỉnh trong chương trình sau khi đo núi |
| Cửa xả S3 | Cửa ở mép trước khay, mở từ từ được, đóng kín khi chạy. Cửa không tự mở khi mất nguồn hoặc khi xe va chạm nhẹ |
| Máng xả | Máng ngắn vươn ngoài mũi xe khoảng 120–150 mm khi xả, thành bên cao hơn tâm bóng, mặt máng trơn, đầu máng bo tròn |
| Giảm nảy | Lót mỏng vật liệu mềm ở cuối máng hoặc làm miệng máng thấp sát đích. Không để bóng rơi tự do từ cao xuống rãnh |
| Xả từng ít | Cửa mở hé cho bóng xanh ra từng ít một; mở hết cho bóng cam. Người lái phải tập được hai cách xả này |

Cách xả theo đích:

- **Bóng cam vào Khu Chữa Cháy 600 × 600 mm, không thành chắn:** lái vào gần giữa ô, dừng hẳn, hạ máng thấp nhất, mở cửa từ từ, đóng cửa rồi mới lùi ra. Không xả khi đang chạy, không xả ở mép ô, không quay xe ngay trên đống bóng vừa xả.
- **Bóng xanh Rãnh 1:** miệng máng vừa qua chân núi, thả thấp. Cẩn thận bánh không leo lên tầng chân núi dày 15 mm.
- **Bóng xanh Rãnh 2 và Rãnh 3:** nâng nấc khay, đưa miệng máng qua các tầng dưới, thả từng ít bóng. Nếu bóng lăn ngược xuống tầng thấp hơn, đó là lỗi chiều cao và tốc độ xả, không phải lỗi người lái; phải chỉnh máng.
- **Đủ ba rãnh:** làm rãnh cao trước khi khay còn nhiều bóng và người lái còn bình tĩnh, hay làm rãnh thấp trước, phải chốt một thứ tự duy nhất sau buổi thử và tập đúng thứ tự đó. Đề xuất ban đầu: Rãnh 3, Rãnh 2, Rãnh 1, vì rãnh cao khó nhất và bóng rơi từ rãnh cao đôi khi vẫn nằm ở tầng dưới.

Chiều cao mặt rãnh chưa có số lắp ráp chính thức. Vì vậy nấc S1 không được hàn cố định theo ước tính 195 mm. Làm dưỡng núi tạm theo kích thước tầng V3 để tập, rồi đo núi thật và sửa bốn góc servo trong chương trình.

### 4.4. Tay cắm cờ và lá cờ

**Nhiệm vụ:** mang cờ suốt phần đầu trận không rơi, vươn tới tâm núi, cắm chân cờ vào lỗ Ø45 mm sâu 45 mm, nhả kẹp và rút tay mà không kéo đổ cờ.

| Hạng mục | Tiêu chí đề xuất |
|---|---|
| Vị trí tay | Một bên xe, không chắn miệng hút và không chắn tầm nhìn khay; trục quay S4 ở phần trước hoặc giữa xe |
| Chiều dài tay | Đủ đưa tâm kẹp ra ngoài mũi xe khoảng 225 mm khi vươn hết; tổng chiều dài xe + tay ≤ 490 mm |
| Tư thế chạy | Tay thu gọn dọc thân hoặc dựng thấp trong khung xuất phát; cờ không quét vào rào, núi hay robot khác |
| Kẹp S2 | Kẹp giữ cán cờ chắc khi chạy, mở dứt khoát khi cắm. Mất nguồn không làm cờ rơi ngay là điểm cộng, nhưng không được kẹp chặt tới mức rút tay kéo đổ cờ |
| Cữ căn chỉnh | Một vạch hoặc điểm ngắm trên mũi xe thẳng hàng với tay cờ; học sinh tập dừng xe theo vạch này |
| Hành trình | Có cữ cơ khí hai đầu; servo không bị ép chạy quá hành trình khi tay chạm núi |

Lá cờ do đội tự chế tạo theo hồ sơ V3, nhưng kích thước, khối lượng và vật liệu cờ chưa có trong nguồn đang giữ. Phương án chân cờ đề xuất:

- Chân dạng **nút côn hoặc trụ ngắn đường kính khoảng 36–42 mm**, dài phần cắm khoảng 35–42 mm, để vào lỗ Ø45 sâu 45 mm mà không cần căn chính xác từng mi-li-mét.
- Mặt dưới chân bo tròn hoặc vát; phần trên có gờ dừng để cờ không tụt sâu lệch.
- Trọng tâm cờ thấp nhất có thể; cán nhẹ, lá cờ nhẹ, không làm cờ cao và nặng đầu chỉ để đẹp.
- Cán cờ có đoạn kẹp rõ ràng, không trơn, để S2 kẹp cùng một chỗ mỗi lần.
- Làm ít nhất ba lá cờ giống hệt nhau: một thi, một dự phòng, một tập. Cờ tập hỏng không được làm thay đổi cách kẹp của cờ thi.

Lỗ Ø45 mm là lỗ rất rộng so với một cán cờ thường. Đừng làm cán nhỏ rồi hy vọng cắm trúng tâm; hãy dùng chính độ rộng của lỗ bằng chân nút lớn và côn dẫn hướng. Nhưng cũng không làm chân khít 45 mm: dung sai in 3D và bụi trên sân sẽ làm nó kẹt nửa chừng.

Thứ tự cắm cờ chuẩn: dừng xe theo cữ, vươn tay S4, hạ hoặc đưa chân cờ vào lỗ, mở kẹp S2, chờ một nhịp ngắn, rút tay theo hướng không chạm cán, thu tay hết cỡ rồi mới lái đi. Trong chương trình nên có một phím chạy chuỗi này theo từng bước có thể dừng giữa chừng, thay vì một chuỗi tự động dài không hủy được.

### 4.5. Cơ cấu leo Thang Cứu Hỏa

**Nhiệm vụ:** bám thanh xà ống nhôm Ø20 mm ở cao 650 mm, di chuyển dọc thanh chéo từ Đất sang Nước nếu luật và thời gian cho phép, nâng thân robot và giữ tới hết giờ, không làm rơi robot đồng minh.

Đây là cụm khó nhất và là cụm mô phỏng dễ làm học sinh hiểu sai nhất. Trong game, giữ nút móc để giơ móc 180° rồi nhả về 0° là robot được kéo lên. Robot thật nặng hơn nhiều so với lực một servo nhỏ nên làm ở cánh tay dài. **Servo chỉ định vị móc; động cơ DC tời mới nâng thân.**

| Hạng mục | Tiêu chí đề xuất |
|---|---|
| Tay móc | Thanh nhẹ dài khoảng 580–640 mm, trục quay thấp gần khung, dựng lên khi xuất phát hoặc giơ lên trước khi vào ô thang; nhiều lỗ chỉnh điểm buộc dây |
| Đầu móc | Móc mở đủ qua ống Ø20 mm, miệng móc có phễu dẫn, mặt trong có 2 con lăn nhỏ hoặc rãnh trơn để trượt/lăn dọc thanh. Không làm móc sắc cào ống nhôm |
| Chốt giữ móc | Có gờ hoặc lẫy thụ động để móc không tuột khỏi thanh khi dây chùng một nhịp. Lẫy không được khóa chặt tới mức hết trận không tháo robot xuống được |
| Servo S5 | Chỉ giơ, hạ hoặc lật đầu móc vào thanh. Không chịu tải nâng thân |
| Tời M4 | Động cơ DC ở thấp giữa xe, tang tời nhỏ, dây đi qua điểm dẫn hướng tới tay móc. Có cữ chống quấn quá và cách nhả dây bằng phím |
| Dây tời | Dây chịu kéo, không co giãn nhiều, đầu dây buộc cơ khí, không chỉ dán keo. Đường dây không cọ cạnh mica, đầu vít hay trục con lăn |
| Giữ khi hết giờ | Robot không tự tụt xuống khi người lái nhả phím. Dùng tỉ số truyền, ma sát hộp số, phanh thụ động hoặc chốt cơ khí, và phải thử giữ thật |
| Tháo xuống | Sau trận tháo được bằng tay trong thời gian ngắn mà không cắt dây và không nhấc cả thanh xà |

Phép tính tời để học sinh tự kiểm, chưa phải thông số động cơ:

```text
Mô-men tại tang ≈ khối lượng robot × 9,81 × bán kính tang
Ví dụ đề xuất: 2,2 kg × 9,81 × 0,0125 m ≈ 0,27 N·m, khoảng 2,75 kg·cm
```

Đó mới là mô-men giữ tĩnh, chưa kể ma sát, góc dây, va chạm và lúc khởi động nâng. Thiết kế phải có dự phòng lực rõ ràng: tang nhỏ, giảm tốc thêm hoặc ròng rọc động 2:1. Không lấy mô-men quảng cáo của động cơ làm bằng chứng; bằng chứng là nâng chính robot đó, với pin thi thật, nhiều lần liên tiếp.

Cách leo đề xuất, theo hình học sân V3:

1. Vào ô vàng 375 × 375 mm từ phía đã hẹn với đồng minh. Thu tay cờ và máng xả trước.
2. Quay xe xuôi theo hướng thanh xà chéo, không quay theo rào.
3. Giơ tay móc, đưa móc qua thanh ở đoạn Đất phía rào. Kiểm bằng mắt móc đã qua ống Ø20.
4. Kéo dây vừa căng, **chưa nâng bánh khỏi sàn**. Lái chậm dọc hướng thanh về phía Hộp Phân Phối để con lăn móc đi qua vạch chia sang Nước, nếu điều kiện tính điểm cho phép cách này.
5. Dừng hẳn, tời nâng thân. Người lái không lái bánh trong lúc tời đang nâng, trừ nhịp sửa rất nhỏ đã tập trước.
6. Nâng tới chiều cao đã thử là an toàn, dừng tời, giữ nguyên tới hết giờ. Không cố nâng cao thêm chỉ để đẹp nếu luật không cho thêm điểm.

Điểm chưa chốt làm thay đổi cách leo: Nước tính theo vị trí móc, vị trí thân hay toàn bộ robot; bánh có phải rời sàn hoàn toàn không; robot chạm sàn khi đang di chuyển dọc thanh có bị tính lại không; hai robot trên cùng một thanh phải cách nhau thế nào. Chưa có trả lời thì tập cả hai cách: nâng ở Đất và lái dọc thanh sang Nước rồi nâng.

Phối hợp hai robot: thanh xà chịu tải hai robot theo hồ sơ V3, đoạn Đất khoảng 430 mm chỉ vừa thoải mái một robot theo chiến thuật trên web. Robot vào trước phải đi tiếp sang Nước hoặc nâng gọn để nhường chỗ; robot vào sau không chen vào ô vàng khi đồng minh chưa móc xong. Hẹn trước ai là robot leo trước, ai là robot làm bóng tới phút cuối hơn.

### 4.6. Điện, pin, công tắc và dây

| Hạng mục | Tiêu chí |
|---|---|
| Pin | Đúng 2 pin 18650 trong khay theo luật. Khay bắt vít vào khung thấp, có nắp hoặc dây giữ, thay pin không phải tháo cơ cấu bóng |
| Công tắc | Một công tắc nguồn chính, tới được khi robot ở ô xuất phát, nhãn BẬT/TẮT rõ, không bị tay móc hay khay che |
| Dây nguồn | Ngắn, cố định, không đi qua trục quay, không bị khay nghiêng kẹp. Đầu nối không tự tuột khi va chạm |
| Dây động cơ và servo | Bó theo khung, ghi nhãn M1, M2, M3, M4, S1 đến S5 ở cả hai đầu. Chừa vòng dây ở trục quay nhưng không để vòng dây rơi vào con lăn |
| Chống cắm nhầm | Màu hoặc nhãn khác nhau cho nguồn, động cơ, servo. Ảnh đấu dây chuẩn dán trong Engineering Notebook |
| Sụt áp | Thử chạy đồng thời hai bánh, con lăn và servo; rồi thử tời nâng khi pin đã chạy gần hết một trận. Mạch không được khởi động lại |
| Pin dự phòng | Ít nhất một bộ pin đã sạc và đã thử, nếu BTC cho thay giữa các trận. Không mang pin phồng, rách vỏ hoặc không rõ tình trạng |
| An toàn sạc | Người lớn hoặc học sinh đã được hướng dẫn phụ trách sạc; không sạc pin trong robot nếu khay và bộ sạc không được thiết kế cho việc đó |

Chân tay cầm PS2 mặc định trong bài học web: PS2_DAT = 7, PS2_CMD = 2, PS2_SEL = 10, PS2_CLK = 6. Servo qua PCA9685, xung 102–512 tương ứng 0,5–2,5 ms, vòng lặp 0,02 giây. Đây là số của chương trình mẫu; khi lắp mạch thật phải đối chiếu đúng mạch ThingBot đang có trong tay.

### 4.7. Cảm biến, chỉ thêm sau khi robot cơ bản đạt

Nguồn luật đang giữ chưa xác nhận đầy đủ phần cảm biến, nên mọi cảm biến phải tháo ra được mà robot vẫn thi được.

| Cảm biến có thể cân nhắc | Ích thật | Khi nào mới gắn |
|---|---|---|
| Công tắc hành trình tay cờ hoặc tay móc | Biết cơ cấu đã thu hết hoặc đã tới cữ | Khi servo hay bị ép quá hành trình |
| Cảm biến màu ở miệng hút | Cảnh báo bóng sai màu bằng đèn hoặc dừng con lăn | Khi người lái đã ổn định và lỗi sai màu vẫn là lỗi chính trong bảng thử |
| Cảm biến khoảng cách phía trước | Dừng trước chân núi đều hơn | Khi cữ cơ khí và vạch ngắm không đủ |
| Đo dòng hoặc báo pin yếu | Tránh sập nguồn lúc tời | Khi mạch và chương trình hỗ trợ sẵn, không thêm mạch điều khiển thứ hai trái luật |

Không dùng cảm biến để tự lái cả trận trong bản đầu tiên. Sân có bốn robot, 300 bóng và thanh xà chéo; người lái tập tốt với phím chắc tay sẽ đáng tin hơn chương trình tự động chưa thử đủ.

---

## 5. Phân bổ động cơ và servo

### 5.1. Bảng chốt cổng

| Cổng | Loại | Chức năng | Phím PS2 chính | Ghi chú |
|---|---|---|---|---|
| M1 | Động cơ DC | Bánh trái | Cần trái LY | Lái hai cần theo Bài 8 Xưởng Code |
| M2 | Động cơ DC | Bánh phải | Cần phải RY | Cân tốc độ hai bánh trong chương trình |
| M3 | Động cơ DC | Con lăn hút bóng | Giữ R1 hút; R2 đảo chiều | Nhả phím là dừng, không chạy hút suốt trận |
| M4 | Động cơ DC | Tời leo thang | Giữ △ nâng; giữ ✕ hạ/nhả | Không dùng M4 cho thanh trượt nâng bóng như mẫu mô phỏng |
| S1 | Servo lực lớn hơn các servo còn lại | Nghiêng khay và máng xả theo nấc | D-pad ↑/↓ chọn nấc | Mẫu mô phỏng dùng MG996R ở S1; robot thật chọn servo theo thử tải khay |
| S2 | Servo | Kẹp và nhả cờ | □ | Giữ để mở hay bấm để đổi trạng thái phải chốt một cách và tập đúng cách đó |
| S3 | Servo | Cửa xả bóng | ○ | Mở hé và mở hết phân biệt được bằng thời gian giữ hoặc phím phụ |
| S4 | Servo | Vươn và thu tay cờ | L1 vươn; L2 thu | Có cữ cơ khí hai đầu |
| S5 | Servo | Giơ, hạ hoặc lật đầu móc leo | D-pad ←/→ | Chỉ định vị móc, không nâng thân |

Tổng: **4 động cơ DC và 5 servo**, đúng giới hạn tối đa trong nhánh 2. Không còn cổng dự phòng cho tháp xoay, vít tải, băng tải thứ hai hay gạt phân loại. Đó là chủ ý: mỗi cổng đều phục vụ một việc ghi điểm hoặc di chuyển.

### 5.2. Nếu phải đổi phân bổ

- Nếu S1 không đủ lực: dùng S1 + S5 đồng bộ nâng khay, móc leo làm cố định chỉnh tay trước trận. Vẫn đúng 5 servo.
- Nếu con lăn cần hai động cơ: không lấy động cơ tời. Sửa con lăn nhẹ hơn, giảm ma sát, hạ dốc hoặc đổi tỉ số truyền. Bỏ tời để hút nhanh hơn là đổi hệ số cả trận lấy vài bóng.
- Nếu muốn đế Mecanum: phải bỏ con lăn hoặc tời khỏi động cơ DC. Không khuyến nghị cho robot thi chính.
- Nếu BTC xác nhận servo 360 tính khác servo góc, vẫn không tự thêm cơ cấu trước khi có văn bản. Nguồn hiện tại chỉ nói tối đa 5 servo.

---

## 6. Điều khiển PS2

### 6.1. Bảng phím đầy đủ

Bảng này giữ thói quen của Bài 8 Xưởng Code và mô phỏng ở những chỗ hợp lý: hai cần lái hai bánh, R1 hút, □ kẹp cờ, ○ cửa xả. Điểm khác có chủ ý là △/✕ điều khiển tời leo thay vì thanh trượt nâng bóng, vì M4 của HG-1 là tời.

| Phím | Việc | Cách dùng trong trận |
|---|---|---|
| Cần trái LY | Bánh trái M1 | Đẩy lên tiến, kéo xuống lùi |
| Cần phải RY | Bánh phải M2 | Hai cần cùng hướng đi thẳng; ngược hướng quay tại chỗ |
| Giữ L3 hoặc R3 | Chế độ chậm | Căn trước núi, vào ô thang, lái dọc thanh xà. Chốt một phím chậm duy nhất sau khi thử tay cầm thật |
| Giữ R1 | Con lăn M3 hút bóng | Chỉ giữ khi mũi xe vào đúng màu bóng |
| Giữ R2 | Con lăn chạy ngược | Nhả bóng kẹt, đẩy bóng sai màu ra khỏi miệng hút |
| D-pad ↑ / ↓ | Tăng/giảm nấc khay S1 | Chạy, xả thấp, rãnh giữa, rãnh cao. Mỗi lần bấm một nấc, có dừng ở hai đầu |
| Giữ ○ | Mở cửa xả S3 | Giữ ngắn xả từng ít bóng xanh; giữ lâu xả bóng cam. Nhả phím cửa đóng |
| L1 / L2 | Vươn/thu tay cờ S4 | Vươn khi đã dừng đúng cữ; thu hết trước khi lái đi |
| □ | Mở kẹp cờ S2 | Chỉ bấm khi chân cờ đã vào lỗ. Tránh đặt phím này cạnh thói quen bấm nhầm khi xả bóng |
| D-pad ← / → | Thu/giơ đầu móc S5 | Giơ móc trước khi vào dưới thanh, thu khi chạy bóng |
| Giữ △ | Tời M4 nâng thân | Chỉ chạy khi móc đã qua thanh và xe đã dừng |
| Giữ ✕ | Tời M4 hạ hoặc nhả dây | Dùng khi tập và khi cần đặt xe xuống làm lại; trong trận hạn chế dùng ở cuối giờ |
| Start | Thu an toàn | Đóng cửa xả, hạ khay về nấc chạy, thu tay cờ nếu không đang kẹp cờ trong lỗ, dừng con lăn. Không tự nhả tời |
| Select | Để trống hoặc đổi tốc độ thi đấu | Không gán việc nguy hiểm cho phím ít dùng |

Không gán một phím làm hai việc tùy ngữ cảnh trong bản đầu tiên. Học sinh dưới áp lực 3 phút cần một phím một việc.

### 6.2. Thông số chương trình khởi đầu

| Hạng mục | Số khởi đầu | Nguồn và lưu ý |
|---|---|---|
| Vòng lặp điều khiển | 0,02 giây, 50 Hz | Xưởng Code, khớp PCA9685 |
| Vùng chết cần gạt | Thử 120–136 trước | Bài 8 và mã mẫu dùng 120–136. Nhánh 3 có chỗ ghi 110–145; chọn theo tay cầm thật, xe đứng yên khi không chạm cần |
| Vùng chết động cơ TT | Tốc độ dưới 20 bánh có thể không quay | Chiến thuật trên web. Chương trình không nên ra lệnh chạy kéo dài ở mức quá thấp |
| Tốc độ quay chính xác | Thử 40–45 | Chiến thuật trên web cho mã tự động; chế độ chậm của PS2 có thể bắt đầu quanh mức này |
| Tốc độ đường dài | Thử 80–100 | Chiến thuật trên web. Chỉ dùng tốc độ cao nhất nếu xe không lật, bóng không văng và người lái dừng đúng chỗ |
| Tốc độ đo chuẩn | 60 | Nhiệm vụ 4: tự đo m/s và °/s ở tốc độ 60 trên sân thật |
| Dừng và quán tính | Thêm nhịp chờ khoảng 0,2 giây sau khi dừng trong chuỗi tự động | Xưởng Code. Với lái tay, tập nhả cần sớm thay vì phanh gấp |
| Servo | Di chuyển theo góc đích có giới hạn, không nhảy góc quá nhanh ở khay đầy bóng | Hàm mẫu có `servoSetAngle` và `servoMoveTo`; dùng chuyển động có thời gian cho khay và tay cờ |

### 6.3. Khóa an toàn trong chương trình

Các khóa sau là **đề xuất**, phải thử để chắc chúng không khóa nhầm lúc thi:

1. Mười giây đầu: chương trình không tự chạy động cơ khi mới bật nguồn. Người lái không chạm cần cho tới hiệu lệnh. Không đặt lệnh di chuyển trong phần khởi động.
2. Tời M4 không chạy nâng khi con lăn M3 đang hút.
3. Cửa xả S3 tự đóng khi nhả phím ○.
4. Tay cờ và khay có giới hạn góc mềm trong chương trình, nằm trong cữ cơ khí một chút.
5. Phím thu an toàn không nhả kẹp cờ và không nhả tời.
6. Mất tín hiệu tay cầm thì động cơ dừng. Phải thử bằng cách tắt tay cầm khi xe đang chạy chậm trong sân tập.
7. Bật nguồn lên, mọi cơ cấu ở tư thế xuất phát đã biết, không tự quét servo một vòng.

Mỗi thay đổi phím hoặc góc servo phải ghi phiên bản chương trình vào Engineering Notebook và dán bảng phím hiện hành lên hộp đựng robot. Lỗi thường gặp nhất là học sinh tập một bảng phím, ngày thi nạp một bảng phím khác.

---

## 7. Vật liệu, linh kiện, dụng cụ và đồ dự phòng

Danh sách này không khẳng định món nào đã có trong kit của trường, vì nguồn đang giữ không có phiếu kiểm kê kit ThingBot của đội. Cột việc cần làm giúp đối chiếu kit thật trước khi mua.

### 7.1. Linh kiện chính

| Món | Số lượng cho 1 robot | Việc cần làm trước khi mua |
|---|---:|---|
| Mạch ThingBot | 1 | Đối chiếu đúng mạch, cổng M1–M4, S1–S5 và cách nạp chương trình |
| Tay cầm PS2 và bộ thu | 1 bộ thi + 1 bộ dự phòng nếu được phép | Thử đủ phím, vùng chết hai cần |
| Động cơ DC TT và bánh | 4 động cơ; 2 bánh chủ động | Kiểm tỉ số truyền, trục, cách bắt bánh và tang tời. Mua thêm động cơ dự phòng cùng loại |
| Servo | 5, trong đó S1 lực lớn hơn | Thử tải khay trước khi chốt S1. Servo dự phòng ít nhất cho S1 và S3 |
| Pin 18650 | 2 quả một bộ, ít nhất 2 bộ | Khay pin đúng cỡ, bộ sạc phù hợp, nhãn từng bộ |
| Khay pin và công tắc nguồn | 1 bộ | Công tắc chịu được dòng toàn xe, bắt chắc vào khung |
| Khung nhôm nhẹ hoặc tấm khung | 1 bộ | Chọn theo dụng cụ cắt, khoan của trường |
| Mica trong cho khay và máng | 1 bộ + tấm dự phòng | Mica trong để nhìn màu bóng; bo cạnh sau khi cắt |
| Trục con lăn, bạc đạn hoặc bạc trượt, cánh gạt mềm | 1 bộ + cánh gạt dự phòng | Thử với bóng bàn Ø40 thật trước khi làm khung cuối |
| Thanh tay móc, con lăn móc, dây tời, ròng rọc | 1 bộ + dây dự phòng | Thử trên ống Ø20 ở cao 650 mm |
| Tay cờ, kẹp, vật liệu làm cờ | 1 tay + ít nhất 3 lá cờ | Thử trên dưỡng lỗ Ø45 sâu 45 |
| Vít, đai ốc, vòng đệm, dây rút, keo khóa ren phù hợp | Đủ dùng và dự phòng | Chuẩn hóa ít cỡ vít nhất có thể |
| Dây điện, đầu nối, ống co nhiệt, nhãn dây | 1 bộ | Không nối dây nguồn bằng xoắn tay rồi quấn băng keo |
| Bóng bàn cam và xanh Ø40 | Đủ tập nhiều lượt | Mua đúng cỡ bóng thi; bóng tập móp phải loại ra khi nghiệm thu |
| Dưỡng sân tập | Núi tạm, thanh xà Ø20 cao 650, ô vàng, ô Chữa Cháy | Làm theo V3 nhưng ghi rõ số nào là tạm chờ đo sân thật |

### 7.2. Dụng cụ

Thước lá và thước dây, thước kẹp, ê ke, tua vít đúng cỡ, lục giác, kìm, kìm tuốt dây, mỏ hàn và thiếc nếu đội được phép dùng, đồng hồ đo điện, cân, đồng hồ bấm giờ, máy khoan, dụng cụ cắt vật liệu khung, giũa hoặc giấy nhám bo cạnh, băng keo đánh dấu, bút ghi nhãn, hộp đựng vít theo cỡ.

Dụng cụ đo quan trọng ngang dụng cụ cắt: khung dưỡng 300 × 300 mm, thước đứng 850 mm, dưỡng lỗ cờ Ø45 sâu 45, đoạn ống Ø20 làm thanh xà tập, và một mặt thảm EVA hoặc mặt sàn gần giống sân thi.

### 7.3. Đồ mang đi thi

- Robot, tay cầm, pin đã sạc và pin dự phòng, bộ sạc nếu được phép.
- Cờ thi và cờ dự phòng giống hệt nhau.
- Động cơ dự phòng, servo S1 và S3 dự phòng, cánh gạt con lăn, dây tời đã cắt sẵn, đầu móc dự phòng nếu tháo lắp nhanh.
- Vít, đai ốc, dây rút, băng keo, nhãn dây, dụng cụ tay đúng cỡ.
- Máy tính có chương trình thi, chương trình dự phòng gần nhất đã thử, cáp nạp.
- Engineering Notebook, bảng phím, phiếu tự kiểm mục 12, ảnh đấu dây chuẩn.
- Hộp vận chuyển có chèn cố định tay móc và khay. Không để robot lăn trong hộp.

Không mang theo cơ cấu chưa thử để lắp tại sân. Ngày thi chỉ thay món hỏng bằng món giống hệt đã thử.

---

## 8. Quy trình chế tạo từng bước

Mỗi bước có mốc kiểm tra. **Không qua bước sau khi mốc kiểm tra chưa đạt**, trừ khi ghi rõ lý do vào Engineering Notebook và có ngày quay lại sửa.

### Bước 0. Đo và làm dưỡng

1. In hoặc kẻ ô 300 × 300 mm, vạch chiều cao 850 mm, vạch tổng mở rộng 500 mm.
2. Làm dưỡng lỗ cờ Ø45 sâu 45 mm và thanh xà tập ống Ø20 ở cao 650 mm.
3. Dựng núi tạm theo kích thước tầng V3, nhưng để các tầng chỉnh được chiều cao.
4. Mua bóng bàn Ø40 cam và xanh để mọi phép thử dùng đúng bóng.

**Mốc đạt:** cả đội chỉ được đâu là giới hạn luật, đâu là số tạm chờ BTC.

### Bước 1. Khung và đế bánh

Lắp khung thấp, M1, M2, bánh phụ, khay pin, mạch và công tắc. Chưa lắp khay bóng và tay móc.

**Mốc đạt:** xe chạy thẳng, quay tại chỗ, dừng chắc, tắt công tắc là dừng toàn bộ, không dây nào chạm bánh. Đo tốc độ ở mức 60 trên mặt tập.

### Bước 2. Con lăn và dốc

Lắp M3, con lăn, mép hớt, dốc và thành dẫn. Để trục con lăn chỉnh được khe hút.

**Mốc đạt:** bóng rời và bóng trong đống đều vào được dốc; đảo chiều nhả được bóng kẹt; 10 lần lái qua đống bóng không có bóng kẹt dưới gầm.

### Bước 3. Khay, máng và cửa xả

Lắp khay mica trong, S1 nghiêng khay, S3 cửa xả, máng trước. Lập trình bốn nấc khay.

**Mốc đạt:** chở 8–12 bóng qua vòng chạy và quay mà không rơi; xả bóng cam vào ô 600 × 600; xả bóng xanh từng ít lên dưỡng núi. S1 không kêu, không nóng bất thường, không tự tụt nấc.

### Bước 4. Tay cờ và lá cờ

Làm ba lá cờ giống nhau, tay S4, kẹp S2, vạch ngắm và cữ trước núi.

**Mốc đạt:** tổng chiều dài khi vươn hết ≤ 490 mm theo thiết kế; cắm được vào dưỡng lỗ từ vị trí dừng chuẩn; rút tay không kéo đổ cờ.

### Bước 5. Tay móc và tời

Lắp tay móc, đầu móc con lăn, S5, tời M4, dây và điểm dẫn hướng. Thử đầu tiên với vật nặng thay robot hoặc có người đỡ robot, không treo robot thật lên cao ngay lần đầu.

**Mốc đạt:** móc qua ống Ø20, dây không trượt khỏi tang, tời nâng và giữ được tải thử, nhả xuống có kiểm soát, tháo bằng tay được.

### Bước 6. Gộp toàn xe và cân chỉnh

Lắp đủ mọi cụm, bó dây, ghi nhãn, cân robot, đo kích thước xuất phát và mọi tư thế mở rộng.

**Mốc đạt:** đúng 4 động cơ DC, 5 servo, 1 mạch, 2 pin trong khay, có công tắc; không cơ cấu nào chạm nhau trong hành trình; khối lượng ghi vào sổ.

### Bước 7. Chương trình thi đấu

Nạp bảng phím mục 6, giới hạn góc servo, nấc khay, chế độ chậm, khóa an toàn. Lưu phiên bản có ngày và người sửa.

**Mốc đạt:** học sinh lái không cần nhìn bảng phím; bật nguồn xe không tự chạy; mất tay cầm xe dừng.

### Bước 8. Tập trận và sửa theo số liệu

Chạy bảng thử mục 9, rồi tập trận đủ 3 phút với đồng hồ và bạn gọi giờ. Mỗi buổi chỉ sửa một hoặc hai lỗi lớn nhất, thử lại ngay lỗi đó.

**Mốc đạt:** có số liệu lặp lại, không chỉ có một lần làm được. Robot chỉ được gọi là sẵn sàng khi đạt các mốc ở mục 9 trong nhiều buổi khác nhau.

---

## 9. Thử nghiệm và tiêu chí đạt đo được

Các mốc dưới đây là **đề xuất nghiệm thu của đội**, không phải tiêu chí của BTC. Ghi cả lần hỏng; chỉ ghi lần đạt sẽ làm đội tưởng robot chắc hơn thật.

### 9.1. Bảng tiêu chí đạt

| Khả năng | Cách thử | Mốc đề xuất |
|---|---|---|
| Chạy thẳng và quay | Đi thẳng 2 m, quay 360° tại chỗ, 10 lần mỗi việc | 9/10 lần không kẹt, không lật, không tuột dây |
| Lấy bóng rời | 10 bóng đặt rời, lái lấy từng quả | Ít nhất 9/10 quả vào khay |
| Lấy bóng trong đống | Đống 15 bóng một màu, một lượt lái có bấm giờ | Lấy được 8–12 quả, không bóng kẹt dưới gầm, không phải dùng tay gỡ |
| Chọn màu | Vùng lẫn cam và xanh, gọi màu trước lượt, 10 lượt | Ít nhất 8/10 lượt khay không có bóng sai màu |
| Giữ bóng | Khay đầy mục tiêu, chạy vòng, quay gấp, dừng gấp | Không rơi bóng trong 9/10 vòng |
| Xả bóng cam | 10 lượt vào ô 600 × 600 không thành chắn | Ít nhất 90% bóng đã xả nằm hẳn trong ô sau khi xe lùi ra |
| Xả bóng xanh từng rãnh | Mỗi rãnh 10 lần thả, đếm bóng nằm đúng rãnh | Rãnh 1 và 2 ít nhất 8/10; Rãnh 3 ít nhất 7/10 trong bản đầu, nâng dần |
| Đủ ba rãnh | Một lượt hoặc hai lượt xanh liên tiếp, 10 lần | Ít nhất 7/10 lần cả ba rãnh đều có bóng |
| Cắm cờ | Từ vị trí dừng chuẩn, 10 lần, bấm giờ từng lần | Ít nhất 8/10 lần cờ đứng vững sau khi rút tay; ghi thời gian trung bình |
| Móc thanh xà | Ống Ø20 cao 650, 10 lần vào móc | Ít nhất 9/10 lần móc qua thanh không cần người đỡ |
| Nâng và giữ | Nâng robot đủ pin và cờ, giữ 30 giây, 10 lần | 10/10 lần không rơi; ít nhất 8/10 lần không tụt rõ rệt. An toàn không lấy mốc thấp |
| Lái dọc thanh | Móc ở Đất, lái chậm sang vị trí Nước trên sân tập | Ít nhất 7/10 lần tới được mà móc không tuột, trước khi đưa vào chiến thuật thi |
| Đủ trận | Trận tập 10 giây chờ + 3 phút, có gọi giờ | Hoàn thành 5 trận liên tiếp không sửa cơ khí giữa trận |
| Pin | Một bộ pin chạy các trận tập liên tiếp, ghi số trận và dấu hiệu yếu | Biết chắc một bộ pin dùng được bao nhiêu trận; ngày thi thay pin trước ngưỡng đó |
| Va chạm nhẹ | Chạm rào, chân núi và robot tập ở tốc độ thi đấu có kiểm soát | Không gãy, không tuột dây, không lệch trục con lăn hay tay cờ |
| Mất điều khiển | Tắt tay cầm khi xe chạy chậm; bật lại theo quy trình | Xe dừng, không tự chạy tiếp ngoài ý muốn |

### 9.2. Bảng ghi kết quả thử

Chép bảng này vào Engineering Notebook hoặc bảng tính của đội. Mỗi dòng là một buổi thử một khả năng.

| Ngày | Phiên bản robot/chương trình | Khả năng thử | Số lần thử | Số lần đạt | Thời gian trung bình | Lỗi chính | Việc sửa tiếp theo | Người thử |
|---|---|---|---:|---:|---:|---|---|---|
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |

Khi sửa một cụm, thử lại đúng bài thử cũ trước khi tập trận. Nếu không, đội sẽ không biết lần sửa đó tốt lên hay chỉ may mắn trong một trận.

### 9.3. An toàn khi thử leo

- Lần đầu nâng tải thay thế hoặc có người đỡ hai bên; không đứng dưới robot đang treo.
- Thanh xà tập phải chắc hơn tải robot và không lật được.
- Kiểm dây tời, đầu buộc dây và móc trước mỗi buổi leo.
- Pin yếu không dùng để nghiệm thu tời.
- Robot rơi một lần là dừng buổi leo để kiểm khung, trục bánh, mạch và pin, không nâng lại ngay.

---

## 10. Lỗi dễ bị phạt và cách thiết kế để tránh

Mức phạt dưới đây theo bảng mã lỗi ở nhánh 2 web đội.

| Mã | Lỗi và mức phạt theo nhánh 2 | Thiết kế phòng tránh | Cách lái phòng tránh |
|---|---|---|---|
| P12 | Leo núi, trèo lên núi. Lần 1 cảnh cáo, sau −5 | Cữ mềm ở mũi xe, váy chắn thấp, bánh không đặt quá sát miệng hút, máng và tay cờ với qua chân núi để xe không cần tiến lên núi | Dừng khi cữ chạm chân núi; không cố tiến thêm để máng gần hơn. Tầng chân núi chỉ dày 15 mm nên bánh leo lên rất dễ |
| S02 | Vươn ra ngoài rào sân. Thẻ vàng −10 | Mọi cơ cấu chỉ vươn về trước, có phím thu an toàn, tay cờ và máng thu gọn, tay móc không quét ngang | Thu tay và máng trước khi tới gần rào. Khi leo, thanh xà sát rào nên chỉ giơ móc theo hướng đã tập, không vươn tay cờ |
| P10 | Cán cờ của robot khác trên sàn. Cảnh cáo theo bảng nhánh 2 | Cờ của đội kẹp chắc, chân cờ lớn khó lăn xa, mũi xe không có lưỡi thấp sắc | Bạn quan sát gọi vị trí cờ rơi; không lái qua khu vực có cờ nằm trên sàn |
| G15 | Chặn robot đội bạn quá 5 giây, trừ khi ở Vùng Bảo Vệ/Khu Tiếp Tế theo bảng nhánh 2. Thẻ vàng −10/cảnh cáo | Xe ngắn, quay tại chỗ được, chế độ chậm để thoát chỗ hẹp | Hẹn tuyến chạy với đồng minh; kẹt nhau thì một xe lùi ngay, không cùng cố tiến. Không đỗ chắn miệng Khu Chữa Cháy hay ô thang |
| Bóng sai chỗ | −3/quả, trừ trước hệ số thang theo máy tính điểm web | Khay trong nhìn thấy màu, một màu mỗi lượt, con lăn đảo chiều được, cửa xả mở hé được | Gọi màu trước lượt, bạn quan sát kiểm khay trước khi xả, không xả khay lẫn màu lên núi |
| Bóng xanh nằm trong Khu Chữa Cháy | Mỗi quả sai chỗ −3; dọn được và đưa lên núi có thể lãi ròng lớn theo chiến thuật web | Con lăn lấy được bóng trong ô phẳng mà không hất bóng cam ra quá nhiều | Chỉ dọn khi ô có nhiều bóng xanh và không phá đống bóng cam đã ghi điểm. Đây là việc của robot được phân công, không phải cả hai robot cùng lao vào |
| Hết giờ khi đang leo | Không có mã lỗi riêng trong nguồn; rủi ro là không được tính mức leo | Tời giữ được khi nhả phím, móc có lẫy thụ động, quy trình leo ngắn | Có mặt ở ô thang khi còn 30–40 giây; bạn quan sát gọi giờ, người lái không tự đoán giờ |
| Robot tự chạy trong 10 giây đầu | Luật: robot đứng yên trong 10 giây xả bóng | Không lệnh di chuyển khi khởi động, vùng chết cần gạt đủ rộng | Tay rời cần cho tới hiệu lệnh; Human Player làm việc của mình, người lái quan sát bóng rơi |

Một điểm cần BTC làm rõ: bảng G15 nhắc Vùng Bảo Vệ, trong khi hồ sơ dán sàn V3 không có ô Vùng Bảo Vệ. Không tự cho rằng được chặn ở một khu vực nào đó.

---

## 11. Chiến thuật trận 3 phút

### 11.1. Chia việc với robot đồng minh

Chiến thuật mặc định cho hai robot cùng liên minh:

- **Robot bóng xanh và cờ:** ưu tiên một núi chính, làm đủ ba rãnh, cắm cờ, sau đó mới giúp bóng cam hoặc núi thứ hai.
- **Robot bóng cam và dọn sân:** đưa bóng cam về Khu Chữa Cháy, dọn bóng xanh sai chỗ nếu làm được mà không phá điểm cam, hỗ trợ rãnh còn thiếu khi được gọi.
- **Cả hai đều phải leo.** Không phân công một robot “hy sinh không leo” trừ khi robot đó hỏng cơ cấu leo. Mỗi robot Nước là +0,20 hệ số của cả trận.

Nếu cả hai robot đều là HG-1, vẫn chia việc như trên. Hai robot giống nhau có lợi ở phụ tùng và tập luyện, nhưng trong trận không được làm cùng một việc ở cùng một chỗ.

Trước trận phải hẹn với cả liên minh còn lại ở mức luật cho phép: núi nào ai lo, ai vào ô thang trước, tuyến nào tránh nhau. Điểm là điểm chung của bốn đội, nên chen nhau ở một núi là tự làm mất điểm của mình.

### 11.2. Mốc giây đề xuất

Đồng hồ dưới đây tính từ lúc bắt đầu 3 phút thi đấu, sau 10 giây xả bóng. Đây là **đề xuất để tập**, phải sửa theo thời gian thật đo ở mục 9.

| Thời gian | Robot xanh/cờ | Robot cam/dọn sân | Bạn quan sát gọi gì |
|---|---|---|---|
| 10 giây trước trận | Đứng yên, nhìn bóng xanh rơi gần núi chính | Đứng yên, nhìn bóng cam và đường vào Khu Chữa Cháy | Màu lượt đầu, núi chính, tuyến chạy |
| 0:00–0:35 | Lượt xanh đầu, đưa lên rãnh cao và rãnh giữa | Lượt cam đầu vào giữa Khu Chữa Cháy | Khay có sai màu không |
| 0:35–1:10 | Hoàn thiện ba rãnh núi chính | Lượt cam thứ hai hoặc dọn bóng xanh sai chỗ | Rãnh nào còn thiếu |
| 1:10–1:35 | Cắm cờ; chỉ thử lại tối đa một lần | Tiếp tục cam, không vào khu vực tay cờ đang vươn | Cờ đứng chưa, còn bao nhiêu giờ |
| 1:35–2:15 | Lượt xanh núi thứ hai hoặc giúp cam, tùy điểm đang thiếu | Lượt cam cuối có ích | Chốt lượt cuối, không bắt đầu lượt dài mới |
| 2:15–2:30 | Xả hết bóng đang chở, thu tay và máng | Xả hết bóng đang chở, thu cơ cấu | “Thu xe, về thang” |
| 2:30–2:45 | Robot leo trước vào ô vàng, móc thanh | Robot còn lại chờ ngoài tuyến, không chắn ô | Ai leo trước, móc qua thanh chưa |
| 2:45–3:00 | Lái dọc thanh nếu đã tập chắc, tời nâng và giữ | Vào móc và nâng ở phần thanh còn lại | Đếm ngược, không gọi thêm việc mới |

Chiến thuật trên web gợi ý canh 15–20 giây cuối để về thang. Với robot thật và hai robot cùng một thanh, tài liệu này đề xuất bắt đầu về thang sớm hơn, khi còn 30–45 giây, cho tới khi số liệu tập chứng minh đội leo chắc trong ít giờ hơn. Mất một lượt bóng ngắn rẻ hơn mất hệ số.

### 11.3. Quyết định nhanh trong trận

- Khay lẫn màu: không xả lên núi. Xử lý theo quy trình đã tập rồi làm lượt mới.
- Cắm cờ trượt lần hai: bỏ cờ, quay lại bóng và leo.
- Tời nâng chậm: bỏ mục tiêu Nước, giữ chắc Đất hoặc Chạm.
- Đồng minh kẹt ở ô thang: không chen vào. Chờ ở vị trí không chắn đường hoặc làm một việc bóng rất gần nếu còn giờ.
- Bóng cam trong ô bị xô ra mép: không lái vào giữa đống bóng để sửa từng quả. Chỉ sửa nếu một lượt đi qua nhẹ đưa được nhiều bóng vào lại.
- Còn dưới 20 giây mà chưa móc: mục tiêu duy nhất là chạm hoặc móc chắc thanh, không làm thêm bóng.

---

## 12. Danh sách kiểm tra trước trận và 24 mục kiểm tra

Nguồn đang giữ nói robot phải qua đủ **24 mục kiểm tra** của Luật V4, nhưng không có danh sách gốc đủ 24 mục. Bảng dưới đây là **24 mục tự kiểm đề xuất của đội**, xếp để không bỏ sót các tiêu chí luật đã biết. Khi có phiếu gốc của BTC, thay bảng này bằng phiếu gốc và giữ lại các mục an toàn thừa.

### 12.1. Hai mươi bốn mục tự kiểm đề xuất

| # | Mục kiểm | Đạt khi |
|---:|---|---|
| 1 | Chiều rộng xuất phát | ≤ 300 mm, đo cả bánh và đầu vít |
| 2 | Chiều dài xuất phát | ≤ 300 mm, tay và máng đã thu |
| 3 | Chiều cao | ≤ 850 mm không tính cờ |
| 4 | Mở rộng máng xả | Tổng chiều dài trong giới hạn đã chốt với BTC |
| 5 | Mở rộng tay cờ | Tổng chiều dài trong giới hạn; HG-1 mục tiêu ≤ 490 mm |
| 6 | Mở rộng tay móc | Không vươn ngang hoặc sau ngoài chiều đã khai |
| 7 | Mạch ThingBot | Đúng 1 mạch |
| 8 | Tay cầm PS2 | Đúng 1 bộ điều khiển thi đấu, đủ phím |
| 9 | Pin | Đúng 2 pin 18650 trong khay |
| 10 | Khay pin | Pin không lăn, không tuột khi nghiêng xe |
| 11 | Công tắc nguồn | Có, tới được, tắt là mất nguồn động cơ và servo |
| 12 | Động cơ DC | Không quá 4, kể cả động cơ gắn trên xe không dùng |
| 13 | Servo | Không quá 5 |
| 14 | Dây điện | Không chạm bánh, con lăn, trục quay, cạnh sắc |
| 15 | Bánh và gầm | Bánh chắc, gầm không kẹt bóng Ø40 |
| 16 | Con lăn | Quay đúng chiều, đảo chiều được, không lỏng trục |
| 17 | Khay và cửa xả | Đủ nấc, cửa đóng kín, không tự mở |
| 18 | Tay cờ và kẹp | Vươn, thu, kẹp, nhả đủ hành trình |
| 19 | Lá cờ | Chân cờ vừa dưỡng lỗ Ø45 sâu 45, đứng vững |
| 20 | Móc leo | Qua được ống Ø20, lẫy và con lăn còn tốt |
| 21 | Dây tời | Không sờn, không trượt tang, đầu buộc chắc |
| 22 | Cạnh sắc và đầu vít | Không có cạnh cắt, vít thò nguy hiểm |
| 23 | Chương trình | Đúng phiên bản thi, đúng bảng phím, bật nguồn không tự chạy |
| 24 | Tài liệu và đội | Engineering Notebook, phân vai, pin dự phòng, cờ dự phòng đã sẵn |

### 12.2. Kiểm nhanh ngay trước mỗi trận

1. Pin đúng bộ đã sạc, khay pin đóng, công tắc tắt khi mang xe.
2. Cờ đã kẹp đúng vạch, tay cờ thu, khay rỗng, cửa xả đóng.
3. Dây tời không rối, móc ở tư thế xuất phát, con lăn không kẹt bóng tập.
4. Bật nguồn, thử nhẹ hai bánh, con lăn, một nấc khay, kẹp cờ và móc theo quy định của khu vực chuẩn bị.
5. Đặt xe đúng ô Xuất phát, đúng hướng tuyến đầu tiên.
6. Người lái, bạn gọi giờ và Human Player nhắc lại ba việc: màu lượt đầu, núi chính, ai leo trước.
7. Mười giây xả bóng: tay rời cần, chỉ quan sát.

Sau mỗi trận: tắt nguồn trước khi tháo robot khỏi thanh, đỡ thân robot khi nhả tời, kiểm dây tời và móc, ghi lỗi vào sổ trước khi sửa.

---

## 13. Việc phải xin hoặc đo từ BTC trước khi chốt kích thước cuối

### 13.1. Câu hỏi gửi BTC

Gửi các câu này nguyên văn hoặc rút gọn, và lưu câu trả lời vào Engineering Notebook:

1. Xin phiếu **24 mục kiểm tra robot** gốc của Luật V4.
2. “Mở rộng một chiều tối đa 500 mm” nghĩa là tổng kích thước theo chiều đó tối đa 500 mm, hay phần vươn thêm tối đa 500 mm? Đo trong tư thế nào?
3. Chiều cao mặt Rãnh 1, Rãnh 2, Rãnh 3 và đỉnh núi sau khi lắp xong là bao nhiêu? Bóng nằm thế nào thì tính ở rãnh đó?
4. Lá cờ đội tự chế tạo có giới hạn kích thước, khối lượng, vật liệu và chiều dài cán không? Mỗi robot được mang mấy cờ, mỗi đội được cắm mấy núi?
5. Điều kiện tính **Chạm, Đất, Nước** là gì: vị trí móc hay thân robot, bánh có phải rời sàn hoàn toàn không, phải giữ tới lúc nào, robot chạm sàn khi di chuyển dọc thanh có sao không?
6. Thanh xà chốt dài 1.300 hay khoảng 1.400 mm? Chiều cao 650 mm đo tới tâm ống hay mặt trên ống? Vạch Đất/Nước nằm chính xác ở đâu trên sân thi?
7. Cuối trận còn Vùng Bảo Vệ không, hay chỉ leo Thang Cứu Hỏa theo V4? Nếu còn, ô đó ở đâu và điểm thế nào?
8. Động cơ DC có bắt buộc là động cơ TT trong kit không? Servo có giới hạn cỡ hoặc lực không? Cảm biến và mạch phụ được dùng tới đâu?
9. Pin 18650 có quy định điện áp, dung lượng, hãng, cách nối và thay pin giữa các trận không?
10. Robot có giới hạn khối lượng, vật liệu khung, cạnh sắc, dây tời và cơ cấu treo không?
11. Bóng sai chỗ, lỗi nhẹ và thẻ vàng trừ trước hay sau hệ số thang trong cách tính chính thức?
12. Human Player được làm gì ngoài mở Hộp Phân Phối trong 10 giây đầu? Khu Tiếp Tế dùng thế nào trong luật V4 thật?
13. Hai robot trên cùng thanh xà có khoảng cách hoặc thứ tự bắt buộc không? Robot rơi hoặc làm rơi robot khác bị xử lý thế nào?
14. Có buổi đo sân, chạy thử sân thật hoặc ảnh kích thước núi lắp xong để các đội căn cơ cấu không?

### 13.2. Số phải đo trên sân thật

| Số cần đo | Vì sao |
|---|---|
| Chiều cao ba rãnh, đỉnh núi, mép trong và mép ngoài từng rãnh | Chốt nấc S1 và chiều dài máng |
| Vị trí tâm lỗ cờ so với mép chân núi ở cả bốn phía | Chốt tầm với tay cờ và vị trí dừng chuẩn |
| Chiều cao thanh xà tới tâm và mặt trên ống, hướng chéo, vị trí vạch Đất/Nước | Chốt tay móc và tuyến lái dọc thanh |
| Khoảng trống thật quanh ô thang, cột thang và rào | Biết xe quay được tới đâu, tay móc có quét vào cột không |
| Mặt thảm EVA, mép tấm thảm, độ bám bánh | Chốt bánh, khoảng sáng gầm và tốc độ |
| Bóng thi thật: đường kính, độ móp, độ nảy | Chốt khe hút và tốc độ xả |
| Vị trí bóng rơi sau khi mở hộp, nhiều lần | Chốt tuyến lượt đầu và nơi bóng lẫn màu nhiều nhất |

### 13.3. Rủi ro còn lại

| Rủi ro | Mức ảnh hưởng | Cách giảm |
|---|---|---|
| Tời không nâng nổi hoặc robot tụt xuống | Cao nhất về điểm và an toàn | Xe nhẹ, tang nhỏ, ròng rọc 2:1 nếu cần, thử giữ 30 giây, nấc dự phòng Đất/Chạm |
| Tay cờ không tới tâm núi trong luật mở rộng | Cao | Xe dài 265 mm, tầm với tính trước, xin BTC làm rõ luật 500 mm |
| Bóng xanh nảy khỏi rãnh | Cao | Máng thấp sát đích, xả từng ít, lót mềm, không bắn bóng |
| Khay lẫn màu | Trung bình tới cao | Một màu mỗi lượt, khay trong, bạn quan sát kiểm trước khi xả |
| Hai robot chen nhau ở ô thang | Cao | Hẹn thứ tự, về thang sớm, tập cùng đồng minh |
| S1 yếu khi khay đầy | Trung bình | Trục gần trọng tâm, lò xo trợ lực, phương án hai servo đồng bộ |
| Mất điều khiển hoặc sập nguồn lúc tời | Cao | Dây và đầu nối chắc, thử pin cuối trận, mất tay cầm thì dừng |
| Luật cuối khác bản web | Cao | Cơ cấu chỉnh được, không cắt cứng theo số tạm, hỏi BTC sớm |
| Học sinh tập không đủ giờ | Cao | Một bảng phím, một thứ tự nhiệm vụ, tập theo bảng đo, không đổi cơ cấu sát ngày thi |

---

## Phụ lục A. Phiếu chốt thiết kế một trang

Dán phiếu này ở bàn lắp robot. Chỉ sửa khi có số đo mới và ghi ngày sửa.

```text
ROBOT: ThingBot HG-1
Xuất phát mục tiêu: 275 rộng x 265 dài x khoảng 700 cao (mm, chưa tính cờ)
Mở rộng: chỉ về trước, tổng dài tối đa 490 mm theo thiết kế
Khối lượng mục tiêu: <= 2,2 kg cả pin và cờ

M1 bánh trái | M2 bánh phải | M3 con lăn hút | M4 tời leo
S1 nghiêng khay | S2 kẹp cờ | S3 cửa xả | S4 tay cờ | S5 móc leo

Bóng: bàn Ø40, một màu mỗi lượt, mục tiêu 8-12 quả
Núi: chân 415 x 413, lỗ cờ Ø45 sâu 45, chiều cao rãnh chờ đo thật
Thang: ống Ø20, cao 650, Đất phía rào, Nước phía Hộp Phân Phối
Cờ: chân nút côn 36-42, tay với ngoài mũi khoảng 225
Leo: servo định vị móc, tời DC nâng thân, giữ được khi nhả phím

Không làm: bắn bóng, tháp xoay, vít tải, phân loại hai ngăn,
Mecanum bốn động cơ, tay vươn ngang, cơ cấu chưa thử ngày thi.
```

## Phụ lục B. Thứ tự mua và làm để không tốn tiền oan

1. **Mua hoặc mượn trước:** bóng Ø40, ống Ø20, dưỡng lỗ cờ, vật liệu khung tạm, con lăn và cánh gạt. Thử hút bóng và móc thanh trước khi làm khung đẹp.
2. **Chốt sau khi thử hút:** chiều rộng con lăn, góc dốc, cỡ khay, servo S1.
3. **Chốt sau khi thử tời:** khối lượng tối đa của xe, tang tời, dây, tay móc.
4. **Chốt sau khi đo núi hoặc có trả lời BTC:** nấc khay, chiều dài máng, tay cờ và chân cờ cuối cùng.
5. **Làm cuối cùng:** vỏ trang trí, decal, cảm biến phụ. Trang trí không được che công tắc, khay pin, nhãn dây hay điểm xách.

Nguyên tắc cuối cùng: robot tốt nhất của đội không phải robot nhiều cơ cấu nhất. Đó là robot học sinh lái được mười lần như một, lấy bóng không kẹt, xả không sai màu, cắm cờ không run tay và cuối trận móc chắc thanh xà.
