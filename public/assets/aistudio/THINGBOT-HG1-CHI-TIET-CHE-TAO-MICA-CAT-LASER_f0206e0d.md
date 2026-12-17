# ThingBot HG-1 — Chi tiết chế tạo mica cắt laser (đã kiểm định độc lập 2 vòng)

> Lập 17/12/2026. Hòa giải ba nhánh nghiên cứu: A vật lý bóng, B khung mica + mảnh cắt, C cờ/leo thang/điều khiển, trên nền tiêu chí chế tạo và cơ cấu bóng sáng 17/12.
> **Một bộ số duy nhất xuyên suốt file này.** Số cũ của từng nhánh chỉ nhắc lại ở mục 1.3 để giải thích vì sao sửa; khi cắt và lắp chỉ dùng số trong file này.
> Hệ tọa độ duy nhất: **Y = 0 mặt đệm cữ ở mũi xe, Y dương về sau** (đuôi Y265); **X = 0 tâm xe, X dương sang phải** (phía tay cờ); **Z = 0 mặt thảm**. Nhánh C từng dùng y dương về trước; mọi số C trong file này đã đổi Y = −y_C.
> Nhãn số: **Luật / Sân V3 / Tính toán / Giả định kỹ thuật / Ước tính / Phải đo thật**. Chưa chế tạo, chưa chạy thử. Không câu nào trong file này là cam kết robot đã chạy được.
> Kiểm định độc lập: `D-kiem-dinh.py` (tính lại từ đầu, mục 9). Script thiết kế: `E-tich-hop.py` (dữ liệu mảnh + kiểm khớp + khối lượng + tời + nesting + xuất SVG, chạy lại được), `A-tinh-toan.py`, `C-tinh-toan.py`.

---

## 1. Tổng quan

### 1.1. Robot làm gì, bằng cách nào

HG-1 là xe 2 bánh chủ động cho FANROC Robotics THCS: sân 2.400×2.400 mm, bóng bàn Ø40, 4 núi cao khoảng 195 mm (mặt rãnh ước 15/60/115, **phải đo lắp xong**), Khu Chữa Cháy phẳng 600×600, thanh xà Thang Cứu Hỏa ống Ø20 cao khoảng 650 mm. Trận 10 giây xả bóng + 3 phút lái PS2. Điểm: cam +5, xanh rãnh 1/2/3 là 5/10/15, cờ 20 (đủ 3 rãnh 40), leo Chạm/Đất/Nước cộng 0,05/0,10/0,20 vào hệ số của toàn trận, bóng sai chỗ −3.

Bốn việc, bốn cụm, đúng **4 động cơ DC + 5 servo, 1 mạch ThingBot, 2 pin 18650**:

1. **Lấy bóng:** con lăn mềm Ø60 ở mũi kéo bóng chui *dưới* nó, băng cánh lược 52° cùng động cơ M3 đưa bóng lên khay cao cố định. Một màu mỗi lượt.
2. **Đặt bóng:** máng quay S1 dài 180 vươn qua chân núi, cửa S3 nằm *gần miệng máng* nên bóng ra chậm bất kể ma sát, váy chắn + thành tầng trên tạo **túi đặt bóng 48 mm**. Xe không leo núi, khe mũi xe–chân núi 71–105 mm.
3. **Cắm cờ:** tay một trục bên phải, đầu kẹp treo tự do nên cờ luôn thẳng đứng, chân côn Ø34 vào lỗ Ø45. Đây là tư thế sát luật nhất: **494,5/500 mm**.
4. **Leo thang:** cột thấp + cần chỉnh lỗ, tay S5 chỉ *đặt* móc yên ngựa lên xà rồi rút ra, tời M4 qua ròng rọc động 2:1 + đai 6:1 nâng thân khoảng 70–84 mm (84 là đầu lạc quan của chuỗi khe puly/ray; mục tiêu nghiệm thu ≥70), cóc hãm giữ khi mất nguồn.

Nguyên tắc xuyên suốt, rút từ vật lý nhánh A: bóng bàn 2,7 g nên **thiếu lực không bao giờ là vấn đề của cụm bóng; hình học, nảy và độ nhạy ma sát mới là vấn đề**. Vì vậy không dùng ma sát để điều tốc (nó đổi 3–8 lần theo bụi/ẩm), dùng hình học: cửa gần miệng, túi chắn, độ cao thả. Ngược lại, **động cơ TT là nút thắt lực thật** ở bánh và tời, và khối lượng xe là số phải nói thẳng: bản này **3,09 kg ước tính**, không phải 2,2 kg.

### 1.2. Bảng thông số chốt

| Hạng mục | Chốt tích hợp |
|---|---|
| Kích thước xuất phát | **Khung rộng 275 × dài 265; kể chân cờ bên phải rộng khoảng 285; cao khoảng 675 mm** (đầu tay cờ; đỉnh cột = cần+40, tối đa 600 khi đệm cần 560; máng thu 340; móc thu khoảng 292 chiều dài nếu tâm móc ở đầu tay — đo móc thật). Luật ≤300×300, cao ≤850 |
| Vươn lớn nhất | Cắm cờ **494,5/500**; máng R3 421 (461 nếu gắn râu căn 40), R2 406, R1 371, Chữa Cháy 375; móc và máng thu trong thân. Chỉ vươn về trước |
| Khối lượng | **3,09 kg ước** (cả pin, cờ, 10 bóng; mica/PET tính từ mảnh, linh kiện ước — mục 2.7). Trọng tâm ước **Y151, Z165** |
| Khung | Hộp 2 má sườn mica 3 mm khoét cửa sổ, đáy/khay/máng mica 2 mm có gân, tấm hớt/dốc/chắn/mui PET-PP, cột/cần/giằng nhôm. **Không mica 5 mm, không ngàm chịu lực** |
| Lái | Bánh Ø65 rộng ≤20, trục Y175, tâm X±122; caster bi trước Y80, sau Y240; gầm Z12 chặn bóng |
| Con lăn hút | Ø60 lớp mềm (lõi Ø34 + mềm 13), rộng 240, trục **Y38 Z66**, khe mặt–sàn **36**, rãnh chỉnh Z58–72, bề mặt 0,7–0,9 m/s |
| Băng gạt | Trục dưới **Y102 Z40**, trên **Y216 Z186**, **52,0°**, puly Ø20, **8 cánh lược cao 25, bước khoảng 54**, rộng 200, 2 đai X±88, tấm chắn trên, cùng M3 |
| Khay | Trong lòng 230, Y24–230, đáy **Z163 trước / Z189 sau (7,2°)**, mica trong trơn, phần đặc tới Y154, cửa sổ băng 208 mở ra sau + mui cong là thành sau. Vận hành **8–10 bóng một màu** |
| Phễu/cổ | Bất đối xứng 30°/45°, cổ họng **96** (2,4D), mũi chia dòng tháo được, phím lắc bóng |
| Máng S1 | Dài **180**, trong lòng 96, thành 32, mica trơn **không nỉ không gờ**, trục Y22, **3 lỗ Z160/178/196** (danh định 160) |
| Cửa S3 + váy | Cửa ở máng, tấm cửa **cách miệng 20** (tâm bóng cách miệng 40; rãnh tấm 20–55), mép lược mềm, xung 3 mức; váy chắn thả **13** dưới miệng; **túi đặt bóng 48 mm** |
| Nấc máng | R3 9,3° / R2 25,0° / R1 44,9° / Chữa Cháy 42,7° / **THU −88°** (miệng Y16 Z340, váy Y3). Không còn nấc Chạy −12° vươn trước khi lái |
| Tay cờ S4 | Trục **Y65 Z375**, mặt phẳng tay X+130, tay 282, đai 1,8:1, đầu kẹp treo tự do + khớp mềm ±8, kẹp S2 lò xo đóng |
| Lá cờ | Côn Ø22→Ø34, trụ Ø34, **chân dài 42 chạm đáy lỗ sâu 45, KHÔNG gờ Ø52** (gờ tròn Ø52 làm tổng 503,5 > 500, và gờ ≤Ø45 thì không dừng được trên lỗ Ø45 — lỗi kiểm định mục 9), cán 230, lá 150×100 quay về sau, khoảng 130 g, làm 3 lá |
| Cột/cần | 2 cột nhôm hộp **12×12×1,2** tại Y248 X±125, **2 đoạn lồng, đỉnh = cần+40**; cần **Z = tâm xà − 150**, lỗ 430/460/490/520/550 phủ tâm xà 580–700, đệm +10 mới tới 710 (cần 560, đỉnh cột 600); puly rãnh Y115–165, danh định **Y151** trên trọng tâm; giằng bên xuống Y112 Z70 + giằng mặt sau |
| Móc/tời | Móc yên ngựa rời, 2 con lăn rãnh trên xà Ø20, lẫy lò xo; **ròng rọc động 2:1 + đai GT2 6:1 (14T:84T) + tang Ø20 + cóc hãm lò xo**; nâng **70–84 mm, khoảng 8–9 giây cho 75–84 mm** ở 3,09 kg theo giả định TT xấu |
| Động cơ/servo | M1 M2 bánh, M3 con lăn+băng, M4 tời; S1 máng, S2 kẹp cờ, S3 cửa miệng, S4 tay cờ, S5 đặt móc + cáp nhả cóc |
| Mảnh/tấm | **30 mã khung/bóng/PET, 50 mảnh** (mica 44 mảnh trong SVG + 6 PET/PP) **+ 14 mã cờ/móc/cột**. Mica 3 mm phần dùng 600×660, 2 mm 600×722 (đã kể lề mép 10 mm sau kiểm định; bản thảo 640/658 chạm mép tấm): **1 tấm 600×900 mỗi độ dày đủ 1 xe, mua 2+2** |

### 1.3. Xung đột giữa ba nhánh và quyết định tích hợp

Đây là phần kiểm định độc lập nên rà trước. Mỗi quyết định ghi số cũ, vì sao không đứng được, và số chốt.

**Xung đột 1 — Cụm bóng A mới không lắp vừa khung B cũ, và chính số A có hai chỗ tự va chạm.**

- Giữ nguyên vật lý A: con lăn Ø60 trục Z66 khe 36, khay cao dốc 7,2°, máng 180 trơn không nỉ không gờ, cửa gần miệng, túi 48/váy 13, phễu bất đối xứng, cánh 25. Bỏ số B cũ: con lăn Z32 (bóng Ø40 không chui qua đáy lõi Z16), máng 170 lót nỉ + gờ 3 mm (gờ cần dốc ≥32° mới tự leo), cửa ở gốc khay mở hé 18–22 (khe <40 là đóng hẳn), cánh 14, mui phẳng B10 cũ.
- **Nhưng trục băng A (Y70 Z25 → Y215 Z195, puly Ø45, cánh 25) không chế tạo được:** mũi cánh vòng qua puly dưới xuống **Z−22,5, dưới sàn**; tâm con lăn–trục băng chỉ 50,8 mm trong khi tổng bán kính con lăn + mũi cánh là 77,5 — cánh chém vào con lăn. B từng phát hiện dạng nhẹ của lỗi này và hạ cánh xuống 14; hạ cánh là sai hướng vì cánh thấp hơn tâm bóng 20 mm thì bóng leo qua.
- **Chốt:** nâng chân băng và thu puly thay vì hạ cánh. Trục dưới **Y102 Z40**, trên **Y216 Z186**, puly **Ø20**, cánh giữ **25**. Kiểm bằng script: tâm–tâm con lăn–trục băng 69,1 so với 65 cần thiết (hở 4,1), mũi cánh thấp nhất Z5, sau nhất Y251 (trước thanh sau Y262), góc băng **52,0°** — cao hơn khoảng 48–51° của A một chút. Chấp nhận được vì đây là thang cánh có tấm chắn, không phải băng ma sát: ở 52° bóng vẫn nằm trong góc cánh–băng; cái giá là chân băng cao hơn, nên tấm hớt B13 phải cong lên và có **rãnh cho cánh lược đi qua**, và cụm hớt–chân băng thành nguyên mẫu phải thử số 1.
- Hệ quả truyền động: puly Ø20 quay 191–248 vòng/phút cho băng 0,20–0,26 m/s, con lăn cần 220–290. Tỉ số **con lăn : puly băng khoảng 1,15:1**, không còn 2,2:1 của A (số đó ứng với puly Ø45). Vẫn phải đo M3 trước khi cắt puly.
- **Băng xuyên khay:** bóng trên băng chạm đáy khay từ khoảng Y158 (script), cánh và bóng cần cửa sổ rộng 208. Thành sau phẳng ở Y230 sẽ bị vòng cánh (sau nhất Y251) chém. **Chốt:** đáy khay đặc tới Y154, cửa sổ **mở hẳn ra sau** còn 2 dải bên, **mui cong PET/PP ôm đầu băng bán kính khoảng 41 là thành sau khay**, hất bóng về trước xuống ô hứng có đệm mút, 4 dải PET đậy cửa sổ lọt khe lược cánh. Đánh đổi nói thẳng: khay chứa chắc **8–10 bóng**, không hứa 12; 12 chỉ khi bóng nằm cả trên dải cửa sổ. Đây là cụm rủi ro nhất toàn xe, phải làm nguyên mẫu bằng mica rẻ trước bản cuối.
- **Máng thu:** A ghi −78° "trong khung", nhưng trục Y22 + máng 180 ở −78° cho miệng **Y−15, thò khỏi mũi**. Nấc Chạy −12° của A thì máng vươn trước khoảng 154 mm suốt lúc lái — va rào, chắn tầm, rủi ro S02. **Chốt một nấc THU/CHẠY −88°** (miệng Y16 Z340, váy Y3, trong khung); đáy máng dựng tự chặn cổ họng. Trình tự nâng chậm cho bóng thừa lăn ngược về khay khi máng qua ngang, không cần nấc −12° riêng. Hệ quả: S1 phải quét khoảng 133° cơ khí — đo góc quét servo kit trước khi chốt khâu.
- Khay cao hơn **không đâm tay cờ C**: thành khay X±117, cột S4 bắt đầu X122,5 (khe 5,5), mặt phẳng tay X+130 (khe 13); đáy chân cờ lúc CHẠY Z386, trên thành sau cao nhất khoảng 254 tới khoảng 132 mm. Máng thu Z340 ở Y16; tay S5 thu đã sửa lên 28° (đầu tay khoảng Z575, mục 9) nên không chạm máng.

**Xung đột 2 — Khối lượng: B 2,95 kg (chưa đủ cụm C thật), C tính tời 2,2–2,5 kg, mục tiêu sáng nay 2,2 kg.**

Cộng đủ tay cờ, móc, cột/cần của C vào khung B nguyên trạng cho khoảng **3,38 kg** trong script tích hợp — đó là số thật của phương án "chắc, không giảm gì". Đường nhẹ 2,35 kg của B (má sườn 2 mm, khay PP, carbon, bỏ caster) đổi lại khung dễ nứt, không nhìn thấy màu bóng, khó sửa ở trường. **Chốt một cấu hình giữa, 3,09 kg ước:** giữ má sườn mica 3 mm và khay mica trong; giảm ở chỗ rẻ và không yếu đi — cột nhôm 12×12 thay 15×15 (oằn vẫn dư hàng chục lần, mục 2.6), giằng dẹt 12×2, ống nhôm thay ty ren thép, PET/PP mỏng cho hớt/dốc/chắn/mui, tay cờ/móc nhôm thay mica 5 mm, khe nhẹ má băng, vít nhựa chỗ không chịu lực. **2,2 kg bị bỏ chính thức**; ai muốn 2,2 kg phải bỏ hộp mica kín, đó là robot khác.

Tời tính lại ở khối lượng thật (mục 2.7): ròng rọc 2:1 + đai **6:1** thay 5:1 của C, vì ở 3,09 kg đai 5:1 ép TT tới 67% mô-men kẹt giả định, 6:1 còn 56% mà **nhanh hơn** (động cơ bớt bị ép). Quay tại chỗ tính lại theo phân bố tải ở mục 2.7: mô hình bảo thủ của B (toàn bộ xe trượt) cho cản 0,95 N·m, mô hình caster bi lăn cho 0,14–0,31 N·m so với ngẫu lực kẹt 0,59 N·m của TT giả định — **có thể quay được, chưa chắc**, bài thử đầu tiên với kit thật trên EVA quyết định.

**Xung đột 3 — Cột: B cột Y252 treo lệch trọng tâm, C khung chữ U thấp + cần.**

Theo C hoàn toàn, gắn vào khung B: **không cột cố định 700** (mặt dưới xà khoảng 630–640, cột 700 không chui qua được), không treo thẳng từ cột sau (trọng tâm Y151 mà điểm treo Y252 thì xe treo nghiêng mũi nặng). Hai cột Y248 X±125 bắt 3 bu-lông M4 mỗi cột xuyên má sườn K01 (Z52/107/162) + chân cột trên đáy K02; cần ngắn đưa puly về **Y151 trên trọng tâm** (rãnh 115–165, chốt sau khi cân xe thật); giằng chéo bên xuống **Y112 Z70** trên K01 (C đề xuất Y70, nhưng Y70 đâm cột S4 ở Y65 và cửa sổ má sườn — dời tới trụ đặc Y112); giằng mặt sau chống vặn. Sửa thêm một chỗ C chưa thấy: cột đỉnh cố định 590 sẽ **không chui dưới xà nếu tâm xà chỉ 580** (mặt dưới khoảng 570), nên cột là **2 đoạn lồng, đỉnh luôn = cần+40**. Cao xuất phát chốt lại **khoảng 675** (đầu tay cờ), không còn "khoảng 700". Cần Z = tâm xà−150 cho nâng dùng được khoảng 70–84 mm ở mọi cao độ trong dải 580–710.

