# Lệnh cải tiến hoàn thiện bot ThingBot HG-1

Ngày 18/12/2026. Dán toàn bộ phần từ **BẮT ĐẦU LỆNH** tới **HẾT LỆNH** vào AI Studio hoặc công cụ đang làm repo fanroc-botsuper.

Mục tiêu lượt này chỉ là **con bot hoàn thiện, phù hợp thực tế**. Khoan làm lệnh in, khoan xuất STL. Việc in để lượt sau, khi bot đã hoàn thiện và Lê chốt.

---

## BẮT ĐẦU LỆNH

Hãy cải tiến con robot ThingBot HG-1 FANROC này cho **hoàn thiện và phù hợp thực tế**. Giữ luật thi, sân, các tab và những thông số đã đúng. Sửa hết các lỗi dưới đây, kiểm thử trọn một trận bằng số, chỗ nào chưa đạt thì tự sửa tiếp trong cùng lệnh này cho tới khi đạt hoặc nói rõ vì sao chưa đạt. Không tự nhận xong nếu không có số kiểm thử. Lượt này **không xuất STL, không xếp bàn in, không làm lệnh in**.

### 1. Sửa hết lỗi đã rà soát

- **Thanh trước vô hình:** hình vẽ đã hở miệng hút nhưng khi con lăn tắt hoặc khay đầy, cả xe vẫn là hộp đặc đẩy bóng ra. Xóa hộp đặc toàn xe, va chạm phải là gầm chữ U thật. Con lăn tắt thì bóng vẫn lăn vào miệng và chạm tấm hớt, con lăn, không bị tường vô hình đẩy dạt.
- **Hút nam châm, dịch chuyển tức thời:** bỏ vùng bắt vươn trước mũi, bỏ việc ép bóng về giữa rồi đưa thẳng tới khay. Bóng chỉ được kéo vào khi chạm thật mặt con lăn.
- **Bánh đỡ trước lấn vùng bóng:** dời bánh đỡ, góc mũi và đệm ra khỏi vùng cấm. Vùng giữa xe trước con lăn, |X| ≤ 118 mm, Y < 105, Z 2,5–42, không có thanh ngang, bánh đỡ, đệm, vít hay dây nào. Hai ray hông giữ cứng và chịu va chạm hai góc.
- **Tấm hớt sai:** tấm hớt PET dày 0,5–0,8 mm, mép vát dài sát sàn Z1,5, không dày 2 mm và cao Z5.
- **Băng quá nhanh:** băng chạy 0,164 m/s, 3 túi cánh mỗi giây, bóng qua băng khoảng 1,13 giây, không nhanh gấp hơn 3 lần thật.
- **Kẹt ngẫu nhiên, xả quá nhanh:** bỏ kẹt ngẫu nhiên 28% và xả 5,6 quả mỗi giây. Kẹt hay không phải do hình học thật; cửa xả định lượng từng hàng bóng.
- **Chưa có tay cầm thật:** thêm điều khiển bằng tay cầm PS2/Gamepad thật, bên cạnh bàn phím.

### 2. Quy luật vận động bóng thật, không kẹt, không vướng

Mỗi quả bóng Ø40 mm là một thực thể riêng, có vị trí, vận tốc, màu và trạng thái, đi đúng đường: sàn → chạm con lăn → túi cánh băng → rơi vào khay → khay → hàng trong máng → miệng máng → rãnh núi hoặc Khu Chữa Cháy. Không mất bóng, không bóng chồng xuyên nhau, không bóng đóng băng khi nhả phím giữa chừng.

