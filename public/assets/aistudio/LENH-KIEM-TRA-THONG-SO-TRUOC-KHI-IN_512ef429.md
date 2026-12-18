# ThingBot HG-1 — Lệnh kiểm tra thông số từng bộ phận trước khi xuất file in 3D

> 18/12/2026. Số chuẩn lấy từ ba bản hiện hành: thiết kế in 3D PLA khổ 300–400 mm, truyền chuyển động toàn xe, và bản mica chốt khi cần số gốc. Chỗ ba bản lệch nhau, file này dùng số mới nhất và ghi rõ. **Chưa CAD chi tiết, chưa in thử, chưa chế tạo — kiểm tra đạt trên mô hình không có nghĩa xe thật chắc chắn chạy.**
>
> Hệ tọa độ: **Y0 ở mũi xe, dương về phía sau; Z0 mặt thảm; X0 tâm xe.** Đơn vị mm, độ, kg·cm trừ khi ghi khác. Dung sai ghi “đề xuất” là tiêu chí nghiệm thu của đội, không phải số ban tổ chức.

## Dùng file này theo 2 cách

1. **Dán vào Google AI Studio:** sao chép toàn bộ phần từ dòng `===== BẮT ĐẦU LỆNH =====` tới dòng `===== HẾT LỆNH =====`, dán vào ứng dụng **ThingBot HG-1 Thực Chiến** (https://ai.studio/apps/3bdcb07d-6261-44b9-8dbd-17212e764454). Lệnh tự chứa đủ số chuẩn, không cần đính kèm file khác.
2. **Kiểm tra tay:** in chính các bảng trong khối lệnh, đội điền cột “Số trong mô hình / số đo thật” và “Kết luận” cho từng dòng trước khi gửi in. Không bỏ dòng nào; dòng không áp dụng phải ghi lý do.

**Ba kết luận duy nhất được phép:** `ĐẠT` · `CHƯA ĐẠT` · `THIẾU SỐ`. Không có “gần đạt”, “ước đạt”, “đạt trên hình vẽ”.

---

===== BẮT ĐẦU LỆNH =====

# LỆNH: TỰ KIỂM TRA TOÀN BỘ THÔNG SỐ THINGBOT HG-1 TRƯỚC KHI XUẤT FILE IN 3D

Bạn đang giữ ứng dụng ThingBot HG-1 Thực Chiến. Việc của bạn lần này **không phải vẽ đẹp thêm**, mà là kiểm tra từng bộ phận trong mô hình của chính bạn có đạt chuẩn chế tạo in 3D hay chưa, sửa chỗ sai, và chỉ khi qua hết cổng ở cuối lệnh mới chuẩn bị xuất file in.

Giữ nguyên: 5 tab hiện có, luật FANROC, sân thật, và mọi số chuẩn dưới đây. Không tự đổi số chuẩn cho dễ đạt. Không thêm động cơ, servo hay cảm biến ngoài 4 DC + 5 servo.

## Luật kiểm tra bắt buộc

1. **Không có số trong mô hình thì ghi `THIẾU SỐ`, tuyệt đối không tự nhận đạt.** Mỗi dòng phải trích số thật đang có trong mô hình/mã của bạn (kích thước, tọa độ, góc, tỉ số), không chép lại số chuẩn rồi ghi đạt.
2. **Hình vẽ và chữ ghi phải khớp nhau.** Chữ ghi con lăn Ø60 mà hình vẽ thanh chữ nhật là `CHƯA ĐẠT`. Chữ ghi dây tời qua khe đuôi mà hình dây xuyên khay là `CHƯA ĐẠT`.
3. **Bộ phận lơ lửng, xuyên nhau, không điểm tựa, hoặc tự quay mà không có truyền chuyển động nối tới động cơ/servo là `CHƯA ĐẠT`**, dù kích thước đúng.
4. **Phải lái thử thật trong mô phỏng, không chỉ đọc mã:** hút bóng lên khay, xả từng quả, đặt bóng từng rãnh, cắm cờ, đặt móc và tời nâng xe. Rà soát sáng 18/12/2026 cho thấy lái qua cụm bóng nhiều lần khay vẫn **0/10**, bóng bị đẩy dạt — tình trạng đó là `CHƯA ĐẠT` nghiêm trọng nhất, phải sửa và chứng minh khay lên bóng thật.
5. Bóng xuyên qua bộ phận, tự dính vào rãnh, hay teleport lên khay đều là `CHƯA ĐẠT`. Bóng phải đi: sàn → khe con lăn → băng gạt → khay → cổ họng → máng → cửa → túi đặt bóng.
6. Số chưa đo thật ở sân/kit (mục L) không được bịa thành số đã đo. Ghi `THIẾU SỐ — chờ đo thật` và giữ chi tiết liên quan ở trạng thái chưa xuất bản cuối.
7. Sửa xong phải kiểm tra lại toàn bộ bảng, không chỉ dòng vừa sửa, vì sửa một cụm thường làm xuyên cụm khác.

## Báo cáo bạn phải xuất

A. **Bảng kiểm tra đầy đủ** theo đúng mã dòng dưới đây: `Mã | Bộ phận | Số chuẩn | Số trong mô hình của bạn | ĐẠT/CHƯA ĐẠT/THIẾU SỐ | Cách bạn đã kiểm | Chỗ sai và cách sửa`.
B. **Kết quả lái thử bằng số:** hút được mấy bóng trong mấy giây, khay lên mấy quả, xả mấy nhịp ra mấy quả, bóng ở lại rãnh nào, cắm cờ được hay không, tời nâng bao nhiêu mm. Không viết “chạy mượt” thay cho số.
C. **Danh sách file in** theo mục K, chỉ gồm chi tiết đã đạt; chi tiết chưa đạt để riêng, không trộn vào gói gửi in.
D. **Chỗ còn sai theo thứ tự phải sửa**, và cổng nào chưa qua.
E. Câu kết luận duy nhất một trong ba: `ĐƯỢC IN THỬ COUPON/NGUYÊN MẪU` · `ĐƯỢC GỬI IN CẢ XE BẢN CUỐI` · `CHƯA ĐƯỢC GỬI IN`. Chỉ được nói câu thứ hai khi qua hết cổng mục L.

---

## A. Luật và bao ngoài toàn xe

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| A1 | Ô xuất phát | ≤300×300; xe kể cờ rộng ~285×265, móc thu ~292 | Không tư thế xuất phát nào vượt 300; móc thu thống nhất một số, không ghi 292 một chỗ và ≤298 một chỗ | Đặt xe tư thế xuất phát, đo bao ngoài 3 chiều kể cờ, váy, móc, đệm |
| A2 | Khung | 275×265 | ±1 trong mô hình; gầm in thật co PLA 0,5–0,8 phải bù tỉ lệ | Đo gầm G01 và hai má sườn |
| A3 | Chiều cao | ~675, luật ≤850 không tính lá cờ | Mọi nấc tay cờ/móc/máng ≤850; dưỡng 300×300×850 chỉ là dưỡng luật, không phải kích thước xe | Quét hết hành trình S1/S4/S5, ghi cao lớn nhất từng tư thế |
| A4 | Mở rộng cắm cờ | 494,5/500, chỉ vươn về trước; tay hạ 0° vẫn ≤499; không gờ dừng Ø52 | Dư chỉ 5,5; cữ cứng cơ khí ≤498; kể chân cờ, đầu kẹp, độ đu | Tư thế CẮM và tay ngang, đo từ điểm sau nhất tới điểm trước nhất |
| A5 | Mở rộng máng | R3 421 (461 nếu gắn râu căn 40), R2 406, R1 371, Chữa Cháy 375 | Cả 4 số phải hiện trong mô hình; ≤500 kể váy/râu/tấm cửa mở | Từng nấc, cửa mở hết, đo bao dọc |
| A6 | Mở rộng còn lại | Móc và máng thu trong thân; THU −88° miệng Y16 Z340, váy Y3 | Không chi tiết nào vươn ngang/sau vượt luật | Quét S5, S1 THU, tời căng |
| A7 | Động cơ/servo/pin | Đúng 4 DC + 5 servo, 2×18650, 1 mạch ThingBot, 1 tay cầm PS2, công tắc nguồn | Thừa một động cơ/servo là chưa đạt; công tắc tới được một tay, nhãn BẬT/TẮT | Đếm trong mô hình và bảng cổng |
| A8 | Sân đối chiếu | 2.400×2.400, rào 300, bóng Ø40, núi chân 415×413 cao ~195, mặt rãnh ~15/60/115, lỗ cờ Ø45 sâu 45, xà cao 650 ống Ø20, Khu Chữa Cháy 600×600 | Mặt rãnh 15/60/115 phải có số; thanh xà là thanh ngang trên trụ đứng, không thanh chéo dày | Đo mô hình sân; số núi/xà vẫn chờ đo thật mục L |
| A9 | 24 mục kiểm tra | Đủ 24 mục, mỗi mục có số và kết luận | Mục không có số trong mô hình ghi THIẾU SỐ; bản 24 mục gốc của ban tổ chức đội chưa có — ghi rõ, không nhận là bản chính thức | Đối chiếu từng mục với mô hình |
| A10 | Khối lượng | Xe in PLA ước ~2,70 kg (2,60–2,90), nhựa ~1,02–1,08 kg | Ước tính, không phải số cân; linh kiện phải cân thật | Cộng khối lượng từng cụm, ghi phần ước và phần đã cân |

## B. Gầm, má sườn, thanh gầm/thanh xà — PLA khổ 300–400

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| B1 | G01 gầm nguyên khối | 275×265×~42, giàn vành+gân chéo+boss, không tấm đặc | Brim 8 → 291×281, vừa sát bàn 300; vùng in an toàn 292×292; nếu kẹp bàn ăn mép thì brim 6 + tai chuột hoặc bàn 350–400 | Đặt vào khổ bàn 300 kể brim, chụp/ghi kích thước bao |
| B2 | G02/G03 má sườn L/R | Nguyên mỗi bên 265×178×22, in nằm | Kể brim 281×194; tách khỏi gầm để hạ băng/trục/cassette | Kiểm đường tháo hai má không phá cụm khác |
| B3 | Thanh sau P05 | 269×34×60, tháo nhanh | Cửa rút hộp mạch/pin, mở không dụng cụ | Thử rút hộp mạch và pin qua phía sau |
| B4 | Thanh gầm giữa + ống nhôm | Thanh giữa Y175 trong G01, ống nhôm Ø10 xỏ xuyên nối hai cassette TT | Ống là kim loại thật trong mô hình, không vẽ PLA; lỗ xỏ có khe lắp | Cắt lớp qua Y175, kiểm ống nối hai bên |
| B5 | Bề dày PLA | 1,5 mm=4 wall, 2,0=5 wall, 3,0=7 wall, đầu phun 0,4 | Không chi tiết in nào dưới 1,5; 3,0 ở vành gầm, quanh bánh/TT, boss cột/tời/trục, tai máng; 2,0 giàn/khay/máng/hộp mạch; 1,5 nắp/che | Bảng từng chi tiết ghi thành theo tải |
| B6 | Gân, bo góc, lỗ khoét | Bo trong ≥R4, giàn R6–10, lỗ khoét cách mép ≥8, cách boss ≥10 | Không góc vuông chịu lực; **không lỗ khoét nào trên đường bóng**; lỗ không làm bóng lọt/kẹt | Rà từng lỗ khoét so với đường bóng và đường lực |
| B7 | Infill/layer | Layer 0,20 (giàn lớn 0,24 nếu máy ổn); gyroid 12–18% giàn, 30–40% boss/cassette, 50% răng/puly; trần/sàn 5 lớp | Ghi theo từng file in, không một số cho cả xe | Bảng xuất file mục K |
| B8 | Hướng in và cong vênh | Khối lớn brim 8–10, tai chuột Ø20 ở góc nhọn; thanh chuẩn 200 mm bù co ngót trước gầm/má | PLA co 0,2–0,3% = 0,5–0,8 trên gầm 275; chưa có số thanh chuẩn thì gầm chưa xuất bản cuối | Ghi hướng in từng khối, mặt bám bàn, support |
| B9 | Không khối kín | Trên: băng/khay; sau: mạch/pin/tời; hông: TT/trục/đai | Đưa được mạch, pin, 4 TT, 5 servo, trục, vòng bi, đai vào sau khi in; khay tháo 4 vít mở toàn bộ bụng | Mô phỏng thứ tự lắp 10 bước, từng linh kiện có đường vào thật |
| B10 | Va chạm | Đệm mũi/góc EVA/cao su hy sinh, không in PLA | Chi tiết hy sinh thay được, không gãy vào khung chính | Kiểm mũi, 4 góc, cột, tay cờ |

## C. Bánh, động cơ vàng TT, caster

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| C1 | Bánh chủ động | Lõi PLA Ø65×20 + lốp cao su/silicone; trục Y175 X±122, mặt ngoài bánh X132 | Bánh mua sẵn rộng 26–27 là chưa đạt; khe bánh–má sườn 2,5, đầu vít không thò quá X132 | Đo chồng kích thước ngang hai bên |
| C2 | TT vàng M1/M2 | TT thẳng 70×22×18, trục double-D Ø5,4–5,5, hai mặt phẳng 3,7; nối thẳng bánh | Loại TT thật (thẳng 2 trục/1 trục/chữ L), tâm trục, lỗ vít, tỉ số **chưa đo là THIẾU SỐ** | Đối chiếu hốc với chiếc thật, không chỉ catalog |
| C3 | Cassette TT | 95×70×45 mỗi bên, thành 3 mm, nôi lòng dày 19,5, cao chừa 23,5, ôm hộp ≥30 + gờ ép 0,3–0,4 + đai kẹp vít M3 | Thay cả cụm ~5 phút; hốc hở gió, không bọc kín; siết nhẹ, ép mạnh vỏ vàng làm kẹt bánh răng | Tháo/lắp cassette trong mô hình; kiểm khe gió |
| C4 | Moay-ơ trục D | Lỗ double-D vẽ Ø5,6, phẳng 3,8, vít hãm M3 ép vào mặt phẳng | In mẫu thử giảm dần 0,1; vít hãm trên mặt cong là chưa đạt; có khóa chống tuột thứ hai nếu đầu trục cho phép | Coupon moay-ơ lắp trục thật |
| C5 | Đồng trục hai bánh | Hai trục đồng trục, vuông góc má sườn | Lệch mặt trong hai bánh trước/sau ≤2 (đề xuất) | Thanh thẳng áp hai mặt bánh |
| C6 | Gầm và caster | Gầm Z12; caster bi Ø28 trước Y80 sau Y240 X±122, bánh chủ động thấp hơn caster ~2 | Hốc caster khe <12 mọi phía hoặc kín phía trước; chêm 1 mm chỉnh được, không dán chết | Đặt xe trên thảm, kiểm bánh luôn bám khi ấn mũi/đuôi |
| C7 | Quay tại chỗ | TT giả định 1:48: 0,26–0,47 m/s có tải, quay 360° ~1,5–2,4 s | Đây là tính toán theo TT giả định, không phải kit; bài thử đủ khối lượng trên EVA quyết định | Mô phỏng ghi tốc độ/quay; xe thật thử trên EVA |
| C8 | Mép thảm | Bánh Ø65 không leo được bậc cứng 8 bằng sức máy giả định | Mép thảm thật chưa đo là THIẾU SỐ; chồng >~5 phải xét nâng gầm Z16–18 | Đo mép thảm, không khoét gầm thành khe 20 |

## D. Con lăn, băng gạt, M3

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| D1 | Con lăn hút | Ø60 rộng 240, trục Y38 Z66, khe 36, chỉnh Z58–72; lõi Ø34 + lớp mềm silicone/mút | Khe 36 nén bóng Ø40 có chủ ý, lớp mềm phải mềm thật; khe bên hai đầu <10; hình là trụ có cánh mềm, không thanh chữ nhật | Cắt dọc mũi xe, đo khe và trục |
| D2 | Trục/bi con lăn | Trục thép Ø5 dài ~280, ổ 625 hai đầu trong rãnh chỉnh | Hai ổ đồng trục; lõi bắt trục hai hub, không dán một đầu; vòng hãm/collar hai phía | Quay tay trơn trước khi nối đai |
| D3 | M3 và trục phụ | Trục phụ Ø5 Y72 Z128; một TT kéo cả con lăn và băng | M3 có tọa độ, hốc, trục phụ thật trong mô hình; bộ phận tự quay không đai là chưa đạt | Truy đường truyền từ M3 tới hai trục |
| D4 | Đai chéo con lăn | Đai tròn PU Ø3 **chéo**, bộ B ×1,40 (A–D ×1,20–1,80), mặt con lăn ~0,57 m/s | Con lăn và băng quay ngược chiều nên đai chéo bắt buộc; đai tròn là cầu chì trượt khi kẹt | Kiểm chiều quay hai cụm và chỗ đai chéo không cọ nhau quá mức |
| D5 | Băng gạt | 52°, trục Y102 Z40 → Y216 Z186, GT2 216 răng 32T:32T, 8 cánh mỗi 27 răng, bước ~54, cánh cao 25, ~0,164 m/s | Trong lòng băng **196±2**, không phải 205; hai trục song song lệch tâm–tâm hai bên ≤1; trục trên rãnh căng ±11 | Đo lòng băng, bước cánh, hai trục |
| D6 | Má băng L/R | 212×62×18 mỗi má, tách hai má | Đưa được trục, vòng bi, đai GT2, cánh vào và căng đai; khung băng kín là chưa đạt | Thứ tự lắp cụm băng |
| D7 | Vùng cấm cánh về | Cánh chiều về không chém giá, mạch, hộp điện tử, dây | Kiểm quỹ đạo mũi cánh toàn vòng, kể khi đai chùng | Quay băng đủ vòng, ghi khe nhỏ nhất |
| D8 | Tấm hớt, chắn, mui | Tấm hớt PET có rãnh cánh; khe chắn băng 47±2; mui hai đoạn + ngón xả lược, mặt trong mui cách quỹ đạo bóng ≥8 | Mui R41 đồng tâm cũ chèn bóng 9 là chưa đạt; ngón xả cách mũi cánh 3–5 | Vẽ biên dạng 1:1 R35 mũi cánh, R50 bóng, đáy khay |
| D9 | Đảo chiều nhả kẹt | M3 đảo 0,3–0,5 s khi kẹt thật; đai tròn trượt trước khi TT kẹt cứng lâu | Khay đầy 10 bóng hút tiếp: đai trượt hoặc bóng tụt lại, không gãy cánh/sập nguồn | Thử khay đầy 5 lần |

## E. Khay, cổ họng, máng, cửa — và 18 khe hở đường bóng

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| E1 | Khung khay nguyên khối | 234×206×68; trong lòng 230, đáy Z163→189 dốc 7,2°, góc R≥25, thành 55 trước/65 vùng hứng | Kể brim 250×222; tháo 4 vít; kích thước khay phải hiện số | Đo bao, lòng, dốc, góc |
| E2 | Dung tích | 8–10 bóng một màu, một lớp; hiển thị 0/10 | Khay 12 bóng hoặc bóng lẫn màu trong hình minh họa là chưa đạt; có cách dừng hút khi đủ 10 | Nạp 10 bóng trong mô phỏng |
| E3 | Lót đường bóng | PET 0,8–1,0 trơn liền tấm khay–cổ–lưỡi máng; máng lót PET | Bóng không chạy trên nhựa in trần; không nỉ, không gờ, không vít/snap thò vào đường bóng | Kiểm mọi mặt bóng chạm |
| E4 | Phễu/cổ/mũi chia | Vách bất đối xứng 30°/45°, cổ 96, mũi chia cách cổ 55–65, rộng 12–16 đầu R6–8, tháo được | Mỗi kênh hai bên mũi hoặc <36 hoặc ≥46; kênh 38–44 là bẫy bóng | Đo mặt cắt hẹp nhất hai kênh |
| E5 | Máng | Dài 180, trong lòng 96, thành 32, nắp PET trần khe 46–50, máng ≤6 bóng, túi đặt bóng 48, váy 13 | Khung máng 180×104×60 nguyên khối; bề rộng cửa xả và máng phải có số | Đo lòng, trần, túi, váy |
| E6 | Trục máng S1 | Trục thép Ø5, ổ 625 hai má, 3 lỗ Z160/178/196, cữ −90° và +48° | Trục Ø5 chịu uốn, không treo máng lên spline servo; máng lơ lửng không trục là chưa đạt | Kiểm trục, bi, tai máng, cữ |
| E7 | 5 nấc máng | THU −88° · R3 9,3° miệng Z131 khe xe–núi 71, tổng 421 · R2 25,0° Z84 khe 105, tổng 406 · Chữa Cháy 42,7° Z38, tổng 375 · R1 44,9° Z33 khe 98, tổng 371 | Đủ góc + tổng dài + khe từng nấc; luôn hạ xuống nấc đích; rơ miệng mục tiêu lặp lại ≤0,5° (~1,6) phải chứng minh bằng thử | Từng nấc trên dưỡng núi, đo miệng và bao |
| E8 | Cửa S3 | Tấm cách miệng 20, tâm bóng cách miệng 40; tấm 92×50, trục 52 trên đáy máng, lược silicone 8, lật xuôi **90°** | Cửa mở 60° chỉ nâng mép ~27 là chưa đạt; khe mở 50–55; không nấc hé; khâu mềm nhường được ~15° khi đóng trúng bóng | Mở/đóng đủ hành trình, bóng Ø40 ra thật |
| E9 | Định lượng bóng | Nhịp cửa khởi đầu 0,35/0,65 s đo quay chậm; 1–2 quả/nhịp | 20 xung mỗi nấc: 1–2 quả ≥80%, 0 lần kẹp cứng | Đếm bằng số, không nhận xét chung |
| E10 | Đặt bóng đúng cách | Dừng ngoài chân núi 71/105/98, hạ máng, xung cửa, chờ lắng 0,8–1,0 s, lùi thẳng 60–80 với máng còn thấp rồi mới nâng | Nâng máng ngay hoặc xả liên tục thì bóng phải rơi như thật, không tự dính rãnh | Lái thử R3/R2/R1/Chữa Cháy |

### 18 khe hở đường bóng — kiểm từng chỗ so với bóng Ø40

Quy tắc chung: khe một bóng **46–55**; tránh bề rộng n·D tới n·D+0,2D; khe bóng không được vào **≤12** hoặc có tấm chắn; mọi mối nối **phẳng hoặc xuống bậc** — khay 7,2° chỉ tha bậc lên 0,16, nên bậc lên 0,5 đã dừng bóng cuối. Kiểm mối nối bằng bóng lăn chậm, không bằng mắt.

| Mã | Chỗ | Số chuẩn | Điều kiện đạt |
|---|---|---|---|
| E11 | Khe hút dưới con lăn | 36, chỉnh Z58–72 | Nén 4 có chủ ý; khe bên <10; dò bằng bóng thật 2/lần |
| E12 | Miệng hút giữa đệm cữ | 234 | Ngoài vùng khít 5 bóng |
| E13 | Tấm hớt → chân băng | Khe đoạn cánh 16–20, dải PET 12–14, hở mỗi bên 2–3 | Rãnh >24 bóng lún; <12 cánh cọ |
| E14 | Khe chắn băng | 47±2 | Dưới 45 kẹt bóng móp; mũi cánh tới chắn ~22 <40 |
| E15 | Bước cánh/túi băng | Bước 54, cánh 25 | Một hàng một túi; mép trước tấm chắn vát/loe |
| E16 | Trong lòng băng | 196±2 | 205 là chưa đạt vì 5 bóng bắc cầu |
| E17 | Cửa sổ khay + dải xả | Cửa sổ 208, 4 dải PET | Mặt dải bằng đáy khay ±0,5, không bậc lên |
| E18 | Mui đầu băng | Hai đoạn, cách quỹ đạo bóng ≥8 | Không mui R41 đồng tâm chèn bóng |
| E19 | Độ rơi vào ô hứng | ≤35, đệm mút phẳng | Rơi cao trên mặt cứng nảy khỏi khay |
| E20 | Khay trong lòng | 230, dốc 7,2°, góc R≥25 | Bóng cuối góc sau: ghi số lần tự về cổ/cần lắc/nằm lại |
| E21 | Cổ họng | 96 | Vẫn bắc cầu 3 bóng được; phải có phễu 30°/45° + mũi chia + phím lắc |
| E22 | Mũi chia dòng | Cách cổ 55–65, kênh <36 hoặc ≥46 | Kênh 38–44 là chưa đạt |
| E23 | Lưỡi PET khe quay máng | Chồng đáy máng 15–20, xuống bậc ≤2 | Kiểm cả 4 nấc máng, không chỉ một nấc |
| E24 | Máng trong lòng | 96, thành 32, trần PET 46–50 | Không lớp bóng thứ hai |
| E25 | Cửa S3 mở hết | Khe 50–55 | Khe <42 là đóng hẳn; không nấc hé |
| E26 | Tấm cửa cách miệng | 20, tâm bóng 40 | Chi tiết điều tốc, không dời cửa về gốc khay |
| E27 | Túi đặt bóng | 48, váy 13 | Tiến quá ~8 là túi hẹp hơn bóng; ngắm thiên xa |
| E28 | Gầm xe | Z12 | Chặn bóng; không khoét gầm thành khe 20 |

## F. Tay cờ và kẹp cờ

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| F1 | Trục/tay S4 | Trục Y65 Z375, mặt phẳng tay X+130, tay nhôm 282, trục Ø5 hai ổ 625 | Tay là nhôm, không in PLA gánh lực; puli có vít hãm trên mặt phẳng vát của trục | Đo trục, tay, mặt phẳng ngắm |
| F2 | Truyền S4 | MG996R + đai GT2 20T:36T = 1,8:1, đai kín 200, tâm 71,8 rãnh ±4 | Đai/puli hiện đủ trong hình; servo dưới trục tay; vạch sơn puli/đai chống nhảy răng | Truy đường truyền servo → tay |
| F3 | Lò xo cân bằng S4 | Bắt buộc, trợ ~4,0 kg·cm ở CẮM (~6,5 N tại tay đòn 60), 4 lỗ chỉnh | Lực giữ đầu tay ở CẮM mục tiêu 100–150 g, không về 0; không lò xo là chưa đạt | Cân lò xo ở đầu tay |
| F4 | Nấc tay cờ | CẮM 10,2° · TRƯỚC CẮM 26° · TIẾP CẬN 45° · LEO 60° · CHẠY 82°; cữ trên 84° | Luôn hạ xuống CẮM từ TRƯỚC CẮM; 10 lần hạ, tản mát đầu cờ mục tiêu ≤3 | Quét đủ nấc, đo bao và độ lặp |
| F5 | Cờ và lỗ | Chân côn Ø22→Ø34 dài 42, lỗ Ø45 sâu 45, không gờ Ø52; lá 150×100 | Kể gờ Ø52 là 503,5/500 — chưa đạt; tâm lỗ thật chưa đo là THIẾU SỐ chặn bản cuối | Cắm trên dưỡng lỗ Ø45 sâu 45 |
| F6 | Đầu kẹp treo | Treo tự do, giảm chấn silicone, cữ đu ±12°, khớp mềm ngang ±8, thò trước trục cờ ≤15 | Cờ luôn thẳng đứng; khớp tự về giữa khi không tải | Hạ chậm, đo độ đu |
| F7 | Kẹp S2 | MG90S kim loại 9g, tay quay r7 + thanh nối M3, lò xo đóng ~9,4 N, collar Ø16, khe mở 5–6 | Mất nguồn vẫn kẹp; tay quay/thanh nối không thẳng hàng trong hành trình; SG90 nhựa cho S2 là chưa đạt | Mở/kẹp đủ hành trình, cắt nguồn thử |

## G. Cột, móc S5, tời M4

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| G1 | Cột 2 đoạn | Dưới nhôm 15×15×1,2, trên 12×12×1,2, chồng ≥120, chốt xuyên Ø5 + kẹp R | 12×12 cả hai đoạn là chưa đạt; không chỉ vít ép; hai cột khoan cùng dưỡng | Lồng/tháo cột, đo chồng và rơ đỉnh |
| G2 | Cần và ray | Ray cần X±40; cần = tâm xà −150, đỉnh = cần+40, đỉnh ≤600 theo danh định | Khoảng phủ tâm xà 580–710 phải có số; xà 650 là tâm hay mặt trên chưa đo là THIẾU SỐ | Đặt cần ở hai đầu khoảng phủ |
| G3 | Tay móc S5 | MG996R + đai 1,8:1, tay hai má X±23, trục Ø5 ổ 625 | Tay một thanh X=0 cắt ngang dây tời là chưa đạt; thanh nối hai má gần trục, không ở đầu | Kiểm dây X=0 đi giữa hai má |
| G4 | Nấc S5 | **LEO 12°, NHẢ CÓC 2° chỉ khi giữ R3**; Bowden khe chết ≤6°; bản đầu cóc cố định trong trận | RÚT 35°/THU 28° cũ không nâng đủ — dùng số hòa giải này; tời chỉ chạy khi tay đã rút | Khóa liên động tời–tay móc |
| G5 | Móc yên ngựa | Má nhôm trong lòng 34, phễu miệng 50 bắt lệch X±12, 2 con lăn Ø30 rãnh R11 sâu 5 cách nhau 70, lẫy lò xo, ròng rọc động Ø32 | Con lăn quay trơn khi có tải; mép phễu bo tròn không cào xà | Treo 3 kg trên ống Ø20, kéo ngang ghi lực lăn |
| G6 | Tời M4 | GT2 6:1 (ưu tiên in 16T:96T) → tang Ø20 rộng 34 rãnh xoắn gờ Ø36 → cóc Ø44/18 răng → ròng rọc động 2:1 | Tang rộng 26 cũ là chưa đạt; trục tang ổ bi hai má nhôm, không qua trục nhựa TT; cóc lò xo giữ khi mất nguồn | Truy toàn bộ đường truyền và đường dây |
| G7 | Đường dây | Tang → khe đuôi 11 ở Y255 → puly đổi hướng → ngang trên khay Z~502 → puly cần → nhánh sống Y137 → puly móc Ø32 → nhánh chết Y165 → chốt trên cần | **Dây xuyên khay hoặc xuyên hộp mạch là chưa đạt**; cả hai đầu dây bắt vào xe, đầu chết bắt vào móc là mất 2:1; ống lót mép khe, dây không cọ nhựa | Lần theo dây từng đoạn, xe đu đưa thử cọ |
| G8 | Nâng xe | 70–84, dây thiết kế 19,4 N, ~8–9 s theo TT giả định; mất 20% điện áp 80 mm thành ~16 s | Không kéo tới khi puly chạm nhau; vạch sơn trên dây + giới hạn thời gian; nghiệm thu kể pin cuối trận | Tời tải giả rồi xe thật, ghi mm và giây |
| G9 | Cột/dây tránh khay | Cột không xuyên lòng khay, dây ngoài đường bóng | Bóng rơi từ băng xuống khay không vướng cột/dây | Nạp bóng đầy, quay băng, kiểm va chạm |

## H. Servo, hốc lắp, điện áp

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| H1 | Phân công servo | S1 máng MG996R · S2 kẹp MG90S 9g · S3 cửa 9g · S4 tay cờ MG996R · S5 móc MG996R | Đúng 3 MG996R đen + 2 servo 9g; không ép 9g vào chỗ lực lớn | Bảng servo trong mô hình |
| H2 | Hốc MG996R | Thân 40,7×19,7×42,9; hốc an toàn 41,4×20,7, sâu dưới tai ≥28,5, khe tai 55,5, rãnh vít rộng 3,4 dài 5,2 tâm 48,8×10,0 | Không lỗ tròn cố định khi chưa đo bản sao (tâm lỗ thật 48,0–49,5); rãnh dây ≥12×7; chừa trên tai ≥22 | Coupon lắp chiếc đen thật |
| H3 | Hốc servo 9g | Hốc chung 23,7×13,5 + gờ ép 0,4, sâu ≥19,5, khe tai 33,5, rãnh vít 2,4×4,0 tâm 27,5 | Sừng SG90 21T và MG90S có thể 20T — giữ sừng kèm chiếc; không in spline FDM | Coupon lắp từng chiếc 9g thật |
| H4 | Sừng servo | Sừng kèm theo hoặc kim loại 25T cho MG996R, bắt chi tiết in bằng ≥2 vít M3 | In spline 25T/21T bằng đầu phun 0,4 là chưa đạt | Kiểm từng khớp servo–chi tiết |
| H5 | Góc quét S1 | Máng cần 132,9° (−88° đến 44,9°); mặc định đai GT2 tăng tốc 1,25:1, servo quay ~106° | Chỉ giữ đồng trục 1:1 nếu đo chiếc thật quét ≥145°; chưa đo góc quét thì má đỡ S1 chưa xuất bản cuối | Đo góc quét với xung sẽ dùng |
| H6 | Điện áp | 2S 18650 = 7,4–8,4V; MG996R 4,8–6,6V, 9g 4,8–6V, TT 3–6V | Phải rõ mạch ThingBot có hạ áp servo không; nếu không, UBEC 6V đủ dòng và TT giới hạn PWM. Chưa kiểm mạch là THIẾU SỐ | Đo áp cổng servo, ghi vào báo cáo |
| H7 | Dây servo | Rãnh thoát dây, vòng chùng ở khớp quay, đầu nối tháo nhanh từng cụm | Dây S3 dọc thành máng ngoài đường bóng; không dây trong cánh băng về hay đường dây tời | Quét hết hành trình từng servo, kiểm dây |

## I. Hộp mạch khuất và pin đúng trọng tâm

| Mã | Bộ phận | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| I1 | Vùng hộp mạch | Bụng đuôi dưới khay Y198–262, X−92…+92, Z48–108; vỏ E01 + khay trượt E02 rút sau | Không chạm cánh băng về, tời, dây tời Y256; khe trên hộp tới đáy khay ≥15 | Cắt lớp và quay băng/tời kiểm vùng cấm |
| I2 | Ngăn mạch | Lưới rãnh bước 10, vách cắm rời: ThingBot, UBEC hở gió cách thành ≥5, đầu thu PS2, công tắc/đầu nối, 1 ngăn trống | Bao 180×95×55 chỉ là vùng chứa; **mạch ThingBot thật + đầu nối + bán kính cong dây chưa đo là THIẾU SỐ** | Đặt mạch thật hoặc dưỡng đúng kích thước vào hộp |
| I3 | Dây và nhiệt | Máng dây hai hông, vòng chùng khi rút khay ≥60, kẹp chống kéo tuột; khe gió 6×25 hai hông + sau | Rút E02 thấy toàn bộ mạch, thay UBEC/đầu thu không tháo khung; dây đi hành lang hông \|X\|>106 và sát đáy | Rút/lắp khay mạch đủ dây |
| I4 | Pin E03 | 2×18650 + khay ~105–116 g; hốc khay 79×42×22; thấp Z16–40, tâm X0, tâm pin trượt Y190–238 rồi khóa vít/chốt | Không snap/Velcro một mình; không vít kim loại chạm vỏ cell; cell có mạch bảo vệ dài tới 70 phải kiểm khay thật | Trượt từng nấc 8, khóa, lắc/va nhẹ |
| I5 | Trọng tâm | Ngang X=0±8 mọi tư thế; dọc khay rỗng tay thu Y165–190, trục bánh Y175 | Kiểm cả khay đầy 10 bóng, tay cờ vươn 494,5/500, khi leo; lệch ngang >8 thì sửa vị trí cụm nặng, không thêm tạ vội | Cạnh kê/cân hai đầu, ghi nấc pin |

## J. Khớp nối và dung sai PLA

| Mã | Khớp | Số chuẩn | Dung sai / điều kiện đạt | Cách kiểm |
|---|---|---|---|---|
| J1 | Hốc động cơ/servo | +0,30–0,35/bên + gờ ép 0,3–0,4 | Kẹp chặt không vít +0,10–0,15/bên chỉ sau khi đo chiếc thật | Coupon trên chính máy/cuộn PLA |
| J2 | Ngàm trượt hộp mạch/pin | +0,30–0,40/bên | Trượt được sau khi in thật, có khóa cơ khí | Coupon ngàm trượt |
| J3 | Mặt ghép/chốt/bi | Mặt ghép +0,20; chốt Ø5 → lỗ 5,3; bi 625 Ø16 → hốc 16,2–16,3 + nắp kẹp; rãnh PET = dày +0,3 | Ổ bi không ép khít vào PLA | Coupon chốt/bi/PET |
| J4 | Vít | M3 lọt Ø3,4; M2 Ø2,4; M4 Ø4,5; ren nhiệt M3 boss Ø≥9 | Mối chịu lực/rung dùng vít xuyên + đai ốc khóa + long đen Ø7–9; không treo xe bằng PLA/ren nhiệt | Bảng mối nối chịu lực |
| J5 | Snap-fit | Chỉ nắp hộp mạch/che dây; lưỡi dài ≥15, dày 1,5, bẻ ≤1,5, bo gốc R2, có vít/chốt dự phòng | Snap giữ pin/servo/khay/chi tiết chịu lực là chưa đạt | Rà mọi snap trong mô hình |
| J6 | Test coupon | Thanh chuẩn 200, hốc MG996R/9g/TT, moay-ơ D, ngàm trượt, snap nắp, ren nhiệt, bi, PET | **Chưa in coupon và lắp linh kiện thật thì chưa xuất bản cuối** | Ảnh + số đo coupon |

## K. Xuất file gửi in

Chỉ xuất chi tiết đã `ĐẠT`. Mỗi dòng dưới đây cũng phải có kết luận ĐẠT/CHƯA ĐẠT/THIẾU SỐ.

| Mã | Yêu cầu | Chuẩn đạt |
|---|---|---|
| K1 | Một chi tiết một file | STL hoặc 3MF riêng từng chi tiết, tên đúng mã khối (G01, G02, G03, P05, E01, E02, E03, cassette TT L/R, má băng L/R, lõi con lăn, khung khay, khung máng, cổng cửa, giá M3/S1, gốc tay cờ, đầu kẹp, tời, móc, chân cột, lõi bánh, puly, bánh răng, tang, cóc, kẹp cánh, chêm); ghi số lượng từng file, kể phụ tùng dự phòng |
| K2 | Đơn vị và tỉ lệ | mm, tỉ lệ 1:1; đã bù co ngót theo thanh chuẩn 200; mở lại từng file đo bao ngoài khớp bảng |
| K3 | Kín khối | Watertight, không mặt lỗi, không mặt đảo, không khối tự xuyên, không thành 0; báo kết quả kiểm từng file |
| K4 | Hướng in sẵn | File đặt sẵn hướng in, mặt bám bàn rõ; tay/giá chịu lực không gãy theo lớp; support tối thiểu và **không support trong hốc** động cơ/servo/bi/ngàm trượt |
| K5 | Khổ bàn | Từng file vừa bàn 300 kể brim, hoặc ghi rõ cần 350/400; G01 291×281 kể brim 8 là mẻ rủi ro nhất trên bàn đúng 300 |
| K6 | Thông số in từng file | PLA, màu nếu có, thành 1,5/2/3, số wall, infill, layer, trần/sàn, brim/tai chuột, khối lượng nhựa và thời gian ước từ slicer |
| K7 | Chi tiết không in | Danh sách mua/cắt riêng: nhôm cột/tay/ray/ống Ø10, trục thép Ø5, vòng bi 625, đai GT2/đai tròn PU Ø3, PET đường bóng, silicone/mút con lăn và lược, cao su lốp, EVA đệm, dây tời PE/Dyneema ~1,45 m một sợi (mua 5 m), lò xo, vít/đai ốc/ren nhiệt, caster bi Ø28, pin/khay, UBEC nếu cần |
| K8 | Gói gửi in | Thư mục riêng: `01-coupon`, `02-nguyen-mau-bong`, `03-ca-xe-ban-cuoi`, `04-khong-in-mua-ngoai`, kèm bảng file–số lượng–thông số in. Không trộn bản cũ 220/256, PETG/TPU, mica vào gói |
| K9 | Kiểm mở file | Mở lại toàn bộ gói trong slicer, chụp/ghi từng mẻ; file không mở được hoặc sai tỉ lệ là chưa đạt |

## L. Cổng — chưa qua thì chưa được gửi in bản cuối

### Được làm ngay
- **In test coupon** mục J6 và **nguyên mẫu băng–khay–máng** để đếm kẹt. Đây là việc nên làm trước, không cần chờ đủ số sân.
- Sửa mô phỏng AI Studio cho đạt bảng trên và lái thử hút/xả/cắm/leo bằng số.

### Chưa được gửi in cả xe bản cuối nếu còn thiếu bất kỳ cổng nào
| Mã | Cổng | Số phải có |
|---|---|---|
| L1 | Đo núi lắp xong | 4 cao độ, mặt rãnh thật, **mặt lộ rãnh 2 khoảng 29 so với bóng Ø40**, tâm lỗ cờ cách chân núi, lỗ Ø45 sâu 45 thật |
| L2 | Đo thanh xà | 650 là tâm hay mặt trên, ống Ø20 thật, mối hàn/vạch sơn lồi, vị trí Đất/Nước |
| L3 | Luật còn mờ | Nghĩa mở rộng 500, điều kiện Chạm/Đất/Nước, bản 24 mục gốc, Vùng Bảo Vệ còn hay chỉ leo thang, giới hạn vật liệu/TT/cảm biến nếu có |
| L4 | Đo kit trong tay | Mạch ThingBot + đầu nối + hạ áp servo; chiếc MG996R đen thật + góc quét; 9g là SG90 hay MG90S; TT vàng loại/tỉ số/tâm trục/lỗ vít/bánh; pin/khay; cân từng món |
| L5 | Bóng và thảm | Đo/cân 10 quả bóng thi, quả lớn nhất; mép thảm, độ lún EVA, góc tự lăn |
| L6 | Máy in và PLA | Vùng in thật, chiều cao Z, đầu phun, cuộn PLA; thanh chuẩn 200 đã đo và bù co ngót |
| L7 | Coupon đạt | Hốc MG996R/9g/TT, moay-ơ D, ngàm trượt, snap, ren nhiệt, bi, PET đều lắp được linh kiện thật |
| L8 | Nguyên mẫu bóng đạt | 10 lượt × 10 bóng: kẹt cứng 0, kẹt mềm ≤2/10 lượt; cổ họng 20 lần bắc cầu ≤2; cửa 20 xung mỗi nấc 1–2 quả ≥80% |
| L9 | Mô phỏng đạt | Khay lên bóng thật, xả từng quả, cắm cờ, móc tời; không lơ lửng/xuyên/thiếu truyền động |
| L10 | Tời và quay tại chỗ | Tời tải giả, rồi quay tại chỗ đủ khối lượng + tời xe thật trên EVA trước khi gọi là bản thi |

Nếu còn cổng chưa qua, kết luận phải là `ĐƯỢC IN THỬ COUPON/NGUYÊN MẪU` hoặc `CHƯA ĐƯỢC GỬI IN`, kèm đúng mã cổng còn thiếu. Không tự hạ chuẩn để xuất file.

Bây giờ hãy kiểm tra mô hình của bạn theo toàn bộ bảng trên, sửa chỗ sai trong khả năng của bạn, lái thử thật, rồi xuất báo cáo A–E. Chỗ nào không kiểm được thì nói rõ không kiểm được và vì sao.

===== HẾT LỆNH =====

---

## Phiếu kiểm tay cho Lê và đội (rút từ cùng bảng trên)

Điền sau khi AI Studio báo cáo, trước khi bấm gửi in:

- [ ] Đã nhận bảng đủ mã A1–L10, không dòng nào bị bỏ; mọi dòng có số trong mô hình, không chép số chuẩn.
- [ ] Khay mô phỏng lên bóng thật, không còn 0/10; xả từng quả, cắm cờ, móc tời có số.
- [ ] Không bộ phận lơ lửng, xuyên khay, hay tự quay thiếu đai/trục/vòng bi.
- [ ] Cắm cờ 494,5/500, máng 421/406/371/375, khung 275×265, cao ~675.
- [ ] Coupon PLA đã in và lắp đúng chiếc 996R đen, servo 9g, TT vàng, mạch thật.
- [ ] Nguyên mẫu băng–khay–máng đếm kẹt đạt mục L8.
- [ ] Núi/rãnh 2, xà 650, luật 500, bóng/thảm đã đo thật và cập nhật vào mô hình.
- [ ] Gói file tách coupon / nguyên mẫu / cả xe / đồ mua ngoài; mở lại trong slicer đúng mm, vừa bàn kể brim.
- [ ] Kết luận cuối ghi rõ một trong ba câu ở mục L, không gửi in cả xe khi còn cổng chưa qua.

## Nguồn số và chỗ đã hòa giải

- In 3D PLA khổ 300–400: phân khối G01/G02/G03/E01/E02/E03, thành 1,5/2/3, hộp mạch Y198–262, pin Y190–238, S1 đai tăng tốc 1,25:1 mặc định. Bản 220/256 + PETG/TPU đã bị thay thế.
- Truyền chuyển động: đai chéo M3, lòng băng 196±2, cửa S3 90°, S5 LEO 12°/NHẢ CÓC 2°, cột 15×15/12×12, tang rộng 34, 18 khe hở đường bóng, con lăn móc Ø30 rãnh R11, caster bi Ø28.
- Mica chốt: khung/nấc máng/túi 48/cờ 494,5/500 và số gốc hình học. Số mica đã bị sửa ở hai bản trên không dùng lại.
- Phiếu đo thật 18/12: núi, xà, kit, bóng/thảm, kerf/co ngót — phần kerf laser không áp cho in 3D, thay bằng thanh chuẩn PLA 200 mm.