**Xung đột 4 — Chiều dài xe 265 hay 255.**

C đề nghị 255 để cờ dư 15,5 mm thay vì 5,5. Sau tích hợp, **giữ 265**: chân băng đã bị đẩy về Y102, vòng cánh sau nhất Y251, cột Y242–254, thanh sau Y262 — rút 10 mm là cánh chém thanh sau hoặc phải dốc băng đứng hơn và thu khay vốn đã chỉ còn 8–10 bóng. Cái giá nói thẳng: cắm cờ **494,5/500, dư 5,5 mm**, khe mũi–chân núi tối đa 10,5, và nếu tâm lỗ thật cách chân núi quá khoảng 212 mm ở phía định cắm thì xe 265 hết biên. Biện pháp bắt buộc: đệm cữ là chi tiết luật (tiến chạm nhẹ rồi dừng), cữ cứng tay cờ không cho điểm treo ra quá giới hạn dù chương trình sai, cắm từ phía núi ngắn hơn nếu đo thấy lệch, và **đo tâm lỗ thật là việc chặn bản cắt cuối**. Nếu số đo xấu, phương án rút xe phải thiết kế lại cụm băng–khay, không chỉ cắt ngắn má sườn. Mọi tư thế khác dư xa: máng tối đa 421, có râu căn 461, móc trong thân.

**Xung đột 5 — Servo/điều khiển.** Bảng nấc S1 cập nhật góc A + THU −88°; S3 bỏ nấc "hé", định lượng bằng **xung 3 mức trên cùng phím ○**; thêm **L3 lắc bóng**; hạ máng giới hạn tốc độ, chờ lắng 0,8–1,0 giây và **lùi thẳng trước, nâng máng sau** ghi thành khóa mềm + trình tự tập. Không phím nào đổi nghĩa theo ngữ cảnh ngoài hai khóa an toàn đã ghi rõ (mục 3.7).

**Xung đột 6 — Danh sách mua.** Hợp nhất A+B+C ở mục 4.4, bỏ trùng, bỏ mica 5 mm và ty ren thép, **không bịa giá**.

### 1.4. Cảnh báo trước khi cắt

**Không cắt bản cuối trước khi có các số sau.** Cắt bản đầu bằng mica rẻ với đủ rãnh chỉnh thì nên làm ngay.

1. **Núi lắp xong:** cao độ 4 mặt, mặt cắt rãnh phẳng/lõm/gờ, mặt lộ R2, tâm lỗ cờ cách mép chân ở bốn phía. Quyết định lỗ trục máng, bảng nấc, chiến thuật R2 và cả chiều dài xe.
2. **Thanh xà:** 650 là tâm hay mặt trên ống, dài 1.300 hay khoảng 1.400, vạch Đất/Nước, điều kiện tính Chạm/Đất/Nước.
3. **Nghĩa luật mở rộng 500 mm** và tư thế đo; cờ có tính vào ô xuất phát không; giới hạn cờ/động cơ/servo/pin/cảm biến; phiếu 24 mục gốc.
4. **Kit ThingBot trong tay:** loại TT, vòng/phút và mô-men làm việc đo bằng tải, bánh Ø và **bề rộng** (rộng hơn 22 là cọ má băng/má sườn), servo cỡ và góc quét (S1 cần khoảng 133°, S4 qua đai 1,8:1 cần khoảng 130°), mạch lỗ bắt và dòng cấp servo, cân từng món.
5. **Bóng thi và thảm:** Ø/cân 10 quả, nảy trên EVA và mica, góc tự lăn trên tấm mica sẽ cắt, mép thảm so với gầm Z12.
6. **Kerf máy laser sẽ dùng:** cắt miếng thử 50×50 có lỗ Ø3,2/4,5/16,2 trước cả tấm.

Mảnh chờ các số trên đánh dấu **CHƯA CẮT BẢN CUỐI** trong bảng mục 4. SVG chỉ là khung + cụm bóng, chưa bù kerf, đa giác đỉnh thẳng phải bo góc theo bảng khi mở file.

---

## 2. Vật lý đã tính (gọn; chi tiết và khoảng giả định ở phụ lục)

### 2.1. Ma sát, nảy, bậc

Bóng **lăn**, không trượt: góc tự lăn do cản lăn c_rr quyết định, không phải ma sát trượt μ_s. Vỏ cầu rỗng I = 2/3·mR² nên:

```text
a = 0,6·g·(sinθ − c_rr·cosθ)      tự lăn: tanθ > c_rr      v = √(2as)
nảy: h = e²·h_rơi                 leo bậc h từ đứng yên: θ ≥ acos((R−h)/R)
```

e bóng–mặt cứng **0,85** (luật ITTF rơi 300 nảy khoảng 230 → e=0,876); EVA khoảng 0,55, silicone/mút 0,3–0,5 (**giả định, phải đo**). c_rr mica trơn 0,005–0,020, bụi/xước tới 0,040, nỉ 0,050–0,130 — khoảng rộng nhất, đó là lý do **không lót nỉ đường bóng**. Sàn thiết kế cộng dự phòng bụi/méo/nghiêng thảm: mica trơn **≥8°** cho bóng tự khởi động một mình. Bậc 3 mm cần dốc 32° mới tự leo qua: **mọi mối nối đường bóng phải phẳng hoặc xuống bậc, không bao giờ lên bậc dù 1 mm** ở đoạn dốc nhỏ. Ở 44,9° bóng vừa lăn vừa trượt một phần, tốc độ ra có thể cao hơn tính lăn thuần 5–15% — túi chắn phải chịu được.

### 2.2. Con lăn và băng

Intake dưới con lăn: khe = D − nén, toàn bộ nén ở lớp mềm. Ø60, khe 36 (nén 4), trục Z66; bóng chạm con lăn gần đỉnh, ma sát kéo vào gần nằm ngang. Lực cần kéo bóng chỉ hàng chục mN, lớp mềm nén cho 1–5 N — dư 10–50 lần; rủi ro thật là **bật ngược**, nên lớp mềm (e thấp, giữ tiếp xúc) quan trọng hơn tốc độ. Bề mặt 0,7–0,9 m/s (220–290 vòng/phút), lái hút 0,25–0,40 m/s; bề mặt phải nhanh hơn xe tiến. Không cánh cứng trên con lăn; gân silicone mềm chỉ trong Ø60 tổng (gân nhô quá Ø60 là chém cánh băng: hở tâm–tâm chỉ 4,1 mm ở Z66 và 1,5 mm ở Z58).

Băng 52,0° chỉ làm được vì có **cánh thật + tấm chắn trên**: cánh lược 25 mm (trên tâm bóng 20), bước khoảng 54 (một hàng bóng một túi), 8 cánh, khe chắn 46–50. Băng 0,20–0,26 m/s đã khoảng 4 túi/giây — nhanh hơn người lái gom được, đừng chạy nhanh hơn. Xả vào khay: độ rơi từ túi xuống ô hứng ≤35 mm, đệm mút phẳng ở ô hứng, mui cong chặn bóng nảy (rơi 60 mm trên mica cứng nảy lại khoảng 43 mm, đủ nhảy khỏi khay).

### 2.3. Khay, phễu, kẹt vòm

Đáy 7,2° mica trơn: dưới sàn tự khởi động 8° ở mục 2.1 nên bóng cuối đứng một mình trên khay bẩn có thể nằm lại — rung xe/phím L3 và đệm tăng dốc 1–2° là biện pháp có sẵn, không hứa tự chảy hết; trong đống thì đủ, chưa đủ dốc để dồn ép cổ họng. Nói thẳng về kẹt vòm: cửa 96 mm = 2,4D **không an toàn theo lý thuyết silo** (an toàn khoảng 5D = 200 mm, không thể trên robot này). Khay khác silo ở chỗ một lớp bóng, 8–10 quả, dốc nhỏ, xe rung liên tục; rủi ro thật là **3 bóng bắc cầu ở cổ**, chống bằng cả bốn: cổ 96 không hẹp hơn 2,2D, vách bất đối xứng 30°/45° phá thế cân, mũi chia dòng tháo được, **phím lắc bóng L3**. Góc trong bo R≥25.

Cổ họng luôn mở (cửa đã ra miệng máng): máng thu dựng chặn cổ; hạ máng **chậm** thì bóng chảy xuống dồn sau cửa, máng thành hộp tiếp đạn khoảng 8 bóng; lưỡi PET bắc khe quay, chồng đáy máng 15–20 theo chiều dòng.

### 2.4. Máng, túi đặt bóng, và rãnh 2

Máng thẳng thả tự do không dùng được: bóng từ gốc máng ra miệng 0,9–1,2 m/s ở nấc dốc, đập thành tầng trên rồi bật ngược khoảng 0,85 m/s khỏi mặt rãnh 29–56 mm; nỉ chỉ bớt khoảng 10% ở dốc lớn mà giết nấc dốc nhỏ. Thiết kế hình học: **tấm cửa cách miệng 20 mm, tâm bóng cách miệng 40 mm** (bóng chỉ tăng tốc trên 40 mm; ma sát đổi 8 lần mà tốc độ ra đổi dưới 0,03 m/s; số 35 mm của bản thảo quên bán kính bóng nên tốc độ thật cao hơn 25% — mục 9), **váy chắn 13 mm**, **túi 48 mm** giữa thành tầng trên và váy. Bóng nảy trong túi 0,3–0,6 giây rồi lắng; chờ đủ 0,8–1,0 giây, **lùi thẳng 60–80 mm với máng còn thấp, rồi mới nâng**.

Rãnh 2 mặt lộ ước 29,0 mm, bóng Ø40: **đứng được** vì 29 > bán kính 20, tựa thành thì tâm trong mép 9,0 mm, thò ra 11 mm — nhưng cửa sổ ổn định chỉ **9 mm** và mặt phẳng không gờ là cân bằng phiếm định. Nếu rãnh thật lõm 3/5 mm thì bóng cần v ≥0,19/0,24 m/s mới thoát, khác hẳn. **Hình dạng mặt rãnh là số đo số 1.** Quy tắc thi: đặt R2 từng nhịp tựa thành ở giữa mặt núi, 2 quả hai vị trí ngang nếu kịp, **tối đa 2 lần đặt R2 một núi** rồi giữ giờ leo; thử trên dưỡng xem cắm cờ có rung rơi bóng R2 không để chốt thứ tự cờ/R2.

Căn khoảng cách là điểm yếu thật: túi 48 chỉ tha xe tiến quá khoảng 6–8 mm (tiến quá nữa là túi hẹp hơn bóng) và lùi xa khoảng 10–15 mm; dung sai không đối xứng, luôn ngắm thiên về xa hơn một chút. Giảm bằng vạch ngắm trên thành máng, râu căn mềm tháo được (đã cộng vào vươn: 461/500), luôn tiếp cận núi cùng một hướng, tập trên dưỡng có vạch sàn.

### 2.5. Cờ

Côn Ø22 vào lỗ Ø45 bắt được lệch **11,5 mm**; sai hướng xe 1° đã lệch 6,0 mm ở đầu cờ, 2° là quá khả năng côn. Ngân sách sai số có đệm cữ + vạch ngắm + lái chậm: khoảng 9,3 mm < 11,5. Đầu kẹp treo tự do + khớp mềm ±8 biến sai số còn lại thành tự định tâm. Mô-men tay thiết kế khoảng 12 kg·cm theo ước C (bản nhôm nhẹ hơn một chút), MG996R nối thẳng là quá mô-men kẹt công bố — **đai 1,8:1 + lò xo cân bằng**, và đo góc quét servo thật trước khi cắt. Tay hạ theo cung: ở TRƯỚC CẮM chân cờ phải **lùi sau tâm lỗ khoảng 24 mm**, hạ xuống nó tự tiến vào tâm.

### 2.6. Khung mica, cột nhôm

Mica E khoảng 3.000 MPa, mềm hơn nhôm 23 lần; độ cứng lấy từ chiều cao tiết diện, không từ độ dày. Ứng suất uốn cho phép học sinh 12–15 MPa (hệ số an toàn thực khoảng 7 sau giòn/nứt lỗ/tập trung ứng suất). Tính B, cập nhật tải xe 3,09 kg: má sườn dầm sâu ứng suất hàng 0,3–0,4 MPa dưới tải tời nhân va đập — **thừa bền hàng chục lần**; đáy khay 2 mm không gân võng khoảng 1 mm dưới bóng nhưng **tì tay 2 kg là gãy**, nên gân B16 bắt buộc; vít M3 siết 0,3 N·m đã ép khoảng 16 MPa dưới vòng đệm Ø7 — **nứt vì siết là lỗi số 1**, không phải tải thi đấu. Bo góc trong ≥r6, vòng đệm Ø7–9 mọi chỗ, siết hai ngón tay, không máy bắn vít, không ngàm chịu lực.

Cột nhôm 12×12×1,2: I khoảng 1.020 mm⁴, oằn Euler khoảng **2.800 N** so với tải cột hàng chục N — thân cột không bao giờ hỏng trước; chỗ hỏng thật là lỗ vít, khớp nối, chân cột. Mica phẳng làm cột là sai lầm duy nhất có thể oằn thật (Pcr khoảng 62 N) nên cột/cần/giằng/tấm đầu tời là nhôm. Cần dài khoảng 97 mm tới puly Y151: mô-men gốc cần 2,94 N·m, nhân 2,5 cho giật/va là 7,35 N·m, cặp vít cách 40 mm chịu khoảng 184 N mỗi con → **vít M4 xuyên suốt + long đen lớn + đai ốc khóa**, không vít tự ren vào mica. Giằng chéo bắt buộc: không giằng, cột là công xôn lắc và lỗ bu-lông mica chịu mô-men.

### 2.7. Khối lượng, tời, quay tại chỗ

| Cụm | g |
|---|---:|
| Mica khung K (từ mảnh) | 563 |
| Mica cụm bóng B (từ mảnh, trừ cánh dự phòng) | 514 |
| PET/PP hớt, dốc, chắn, mui (từ mảnh) | 145 |
| Nhôm cột/cần/xà/giằng/cột S4/ke L (ước tiết diện) | 305 |
| Ống nhôm ngang + vít/đệm | 90 |
| Bánh + caster | 130 |
| 4 TT | 220 |
| 5 servo + khâu/đai | 175 |
| Pin + khay | 105 |
| Mạch + dây + công tắc | 130 |
| Con lăn/trục/đai/puly/ổ bi | 165 |
| Tời tang/cóc/đai/dây/ròng rọc (không gồm M4) | 120 |
| Tay S5 + móc + ròng rọc động | 155 |
| Tay cờ + đầu kẹp + cờ | 245 |
| 10 bóng | 27 |
| **Tổng** | **3.089 g = 3,09 kg** |

Linh kiện là ước, phải cân kit; sai số thực tế nên nghĩ là **2,9–3,2 kg**. Trọng tâm ước Y151 Z165, khoảng 74% tải lên bánh chủ động.

Tời: `T_dây = m·g·1,15/(2 nhánh · 0,90)`, tang hiệu dụng R12, hiệu suất đai 0,88, TT giả định xấu 1:48 kẹt 0,8 kg·cm / 200 vòng/phút ở 6 V tại động cơ (**không phải số kit**):

| m | Đai | T dây | TT chịu | % kẹt | Nâng | 84 mm |
|---:|---:|---:|---:|---:|---:|---:|
| 2,85 kg | 6:1 | 17,9 N | 0,41 kg·cm | 52% | 10,1 mm/s | 8,3 s |
| **3,09 kg** | **6:1** | **19,4 N** | **0,45** | **56%** | **9,2 mm/s** | **9,1 s** |
| 3,09 kg | 5:1 | 19,4 N | 0,54 | 67% | 8,2 mm/s | 10,2 s |
| 3,20 kg | 6:1 | 20,1 N | 0,46 | 58% | 8,8 mm/s | 9,6 s |

TT nối thẳng hay chỉ ròng rọc 4:1 đều trên mô-men kẹt — không nâng nổi. Đai 6:1 vừa mát hơn vừa nhanh hơn 5:1 ở vùng này. Biên giật tới kẹt khoảng 1,8 lần tải tĩnh; bánh răng nhựa TT có thể hỏng trước con số đó, nên nâng chậm, không giật phím, mang M4 dự phòng. Nếu kit thật là TT 1:120, đai 6:1 sẽ quá chậm — **tỉ số đai chốt sau khi đo động cơ**, má tời để lỗ cho cả 14T:84T và 16T:80T. Hộp số TT không tự khóa đáng tin: **cóc hãm lò xo trên trục tang**, mặc định khóa chiều hạ.

Lái ở 3,09 kg: lực kéo kẹt 2 bánh 4,8 N (TT 0,8 kg·cm giả định) so với cản lăn EVA ước 1,5–3,0 N cộng con lăn ép đống bóng — chạy được nhưng ì ở đầu xấu, gia tốc thấp. Quay tại chỗ: caster chỉ chịu khoảng 7,7 N; cản quay theo caster bi lăn (μ hiệu dụng 0,10–0,35) + vết bánh là **0,14–0,31 N·m**, ngẫu lực kẹt hai bánh **0,59 N·m**; mô hình B tính toàn bộ xe trượt cho 0,95 N·m và kết luận không quay nổi. Sự thật nằm giữa và phụ thuộc caster lún EVA bao nhiêu: dùng caster bi lớn Ø25–30 trơn, trọng tâm gần trục bánh, không đệm trượt, và **thử quay tại chỗ đủ khối lượng trên EVA là bài thử đầu tiên sau khi có đế bánh**. Nếu kit là TT yếu hơn giả định, đường ra theo thứ tự: giảm khối lượng, bánh Ø58, TT tỉ số lớn hơn nếu luật cho.