- Xe hút bóng ở tốc độ 0,22–0,35 m/s; mặt con lăn khoảng 0,57 m/s. Con lăn Ø60, trục Y38 Z66, khe 36 mm, cánh lược mềm, lực kẹp mục tiêu 0,5–1,5 N mỗi bóng. Bóng lệch hai bên được má dẫn đưa vào; hai bóng chen nhau xử lý bằng hình học, không xuyên nhau.
- Băng 52°, lòng 196±2 mm, 8 cánh cao 25 mm, bóng nằm trong túi cánh và không lăn ngược. Con lăn và băng dùng chung một động cơ nhưng quay ngược chiều nên có đai chéo; đai tròn trượt khi kẹt, đảo chiều nhả kẹt thật.
- Bóng rơi thấp vào khay lót PET trơn liền tấm, độ nảy bóng bàn không làm văng ra ngoài. Khay dốc 7,2°, chứa 8–10 bóng một màu, không bậc lên, không góc kẹt, bóng tự lăn về cổ khay. Cảnh báo khi 8 bóng, chặn hút khi đủ 10.
- Cửa xả gần miệng máng, mở 90°. Chỉ xả khi máng đã tới đúng nấc. Xung cửa riêng từng nấc: rãnh 3 khoảng 0,45 giây, rãnh 2 khoảng 0,30 giây, rãnh 1 khoảng 0,25 giây cho một hàng 2 quả, chỉnh được. Máng dài 180 mm trơn, túi đặt bóng 48 mm, các nấc −88° thu, 9,3° rãnh 3, 25° rãnh 2, 42,7° Chữa Cháy, 44,9° rãnh 1. Vận tốc bóng ra khoảng 0,27 / 0,44 / 0,57–0,64 / 0,56–0,62 m/s, rơi êm vào rãnh, không bật ra. Rãnh 2 mặt lộ chỉ khoảng 29 mm nên ngắm thiên xa, chờ bóng lắng 0,8–1,0 giây rồi lùi thẳng.
- Khóa liên động đúng luật: 10 giây đầu đứng yên chờ xả bóng, không xả khi máng đang thu, không hút khi khay đã đủ 10, hết 3 phút dừng.

### 3. Kích thước đúng, kết cấu thật, truyền chuyển động đầy đủ

- Khung 275 × 265 mm, kể cờ khoảng 285 mm, cao khoảng 675 mm, xuất phát không quá 300 × 300 mm, mở rộng mọi tư thế không quá 500 mm, cắm cờ 494,5/500. Sân 2.400 × 2.400 mm, rào 300 mm, núi cao khoảng 195 mm, mặt rãnh 15/60/115 mm, thanh xà ngang Ø20 cao 650 mm trên trụ đứng.
- Kết cấu chế tạo được bằng nhựa in PLA: thành nhẹ 1,5 mm, chính 2 mm, cứng cáp 3 mm, không mỏng hơn 1,5 mm; dạng giàn có vành, gân và lỗ khoét giảm nhẹ, đường bóng lót PET trơn và không khoét lỗ trên đường bóng. Gầm chữ U, hai má sườn, khay và máng nguyên khối; hộp mạch, pin, cụm động cơ, má băng, cửa, giá servo, tời và cột tách ra để lắp và sửa. Không có khối kín không đưa mạch, động cơ vào được.
- Đúng 4 động cơ vàng TT, 3 servo MG996R đen cho máng, tay cờ và móc, 2 servo 9 g cho kẹp cờ và cửa xả. Hốc động cơ, servo đúng kích thước, kẹp chặt, có rãnh vít và khe luồn dây. Servo máng có đai tăng tốc 1,25:1; tay cờ đai 20T:36T kèm lò xo cân bằng; cột hai đoạn 15×15 và 12×12; tời đai 6:1, tang Ø20 rộng 34 mm, ròng rọc 2:1, cóc giữ, dây đi qua khe đuôi không xuyên khay, nâng xe 70–84 mm.
- Mạch ThingBot, mạch hạ áp nếu cần, đầu thu PS2 và công tắc gọn trong hộp khuất nhiều ngăn dưới khay phía đuôi, mở ra sửa được, dây có rãnh giữ. Pin 2×18650 đặt thấp giữa xe, trượt chỉnh trọng tâm lệch ngang không quá 8 mm rồi khóa chặt, xe không nghiêng khi khay đầy, tay cờ vươn hay leo thang.
- Vẽ đủ trục, vòng bi, đai, puli, tay quay, thanh nối, vít, khay pin và công tắc. Bộ phận lơ lửng, xuyên nhau hoặc tự quay mà không có truyền chuyển động là chưa đạt.