Lật xe: gia tốc lật ngang khoảng 7,3 m/s², góc nghiêng lật khoảng 37° — TT không tạo đủ gia tốc để lật; lật thật chỉ từ leo chân núi/rào, vướng xà, hoặc lúc treo lệch điểm puly. Puly lệch trọng tâm 30 mm cho nghiêng khoảng 3,8°, lệch 100 mm là 12,5° — vì vậy rãnh chỉnh puly và chốt sau khi cân.

---

## 3. Từng cụm

### 3.1. Khung

Hộp mở phía trước: 2 má sườn K01 (265×178, Z12–190, vát mũi, 3 cửa sổ) + đáy sau K02 (Y138–265; phía trước để hở cho chân băng và tấm hớt) + vách sau thấp K03 + thanh ngang trên sau K16 có khe xách + vách giữa thấp K04 + thanh đỡ khay trước K05, kéo lại bằng **ống nhôm ngang + vít hai đầu** (thay ty ren thép), ke L nhôm 10×10 các góc, vít M3 + đai ốc khóa + vòng đệm Ø7–9 mọi chỗ. Không ngàm tab-slot chịu lực: kerf không ổn định thì ngàm hoặc lỏng hoặc gõ vào là nứt, học sinh tháo lắp vài lần là mòn. Ke L + ống ngang tháo được, sai số cắt 0,5 mm vẫn lắp được.

Đường truyền lực tời: móc → dây → ròng rọc động + đầu chết ở đầu cần → cần/ray → xà ngang → 2 cột nhôm Y248 → 3 bu-lông M4 mỗi cột xuyên má sườn + chân cột trên đáy + giằng chéo xuống Y112 Z70 + giằng mặt sau. **Lực dây và lực cột vào nhôm và má sườn, không vào khay/máng.** Cột S4 riêng xuống má sườn phải, không bắt vào thành khay.

### 3.2. Lái

Bánh Ø65 rộng ≤20 (bắt buộc hình học: mặt trong X112 tránh má băng 105,5, mặt ngoài 132 lọt má sườn 134,5; bánh TT phổ biến rộng 26–27 sẽ cọ — đo kit trước, rộng hơn 22 thì phải thu băng hoặc đưa bánh ra ngoài má, đó là đổi thiết kế phải báo lại chứ không tự dũa). Trục Y175 Z32,5, giá K07 rãnh chỉnh. Caster bi Ø25–30: trước Y80 X±122, sau Y240, chêm cho bánh chủ động thấp hơn caster khoảng 2 mm. Gầm Z12 chặn bóng, không cao cho bóng qua; mũi xe chạm chân núi dày 15 trước khi bánh leo là cữ chống P12 tốt, nhưng bo tròn/đệm mềm mép mũi và thử mép thảm thật — mép thảm chồng cao hơn khoảng 8 mm thì nâng caster/bánh, chấp nhận Z16–18.

Tốc độ: bánh Ø65 ở 150/200 vòng/phút không tải cho 0,51/0,68 m/s, có tải trừ 25–40%. Gom bóng 0,25–0,40 m/s, chế độ chậm R3 để căn núi/ô thang. Cân tốc độ hai bánh trong chương trình.

### 3.3. Gom bóng: con lăn, tấm hớt, băng

- **Con lăn Ø60**, lõi Ø34 + lớp mềm silicone/mút 13 mm mỗi phía (gân mềm nếu có phải nằm trong Ø60 tổng), rộng 240, trục thép Ø5 Y38 Z66, ổ 625 trong rãnh K01/K09 chỉnh **Z58–72**. Khe mặt–sàn khởi đầu 36, dò bằng bóng thật 2 mm một lần. Hai má dẫn hai đầu, khe bên <10 mm.
- **Đệm cữ núi** hai bên X±126, rộng 18, Z6–24, mặt đệm Y0 thò trước con lăn 8 mm, không chắn miệng hút 234 mm giữa hai đệm.
- **Tấm hớt B13 PET:** mép trước Z2–3 bo tròn, **phẳng tới sau trục con lăn** (dốc lên ngay dưới con lăn là bóp khe 36 đúng chỗ hẹp nhất), rồi cong lên chân băng, 3 rãnh cho 3 đoạn cánh lược. Đồ mòn, thay 4 vít. Đây là chi tiết phải uốn theo dưỡng và thử nguyên mẫu: bóng rời con lăn khoảng Y62–68, mũi cánh quét tới Y67 ở chân băng — cánh phải vớt được bóng từ tấm hớt, không có con số giấy nào chứng minh thay cho lần thử đầu.
- **Tấm chắn trên con lăn B12** hở mặt con lăn 6–10 mm.
- **Băng:** 2 má B01 mica 3 mm, trục dưới Y102 Z40, trên Y216 Z186 (rãnh căng đai ±11 dọc băng), 2 đai tròn X±88, tấm dốc PP B11 rộng 168 giữa đai, **8 cánh lược B14 cao 25, bước khoảng 54**, cánh vuông góc băng tới ngả 10° về phía nâng, mép dán silicone, tấm chắn trên B19 khe 46–50 tháo 2 vít. M3 kéo cả con lăn và băng, tỉ số puly khoảng **1,15:1** (mục 1.3), bộ puly thay được. Đảo chiều M3 0,3–0,5 giây nhả kẹt vẫn giữ, chỉ dùng khi kẹt thật vì băng ngược làm bóng tụt.
- **Mui cong B10** ôm đầu băng, đệm mút mặt trong, hất bóng về trước; độ rơi xuống ô hứng ≤35 mm, đệm mút phẳng ở ô hứng, dải PET đậy cửa sổ. Nếu bóng vẫn nhảy ra: nắp PET trong che nửa sau khay, hở đáy 70 mm.

### 3.4. Khay và phễu

Đáy B02 mica 2 mm + 2 gân B16, trong lòng 230, Z163→Z189, thành trong suốt 55 trước/65 vùng hứng, góc bo R≥25, không lót gì. Vách phễu trái 30° (B05L), phải 45° (B05R), cổ 96, mũi chia dòng B18 cách cổ 55–65 tháo được. Dung tích vận hành **8–10 bóng một màu, một lớp**; thành cố ý không cao để học sinh nhìn màu và không chất chồng. Khay tháo bằng vít trên ray nhôm L; đệm nâng khay 0/+18/+36 đi cùng lỗ trục máng nếu núi thật cao hơn.

Một màu mỗi lượt là luật vận hành, không phải gợi ý: bóng sai chỗ −3 trước hệ số, khay lẫn màu không xả lên núi. Bạn quan sát kiểm màu khay trong trước khi xả.

### 3.5. Máng đặt bóng từng bậc

Máng B07/B08 dài 180, trong lòng 96, thành 32 trên đáy, mica trơn, trục Y22 Z160 danh định (lỗ 178/196 dự phòng núi cao; núi cao hơn 30 mm thì trục 160 không tới R3, đó là lý do có 3 lỗ). Lưỡi PET bắc khe, cửa S3 B06 tấm cách miệng 20 (rãnh 20–55, dò từ 20), váy B17 thả 13 (chỉnh 8–18), vạch ngắm màu tương phản trên thành máng, râu căn mềm tháo được nếu BTC không cấm. Dây S3 chạy dọc thành máng, vòng chùng ở trục, ngoài đường bóng. Mô-men S1 tĩnh lớn nhất khoảng 1,8–2,3 kg·cm; chọn servo có mô-men làm việc đo thử ≥3 lần ở điện áp cuối trận, lò xo cân bằng kéo máng lên đáng làm.

Bảng nấc theo núi ước V3 (mặt 115/60/15) — **mọi góc là hằng số chương trình, tính lại sau khi đo núi thật**:

| Nấc | Góc máng xuống | Miệng Z | Rơi xuống mặt | Vươn ngoài mũi | Tổng dài | Khe mũi–chân núi | v bóng ra | Ghi chú |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| **R3** | 9,3° | 131 | 16 mm | 156 | **421** | **71 mm** | 0,26 m/s | Túi 48; tâm bóng hạ cánh sâu khoảng 101 (tường đỉnh 133); váy hở mặt rãnh chỉ khoảng 3 mm — sân lệch là cào, phải thử dưỡng |
| **R2** | 25,0° | 84 | 24 | 141 | 406 | **105** | 0,44 | Nhạy nhất; bóng chạm thành tầng 3 đúng lúc chạm mặt rãnh theo đạn đạo tâm bóng, nảy trong túi |
| **R1** | 44,9° | 33 | 18 | 106 | 371 | **98** | 0,57 | Tâm hạ cánh sâu khoảng 31 (tường 55,5); bóng trượt một phần, túi chịu |
| Chữa Cháy | 42,7° | 38 | 38 | 110 | 375 | giữa ô | 0,56 | Không thành: xả từng nhịp, lùi giữa nhịp |
| THU/CHẠY | −88° | 340 | — | trong khung (miệng Y16, váy Y3) | 265 | — | — | Đáy máng chặn cổ họng |

Kiểm va chạm A: nấc R3 đáy máng tại mép tầng 2 ở Z137 (mặt 60), tại chân núi Z146; R2 tại chân núi Z104 — không đâm tầng nào. Đừng giảm độ rơi dưới khoảng 12 mm: váy 13 sẽ cào mặt núi khi sân lệch.

Trình tự đặt bóng, ghi vào tập luyện chứ không chỉ vào code:

1. Dừng xe theo vạch ngắm, máng còn THU.
2. Hạ máng **chậm** tới nấc đích; bóng chảy xuống sau cửa. Chờ 0,3 giây.
3. Xung cửa một nhịp (khoảng 0,25 giây, đo thật) → 1–2 bóng vào túi.
4. **Chờ lắng 0,8–1,0 giây, xe đứng yên.** Đây là giây mua điểm.
5. **Lùi thẳng chậm 60–80 mm, máng còn thấp.** Không nâng máng trước khi lùi.
6. Nâng máng, đổi nấc hoặc dịch ngang 90–100 mm rồi đặt tiếp. Túi chỉ chứa một bóng theo chiều sâu; đổ thêm cùng chỗ là bóng sau đẩy bóng trước rơi.

Thứ tự một lượt xanh: R3 trước, R2, R1; sau khi đặt R2 xong không quay lại chạm mặt núi đó nếu không cần. Chu trình ước cho người lái đã tập khoảng 27 giây một lượt xanh đủ 3 rãnh, 17 giây lượt cam; mục tiêu thật **3 lượt có ích + cờ + leo**, không hứa 5 lượt.

### 3.6. Cờ

Trục S4 Y65 Z375, cột nhôm 12×12 sát má sườn phải, tay 2 thanh nhôm dài tâm–tâm 282 (lỗ 268/275/282/289), đai GT2 20T:36T = 1,8:1 + lò xo cân bằng, trục tay vòng bi riêng. Đầu kẹp treo tự do giảm chấn silicone, cữ đung đưa ±12° (cữ ±25° cho chân cờ đu thêm tới khoảng 97 mm nếu đu hết — hạ chậm, giảm chấn, và đo tư thế tĩnh), khớp mềm ngang ±8, thò trước trục cờ ≤15; kẹp collar Ø16 lò xo đóng, S2 chỉ mở. Vạch ngắm dọc mũi xe thẳng mặt phẳng tay X+130 — người lái ngắm vạch này, không ngắm tâm xe. Tâm xe lệch tâm núi 130 mm, xe thò qua mép bên núi khoảng 58 mm: tập trên dưỡng đủ 4 núi.

| Nấc tay cờ | Góc tay | Điểm treo trước mũi / Z | Dùng khi |
|---|---:|---|---|
| CẮM | 10,2° | +212,5 / 425 | Chân cờ sâu 38 trong lỗ, gờ trên đỉnh |
| TRƯỚC CẮM | 26° | +188,4 / 498,6 | Chân trên đỉnh khoảng 36, **lùi sau tâm lỗ 24,1** |
| TIẾP CẬN | 45° | +134,4 / 574,4 | Sửa vị trí xe |
| LEO THANG | 60° | +76,0 / 619,2 | Đầu tay dưới xà danh định; xà thấp hơn thì hạ nấc này theo số đo |
| CHẠY/XUẤT PHÁT | 82° | trong thân / 654,2 | Chân cờ tới X147 (rộng kể cờ khoảng 285), đầu tay khoảng 675; hạ nấc LEO trước khi chui dưới xà (đầu tay CHẠY cao hơn mặt dưới xà danh định) |

Trình tự: thu máng đóng cửa → TIẾP CẬN → lái chậm ngắm vạch, đệm cữ chạm nhẹ chân núi (khe khoảng 5, không đẩy núi) → TRƯỚC CẮM, bạn quan sát hô lệch → hạ chậm CẮM, chờ 0,5 giây → mở kẹp, chờ 0,5 → nâng chậm 40 mm đầu rồi về CHẠY → lùi thẳng. Mục tiêu ≤12 giây từ cách núi 300 mm; trượt lần hai thì bỏ cờ, giữ giờ leo. Cữ cứng: điểm treo không ra quá giới hạn 500 dù chương trình sai; lỗ xa hơn thì đưa xe lại gần, không vươn tay thêm.

### 3.7. Leo thang, điện, điều khiển

**Kiến trúc leo.** Hai cột Y248, xà ngang khoảng Z300 và ngay dưới cần, cần 2 ray X±35 từ Y248 tới khoảng Y132, puly rãnh Y115–165 danh định Y151, đầu chết dây ở đầu cần. Cần Z = tâm xà−150 (lỗ 430/460/490/520/550 + đệm tinh 10). Tay S5 giữa hai ray, trục dịch theo lỗ cần (danh định khoảng Y235 Z465 khi cần 500), tay 235 (lỗ 220/235/250), chỉ đặt móc rồi rút chạng ba. **Nấc THU 28°** (đầu tay Y28 Z575), móc nằm trong máng đỡ (cradle) có dây giữ nhẹ; tổng dài kể móc khoảng 292 nếu tâm móc ở đầu tay — đây là số phải đo trên móc thật và chỉnh lỗ tay/cradle cho ≤298 trước khi thi, không tin giấy. Móc thu cao khoảng 615, dưới mặt dưới xà danh định 640, nhưng xà thấp hơn thì phải tính lại nấc thu. **Móc phải rời khỏi tay sau khi đặt** — tay cứng nối liền xe thì tời chỉ làm xe đu theo cung, không nâng được. Xà nằm dọc xe khi leo nên móc đặt ở Y nào cũng được, con lăn tự lăn về trên puly khi căng dây; chỉ căn X và Z là khó.

Móc yên ngựa: hai má nhôm trong lòng 34, má xuống dưới tâm xà ≥30, phễu miệng 50 bắt lệch X ±12, 2 con lăn rãnh Ø24 rãnh R11 cách nhau 70, lẫy lò xo dưới xà, ròng rọc động Ø32 dưới yên. Móc trượt khô sẽ không sang được Nước (cản khoảng 6 N so với lực kéo làm việc khoảng 2 N); **con lăn thật + dây chỉ căng nhẹ 5–10 N khi lái dọc xà**, lái sang Nước khi bánh còn trên sàn, dừng hẳn rồi mới nâng. Nếu điều kiện BTC không cho cách này, tập cả phương án nâng ngay ở vị trí gần vạch chia nhất.

Tời thấp ở đuôi sau đáy, **dây đi đứng ở Y khoảng 256 qua khe 11 mm giữa mui cong (tới Y251) và thanh sau Y262, qua puly đổi hướng ở đuôi ngay dưới cần, rồi dọc trên khay tới puly cần Y151** — bản thảo thiếu puly này nên đường dây thẳng từ tang lên cần xuyên mui/khay (mục 9); rãnh tời cũ trên K02 (Y223–249) không dùng, khoan theo tang thật ở đuôi, ống lót tròn chỗ dây qua khe, thử cọ dây là bài kiểm bước 8. Tời gồm M4 + đai GT2 14T:84T + tang Ø20 rộng 26 gờ Ø36, trục vòng bi hai má nhôm (TT không chịu lực kéo dây qua trục nhựa), dây PE bện/Dyneema Ø1,5–2,0 hoặc cáp bọc nhựa Ø1,5 xem tải đứt trên cuộn thật và thử kéo tĩnh 10 kg, một lớp quấn, đầu dây bấm cốt/quanh chốt Ø5. Cóc lò xo Ø44 18 răng, nhả bằng cáp Bowden từ nấc S5 + cần gạt tay; **dự phòng chính thức nếu cáp thử không chắc: cóc cố định trong trận, tháo tay sau trận**. Đu đưa chu kỳ khoảng 1,35 giây: nâng liên tục chậm, dừng một nhịp khi bánh vừa rời sàn, không lái bánh khi treo. Nấc dự phòng Chạm: còn dưới 15 giây hoặc tời hỏng thì đặt móc lên xà và giữ. Có mặt ở ô thang khi còn khoảng 40 giây; leo đầy đủ mục tiêu 24–28 giây.

**Cổng và điện.** Đúng 1 mạch ThingBot, 1 tay cầm PS2, 2 pin 18650 trong khay bắt vít, công tắc tới được một tay có nhãn BẬT/TẮT. Bài học web ghi PS2_DAT=7, CMD=2, SEL=10, CLK=6, servo qua PCA9685 — đối chiếu mạch thật, không tin số mẫu. Không tự gắn mạch phụ/BEC khi BTC chưa xác nhận; đo sụt áp khi S4+S5+tời chạy. Một trận ước khoảng 61 mAh, gấp đôi vẫn khoảng 123 — dung lượng không phải vấn đề, **sụt áp lúc tời và pin kém mới là vấn đề**. Ít nhất 2 bộ pin đã thử, ghi nhãn. Dòng đỉnh hợp lệ sau khóa liên động khoảng 4,5–5,5 A tức thời; cầu chì chỉ lắp sau khi đối chiếu giới hạn mạch và dây thật. Dây ghi nhãn hai đầu, không dây nào trong đường bóng/đường dây tời/qua cạnh mica chưa bo. Học sinh không đứng dưới xe đang treo.

**Bảng nấc servo khởi đầu** (xung µs, **phải hiệu chuẩn từng servo**: tháo khâu, tìm hai đầu thật, lắp giữa hành trình, chỉnh nấc bằng thước góc, ghi hằng số và sổ):

| Servo | Nấc | Góc cơ khí | Xung gần đúng |
|---|---|---|---:|
| S1 máng | THU −88° / R3 9,3° / R2 25° / Chữa 42,7° / R1 44,9° | máng xuống dương | 2380 / 1407 / 1250 / 1073 / 1051 |
| S2 kẹp cờ | KẸP (lò xo) / MỞ | — | 1300 / 1850 |
| S3 cửa miệng | ĐÓNG / MỞ HẾT (khe 48–55) | không nấc hé | 1400 / 2000 |
| S4 tay cờ 1,8:1 | CẮM / TRƯỚC / TIẾP CẬN / LEO / CHẠY | 10,2/26/45/60/82° | 780 / 1080 / 1420 / 1690 / 2080 |
| S5 móc | THU 28° / RÚT 35° / ĐẶT 56° / GIƠ 72°; NHẢ CÓC 22° là nấc riêng chỉ vào khi giữ R3, không nằm trong dãy D-pad | dịch theo lỗ cần; THU −12° của bản thảo đưa móc dài 110 tới tổng khoảng 315 > ô 300 (mục 9) | 1680 / 1750 / 1960 / 2120; NHẢ CÓC 1620 |

Ánh xạ S1 khởi đầu `xung = 1500 − góc_máng×10`; nếu servo kit quét không đủ khoảng 133° cơ khí thì đổi khâu/đai, không ép qua cữ. Cữ cơ khí ngoài nấc chương trình ở cả hai đầu mọi servo.

**Phím PS2, một phím một việc:**

| Phím | Việc |
|---|---|
| Cần trái LY / phải RY | Bánh M1 / M2 |
| Giữ R3 | Chế độ chậm duy nhất: căn núi, ô thang, lái dọc xà |
| Giữ R1 / R2 | M3 hút bóng / đảo chiều nhả kẹt. Nhả là dừng |
| D-pad ↑ / ↓ | Nấc máng S1 từng nấc: THU → R3 → R2 → Chữa Cháy → R1, dừng ở hai đầu, hạ chậm có giới hạn tốc độ |
| ○ | Cửa S3 3 mức cùng một phím: bấm mở ngay; nhả sớm tự đóng sau 1 nhịp (khoảng 0,25 s); còn giữ thì kéo dài 2 nhịp (khoảng 0,5 s); giữ nữa mở hết tới khi nhả. Hằng số đo thật ở đầu chương trình |
| L3 | Lắc bóng phá bắc cầu: M3 nháy 0,15 s hoặc S1 nhúc nhích ±3° (chọn một cách sau thử, ghi vào sổ) |
| L1 / L2 | Tay cờ tiến / lùi một nấc |
| □ | Mở kẹp cờ, chỉ ở CẮM hoặc giữ R3 để thử trên bàn |
| D-pad → / ← | Tay móc S5 tiến / lùi một nấc |
| Giữ △ | Tời nâng |
| Giữ ✕ | Hạ tời, chỉ khi S5 ở NHẢ CÓC |
| Start | Thu an toàn: dừng M3, đóng cửa, thu máng. Không nhả kẹp cờ/cóc |
| Select | Để trống bản đầu |

Khóa liên động: bật nguồn không quét servo, không tự khóa 10 giây tính từ lúc bật nguồn (mốc trận không phải mốc bật máy) — người lái giữ xe đứng yên trong 10 giây xả bóng, hoặc dùng một phím bắt đầu trận nếu đội muốn khóa mềm; đóng S3 trước khi thu máng; tay cờ và máng không cùng vươn trước; tời chỉ khi S5 đã RÚT CHẠNG BA, máng thu, cửa đóng, M3 dừng; hạ tời chỉ ở NHẢ CÓC; bánh giới hạn chậm khi tay cờ vươn quá TIẾP CẬN, khi móc trên xà, và **0,8 giây sau xung cửa chỉ cho lùi chậm** (khóa mềm chờ lắng, hằng số tắt được sau khi có số liệu tập); khóa hẳn bánh khi tời nâng ở bản đầu; mất tay cầm dừng 4 động cơ, giữ servo và cóc. Giới hạn tốc độ mọi servo, S1 hạ máng chậm hơn nâng.

**Khung chương trình** (không bịa tên hàm kit; ba hàm `kitServo/kitMotor/kitPS2ConSong` là chỗ duy nhất phải khớp tài liệu ThingBot thật):

```cpp
// ===== HANG SO HIEU CHUAN - chi sua o day, ghi ngay va nguoi sua =====
const int S1_THU=2380, S1_R3=1407, S1_R2=1250, S1_CHUA=1073, S1_R1=1051;
const int S2_KEP=1300, S2_MO=1850;
const int S3_DONG=1400, S3_MO=2000;              // khong nac he: khe <42 la dong han
const int S4_CAM=780, S4_TRUOC=1080, S4_TIEP=1420, S4_LEO=1690, S4_CHAY=2080;
const int S5_THU=1680, S5_NHACOC=1620, S5_RUT=1750, S5_DAT=1960, S5_GIO=2120; // NHACOC chi khi giu R3, khong trong day D-pad
const int XUNG_CUA_1=250, XUNG_CUA_2=500;        // ms, DO THAT tung nac mang
const int CHO_LANG_MS=900;                       // sau xung cua: chi lui cham
const int BUOC_S1_HA=4, BUOC_SERVO_CHAM=6, BUOC_SERVO_NHANH=18; // us moi vong 20ms
const int VUNG_CHET_CAN=14, GIOI_HAN_CHAM=45;

void kitServo(int cong, int xung_us);   // PCA9685: dem = xung_us*4096/20000 (doi chieu kit)
void kitMotor(int cong, int toc_do);
bool kitPS2ConSong();

struct ServoCham {                       // moi vong chi nhich mot it ve dich
  int cong, hien_tai, dich, buoc;
  void den(int x){ dich=x; }  bool daToi(){ return hien_tai==dich; }
  void capNhat(){
    if (hien_tai<dich) hien_tai=min(hien_tai+buoc,dich);
    if (hien_tai>dich) hien_tai=max(hien_tai-buoc,dich);
    kitServo(cong,hien_tai);
  }
};
enum NacMang { MANG_THU, MANG_R3, MANG_R2, MANG_CHUA, MANG_R1 };
enum NacCo   { CO_CHAY, CO_LEO, CO_TIEP, CO_TRUOC, CO_CAM };
enum NacMoc  { MOC_THU, MOC_RUT, MOC_DAT, MOC_GIO }; // don dieu theo goc; NHACOC la trang thai rieng co khoa R3
bool duocNangToi(NacMoc m, NacMang g, bool cuaDong, bool conLan){
  return m==MOC_RUT && g==MANG_THU && cuaDong && !conLan;
}
// vong 20ms: mat tay cam -> dung dong co, giu servo/coc;
// doc phim doi TRANG THAI DICH -> kiem khoa lien dong -> cap nhat servo cham -> dong co.
// Cua O: mo ngay khi bam; nha som dong sau XUNG_CUA_1; con giu thi XUNG_CUA_2; giu nua mo toi khi nha.
// Khong chuoi tu dong dai khong huy duoc cho cam co hay leo.
```

Một file chương trình thi, hằng số ở đầu, đổi nấc/phím là tăng phiên bản và ghi sổ, giữ bản gần nhất đã thử tốt.

---

## 4. Bảng từng mảnh, nesting, danh sách mua

### 4.1. Quy ước cắt

Laser CO2 kerf thường 0,1–0,2 mm. **Không bù kerf trong SVG**; lỗ M3 vẽ Ø3,2, M4 Ø4,5, M5 Ø5,5, ổ bi 625 ngoài Ø16 vẽ Ø16,2 rồi kẹp bằng tấm/đệm — ổ bi không ép khít vào mica. Không ngàm chịu lực nên không có kích thước ngàm phải bù. Trước cả tấm: miếng thử 50×50 có lỗ Ø3,2/4,5/16,2, đo thước cặp, ghi kerf máy đó vào sổ. Dung sai lắp thiết kế cho phép sai cắt khoảng 0,5 mm nhờ rãnh và ke L; chỗ không tha là đường bóng (bậc lên 1 mm cũng dừng bóng chậm) và trục băng song song. Khe hẹp phải chêm/căn khi lắp, không ép: cột S4–thành khay 5,5 mm, bánh–má sườn khoảng 2,5 mm, bánh–má băng khoảng 6,5 mm, con lăn–cánh băng 4,1 mm ở Z66 (1,5 mm ở Z58 — không hạ con lăn hết rãnh khi chưa kiểm quay tay), dây tời qua khe đuôi 11 mm, thành máng X±50 qua cổ họng ±48 khi dựng máng (vát góc sau thành máng hoặc nới khuyết K05 nếu cọ). Học sinh lắp được nhờ rãnh/ke L, nhưng các khe trên phải kiểm quay tay từng cụm trước khi siết cứng.

Tọa độ mảnh: gốc (0;0) góc dưới-trái hộp bao, u sang phải, v lên trên, mm. Bảng dưới sinh từ `E-tich-hop.py --tables`, cùng dữ liệu với SVG — sửa số thì sửa script rồi sinh lại, không sửa tay bảng.

### 4.2. Bảng mảnh khung, cụm bóng, PET/PP và cờ/móc/cột

| Mã | Tên | SL | Vật liệu/dày | Hộp bao mm | g/mảnh | Trạng thái | Biên dạng / gốc tọa độ |
|---|---|---:|---|---|---:|---|---|
| K01 | Má sườn bên (trái=phải, lật mặt; lỗ cột S4 chỉ dùng bên phải) | 2 | mica 3 | 265×178 | 123 | cat ban dau duoc | u=Y robot 0..265 (0=mũi), v=Z-12. Mép dưới Z12 (váy chặn bóng), mép trên Z190, vát mũi. Bo góc ngoài r6, góc vát r10, góc cửa sổ r12 (đã có r trong khoét). |
| K02 | Tấm đáy sau 2mm + 2 ke L nhôm dọc (phía trước để hở cho chân băng) | 1 | mica 2 | 269×127 | 63 | cat ban dau duoc | u=X+134,5 (0..269 giữa hai má), v=Y-138 (đáy Y138..265). Khuyết bánh hai bên v0..76 (Y138..214), sâu 28; bo góc trong khuyết r10 khi mở file. |
| K03 | Vách sau thấp | 1 | mica 3 | 269×66 | 45 | cat ban dau duoc | u=X+134,5, v=Z-12 (Z12..78), tại Y262. Chặn bóng sau, giữ đáy; trên để hở tháo pin. |
| K16 | Thanh ngang trên sau + khe xách tay | 1 | mica 3 | 269×34 | 27 | cat ban dau duoc | u=X+134,5, v=Z-156 (Z156..190), tại Y262. Xách xe ở khe này, không xách tay móc/khay. Khe với vòng cánh băng (sau nhất Y251) là 11mm. |
| K04 | Vách giữa thấp dưới băng | 1 | mica 3 | 269×48 | 24 | cat ban dau duoc | u=X+134,5, v=Z-12 (Z12..60), tại Y138. Khoét giữa cho cánh băng chiều về đi qua (mũi cánh chiều về tại Y138 ở Z khoảng 30). |
| K05 | Thanh ngang đỡ khay trước (chữ U ngược) | 1 | mica 3 | 269×34 | 23 | cat ban dau duoc | u=X+134,5, v=Z-140 (Z140..174), tại Y28. Khuyết giữa 113 cho cổ họng 96 + máng ngoài 100 đi qua. |
| K06 | Giá caster trước | 2 | mica 3 | 56×52 | 10 | cat ban dau duoc | Tấm ngang trong góc trước, caster bi tâm Y80 X+-122, v=Y-54 (Y54..106). Chêm chỉnh cao cho bánh chủ động thấp hơn caster khoảng 2mm. |
| K07 | Giá động cơ bánh TT | 2 | mica 3 | 96×64 | 19 | CHƯA CẮT BẢN CUỐI chờ đo TT/bánh kit | u=Y-128 (Y128..224), v=Z-12. Trục bánh Y175 Z32,5 = (47;20,5). Lỗ TT là RÃNH vì kit chưa đo. |
| K09 | Tấm kẹp ổ con lăn | 2 | mica 3 | 60×64 | 13 | cat ban dau duoc | Chồng trong K01 quanh rãnh ổ bi, u=Y-8 (Y8..68), v=Z-34 (Z34..98). Kẹp ổ 625 sau khi chỉnh cao con lăn; ổ không ép khít vào mica. |
| K12 | Tấm mạch ThingBot | 1 | mica 2 | 130×95 | 25 | CHƯA CẮT BẢN CUỐI chờ đo mạch | Tháo nhanh 4 vít, thấp trên đáy sau, ngoài đường dây tời. Lỗ mạch là rãnh vì chưa đo mạch thật. |
| K13 | Giá servo dùng chung (S1/S4/S5 cỡ thường; S2/S3 dũa theo servo nhỏ) | 4 | mica 3 | 58×44 | 6 | CHƯA CẮT BẢN CUỐI chờ đo servo | Cửa sổ thân servo khởi đầu 40x20; đo servo kit trước khi cắt hàng loạt. |
| B01 | Má băng gạt | 2 | mica 3 | 172×202 | 51 | cat ban dau duoc | u=Y-70 (Y70..242), v=Z-8 (Z8..210). Trục dưới Y102 Z40, trục trên Y216 Z186, băng 52,1 độ. Má nhô trên má sườn ở đầu trên, có đệm nối má sườn. Bo góc r8 khi mở file. |
| B02 | Đáy khay 2mm, cửa sổ băng mở ra sau + 2 gân dọc | 1 | mica 2 | 230×208 | 75 | cat ban dau duoc | u=X+115, v dọc đáy từ mép trước Y24 Z163 tới Y230 Z189 (dài thật 208, dốc 7,2 độ). Phần đặc v0..131 (tới Y khoảng 154); cửa sổ băng rộng 208 mở hẳn ra sau, còn 2 dải bên 11mm. Không có thành sau phẳng: mui cong B10 là thành sau. |
| B03 | Thành khay bên trong suốt | 2 | mica 2 | 208×65 | 30 | cat ban dau duoc | u dọc khay từ trước, v từ mặt đáy lên. Cao 55 trước, 65 vùng hứng sau. Trong để nhìn màu bóng. |
| B05L | Vách phễu trái 30 độ (bất đối xứng) | 1 | mica 2 | 140×52 | 17 | cat ban dau duoc | Từ cổ X-48 Y24 tới thành X-115 Y140: dài hình học 134, làm 140 chồng mép. Bo mép trong r6. |
| B05R | Vách phễu phải 45 độ | 1 | mica 2 | 100×52 | 12 | cat ban dau duoc | Từ cổ X+48 Y24 tới thành X+115 Y91: dài hình học 95, làm 100 chồng mép. |
| B18 | Mũi chia dòng tháo được | 1 | mica 2 | 64×34 | 4 | cat ban dau duoc | Tấm đứng giữa khay, mũi bo tròn cách cổ họng 55..65 (dò bằng lỗ B02). Tháo được vì phải thử. |
| B06 | Cửa S3 ở miệng máng, mép lược mềm | 1 | mica 2 | 96×52 | 11 | cat ban dau duoc | Rộng bằng trong lòng máng 96, trục trên, chặn bóng cách mép miệng 35 (rãnh chỉnh trên B08 cho 20..55). Mép dưới dán silicone mỏng, khoét lược để trượt qua bóng. Mở hết khe 48..55, định lượng bằng xung, không mở hé dưới 42. |
| B07 | Đáy máng xả S1 mica trơn (không nỉ, không gờ) | 1 | mica 2 | 100×192 | 46 | cat ban dau duoc | v=0 đầu trong sau trục, trục máng v=12, miệng v=192 (làm việc 180). Trong lòng 96 giữa 2 thành 2mm. Mặt trên trơn; mối nối nào cũng phẳng hoặc xuống bậc. |
| B08 | Thành máng | 2 | mica 2 | 192×38 | 16 | cat ban dau duoc | u dọc máng (trục u=12, miệng u=192), cao 38 gồm 6 dưới đáy làm gân, 32 trên đáy. Rãnh cửa S3: trục cửa cách miệng 20..55. |
| B17 | Váy chắn dưới miệng máng | 1 | mica 2 | 100×22 | 5 | cat ban dau duoc | Thả xuống 13mm dưới đáy máng (lỗ dài chỉnh 8..18), suốt chiều rộng, mép dưới bo + dán silicone mỏng. |
| B09 | Giá trục máng 3 cao độ | 2 | mica 3 | 64×84 | 18 | cắt bản đầu được; lỗ chọn sau khi đo núi | u=Y-2 (Y2..66), v=Z-130 (Z130..214). Trục máng Y22: 3 lỗ Z160/178/196. Khay đệm nâng cùng bước nếu núi thật cao hơn. |
| B14 | Cánh gạt băng dạng lược 3 đoạn | 9 | mica 2 | 200×31 | 12 | cat ban dau duoc | 8 lắp + 1 dự phòng. Cao 25 trên mặt băng + 6 bắt đai; 2 khe lược 24 cho dải PET/tấm hớt đi qua. Bước cánh khoảng 54 (vòng băng khoảng 433). Mép cánh dán silicone. |
| B16 | Gân dọc dưới đáy khay | 2 | mica 2 | 128×22 | 7 | cat ban dau duoc | Dưới phần đặc B02 tại X+-60, đứng dọc, keo mica + vít. Không được bỏ: tải thật của khay là tay học sinh. |
| B13 | Tấm hớt + dốc chân băng có rãnh cánh (PET) | 1 | PET 0.8 | 230×118 | 22 | nguyên mẫu phải thử trước bản cuối | PET 0,5..1mm. Mép trước Z2..3, phẳng tới sau trục con lăn (Y khoảng 68) rồi cong lên chân băng; 3 rãnh dọc cho 3 đoạn cánh lược đi qua. Đồ mòn, thay bằng 4 vít. Kích thước khai triển, uốn theo dưỡng khi lắp. |
| B11 | Tấm dốc dưới bóng dọc băng (PP/PET) | 1 | PP 1.2 | 168×168 | 30 | cat ban dau duoc | Giữa 2 đai X+-88, mặt trượt của bóng, cánh nhô 25 trên tấm. Đầu trên dừng trước puly trên, đầu dưới nối tấm hớt B13, không bậc lên. |
| B19 | Tấm chắn trên băng (PET trong) | 1 | PET 0.7 | 205×122 | 24 | cat ban dau duoc | Song song băng, khe trong 46..50, từ chân băng tới trước đáy khay (sau đó đáy khay/mui đảm nhiệm). Tháo 2 vít để gỡ kẹt. |
| B12 | Tấm chắn trên con lăn (PET trong) | 1 | PET 0.7 | 244×70 | 16 | cat ban dau duoc | Hở mặt con lăn 6..10, chỉnh góc bằng rãnh. Chắn bóng bị hất qua xe. |
| B10 | Mui cong đầu băng = thành sau khay (PET/PP uốn) | 1 | PP 1.2 | 212×150 | 34 | nguyên mẫu phải thử trước bản cuối | Ôm vòng cánh đầu trên với bán kính khoảng 41 từ trục Y216 Z186 (cánh tới 35), hất bóng về trước xuống ô hứng; đệm mút mỏng mặt trong. Kích thước khai triển, uốn trên dưỡng ống D82. Mảnh rủi ro nhất cụm bóng. |
| B20 | Lưỡi PET bắc khe khay-máng + dải đậy cửa sổ khay | 1 | PET 0.7 | 208×90 | 18 | nguyên mẫu phải thử | Cắt từ một tấm PET: lưỡi bắc khe 96x34 chồng đáy máng 15..20 theo chiều dòng; 4 dải đậy cửa sổ khay lọt khe lược cánh. Kích thước dò trên nguyên mẫu. |