### 4. Điều khiển và màn hình

- Bàn phím là tay cầm PS2 ảo và dùng được tay cầm PS2/Gamepad thật. Bảng nút rõ ràng: lái, lái chậm, hút, đảo chiều nhả kẹt, đổi nấc máng, cửa xả, tay cờ, kẹp cờ, móc, tời, thu an toàn.
- Giữ phím lái mượt theo thời gian thật, bấm được W+A và W+D, tốc độ xe danh định 0,40 m/s, khi đặt bóng có lái chậm chính xác.
- Sân chiếm toàn màn hình, bảng điều khiển tự ẩn, kéo chuột quay góc nhìn, cuộn chuột phóng to thu nhỏ, có phím đổi góc nhìn và toàn màn hình. Đồ họa rõ, đúng tỉ lệ thật, chữ tiếng Việt đơn giản cho học sinh lớp 6–9.

### 5. Kiểm thử hoàn thiện bằng số

Chạy và báo cáo bảng kết quả, từng việc ghi **ĐẠT** hoặc **CHƯA ĐẠT** kèm số:

1. Hút 10 bóng rải trên sân: bao nhiêu quả vào khay, mất bóng phải bằng 0.
2. Bóng lệch hai bên, hai bóng chen nhau, khay đầy 10, nhả phím giữa chừng, đảo chiều nhả kẹt.
3. Xả bóng vào rãnh 3, rãnh 2, rãnh 1 và Khu Chữa Cháy: bao nhiêu quả ra, bao nhiêu quả nằm yên đúng chỗ, có quả nào kẹt hay bật ra không.
4. Cắm cờ đúng lỗ trong giới hạn 494,5/500 mm; móc thanh xà và tời nâng xe 70–84 mm.
5. **Một trận trọn 3 phút:** 10 giây đầu đứng yên, hút bóng, đặt từng rãnh, bóng cam vào Khu Chữa Cháy, cắm cờ, leo thang cuối trận, tính điểm đúng luật.
6. Cùng kịch bản ở 30, 60 và 120 khung hình mỗi giây phải cho cùng kết quả.

Việc nào chưa đạt thì tự tìm nguyên nhân, sửa và kiểm thử lại ngay trong lệnh này. Chỉ khi sửa mãi không đạt mới ghi CHƯA ĐẠT và nguyên nhân cụ thể, không che bằng hoạt ảnh.

### 6. Chuẩn bị cho tương lai, chưa làm bây giờ

Sau này, khi bot đã hoàn thiện và Lê chốt, mới tới việc in. Mục tiêu in của Lê là xếp hết linh kiện lên bàn in 300–400 mm, in đồng loạt chỉ 1–2 lần, in xong bẻ các cầu nối nhỏ ra để lắp, gọn và nhanh, không in lắt nhắt từng miếng. Vì vậy ngay từ bây giờ hãy nghĩ trước kết cấu cho việc đó: ưu tiên chi tiết phẳng và gọn, ít chi tiết rời, chi tiết nhỏ lồng được vào lòng chi tiết lớn, các chi tiết nối được bằng cầu nhỏ bẻ ra được, tránh support thừa. Nhưng lệnh này **không xuất STL, không xếp bàn in, không làm lệnh in**.

Báo cáo cuối gồm: lỗi đã sửa, bảng kiểm thử bằng số, trận 3 phút đạt bao nhiêu điểm, chỗ còn chưa đạt nếu có.

## HẾT LỆNH