- **K01 Má sườn bên (trái=phải, lật mặt; lỗ cột S4 chỉ dùng bên phải)** — **Đa giác:** (0;0) (265;0) (265;178) (28;178) (0;126) · **Khoét** (u;v;w×h;r): (78;38;26×94;r12) cửa sổ trước; (130;38;58×94;r12) cửa sổ giữa (tháo pin/mạch); (198;38;40×94;r12) cửa sổ sau · **Lỗ** (u;v;Ø): (16;24;Ø4.5) thanh ngang nhôm trước dưới Z36; (24;138;Ø4.5) thanh ngang trước trên Y24 Z150; (150;14;Ø4.5) thanh ngang giữa dưới; (256;14;Ø4.5) thanh ngang sau dưới; (256;160;Ø4.5) thanh ngang sau trên; (102;28;Ø12) lỗ thoáng trục băng dưới Y102 Z40 (không chịu lực, không siết); (150;8;Ø3.2) ke L đáy; (190;8;Ø3.2) ke L đáy; (230;8;Ø3.2) ke L đáy; (256;8;Ø3.2) ke L đáy; (40;146;Ø3.2) ray đỡ khay Z158; (100;154;Ø3.2) ray đỡ khay Z166; (160;161;Ø3.2) ray đỡ khay Z173; (215;168;Ø3.2) ray đỡ khay Z180; (248;40;Ø4.5) bu-lông cột nhôm Z52; (248;95;Ø4.5) bu-lông cột Z107; (248;150;Ø4.5) bu-lông cột Z162; (112;58;Ø4.5) chân giằng chéo cột Y112 Z70; (65;36;Ø4.5) cột S4 (chỉ má phải) Z48; (65;104;Ø4.5) cột S4 Z116; (65;160;Ø4.5) cột S4 Z172; (80;10;Ø3.2) giá caster trước; (80;26;Ø3.2) giá caster trước · **Rãnh** (tâm u;v;dài×rộng;góc): (38;54;14×16.2;90°) rãnh ổ bi 625 con lăn: trục Y38, Z58..72, danh định Z66
- **K02 Tấm đáy sau 2mm + 2 ke L nhôm dọc (phía trước để hở cho chân băng)** — **Đa giác:** (28;0) (241;0) (241;76) (269;76) (269;127) (0;127) (0;76) (28;76) · **Khoét** (u;v;w×h;r): (48;10;54×22;r8) khoét nhẹ trước trái; (167;10;54×22;r8) khoét nhẹ trước phải · **Lỗ** (u;v;Ø): (18;86;Ø3.2) ke L; (18;119;Ø3.2) ke L; (251;86;Ø3.2) ke L; (251;119;Ø3.2) ke L; (16;102;Ø3.2) caster sau trái Y240; (38;102;Ø3.2) caster sau trái; (231;102;Ø3.2) caster sau phải; (253;102;Ø3.2) caster sau phải; (12;110;Ø4.5) chân cột trái Y248; (257;110;Ø4.5) chân cột phải Y248 · **Rãnh** (tâm u;v;dài×rộng;góc): (45;22;24×3.2;0°) rãnh giá động cơ trái; (45;58;24×3.2;0°) rãnh giá động cơ trái; (224;22;24×3.2;0°) rãnh giá động cơ phải; (224;58;24×3.2;0°) rãnh giá động cơ phải; (100;26;30×4;90°) rãnh dây rút khay pin (pin thấp giữa xe); (169;26;30×4;90°) rãnh dây rút khay pin; (108;98;26×3.2;90°) rãnh giá tời Y223..249 (căng đai); (161;98;26×3.2;90°) rãnh giá tời; (134.5;70;36×6;0°) khe đi dây
- **K03 Vách sau thấp** — **Khoét** (u;v;w×h;r): (60;16;149×34;r10) khoét nhẹ/thoáng dây · **Lỗ** (u;v;Ø): (10;12;Ø3.2) ke góc; (10;54;Ø3.2) ke góc; (259;12;Ø3.2) ke góc; (259;54;Ø3.2) ke góc; (70;8;Ø3.2) ke đáy; (134.5;8;Ø3.2) ke đáy; (199;8;Ø3.2) ke đáy
- **K16 Thanh ngang trên sau + khe xách tay** — **Khoét** (u;v;w×h;r): (94;8;82×18;r9) khe xách tay · **Lỗ** (u;v;Ø): (10;17;Ø4.5) má sườn; (259;17;Ø4.5) má sườn; (40;17;Ø3.2) ke; (229;17;Ø3.2) ke
- **K04 Vách giữa thấp dưới băng** — **Khoét** (u;v;w×h;r): (32;6;205×30;r8) khoét cho băng chiều về · **Lỗ** (u;v;Ø): (10;8;Ø3.2) ke góc; (10;40;Ø3.2) ke góc; (259;8;Ø3.2) ke góc; (259;40;Ø3.2) ke góc
- **K05 Thanh ngang đỡ khay trước (chữ U ngược)** — **Đa giác:** (0;0) (78;0) (78;24) (191;24) (191;0) (269;0) (269;34) (0;34) · **Lỗ** (u;v;Ø): (10;10;Ø3.2) ke má sườn; (10;26;Ø3.2) ke; (259;10;Ø3.2) ke má sườn; (259;26;Ø3.2) ke; (60;28;Ø3.2) đỡ đáy khay; (209;28;Ø3.2) đỡ đáy khay
- **K06 Giá caster trước** — **Lỗ** (u;v;Ø): (8;10;Ø3.2) ke má sườn; (8;42;Ø3.2) ke má sườn; (20;26;Ø3.2) caster; (44;26;Ø3.2) caster; (32;12;Ø3.2) caster; (32;40;Ø3.2) caster
- **K07 Giá động cơ bánh TT** — **Khoét** (u;v;w×h;r): (62;34;26×20;r6) khoét nhẹ/đi dây · **Lỗ** (u;v;Ø): (47;20.5;Ø9) thoáng trục TT; (10;8;Ø3.2) ke đáy; (86;8;Ø3.2) ke đáy · **Rãnh** (tâm u;v;dài×rộng;góc): (47;44;30×3.2;0°) rãnh vít thân TT trên; (20;20.5;26×3.2;0°) rãnh vít thân TT; (78;20.5;22×3.2;0°) rãnh vít thân TT
- **K09 Tấm kẹp ổ con lăn** — **Lỗ** (u;v;Ø): (8;8;Ø3.2) vít kẹp; (52;8;Ø3.2) vít kẹp; (8;56;Ø3.2) vít kẹp; (52;56;Ø3.2) vít kẹp · **Rãnh** (tâm u;v;dài×rộng;góc): (30;32;14×16.2;90°) rãnh ổ bi trùng K01 (Y38, Z58..72)
- **K12 Tấm mạch ThingBot** — **Khoét** (u;v;w×h;r): (40;30;50×35;r8) thoáng dây/nhẹ · **Lỗ** (u;v;Ø): (8;8;Ø3.2) trụ đỡ; (122;8;Ø3.2) trụ đỡ; (8;87;Ø3.2) trụ đỡ; (122;87;Ø3.2) trụ đỡ · **Rãnh** (tâm u;v;dài×rộng;góc): (30;18;24×3.2;0°) rãnh bắt mạch; (100;18;24×3.2;0°) rãnh bắt mạch; (30;77;24×3.2;0°) rãnh bắt mạch; (100;77;24×3.2;0°) rãnh bắt mạch
- **K13 Giá servo dùng chung (S1/S4/S5 cỡ thường; S2/S3 dũa theo servo nhỏ)** — **Khoét** (u;v;w×h;r): (9;12;40×20;r3) cửa sổ thân servo · **Lỗ** (u;v;Ø): (5;6;Ø3.2) ke; (53;6;Ø3.2) ke; (5;38;Ø3.2) ke; (53;38;Ø3.2) ke; (5;22;Ø3.2) tai servo; (53;22;Ø3.2) tai servo
- **B01 Má băng gạt** — **Đa giác:** (0;0) (60;0) (172;148) (172;202) (126;202) (6;56) · **Lỗ** (u;v;Ø): (32;32;Ø16.2) ổ bi 625 trục băng dưới Y102 Z40; (14;10;Ø4.5) đệm tới má sườn; (48;10;Ø3.2) ke chân má băng; (160;192;Ø3.2) mui cong B10; (132;196;Ø3.2) mui cong; (60;78;Ø3.2) tấm chắn băng B19; (96;124;Ø3.2) tấm chắn băng; (24;48;Ø3.2) tấm hớt/dốc chân băng · **Rãnh** (tâm u;v;dài×rộng;góc): (146;178;22×16.2;52°) rãnh ổ bi trục trên Y216 Z186, căng đai +-11 dọc băng; (66;66;64×13;52°) khe nhẹ dọc băng (bóng 40 không sa); (98;108;64×13;52°) khe nhẹ dọc băng
- **B02 Đáy khay 2mm, cửa sổ băng mở ra sau + 2 gân dọc** — **Đa giác:** (0;0) (230;0) (230;208) (219;208) (219;131) (11;131) (11;208) (0;208) · **Lỗ** (u;v;Ø): (8;10;Ø3.2) ray đỡ; (222;10;Ø3.2) ray đỡ; (8;70;Ø3.2) ray đỡ; (222;70;Ø3.2) ray đỡ; (8;124;Ø3.2) ray đỡ; (222;124;Ø3.2) ray đỡ; (5.5;170;Ø3.2) dải bên sau; (224.5;170;Ø3.2) dải bên sau; (30;8;Ø3.2) lưỡi PET bắc khe máng; (200;8;Ø3.2) lưỡi PET; (62;118;Ø3.2) mũi chia dòng B18 (lỗ dài khi lắp); (115;118;Ø3.2) mũi chia dòng; (168;118;Ø3.2) mũi chia dòng
- **B03 Thành khay bên trong suốt** — **Đa giác:** (0;0) (208;0) (208;65) (0;55) · **Lỗ** (u;v;Ø): (12;8;Ø3.2) ke đáy; (70;8;Ø3.2) ke đáy; (124;8;Ø3.2) ke đáy; (180;8;Ø3.2) ke dải bên; (8;44;Ø3.2) ke góc trước; (200;54;Ø3.2) mui cong
- **B05L Vách phễu trái 30 độ (bất đối xứng)** — **Lỗ** (u;v;Ø): (8;8;Ø3.2) ke đáy; (70;8;Ø3.2) ke đáy; (132;8;Ø3.2) ke đáy; (8;42;Ø3.2) ke cổ; (132;42;Ø3.2) ke thành
- **B05R Vách phễu phải 45 độ** — **Lỗ** (u;v;Ø): (8;8;Ø3.2) ke đáy; (50;8;Ø3.2) ke đáy; (92;8;Ø3.2) ke đáy; (8;42;Ø3.2) ke cổ; (92;42;Ø3.2) ke thành
- **B18 Mũi chia dòng tháo được** — **Đa giác:** (0;0) (64;0) (64;20) (32;34) (0;20) · **Lỗ** (u;v;Ø): (10;7;Ø3.2) ke đáy; (54;7;Ø3.2) ke đáy
- **B06 Cửa S3 ở miệng máng, mép lược mềm** — **Khoét** (u;v;w×h;r): (18;0;10×12;r4) khe lược; (43;0;10×12;r4) khe lược; (68;0;10×12;r4) khe lược · **Lỗ** (u;v;Ø): (10;44;Ø5.5) trục cửa; (86;44;Ø5.5) trục cửa; (48;44;Ø5.5) trục cửa giữa; (82;30;Ø3.2) khâu servo S3
- **B07 Đáy máng xả S1 mica trơn (không nỉ, không gờ)** — **Lỗ** (u;v;Ø): (6;24;Ø3.2) thành máng; (94;24;Ø3.2) thành máng; (6;100;Ø3.2) thành máng; (94;100;Ø3.2) thành máng; (6;180;Ø3.2) thành máng; (94;180;Ø3.2) thành máng; (50;5;Ø3.2) tay khâu S1; (16;186;Ø3.2) váy chắn B17; (84;186;Ø3.2) váy chắn
- **B08 Thành máng** — **Đa giác:** (0;0) (192;0) (192;24) (176;38) (0;38) · **Lỗ** (u;v;Ø): (12;10;Ø5.5) trục máng D5; (24;5;Ø3.2) đáy máng; (100;5;Ø3.2) đáy máng; (180;5;Ø3.2) đáy máng; (4;30;Ø3.2) khâu S1 (một bên); (186;8;Ø3.2) váy chắn · **Rãnh** (tâm u;v;dài×rộng;góc): (154;30;36×5.5;0°) rãnh trục cửa S3: cách miệng 20..55, danh định 35+trục trên
- **B17 Váy chắn dưới miệng máng** — **Lỗ** (u;v;Ø): (14;16;Ø3.2) đáy/thành máng; (86;16;Ø3.2) đáy/thành máng · **Rãnh** (tâm u;v;dài×rộng;góc): (50;14;20×3.2;0°) rãnh chỉnh độ thả
- **B09 Giá trục máng 3 cao độ** — **Lỗ** (u;v;Ø): (20;30;Ø5.5) trục máng Z160 danh định; (20;48;Ø5.5) trục máng Z178; (20;66;Ø5.5) trục máng Z196; (8;8;Ø3.2) ke K05; (54;8;Ø3.2) ke K05; (54;74;Ø3.2) đệm má sườn; (54;36;Ø3.2) cữ hành trình · **Rãnh** (tâm u;v;dài×rộng;góc): (42;52;30×4.5;55°) rãnh cữ góc máng
- **B14 Cánh gạt băng dạng lược 3 đoạn** — **Khoét** (u;v;w×h;r): (58;10;24×21;r4) khe lược; (118;10;24×21;r4) khe lược · **Lỗ** (u;v;Ø): (12;6;Ø3.2) đai trái X-88; (188;6;Ø3.2) đai phải X+88; (100;6;Ø3.2) đai giữa nếu dùng
- **B16 Gân dọc dưới đáy khay** — **Lỗ** (u;v;Ø): (12;16;Ø3.2) vít đáy; (64;16;Ø3.2) vít; (116;16;Ø3.2) vít
- **B13 Tấm hớt + dốc chân băng có rãnh cánh (PET)** — **Khoét** (u;v;w×h;r): (28;62;44×52;r6) rãnh cánh trái; (93;62;44×52;r6) rãnh cánh giữa; (158;62;44×52;r6) rãnh cánh phải · **Lỗ** (u;v;Ø): (14;10;Ø3.2) vít mép hớt; (216;10;Ø3.2) vít; (14;108;Ø3.2) má băng; (216;108;Ø3.2) má băng
- **B11 Tấm dốc dưới bóng dọc băng (PP/PET)** — **Lỗ** (u;v;Ø): (10;12;Ø3.2) má băng/đệm; (158;12;Ø3.2) má băng; (10;88;Ø3.2) đệm; (158;88;Ø3.2) đệm; (10;156;Ø3.2) đệm; (158;156;Ø3.2) đệm
- **B19 Tấm chắn trên băng (PET trong)** — **Lỗ** (u;v;Ø): (10;12;Ø3.2) má băng; (195;12;Ø3.2) má băng · **Rãnh** (tâm u;v;dài×rộng;góc): (10;100;30×3.2;90°) rãnh chỉnh khe; (195;100;30×3.2;90°) rãnh chỉnh khe
- **B12 Tấm chắn trên con lăn (PET trong)** — **Lỗ** (u;v;Ø): (10;12;Ø3.2) giá; (234;12;Ø3.2) giá · **Rãnh** (tâm u;v;dài×rộng;góc): (10;48;28×3.2;90°) rãnh chỉnh góc; (234;48;28×3.2;90°) rãnh chỉnh góc
- **B10 Mui cong đầu băng = thành sau khay (PET/PP uốn)** — **Lỗ** (u;v;Ø): (10;12;Ø3.2) má băng; (202;12;Ø3.2) má băng; (10;138;Ø3.2) thành khay; (202;138;Ø3.2) thành khay · **Rãnh** (tâm u;v;dài×rộng;góc): (10;75;36×3.2;90°) rãnh chỉnh mui; (202;75;36×3.2;90°) rãnh chỉnh mui
- **B20 Lưỡi PET bắc khe khay-máng + dải đậy cửa sổ khay** — tấm khai triển, cắt theo dưỡng

| Mã | Mảnh | Vật liệu | Kích thước/lỗ chính | Trạng thái |
|---|---|---|---|---|
| C-F01 | 2 thanh tay cờ | nhôm dẹt/hộp nhỏ, không mica dài | 310x28 mỗi thanh; trục S4 Ø5,5 ở (16;14); lỗ treo đầu kẹp cách trục 268/275/282/289; hai thanh kẹp hai bên đầu kẹp | cắt mẫu được; lỗ chọn sau khi đo núi |
| C-F02 | Cột S4 + tai giằng | nhôm hộp 12x12x1,2 | Cột Y65, trục Z375, mặt ngoài sát má sườn trong; bu-lông K01 Z48/116/172; giằng dọc xuống K01; đai GT2 20T:36T | CHƯA CẮT BẢN CUỐI chờ servo kit |
| C-F03 | Đầu kẹp treo tự do | mica 3 chồng 2 lớp | Thân 56x40; trục treo Ø5,5; rãnh khớp mềm ngang +-8; thò trước trục cờ <=15; cữ đung đưa +-12 độ, giảm chấn silicone | cắt mẫu được |
| C-F04 | Má kẹp cờ | mica 3 chồng / in 3D | Hai má ôm rãnh collar Ø16, mở hở >=7 mỗi bên, lò xo đóng, S2 chỉ mở | cắt mẫu được |
| C-F05 | Chân cờ x3 | in 3D/tiện | Côn Ø22->Ø34 dài 18, trụ Ø34 dài 24, tổng chân 42 chạm đáy lỗ 45, KHÔNG gờ (gờ Ø52 vượt luật 500) | mẫu được; bản cuối sau dưỡng lỗ thật |
| C-F06 | 2 đệm cữ núi | mica 3 + cao su | Mỗi đệm rộng 18, X+-126, Z6..24, mặt đệm Y0 (thò trước con lăn 8), rãnh chỉnh thò 0..10 | cắt mẫu được |
| C-H01 | 2 má móc yên ngựa | nhôm tấm 2..3 (mica 3 chồng chỉ làm mẫu) | 110x78; 2 trục con lăn rãnh Ø24 cách nhau 70; trong lòng 34; phễu miệng 50; trục ròng rọc động Ø32 | cắt mẫu; bản thi kim loại |
| C-H02 | Lẫy móc + chạng ba S5 | nhôm/mica 3 | Lẫy lò xo dưới xà Ø20; chạng ba tuột khỏi móc khi hạ tay | thử trên ống Ø20 trước |
| C-H03 | Tay S5 đặt móc | nhôm hộp nhỏ | Dài 260, lỗ đầu tay 220/235/250 từ trục; trục giữa 2 ray cần, dịch theo lỗ cần | cắt mẫu được |
| C-H04 | 2 má tời + tang | nhôm tấm 2; tang in 3D/tiện | Tang Ø20 rộng 26, gờ Ø36, trục Ø5 vòng bi hai má; đai GT2 14T:84T (6:1), lỗ dự phòng 16T:80T; rãnh căng đai +-8 | CHƯA CẮT BẢN CUỐI chờ đo TT/đai |
| C-H05 | Bánh cóc + cóc | nhôm 3 (mica chỉ mẫu) | Bánh cóc Ø44 18 răng trên trục tang; cóc lò xo mặc định khóa chiều hạ + cáp Bowden + cần gạt tay | bản thi kim loại |
| C-M01 | 2 cột + xà ngang + giằng | nhôm hộp 12x12x1,2; giằng dẹt 12x2 | Cột Y248 X+-125, 2 đoạn lồng, đỉnh = cần+40 (470..600); lỗ cần Z430/460/490/520/550; giằng bên xuống Y112 Z70; giằng mặt sau | CHƯA CẮT BẢN CUỐI chờ cao độ xà |
| C-M02 | 2 ray cần + xe puly | nhôm 15x15 + tấm nhôm | Ray X+-35, cần từ Y248 tới Y132; puly rãnh chỉnh Y115..165 (danh định trên trọng tâm), đầu chết dây ở đầu cần | CHƯA CẮT BẢN CUỐI chờ trọng tâm thật |
| C-E01 | Bảng công tắc/nhãn, kẹp dây | mica 3 | Lỗ công tắc theo món mua thật, nhãn BẬT/TẮT, tới được một tay | sau khi có linh kiện |


### 4.3. Nesting và SVG

| Độ dày mica | Phần tấm dùng (xếp shelf rộng 600, khe 6) | Mica thật trong xe | Kết luận |
|---|---|---:|---|
| 3 mm | 600×660 kể lề 10 | 0,172 m² | 1 tấm 600×900 đủ 1 xe |
| 2 mm | 600×722 kể lề 10, đã xếp lại B08 khỏi mép 598 | khoảng 0,20 m² | 1 tấm 600×900 đủ 1 xe |

Mua **2 tấm mỗi độ dày** cho nguyên mẫu cụm bóng, mảnh hỏng và cánh dự phòng. Hỏi nhà cắt khổ thật trước khi gửi file. SVG giao cùng thư mục file này: `HG1-cat-laser-mica-3mm.svg` (20 mảnh) và `HG1-cat-laser-mica-2mm.svg` (24 mảnh), đã dịch lề mép 10 mm và xếp lại B08-2 (bản thảo chạm x=598/600), mm thật, đỏ cắt, xanh nhãn tắt khi cắt, mỗi mảnh một nhóm có id, script tự kiểm nhóm/lỗ/kích thước sau khi xuất. **Phạm vi: khung + cụm bóng mica. Không có PET/PP, tay cờ, móc, tời, cột.** Chưa bù kerf. Mảnh chữ nhật bo r4 trong SVG; **đa giác vẽ đỉnh thẳng — phải bo góc ngoài r6, vát mũi r10, góc trong khuyết r10, má băng r8 theo mô tả từng mảnh khi mở file**, hoặc chấp nhận đỉnh thẳng rồi dũa bo góc trong trước khi lắp. Không cắt bản cuối từ SVG này trước mục 1.4 và nguyên mẫu băng–khay.

### 4.4. Danh sách mua hợp nhất (không ghi giá vì chưa khảo giá thật)

Đối chiếu kit ThingBot trước, chỉ mua phần thiếu và dự phòng.

| Món | Thông số | SL |
|---|---|---:|
| Mica trong 3 mm / 2 mm | 600×900 mỗi loại (khay/máng trong để nhìn màu) | 2 + 2 tấm |
| PET 0,5–1 mm, PP 1,2 mm | Hớt, chắn, lưỡi, dốc băng, mui cong, đệm mút ô hứng | 1 tấm nhỏ mỗi loại |
| Bánh TT | Ø65, **rộng ≤20**, đúng trục kit | 2 + 1 |
| Caster bi | Bi Ø25–30 trơn, đế 4 vít, chêm chỉnh cao | 4 |
| Nhôm hộp 12×12×1,2 | 2 cột 2 đoạn + cột S4 | khoảng 2 m |
| Nhôm hộp 15×15, dẹt 12×2, L 15×15 và 10×10, ống ngang | Cần/ray, giằng, ray khay/đáy, ke góc, thanh ngang khung | mỗi loại 1–2 m |
| Nhôm tấm 2–3 mm | Má móc, má tời, tấm đầu cần, bánh cóc bản thi | 1 tấm khoảng 300×300 |
| Ống/thanh nhôm nhỏ | Tay cờ 2 thanh, tay S5, cán cờ nhẹ | 1 bộ |
| Trục thép/inox Ø5, ổ bi 625 | Con lăn, băng 2, máng, cửa, tời, móc | khoảng 1,5 m; 12 + 2 ổ |
| Lõi con lăn Ø34 + silicone/mút mềm, gân mềm | Ø60 hoàn chỉnh, rộng 240 | 1 bộ + vật liệu làm lại 1 lần |
| Puly đai tròn Ø20 + đai tròn, puly M3 nhiều cỡ | Băng tâm–tâm 185; tỉ số con lăn:băng khoảng 1,15:1 sau khi đo M3 | 1 bộ + dự phòng |
| Động cơ TT dự phòng | Đúng loại kit sau khi đo, ưu tiên M4 và M3 | 2 |
| Servo S4 lực lớn bánh răng kim loại; S1/S5 cỡ thường; S2/S3 nhỏ | Đo góc quét: S1 khoảng 133°, S4 khoảng 130° qua đai | 5 + dự phòng S4/S1 |
| Đai GT2 + puly | Tay cờ 20T:36T; tời 14T:84T và lỗ dự phòng 16T:80T | 2 bộ + đai dự phòng |
| Con lăn rãnh móc Ø24 R11, ròng rọc động Ø32, puly cần Ø28–32, puly căng dây lò xo | Trục Ø5 | 1 bộ + con lăn dự phòng |
| Dây tời PE bện/Dyneema Ø1,5–2,0 hoặc cáp bọc nhựa Ø1,5 | Xem tải đứt trên cuộn, thử kéo 10 kg | 5 m, cắt sẵn dây dự phòng |
| Cáp Bowden nhả cóc, lò xo nhiều cỡ | Kẹp cờ, cửa, lẫy, cóc, cân bằng máng/tay cờ, căng dây | 1 bộ + 1 hộp |
| Vật liệu cờ | Chân đặc/chèn nặng, cán nhẹ, collar Ø16, lá nhẹ 150×100 | Đủ 3 lá giống hệt |
| Pin 18650 + khay + sạc | Đúng luật 2 pin/xe; đối chiếu mạch trước khi mua | Ít nhất 2 bộ |
| Công tắc, dây, đầu nối, ống co, nhãn dây | Công tắc chịu dòng toàn xe; cầu chì chốt sau khi xem mạch | 1 bộ + dự phòng |
| Vít M3/M4, vít nhựa chỗ nhẹ, đai ốc khóa, **vòng đệm Ø7–9**, trụ đồng, đệm cao su, dây rút, keo mica | Mua dư | 1 bộ |
| Bóng bàn Ø40 cam/xanh tập, dưỡng núi 4 tầng, ống Ø20 chỉnh cao độ, khung 300×300 | Cân/đo bóng tập; dưỡng ghi rõ là ước V3 | ≥60 bóng; 1 bộ dưỡng |

Thứ khó nhất: **bánh Ø65 rộng ≤20 đúng trục TT**, puly đai tròn và đai GT2 đúng răng. Kiểm kit trước khi mua.

---

## 5. Lộ trình chế tạo cho học sinh

Dụng cụ: máy laser trường/xưởng hoặc cưa lọng + khoan, thước cặp, thước góc, cân bếp, tua vít nhỏ, kìm, dũa, mỏ hàn, đồng hồ đo điện, điện thoại quay chậm. In 3D nếu có chỉ cho chân cờ, tang, puly, đầu khâu; không có in 3D vẫn làm được bằng mica/nhôm/ống, riêng côn chân cờ nên tiện hoặc chồng mica dũa côn.

Thời gian dưới là **ước lập kế hoạch cho đội 3–4 học sinh + giáo viên, chưa phải số đã làm**: khoảng 8–12 buổi 2–3 giờ tới xe chạy đủ cụm, chưa kể tập lái. Bước nào chưa đạt bài kiểm của bước đó thì không lắp tiếp che mất chỗ sửa.

| Bước | Việc | Kiểm ngay | Lỗi thường gặp |
|---|---|---|---|
| 0 | Đo kit, bóng, góc tự lăn, nảy, kerf; làm dưỡng núi/xà/300×300; hỏi BTC mục 8 | Số đo ghi sổ, không dùng số quảng cáo | Cắt trước khi đo bánh rộng bao nhiêu |
| 1 | Nguyên mẫu cụm bóng trên bàn: con lăn + tấm hớt B13 + băng + mui + khay mica rẻ | 10 lần hút 10 bóng, đếm vào khay/kẹt chân băng/cửa sổ | Tăng tốc M3 để chữa kẹt; phải chỉnh hình học trước |
| 2 | Khung K01 + ống ngang + K04/K03/K16 trên bàn phẳng, chưa siết cứng | Hai đường chéo hộp bằng nhau ±2 mm | Siết cứng một góc trước làm khung chéo; siết nứt mica |
| 3 | Đáy, ke L, giá động cơ, bánh, caster | Quay tay không cọ; **lái + quay tại chỗ trên EVA với vật nặng tương đương 3,1 kg** | Caster cao hơn bánh làm bánh mất bám |
| 4 | Cột/cần/giằng nhôm, cột S4; khoan theo dưỡng, lỗ cần đánh số | Puly rãnh Y115–165, cột 2 đoạn, giằng không chạm khay/tay cờ | Bắt cột vào khay; quên giằng mặt sau |
| 5 | Cụm bóng lên xe: má băng, con lăn chỉnh rãnh, khay+gân+phễu, mui, chắn | Bóng qua cửa sổ khay, ô hứng không nhảy ra, cổ họng 20 lần | Đai tuột vì hai trục không song song; bậc lên ở mối nối |
| 6 | Máng S1 + cửa S3 + váy + vạch ngắm | Đo miệng máng 5 nấc bằng thước; đặt bóng dưỡng núi | Nâng máng trước khi lùi; cửa kẹp bóng |
| 7 | Tay cờ + 3 lá cờ | Cắm tĩnh 10/10 rồi mới lái thật | Căn chân cờ đúng trên lỗ rồi mới hạ (sai cung tay) |
| 8 | Móc, tay S5, tời, cóc. Lần đầu nâng tải giả, có người đỡ | Nâng 3,0 kg rồi xe thật, giữ treo tắt nguồn | Tay móc cứng nối liền; dây cọ cạnh mica; đứng dưới xe |
| 9 | Điện, pin thấp, dây ngoài đường bóng, chương trình từng cụm | Mất tay cầm, khóa liên động, sụt áp cuối trận | Gắn mạch phụ chưa hỏi BTC; dây thõng vào khay |
| 10 | Cân xe, tìm trọng tâm kê mép dao, chốt puly cần; đo 300×300 và mọi tư thế ≤500 bằng thước | Số thật ghi đè ước trong sổ | Tin trọng tâm giấy Y151 mà không cân |
| 11 | Tập trận theo số liệu mục 6, sửa một lỗi lặp lại nhất mỗi buổi | 5 trận tập không sửa cơ khí giữa trận | Sửa nhiều thứ cùng lúc không biết cái nào có tác dụng |

An toàn: tháo pin khi sửa điện, không sạc trong robot nếu khay/sạc không thiết kế cho việc đó, bo cạnh và che đầu vít, không đứng dưới xe treo, xe rơi một lần là dừng buổi leo kiểm khung/trục/mạch/pin.

---

## 6. Kế hoạch thử nghiệm và cách chỉnh

### 6.1. Đo trước khi lắp

| Bài đo | Cách làm | Ghi gì |
|---|---|---|
| Góc tự lăn | Tấm mica sẽ dùng, nâng một đầu từ từ, 5 bóng × 5 lần, sạch và bẩn | c_rr = tanθ |
| Nảy | Thả 300 mm xuống mica/EVA/silicone, quay chậm | e = √(h/300) |
| Bóng | Thước cặp 10 quả 2 chiều, cân 10 quả | D trung bình/khoảng; khe con lăn theo quả lớn nhất |
| TT M3/M4 | Vạch trục quay chậm; tang R10 treo chai nước tăng 100 g, ghi V/A | Vòng/phút và mô-men **làm việc**, không đo kẹt cứng lâu |
| Servo | Quét xung tìm hai đầu, nâng tải ở điện áp cuối trận | Góc quét thật S1/S4, mô-men làm việc |
| Kerf, mối nối | Miếng thử laser; lăn bóng chậm qua mọi mối nối mẫu | Kerf máy; mối nào dừng bóng sửa trước |

### 6.2. Nghiệm thu từng cụm (chuẩn đề xuất, ghi cả lần hỏng)

| Bài thử | Cách đếm | Đạt đề xuất |
|---|---|---|
| Quay tại chỗ EVA | Đủ khối lượng 3,1 kg, quay 360° hai chiều 5 lần | Quay được không đẩy tay; ghi thời gian và điện áp |
| Hút rời / đống | 10 bóng rải một lượt 0,3 m/s; đống 15 ba lần | ≥8 vào khay, 0 kẹt gầm, 0 bay qua xe; băng không đứng |
| Chân băng + cửa sổ khay | 10 lần hút 10 bóng | Đếm kẹt B13/cửa sổ/mui; đây là cổng nguyên mẫu |
| Cổ họng | 20 lần hạ máng 10 bóng | Bắc cầu ≤2, L3 phá được trong 2 giây |
| Định lượng cửa | 20 xung mỗi nấc | 1–2 quả/nhịp ≥80%; chốt 3 mức xung |
| R3 / R1 / Chữa Cháy | 10 lần mỗi loại trên dưỡng | ≥8 lần có bóng ở lại; ≥8/10 trong ô |
| R2 | 10 lần, ghi ở lại/xuống R1/nảy ra | Chưa chuẩn cứng tới khi biết mặt rãnh thật |
| R2 + cắm cờ | Đặt R2 rồi cắm cờ 5 lần | Quyết định thứ tự cờ/R2 bằng số |
| Sai khoảng cách | R3/R2 ở khe đúng ±10, ±20 mm | Biết dung sai người lái thật |
| Cắm cờ | Tĩnh 10; lái từ 300 mm 10 lần bấm giờ; lệch cố ý ±5/±10, ±1° | Tĩnh 10/10; lái ≥8/10, trung bình ≤12 s |
| Đặt móc / dọc xà | Xà dưỡng 650, 10 lần; lái dọc 400 mm 10 lần | ≥9/10 yên ngồi; ≥7/10 không tuột |
| Tời | Tải giả 3,0 kg; xe thật nâng 80 mm 10 lần, 3 lần cuối pin cuối trận | 10/10 không rơi; ≥8/10 trong 12 s |
| Giữ treo | Treo 30 s, tắt nguồn 10 s cuối | Tụt ≤3 mm |
| Chạm dự phòng, mất điều khiển, kích thước | Bấm giờ; tắt tay cầm; khung 300×300 + thước mọi nấc | Chạm ≤10 s; động cơ dừng; cờ ≤500 theo thước |
| Đủ trận | 5 trận 10 s + 3 phút | Không sửa cơ khí giữa trận, 0 bóng sai màu do xe này |

### 6.3. Triệu chứng → nguyên nhân → chỉnh theo thứ tự

| Triệu chứng | Nguyên nhân vật lý | Chỉnh |
|---|---|---|
| Bóng bị đá ngược ở mũi | Bề mặt con lăn cứng/nhanh, va chạm e cao | Hạ M3 → lớp mềm mềm/dày hơn → lái hút chậm. Không tăng tốc |
| Bóng nằm trước con lăn | Khe rộng, mép hớt cao | Hạ trục con lăn 2 mm/lần → hạ mép hớt → kiểm Ø bóng |
| Bóng kẹt dưới con lăn | Khe hẹp, dốc hớt lên ngay dưới trục | Nâng trục 2 mm → làm phẳng đoạn hớt |
| Bóng kẹt chân băng | Cánh lược không vớt được từ B13, rãnh lệch | Chỉnh cong B13 và rãnh trước; hạ tốc độ băng; tăng gân mềm con lăn. Không cắt ngắn cánh |
| Bóng lên băng rồi tụt | Cánh/chắn/khe chắn sai | Cánh 25 đúng số → bước 54 → khe chắn 46–50 |
| Bóng nhảy khỏi khay | Rơi cao, nảy e 0,85 | Giảm rơi ≤35 → đệm ô hứng → chỉnh mui/nắp nửa khay |
| Bóng cuối nằm lại khay | Bậc 1 mm, góc chết, dốc thiếu ở đầu xấu | Kiểm mối nối → bo góc → tăng dốc 1–2° bằng đệm |
| Bắc cầu cổ họng | 3 bóng cân ở cổ 2,4D | L3 lắc → lệch vách → chỉnh mũi chia → nới cổ tới 102 |
| Bóng không xuống máng R3 | Bậc khe quay, góc thiếu, máng bẩn | Lưỡi PET → lau máng → tăng nấc 2° và chỉnh khe dừng |
| Bóng văng khỏi túi | Túi rộng, chờ lắng ngắn, cửa xa miệng | Tiến xe cho túi 48 → chờ đủ 0,9 s → dời cửa gần miệng |
| Bóng rơi tầng dưới R2 | Miệng xa mép, v ra thiếu | Tiến 5 mm/lần → dời cửa xa miệng hơn → tăng độ rơi ít |
| Bóng bị kéo rơi khi rút | Nâng máng trước khi lùi, váy cào | Lùi thẳng trước luôn luôn → rút váy 2 mm |
| Cửa kẹp bóng, servo kêu | Mép cứng đóng vào bóng nửa đường | Mép lược silicone → xung dài hơn ít → bớt bóng trong máng |
| Xe không quay tại chỗ | Caster lún, TT yếu, xe nặng | Caster bi lớn/trơn → trọng tâm gần bánh → giảm khối lượng → bánh Ø58/TT tỉ số lớn nếu luật cho |
| Tời chậm/đứng | TT yếu hơn giả định, pin sụt, dây cọ | Đo V tại M4 → bỏ ma sát dây → đai 6:1 đúng răng → giảm khối lượng. Không bỏ cóc |
| Móc không sang Nước | Con lăn kẹt, dây căng quá | Con lăn quay tay trơn → dây căng nhẹ 5–10 N → chậm R3 → tập nâng Đất |
| Cờ trượt lỗ | Sai hướng là chính | Vạch ngắm/đệm cữ/chậm → khớp mềm → không dài tay |

---

## 7. Phần dán vào Google AI Studio

Ứng dụng hiện tại của Lê: **ThingBot HG-1 Thực Chiến** — https://ai.studio/apps/3bdcb07d-6261-44b9-8dbd-17212e764454 , 5 tab **Xưởng CAD / Đấu Trường 3D / Kiểm Tra 24 Mục / Sổ Kỹ Thuật / Cố Vấn AI**, sân FANROC V3. Robot trong app đang là bản cũ: khung 300×300 cao 850 (hạ 500), con lăn Ø40, khay 0/12, tay cờ, tời/móc. Lỗi quan sát tối 17/12/2026: W/A/S/D khó và không nhạy, A/D quay nấc lớn, đồ họa khối phẳng ít chi tiết, kéo chuột ở góc Theo xe không đổi góc nhìn, cuộn chuột không phóng to/thu nhỏ, vùng 3D chỉ 60–67% màn hình, bảng dưới che khu xuất phát và robot, bậc núi vẽ cao hơn sân thật.

Khối dưới đây tự chứa: giữ toàn bộ các sửa lái/màn hình/góc nhìn/đồ họa/mượt đã soạn hôm nay, và **thay** phần tỉ lệ/cơ cấu cũ trong lệnh trước (dốc 30–35°, khay nâng nghiêng, miệng máng khoảng 220, xe cao khoảng 700) bằng thông số chốt của đội thiết kế trong file này. Sao chép nguyên văn từ dòng đầu tới dòng cuối của khối.

```text
Hãy cải tiến ứng dụng ThingBot HG-1 Thực Chiến này.

GIỮ NGUYÊN: 5 tab Xưởng CAD / Đấu Trường 3D / Kiểm Tra 24 Mục / Sổ Kỹ Thuật / Cố Vấn AI, toàn bộ luật thi và điểm số FANROC, sân FANROC V3, và các phím cơ cấu hiện có nếu không mâu thuẫn với mục 6 dưới đây. Không xóa tab, không đổi luật để làm cho dễ, không chỉ sửa điểm số khi cơ cấu không làm được việc.

Sửa đủ 6 việc dưới đây. Sửa xong phải tự kiểm từng việc và báo lại đúng sự thật từng việc; chỗ nào chưa làm được thì nói rõ chưa làm được, không nói là đã xong.

1. LÁI W/A/S/D NHẠY VÀ MƯỢT NHƯ GAME THẬT
Hiện tại bấm W một lần xe gần như không nhúc nhích, A/D quay theo nấc lớn nên rất khó căn hướng.
- Điều khiển theo trạng thái phím đang giữ, không theo từng lần bấm. Giữ W xe chạy liên tục, nhả W xe dừng êm ngay.
- W đi tới theo mũi xe, S lùi, A quay trái tại chỗ, D quay phải tại chỗ. Quay tỉ lệ theo thời gian giữ phím, quay được góc nhỏ 1-2 độ để căn mũi vào bóng, núi và thang. Bấm được nhiều phím cùng lúc: W+A vừa đi vừa rẽ trái, W+D vừa đi vừa rẽ phải.
- Chuyển động tính theo thời gian thật giữa hai khung hình, không phụ thuộc tốc độ máy. Tăng tốc và giảm tốc ngắn, êm, không giật, không trễ.
- Tốc độ xe thật: chạy đường dài khoảng 0,45-0,55 m/s, hút bóng 0,25-0,40 m/s. Giữ Shift là chạy chậm chính xác, nhả Shift trở lại tốc độ thường.
- Phím mũi tên lên/xuống/trái/phải chạy giống W/S/A/D. Khi đang lái, trang không cuộn, phím không bị mất khi bấm chuột vào sân.
- Va chạm rào, núi, thang: xe dừng hoặc trượt dọc vật cản một cách êm, không xuyên qua, không nảy bật, không kẹt cứng. Cảnh báo lỗi vẫn hiện đúng luật, kể cả bánh leo chân núi.

2. MÀN HÌNH CHƠI ĐẦY, KHÔNG BỊ CHE
Hiện tại vùng 3D chỉ khoảng 60-67% chiều cao màn hình, bảng dưới che khu xuất phát và cả robot ở góc Toàn sân.
- Vào Đấu Trường 3D, sân 3D chiếm toàn bộ vùng ứng dụng. Mặc định thu gọn bảng điều khiển dưới.
- Nút điều khiển thành thanh mỏng trong suốt sát đáy, tự ẩn khi đang lái, hiện lại khi đưa chuột xuống đáy hoặc bấm H.
- Đồng hồ, điểm, khay, trạng thái cơ cấu nhỏ gọn ở góc trên, nền trong suốt, không che sân. Thông báo hiện ngắn rồi tự tắt.
- Nút Toàn màn hình riêng và phím F. Ở toàn màn hình sân lấp đầy, chỉ còn đồng hồ và điểm nhỏ ở góc.
- Robot và khu xuất phát không bao giờ bị bảng nào che ở bất kỳ góc nhìn nào.

3. QUAY MÀN HÌNH VÀ GÓC NHÌN DỄ
Hiện tại kéo chuột ở góc Theo xe không đổi góc nhìn, cuộn chuột không phóng to thu nhỏ, góc Cận cảnh mũi quá sát.
- Giữ chuột trái kéo là quay góc nhìn quanh robot hoặc quanh sân, mượt, ở MỌI góc nhìn kể cả Theo xe. Cuộn chuột phóng to thu nhỏ. Chuột phải kéo dời khung nhìn.
- Góc Theo xe: máy quay sau và trên robot, thấy rõ sân phía trước, robot chỉ chiếm phần nhỏ dưới màn hình, cột, tay cờ và khay không che đường đi. Máy quay đi theo êm, không giật khi robot quay.
- Góc Toàn sân: trọn sân 2,4 x 2,4 m trong một màn hình, không cắt góc nào.
- Góc Cận cảnh mũi: lùi máy quay để thấy con lăn, máng, bóng phía trước và một phần núi.
- Phím C đổi nhanh 3 góc nhìn, R về góc mặc định. Điện thoại: một ngón quay góc, hai ngón phóng to thu nhỏ.

4. ĐỒ HỌA ĐỦ CHI TIẾT VÀ ĐẸP HƠN
Hiện tại khối hộp màu phẳng, sàn xám kẻ ô, bóng cầu đơn sắc, chữ trên sân méo và hay bị che.
- Sân đúng FANROC V3, rõ từng khu bằng màu và vạch kẻ: Khu Chữa Cháy, Hộp Phân Phối, 4 núi A/B/C/D có 3 rãnh và lỗ cắm cờ, Khu Tiếp Tế, Xuất Phát Đỏ/Xanh, Khu Điều Khiển, ô thang và thanh xà Thang Cứu Hỏa, rào quanh sân.
- Chữ tên khu phẳng trên sàn, to, rõ, không méo, đọc được ở góc Toàn sân.
- Robot HG-1 nhìn ra đủ chi tiết ở mục 6: khung hai má có cửa sổ, 2 bánh và caster, con lăn mềm lớn ở mũi quay được, băng cánh nghiêng chạy được, khay trong nhìn thấy bóng, máng xả có cửa gần miệng và váy chắn, cột và cần, tay cờ và lá cờ, móc yên ngựa và dây tời, mạch ThingBot, pin, công tắc. Cơ cấu nào đang chạy thì nhìn thấy nó chuyển động đúng chiều.
- Bóng cam/xanh tròn, loáng nhẹ, có bóng đổ. Ánh sáng rõ, bóng đổ mềm, màu sáng sạch giống sân thi thật, không tối.
- Hiệu ứng vừa đủ khi bóng vào khay, đặt bóng, cắm cờ, móc thang, ghi điểm; không che sân.

5. MƯỢT VÀ NHẸ MÁY
- Mục tiêu 60 khung hình mỗi giây trên máy tính thường của trường. Nhiều bóng vẫn không giật.
- Không tải lại sân khi đổi góc nhìn. Không đứng hình vài giây khi mở Đấu Trường 3D; phải tải thì hiện vòng chờ rõ ràng.
- Chữ hướng dẫn tiếng Việt đơn giản cho học sinh lớp 6-9. Một nút Hướng dẫn ngắn: W/A/S/D lái, Shift chậm, C đổi góc nhìn, F toàn màn hình, H ẩn bảng, và các phím cơ cấu.

6. TỈ LỆ THẬT VÀ ĐỒNG BỘ ROBOT VỚI BẢN THIẾT KẾ CHỐT CỦA ĐỘI
Đây là phần quan trọng nhất. Robot trong app đang sai so với robot đội sẽ chế tạo: khung 300x300 cao 850 (hạ 500), con lăn đường kính 40, khay 0/12, bậc núi vẽ cao hơn sân thật nên nhìn như robot không với tới rãnh. Hãy đổi đúng các số sau, trong cả Đấu Trường 3D, Xưởng CAD, Kiểm Tra 24 Mục và Sổ Kỹ Thuật, để bốn nơi không còn nói bốn robot khác nhau:

Sân và núi:
- Sân 2.400 x 2.400 mm, rào cao 300 mm, bóng bàn đường kính 40 mm.
- Núi chân 415 x 413 mm, cao tổng khoảng 195 mm. Mặt Rãnh 1 cao 15 mm, Rãnh 2 cao 60 mm, Rãnh 3 cao 115 mm, đỉnh 195 mm, lỗ cắm cờ đường kính 45 sâu 45 ở tâm. Mặt lộ Rãnh 2 chỉ khoảng 29 mm. Ghi chú trong Sổ Kỹ Thuật: đây là số ước từ hồ sơ V3, phải đo núi lắp xong.
- Thanh xà Thang Cứu Hỏa ống đường kính 20 mm, cao khoảng 650 mm, nằm chéo đúng sân V3. Khu Chữa Cháy phẳng 600 x 600, không có thành chắn.

Robot HG-1 bản chốt:
- Kích thước xuất phát khung rộng 275 (kể cờ khoảng 285), dài 265, cao khoảng 675 mm. Không còn 300x300, không còn cao 850 hay hạ 500. Khối lượng ghi khoảng 3,1 kg ước tính, không ghi 2,2 kg.
- Bánh đường kính 65, gầm thấp 12 mm. Robot KHÔNG leo lên núi; bánh đứng ngoài chân núi.
- Con lăn hút đường kính 60 (không phải 40), rộng 240, trục cao 66 mm, khe dưới con lăn 36 mm. Bóng chui DƯỚI con lăn. Bấm Space con lăn quay nhìn thấy được và bóng trước mũi được kéo vào; bấm U đảo chiều nhả kẹt.
- Sau con lăn là băng cánh nghiêng 52 độ có cánh gạt cao 25 mm và tấm chắn trên, đưa bóng lên khay. Không vẽ dốc trơn 30-35 độ nữa. Khay cố định cao, đáy trước 163 mm sau 189 mm, trong suốt nhìn thấy màu, chứa thực tế 8-10 bóng một màu; đổi bộ đếm khay thành tối đa 10 và ghi rõ một màu mỗi lượt. Khay KHÔNG nâng và KHÔNG nghiêng cả khay.
- Máng xả dài 180 mm, rộng trong 96 mm, trục cao 160 mm ở gần mũi, quay theo nấc bằng phím 1 và 2. Có đúng các nấc và màn hình ghi tên tiếng Việt: Thu gọn (máng dựng gần đứng trong thân xe), Rãnh 3 góc xuống 9,3 độ miệng cao 131 mm, Rãnh 2 góc 25 độ miệng 84 mm, Chữa Cháy góc 42,7 độ miệng 38 mm, Rãnh 1 góc 44,9 độ miệng 33 mm. Hạ máng chậm, nhìn thấy bóng chảy xuống máng và dồn sau cửa.
- Cửa bóng nằm GẦN MIỆNG máng, cách miệng 20 mm (tâm bóng 40 mm), không nằm ở gốc khay. Bấm K là một xung cửa ngắn cho 1-2 bóng, giữ K lâu hơn là xung dài/mở hết. Không có mở hé nhỏ hơn quả bóng. Dưới miệng máng có váy chắn thả xuống 13 mm.
- Cách đặt bóng đúng phải chơi được: dừng xe ngoài chân núi (khoảng 71 mm cho Rãnh 3, 105 mm Rãnh 2, 98 mm Rãnh 1), hạ máng, xung cửa, bóng ra chậm vào túi 48 mm giữa thành tầng trên và váy chắn, chờ lắng khoảng 1 giây, lùi thẳng trước rồi mới nâng máng. Nếu người chơi nâng máng ngay hoặc xả liên tục vào một chỗ, bóng phải rơi như thật, không tự dính vào rãnh.
- Tay cờ ở bên phải xe, trục cao 375 mm, tay dài 282 mm, đầu kẹp treo nên cờ luôn thẳng đứng, chân cờ côn đường kính 34 dài 42 chạm đáy lỗ, không có gờ to (gờ to vượt luật 500). Xe phải tiến sát chân núi mới cắm tới tâm lỗ; tổng chiều dài khi cắm cờ khoảng 495/500 mm. Hiện cảnh báo nếu vươn quá 500 mm.
- Leo thang: hai cột thấp ở đuôi, cần ngắn trên trọng tâm, KHÔNG có cột cố định 700-850 mm. Tay móc chỉ đặt móc yên ngựa có con lăn lên thanh xà rồi rút ra; sau đó dây tời qua ròng rọc động nâng thân khoảng 75 mm (dải thiết kế 70-84) trong khoảng 8 giây, có cóc hãm giữ khi nhả phím. Lái dọc xà sang Nước khi bánh còn trên sàn và dây căng nhẹ, dừng rồi mới nâng. Có nấc chỉ Chạm xà khi sắp hết giờ.

Vật lý bóng gần đúng bản thật, không làm bóng dính đích:
- Bóng bàn nhẹ và nảy mạnh trên mặt cứng (hệ số nảy khoảng 0,85), nảy yếu hơn trên thảm EVA (khoảng 0,55). Thả từ cao hoặc ra miệng nhanh là văng khỏi rãnh và khỏi ô phẳng.
- Vì cửa gần miệng, tốc độ bóng ra khoảng 0,26 m/s ở Rãnh 3, 0,44 ở Rãnh 2, 0,57 ở Rãnh 1. Bóng lăn, va thành, nảy trong túi rồi lắng sau khoảng 1 giây.
- Rãnh 2 mặt chỉ 29 mm, bóng tựa thành còn cửa sổ ổn định khoảng 9 mm: đặt đúng thì ở lại, đặt lệch khoảng 10 mm hoặc va núi thì có thể rơi xuống Rãnh 1. Không bảo đảm Rãnh 2 luôn thành công.
- Phím cơ cấu ghi rõ trong Hướng dẫn và không trùng nhau: Space hút bóng, U đảo chiều, 1/2 nấc máng, K xung cửa, B lắc bóng, 3/4 tay cờ, N mở kẹp cờ, 5/6 tay móc, giữ T tời nâng, Shift chạy chậm, C góc nhìn, F toàn màn hình, H ẩn bảng, R góc mặc định.
- Bóng trong khay có thể bắc cầu ở cổ họng thỉnh thoảng nếu chất quá 10 quả; phím B lắc bóng phá được. Bóng sai màu vẫn trừ điểm đúng luật.
- Khu Chữa Cháy không thành: xả từng nhịp ở giữa ô thì bóng ở lại, đổ một đống từ cao thì bóng lăn ra ngoài.

Kiểm Tra 24 Mục và Sổ Kỹ Thuật cập nhật theo số chốt: 275x265x675 (kể cờ rộng 285), vươn cắm cờ khoảng 495/500, con lăn 60, khay 8-10, máng 180 và các nấc trên, tời ròng rọc 2:1 + đai 6:1 nâng 70-84 mm. Chỗ nào là số ước phải đo sân/kit thật thì ghi rõ "phải đo thật", không ghi như đã đo.

SAU KHI SỬA, TỰ KIỂM VÀ BÁO LẠI TỪNG MỤC:
1. Giữ W 3 giây xe chạy đều không giật, nhả dừng êm; W+A và W+D vừa đi vừa rẽ; A/D quay được góc nhỏ; Shift chậm có tác dụng không?
2. Sân 3D chiếm bao nhiêu phần trăm màn hình; góc Toàn sân có thấy trọn sân, khu xuất phát và robot, không khối nào che không? F toàn màn hình được không?
3. Kéo chuột quay được ở cả 3 góc nhìn kể cả Theo xe không? Cuộn chuột phóng to thu nhỏ được không?
4. Đồ họa đã thêm chi tiết gì cho sân và robot?
5. Tốc độ khung hình đạt bao nhiêu, đo bằng cách nào?
6. Chơi thử trọn một lượt và báo từng bước được hay không: hút bóng xanh bằng con lăn 60 và băng 52 độ vào khay tối đa 10, lái tới núi, đặt Rãnh 3, Rãnh 2, Rãnh 1 bằng máng 180 và cửa gần miệng, cắm cờ, lái tới thang, đặt móc, lái dọc xà, tời nâng khoảng 75 mm (dải 70-84). Ghi kích thước robot và núi sau sửa. Bước nào không làm được thì sửa cơ cấu/tỉ lệ/vật lý cho làm được rồi thử lại; nếu vẫn không được, nói rõ bước đó chưa làm được và vì sao, không nói là đã xong.
```

Ghi chú kiểm tra sau khi AI Studio sửa (người kiểm, không dán): giữ W 3 giây; W+A/W+D; Toàn sân không bị che; kéo/cuộn chuột cả 3 góc; F toàn màn hình; đo tỉ lệ núi/robot trên màn hình so với bóng Ø40; lái đủ một trận 3 phút hút–đặt 3 rãnh–cờ–móc–tời, và cố tình đặt R2 lệch 10 mm xem bóng có rơi như thật không.

---

## 8. Phụ lục tính toán và điều chưa biết

### 8.1. Số tính chi tiết giữ ở đâu

- `A-vat-ly-bong.md` + `A-tinh-toan.py` + `A-ket-qua.txt`: khoảng ma sát đầy đủ, tốc độ con lăn/băng, lực hút, kẹt vòm Beverloo, tốc độ ra theo vị trí cửa và c_rr, va chạm từng nấc, chu trình thời gian. **Ngoại lệ tích hợp:** trục băng, puly Ø20, tỉ số M3, nấc THU −88° và dung tích khay lấy theo file này.
- `B-khung-mica-va-manh-cat.md` + `B-tinh-toan.py`: vật liệu mica, võng/ứng suất, siết vít, động lực bánh. **Ngoại lệ:** mọi tọa độ mảnh, cột, khối lượng và mô hình quay tại chỗ lấy theo `E-tich-hop.py`.
- `C-co-leo-thang-dieu-khien.md` + `C-tinh-toan.py`: tầm với cờ, dung sai côn, dải xà, móc, cóc, điện, khóa liên động. **Ngoại lệ:** đai tời 6:1 ở 3,09 kg, cột 12×12 hai đoạn, giằng Y112, puly Y151, phím ○/L3 và bảng nấc S1/S3 lấy theo file này.
- `E-tich-hop.py`: kiểm khớp 29 mục (rộng, khe, cánh–con lăn, cửa sổ khay, mọi tư thế ≤500, cao, lỗ trong khoét), khối lượng/trọng tâm, tời 2,85–3,20 kg, động lực, nesting, SVG. Chạy lại sau mỗi lần đổi số.

Giả định lớn nhất còn treo: khoảng ma sát A mục 1.2 (trừ e mặt cứng), núi V3 chồng khít đồng tâm, TT kẹt 0,8 kg·cm/200 vòng/phút, khối lượng linh kiện ước, túi đặt bóng 48 mm và cửa cách miệng 20 mm (tâm bóng 40 mm) là **suy luận vật lý chưa thử**. Bài thử sai khoảng cách và nguyên mẫu chân băng–cửa sổ khay là hai bài quyết định bản này có dùng được trong trận không. Dự phòng nếu túi khít thử không đạt: giữ cửa gần miệng, bỏ yêu cầu túi khít, đặt nhiều nhịp hơn — không quay lại cửa ở gốc khay. Dự phòng nếu băng gạt không đạt: giữ khay/máng/cửa, thay băng bằng gàu hớt 4 thanh do M3 quay, không đổi cả robot.

### 8.2. Câu hỏi BTC và số phải đo, gộp A+B+C bỏ trùng, theo thứ tự chặn thiết kế

1. Nghĩa "mở rộng một chiều tối đa 500 mm" và tư thế đo; cờ tính vào ô xuất phát không. Chặn tay cờ và chiều dài xe.
2. Núi lắp xong: mặt cắt rãnh phẳng/lõm/gờ, mặt lộ R2, cao độ 4 mặt, đồng tâm, tâm lỗ cờ bốn phía. Xin ảnh chụp ngang nếu chưa đo được.
3. Cách trọng tài tính bóng tựa thành, vắt hai tầng, bóng bị robot khác làm rơi tính lúc nào.
4. Xà: 650 tới tâm hay mặt trên, dài 1.300 hay khoảng 1.400, vạch Đất/Nước; điều kiện Chạm/Đất/Nước (móc hay thân, bánh rời sàn hoàn toàn không, giữ tới lúc nào, chạm sàn khi lái dọc xà, hai robot cùng xà, robot rơi).
5. Cờ: kích thước/khối lượng/vật liệu, số cờ mỗi robot/đội, mấy núi.
6. Động cơ TT có bắt buộc không, giới hạn servo, pin 18650 điện áp/dung lượng/thay pin, cảm biến, mạch phụ/BEC, phiếu 24 mục gốc.
7. Cuối trận còn Vùng Bảo Vệ không; Human Player và Khu Tiếp Tế dùng thế nào; lỗi chặn robot, leo núi, vươn ngoài rào áp dụng đúng mã nào.

Đo trên kit/sân của đội, không chờ BTC: TT và mô-men làm việc M3/M4, bánh Ø/rộng, góc quét và lực servo, mạch và sụt áp, cân từng món và trọng tâm xe đủ cụm, bóng Ø/cân/nảy, góc tự lăn mica/thảm, mép thảm, kerf laser, quay tại chỗ EVA đủ khối lượng, cản lăn bằng cân kéo ngang.

### 8.3. Rủi ro còn lại

| Rủi ro | Mức | Giảm đã có trong thiết kế |
|---|---|---|
| Chân băng B13 + cửa sổ khay + mui cong không chuyển bóng đều | **Cao** | Nguyên mẫu bước 1 trước khung cuối; cánh lược + rãnh; dự phòng gàu hớt |
| Căn túi 48 mm từ Khu Điều Khiển, nhất là R2 ±10 mm | **Cao** | Vạch ngắm, râu căn, cùng hướng tiếp cận, tối đa 2 lần R2 |
| Tâm lỗ thật xa hơn ước, xe 265 hết biên 500 | Cao | Đệm cữ, chân Ø34, cữ cứng, đo trước bản cuối |
| TT kit yếu hơn giả định: ì, không quay, tời chậm | Cao | Đo kit bước 0, đai 6:1, caster bi lớn, đường giảm khối lượng/bánh |
| Mặt rãnh R2 phẳng không gờ, bóng ở lại dưới 50% | Cao | 2 quả bảo hiểm, không xây cả trận quanh cờ 40 |
| Điều kiện Đất/Nước khác cách hiểu | Cao | Nâng 70–84 mm, móc rõ trên xà, chỉnh cao độ, tập cả Đất và Chạm |
| S1 quét không đủ 133° hoặc mạch sụt áp | Trung bình | Đo servo/mạch trước cắt, đổi khâu, khóa liên động giảm đỉnh dòng |
| Cáp nhả cóc không chắc | Trung bình | Cóc cố định trong trận, tháo tay sau trận |
| Khay 8–10 bóng làm thêm lượt chạy | Trung bình | Một màu mỗi lượt, máng hộp tiếp đạn, chiến thuật 3 lượt có ích |

**Tóm lại cho người kiểm định:** một bộ số duy nhất là khung 275×265 (kể cờ rộng khoảng 285)×khoảng 675, 3,09 kg ước, con lăn Ø60 Z66, băng 52° cánh lược 25, khay Z163/189 cửa sổ mở sau, máng 180 cửa gần miệng túi 48, cờ 494,5/500, cột thấp hai đoạn + cần trên trọng tâm, tời 2:1 + 6:1 nâng khoảng 75 mm trong khoảng 8 giây (dải 70-84 mm). Ba cổng chưa qua thì chưa gọi là bản cuối: **nguyên mẫu băng–khay, đo núi/xà/kit thật, và quay tại chỗ + tời xe thật trên EVA**.

---

## 9. Kiểm định độc lập 2 vòng (17/12/2026, `D-kiem-dinh.py`)

Nhánh D tính lại từ đầu từ luật/V3/tọa độ chốt, không import kết luận A/B/C/E; chỉ đọc SVG để đối chiếu mảnh. **Vòng 1 bắt 11 lỗi số học/hình học + 6 lỗi nhất quán/vận hành; đã sửa hết vào file này:**

1. **Cờ vượt luật:** 494,5 của bản thảo quên gờ dừng Ø52 — kể gờ là **503,5/500**, và gờ tròn ≤Ø45 thì không dừng được trên lỗ Ø45. Sửa: bỏ gờ, chân 42 chạm đáy lỗ 45; tổng 494,5, tay hạ tới 0° vẫn 499. Rộng kể cờ là khoảng **285**, không phải 275. Cữ đung đưa đầu treo ±25° cho chân cờ đu thêm tới khoảng 97 mm → hạ xuống ±12°, hạ chậm.
2. **Móc thu vượt ô xuất phát:** S5 THU −12° đưa đầu tay tới Y5, móc dài 110 thành tổng khoảng **315 > 300** nếu tâm móc ở đầu tay. Sửa: THU 28° + cradle, tổng khoảng 292 theo giả định đó, bắt buộc đo móc thật.
3. **Dây tời xuyên mui/khay:** bản thảo không có puly đổi hướng; đường thẳng tang thấp → puly cần Y151 đi xuyên mui/khay. Sửa: dây đứng Y256 qua khe đuôi 11 mm + puly góc ở đuôi; rãnh tời cũ K02 không dùng.
4. **Tốc độ bóng thiếu 25%:** cửa là tấm cách miệng 35 thì tâm bóng đi 55 mm, không phải 35, chưa kể hàng sau đẩy. Sửa: tấm cửa 20 (tâm 40), v ra 0,26/0,44/0,57 m/s; đạn đạo tâm bóng cho R3 hạ cánh sâu khoảng 101, R2 chạm thành đúng lúc chạm mặt, R1 sâu khoảng 31.
5. **Túi 42 dung sai không đối xứng:** tiến quá 2 mm là túi hẹp hơn bóng Ø40, không phải ±10–20. Sửa: túi **48**, khe mũi–chân núi 71/105/98, ngắm thiên xa. Váy R3 hở mặt rãnh chỉ khoảng 3 mm — ghi cảnh báo cào sân lệch.
6. **Máng THU −86° thò váy** 3,6 mm khỏi mũi → −88° (miệng Y16, váy Y3), S1 quét 133°, xung THU 2380.
7. **Gân con lăn 3–5 mm chém cánh băng** (hở 4,1 mm ở Z66, 1,5 mm ở Z58) → gân phải nằm trong Ø60 tổng.
8. **SVG chạm mép tấm:** mảnh ở x=0/y=0, B08-2 tới x=598/600. Đã dịch lề 10 mm, xếp lại B08-2; phần dùng 3 mm 600×660, 2 mm 600×722, vẫn đủ tấm 600×900. Không mảnh nào chồng hộp bao; mm thật; lỗ trục con lăn/băng/máng/bánh khớp tọa độ chốt. Chưa bù kerf, đa giác đỉnh thẳng phải bo góc — cảnh báo giữ nguyên ở mục 4.3.
9. Nhất quán/vận hành: nâng tời 84 mm là đầu lạc quan → **70–84, mục tiêu ≥70**; khay 7,2° dưới sàn tự khởi động 8° nên bóng cuối có thể nằm lại; lỗ cần phủ xà 580–700, đệm mới tới 710; enum S5 không đơn điệu và NHẢ CÓC nằm giữa dãy D-pad → dãy đơn điệu + NHẢ CÓC khóa R3; không tự khóa 10 giây từ lúc bật nguồn; khối AI Studio bổ sung bảng phím cơ cấu không trùng (B lắc, 3/4 cờ, N kẹp, 5/6 móc, T tời) và đồng bộ mọi số sau sửa.

**Vòng 2:** 13/13 mục số học đạt (cắm cờ 494,5/500, xuất phát kể cờ khoảng 285×265 và móc thu khoảng 292, THU kể váy trong khung, túi 48 ba rãnh, râu 461/500, cao mọi tư thế ≤850, tời 3,09 kg 56% mô-men kẹt giả định, 4 DC + 5 servo, SVG không chồng, dây tời không xuyên khay trên giấy). Khối lượng cộng lại đúng 3.089 g ước; cột 12×12 oằn khoảng 2.300 N ở L550; ngẫu lực quay kẹt 0,59 N·m khớp.

**Chưa chứng minh, không được nói là đã chạy:** nguyên mẫu chân băng–cửa sổ khay–mui; túi bóng và mặt rãnh R2 thật; cradle móc thu và khe dây đuôi 11 mm; quay tại chỗ và tời với kit thật trên EVA; nghĩa luật 500 và điều kiện Đất/Nước của BTC; mọi số núi/xà/kit ở mục 1.4 và 8.2. Không cắt bản cuối trước các số đo đó; cắt bản đầu mica rẻ với rãnh chỉnh thì được.
