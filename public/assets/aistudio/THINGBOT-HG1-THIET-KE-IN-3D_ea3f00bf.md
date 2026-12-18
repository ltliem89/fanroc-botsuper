# ThingBot HG-1 — Thiết kế IN 3D khổ 300–400 mm + PLA (bản hiện hành 18/12/2026)

> **BẢN HIỆN HÀNH:** máy in khổ khoảng 30–40 cm, nhựa **PLA** (Lê chốt 18/12/2026: khổ 30 đến 40 cm là bình thường, PLA). **Bản cũ khổ 220/256 + PETG/TPU đã bị thay thế toàn bộ trong file này — không dùng nhầm.** Tên máy chưa rõ nên không đoán; mọi khối thiết kế vừa bàn 300 mm kể brim, bàn 350–400 mm càng thoải mái. Không cần mua PETG.

> Chuyển kết cấu từ bản mica cắt laser + MD truyền chuyển động sang in 3D. Giữ nguyên luật, hình học, nấc, tỉ số: khung 275×265, cao ~675, bóng Ø40, khay 8–10, máng 180, 4 DC + 5 servo, 2×18650, mở rộng ≤500, cắm cờ 494,5/500. Chưa CAD chi tiết, chưa in thử — không gọi là in chắc chắn chạy khi chưa in test coupon và nguyên mẫu băng–khay–máng.

## Checklist từng ý của Lê và chỗ đã giải quyết
| Ý Lê | Giải quyết |
|---|---|
| Thành in ~2 mm hiệu quả nhất; cứng cáp 3 mm; nhẹ không dưới 1,5 mm | Chuẩn 1,5=4 wall / 2,0=5 wall / 3,0=7 wall đầu 0,4; bảng từng khối ghi thành theo tải (Phần B) |
| Nguyên khối chỗ hiệu quả, tách chỗ cần lắp mạch/servo; nguyên khối kín không đưa mạch vào được | Phân khối khổ 300–400 (Phần B); mạch khay trượt rút sau qua P05, pin rút sau, TT lắp hông dạng cassette, khay tháo 4 vít mở bụng; đường lắp 10 bước, không khối kín |
| Bắt khớp/snap-fit | Snap-fit chỉ nắp/che; chịu lực dùng ngàm trượt + chốt + vít M3 ren nhiệt; dung sai từng loại khớp |
| Servo 996R đen, đúng kích thước, kẹp chặt | MG996R: hốc an toàn 41,4×20,7, rãnh vít bao sai lệch tâm lỗ bản sao, gờ kẹp + tai vít (Phần A). Phải đo chiếc thật |
| Lực nhỏ servo 9g | S3 cửa + S2 kẹp (MG90S kim loại); S1/S4/S5 MG996R theo mô-men, dự trữ ≥2 lần |
| Động cơ vàng bánh xe, chỗ bánh chắc hơn, thanh gầm/thanh xà | Cassette TT ôm thân thành 3 mm khóa xuống thanh gầm giữa trong gầm nguyên khối G01 có ống nhôm Ø10 xuyên nối hai bên |
| Khung khoét lỗ nhẹ, cứng, giữ bóng, ít vật liệu, chịu va chạm | Khung giàn vành+gân chéo+boss, không tấm đặc (tấm đặc 2 mm nặng hơn mica); không lỗ trên đường bóng; góc/mũi đệm EVA/cao su hy sinh (không in PLA) |
| Khổ in 30–40 cm, PLA | Gầm/má sườn/khay nguyên khối vừa bàn 300 kể brim; PLA toàn bộ phần in, cao su/EVA/PET/nhôm chỗ PLA không nên gánh (Phần B 1–2) |
| Mạch gọn vào chỗ khuất, hộp nhỏ có rãnh nhiều mạch; pin đúng trọng tâm không nghiêng xe | Hộp điện tử E01/E02 dưới khay đuôi Y198–262, khay trượt, ngăn ThingBot/UBEC/PS2; pin E03 thấp X0, trượt Y190–238 rồi khóa (Phần B 3–4) |
| Thiết kế lại theo bản đang có, chi tiết | Giữ mọi chốt mica/truyền động; chỉ sửa chỗ in 3D bắt buộc, ghi rõ dưới đây |

## Ba quyết định quan trọng + ba cảnh báo phải biết trước khi in
1. **In giàn, không in tấm đặc:** tấm 2 mm thay mica ~1,48 kg nhựa, xe ~3,4 kg nặng hơn mica. Bản giàn khổ lớn PLA: nhựa ~1,02–1,08 kg, xe ước ~2,70 kg (2,60–2,90) so với mica 3,09 kg.
2. **Bóng không chạy trên nhựa in:** khay/máng là khung in + tấm PET 0,8–1,0 mm trơn trong suốt liền tấm; gờ lớp FDM 0,2 mm đã vượt bậc tha được 0,16 mm của khay 7,2°.
3. **Lực lớn qua kim loại:** cột/tay nhôm, trục thép Ø5, vít xuyên tời/cột. PLA cho mọi chi tiết in; lốp/đệm/cánh mềm bằng cao su, EVA, silicone, PET rẻ tiền — PLA giòn và mềm nhiệt nên lực lớn/va chạm không để PLA gánh một mình (Phần B mục 2).
4. **Điện áp:** 2S 18650 (7,4–8,4V) vượt định mức MG996R (4,8–6,6V), 9g (4,8–6V), TT (3–6V). Phải kiểm tra mạch ThingBot có hạ áp servo không; nếu không, thêm UBEC 6V đủ dòng (3 MG996R kẹt tới 2,5A/chiếc theo datasheet cũ — không kẹt đồng thời nhưng UBEC phải dư), TT chạy thẳng 2S phải giới hạn PWM.
5. **Góc quét S1:** máng cần -88° đến 44,9° = 132,9°, nhưng MG996R datasheet chỉ ~120° ở xung chuẩn 1000–2000 µs. Giải pháp mặc định bản in: **đai GT2 tăng tốc 1,25:1 giữa S1 và trục máng** (servo chỉ quay ~106°, mô-men tại servo ~2,9 kg·cm, vẫn dự trữ >3 lần) — hoặc đo chiếc thật quét ≥145° thì giữ đồng trục 1:1. Không in má đỡ S1 bản cuối trước khi đo góc quét.
6. **Thời gian in nói thẳng:** PLA in nhanh hơn PETG và ít mẻ hơn nhờ gộp khối: ước ~80–95 giờ máy thường kể hỏng, ~35–50 h nếu máy nhanh (slicer máy thật là số cuối). Vẫn in nguyên mẫu băng–khay–máng trước. Bánh TT mua sẵn rộng 26–27 mm vượt chốt ≤20 nên in lõi bánh PLA Ø65×20 + lốp cao su/silicone.

## Phân công servo chốt
S1 máng MG996R · S2 kẹp cờ MG90S kim loại 9g (không SG90 nhựa) · S3 cửa 9g · S4 tay cờ MG996R + lò xo cân bằng bắt buộc · S5 móc MG996R. Tổng 3 MG996R + 2 servo 9g.

## Lộ trình học sinh
1. Đo kit thật (phiếu đo Phần A) → 2. In test coupon (file .scad kèm: hốc MG996R, 9g, nôi TT, snap-fit, thang dung sai) lắp chiếc thật → 3. Nguyên mẫu băng–khay–máng thử bóng 10 lượt → 4. In gầm/cassette/bánh, chạy thử → 5. Khay/máng/cờ/tời → 6. Lắp mạch cuối cùng qua khay trượt. Phụ tùng sẵn: đệm EVA/cao su cắt sẵn, kẹp cánh GT2, cửa S3, 1 cassette TT.

---
# PHẦN A — Kích thước động cơ/servo có nguồn
# Thông số động cơ cho robot in 3D ThingBot HG-1 — số có nguồn + số an toàn thiết kế hốc

> Tra cứu 18/12/2026. Nguyên tắc: **số hãng > datasheet lưu trữ > nhà bán lớn (Adafruit/DFRobot) > nguồn CAD cộng đồng**. Chỗ nguồn lệch nhau ghi rõ khoảng lệch; chỗ hãng không công bố (đường kính lỗ tai, khoảng tâm lỗ) ghi "không có trong datasheet — phải đo chiếc thật". Không số nào dưới đây thay được việc đo chiếc thật Lê đang cầm, nhất là bản sao đen không logo.
> Đơn vị: mm, kg·cm (kgf·cm), trừ khi ghi khác. "Thân" = không tính tai bắt, không tính sừng (horn).

## 0. Ba cảnh báo dùng ngay khi tích hợp

1. **2S 18650 = 7,4 V danh định, 8,4 V đầy — vượt định mức cả ba loại.** TowerPro MG996R hiện hành: 4,8–6,6 V; SG90/MG90S: 4,8–6 V; TT vàng: 3–6 V. Phải có hạ áp (UBEC/buck 5–6 V đủ dòng) cho servo; TT nếu chạy thẳng 2S qua cầu H thì giới hạn PWM và chấp nhận mòn chổi/bánh răng nhựa nhanh — quyết định này phải ghi rõ, không mặc định.
2. **TT 1:48 rất yếu:** mô-men kẹt chỉ 0,8 kg·cm ở 6 V (Adafruit). Bánh Ø66 (r = 3,3 cm) → lực đẩy kẹt ≈ 0,24 kgf/bánh, lực làm việc bền nên tính ≤ 1/3 số đó. Bot ~3 kg leo thang/kéo tải bằng TT 1:48 là điểm phải kiểm lại bằng tính toán tải thật hoặc đổi tỉ số 1:120/1:220 (chậm hơn, khỏe hơn) / động cơ khác. Số "tải xe 2–3,5 kg" của người bán lẻ là xe chạy phẳng, không phải leo.
3. **Góc quét MG996R không phải 180° chắc chắn:** datasheet lưu trữ ~120° (±60°) với xung 1000–2000 µs; nới 500–2500 µs nhiều chiếc gần 180° nhưng tùy chiếc và dễ kêu/nóng ở chặn cơ. Cơ cấu HG-1 chỉ nên **thiết kế trong 100–110° dùng được**, hoặc đo chiếc thật rồi mới chốt hành trình. SG90/MG90S cũng vậy: bán là "180°", một manual ghi 90° với 1000–2000 µs.

---

## 1. Servo đen "996R" — MG996R (TowerPro và bản sao)

TowerPro tự cảnh báo trên trang hãng: nhiều hàng giả MG995/MG996R từ Trung Quốc, bỏ logo TowerPro. Chiếc đen không logo ở VN gần như chắc là bản sao cùng khuôn — kích thước thường lệch vài phần mười mm, điện/dòng/góc lệch nhiều hơn.

### 1.1 Số gốc theo nguồn

| Hạng mục | TowerPro (hãng, hiện hành) | Datasheet lưu trữ (DigiKey/Terasic, bản cũ) | Nguồn khác / bản sao | Khoảng lệch |
|---|---|---|---|---|
| Thân L×W×H | 40,7 × 19,7 × 42,9 | tiêu đề 40,7×19,7×42,9; **bản vẽ: thân 40,3 × rộng 20** | bản sao bán lẻ 40×19×43 | L 40,0–40,7; W 19,0–20,0; H 42,9–43 |
| Tai bắt, dài tổng | không ghi | **53,6** (bản vẽ) | CAD cộng đồng 54,3 | 53,6–54,3 |
| Mức tai (đáy → tai) | không ghi | **26,6** (bản vẽ, "mounting level") | — | chỉ 1 nguồn, phải đo |
| Đỉnh thân/gù trục | không ghi | **36,6** (bản vẽ) | — | chỉ 1 nguồn |
| Cao kèm sừng vẽ trong bản vẽ | — | **47,6** | — | tùy sừng |
| Tâm lỗ tai, dọc thân | **không có trong datasheet** | không có | ~48–49,5 (KapyCAD tổng hợp); 49,0×10,0 và 49,5×10 (mẫu in 3D) | **48,0–49,5 dọc; ~10 ngang** (2 lỗ mỗi tai) |
| Ø lỗ tai | không ghi | không ghi | lỗ nhựa ~4,5 để lắp đệm cao su + ống đồng (CAD cộng đồng); nguồn khác ghi 3,0/M3 — đó là lòng ống đồng, không phải lỗ nhựa | **phải đo**; vít qua ống đồng cỡ M3 |
| Dày tai | không ghi | không ghi | ~3,5 (1 nguồn yếu) | phải đo |
| Trục / spline | bánh răng kim loại, trục nhôm 6061-T6, sừng Futaba | — | **25 răng (25T)**, Ø spline ~5,9–6,0 | 25T thống nhất |
| Tâm trục cách đầu thân gần nhất | không ghi | không ghi | ~10 (2 nguồn CAD/hướng dẫn) | ~10 ±0,5, phải đo |
| Mô-men kẹt | **9,4 @4,8 V; 11 @6,0 V** | 9,4 / 11 (giống) | người bán ghi 12–13+ = quảng cáo, bỏ | 9,4 / 11 |
| Tốc độ | 0,19 s/60° @4,8 V; 0,15 @6 V | 0,17 / 0,14 | 0,18–0,20 @5–6 V | 0,14–0,20 |
| Điện áp | **4,8–6,6 V** | 4,8–7,2 V | bản sao 4,8–7,2 | thiết kế theo 6,6 max |
| Dòng | nghỉ 10 mA; không tải 170 mA; **kẹt 1.400 mA** | chạy 500–900 mA @6 V; **kẹt 2,5 A @6 V** | — | **cấp nguồn tính 2,5 A/chiếc** |
| Góc quét | hãng không ghi góc | ~120° (±60°, 1000–2000 µs) | gần 180° khi 500–2500 µs, tùy chiếc; 1 manual bản sao: 90° | **90–180 tùy bản/xung** |
| Trọng lượng | 55 g | 55 g | bản sao 57 g | 55–57 g |
| Dây | 32 cm, giắc JR | ~30 cm | bản sao 28 cm | 28–32 cm |
| Dead band | 1 µs | 5 µs | — | không quan trọng cơ khí |

Chiều cao suy từ bản vẽ lưu trữ (ghi rõ là **suy ra, cần đo xác nhận**): đỉnh trục 42,9 − mức tai 26,6 = **trục cao hơn mặt tai ~16,3**; gù trục cao hơn tai ~10,0 (36,6−26,6); đỉnh sừng vẽ cao hơn tai ~21,0. Nếu 26,6 trong bản vẽ là mặt trên tai thay vì mặt dưới thì các số này dịch ~2,5–3,5 — đây là lý do bắt buộc đo.

### 1.2 Số an toàn để vẽ hốc MG996R (chưa đo chiếc thật)

| Chi tiết | Số vẽ CAD | Lý do |
|---|---|---|
| Hốc thân (tháo được, có vít tai giữ) | **41,4 × 20,7** | thân max 40,7×20,0 + 0,35/bên |
| Hốc kẹp chặt không vít | 41,0 × 20,3 + gờ ép (mục 5) | +0,15/bên; rủi ro nếu bản sao to hơn — chỉ dùng sau khi đo |
| Sâu hốc dưới gờ tai | **≥28,5** (đáy hốc cách đáy servo ≥1) | mức tai 26,6 + dự phòng lệch bản sao |
| Khe tai, dài tổng | **55,5** | 54,3 max + 0,6/bên |
| Lỗ vít tai | **rãnh (slot) rộng 3,4, dài 5,2**, tâm rãnh ở ±24,4 dọc (tức 48,8) × ±5,0 ngang (10,0), 4 rãnh | bao được tâm lỗ 48,0–49,5 bằng vít M3 + long đen Ø7–8; **không vẽ lỗ tròn cố định khi chưa đo** |
| Chừa phía trên tai | ≥22 tới vật cản (sừng + vít tâm) | 21,0 suy từ bản vẽ + dự phòng |
| Rãnh thoát dây | rộng ≥12 × cao ≥7 ở đầu thân phía đáy, phía xa trục | dây ra mặt ngắn gần đáy |
| Sừng | dùng sừng nhựa kèm theo hoặc **sừng kim loại 25T mua sẵn**, bắt chi tiết in vào sừng bằng ≥2 vít M3 | **không in spline 25T bằng FDM 0,4** — răng ~0,36 mm, nhỏ hơn 1 đường nhựa, sẽ trượt |
| Tải làm việc | ≤ 4–5 kg·cm liên tục @6 V (≈40–45% kẹt); kẹt 11 chỉ là giới hạn tức thời | bản sao thường yếu hơn số hãng |

---

## 2. Servo 9g: SG90 và MG90S

### 2.1 Số gốc

| Hạng mục | SG90 | MG90S |
|---|---|---|
| Thân, hãng TowerPro | **23 × 12,2 × 29** (trang hãng); datasheet cũ phổ biến 22,2×11,8×31 "approx"; bản vẽ lưu trữ: thân 22,8×12,4, cao qua gù 26,9 / qua trục 30,0, **tai tổng 32,3** | **22,8 × 12,2 × 28,5** (TowerPro/Adafruit); bản "normal quality" bán lẻ **23 × 12,9 × 29**; 1 datasheet nhà bán đo kho: 22,6×12,1, thân cao 22,5 |
| Khoảng lệch thân | L 22,2–23,1; W 11,8–12,4; H 29–31 | L 22,6–23,0; **W 12,1–12,9**; H 28,5–31 |
| Tai tổng | 32,2–32,3 | ~32 (nhà bán NZN ghi "mounting span 27,6" — mâu thuẫn với các nguồn khác, có thể là tâm lỗ; không dùng số này cho khe tai) |
| Tâm lỗ tai | **27,5–28** (KapyCAD); 27 (1 bản CAD); 2 lỗ, 1 mỗi tai | ~27,5 (AranaCorp lh 27,5); NZN ghi tâm lỗ 17,6 — **sai/khác định nghĩa, loại bỏ** |
| Ø lỗ tai | ~2,0–2,2; vít tự ren kèm theo cỡ ST2.2 | 2,2 (NZN) |
| Dày tai | 1,8–2,5 tùy nguồn — đo | đo |
| Đáy → dưới tai | **~16** (KapyCAD) | chưa có nguồn chắc; AranaCorp hb 18,6 (định nghĩa không rõ) — đo |
| Trục | spline **21T, Ø ~4,8** (đa số); tâm trục lệch tâm thân ~5,3, tức **cách đầu gần nhất ~6**; đỉnh spline cao hơn dưới tai ~13,3 (1 bản CAD) | Adafruit ghi **spline 20** răng cho MG90S của họ — **sừng SG90 và MG90S có thể không thay nhau được**, giữ sừng đi kèm từng chiếc |
| Bánh răng | nhựa POM | kim loại (nhôm/đồng tùy bản), bạc đạn trục ra |
| Mô-men kẹt | hãng **1,8 @4,8 V**; một số nguồn 1,2 @4,8 / 1,6 @6 | **1,8 @4,8 V; 2,2 @6 V** |
| Tốc độ | 0,12 s/60° @4,8 V (hãng); datasheet cũ 0,10 | 0,10 @4,8; 0,08 @6 |
| Điện áp | 4,8 V (hãng ghi 1 số); thực dùng 4,8–6 | 4,8–6,0 |
| Dòng kẹt ước | ~0,6–0,75 A (nguồn tổng hợp, không phải hãng) | ~0,7–1 A (tổng hợp) |
| Góc | bán "180°"; manual TowerPro qua Rotorama: **90° với 1000–2000 µs** | "180°", ~90–120° với xung chuẩn tùy chiếc |
| Trọng lượng | 9 g | 12–14 g (13,4 phổ biến) |
| Dây | 25 cm | ~25 cm |

Khác nhau cốt lõi: cùng cỡ khuôn, MG90S bánh răng kim loại + nặng hơn ~4,5 g + chịu va đập/vặn tay tốt hơn hẳn; mô-men danh định gần như nhau ở 4,8 V. Cho cơ cấu thi đấu (cửa xả bóng, chốt cờ) ưu tiên MG90S; SG90 chỉ cho tải nhẹ không va đập.

### 2.2 Hốc dùng chung được không? — Được, nếu định vị bằng tai + gờ ép, không định vị bằng thân khít

Thân SG90 nhỏ nhất 22,2×11,8, MG90S bản sao to nhất 23,0×12,9 → chênh 0,8×1,1. Hốc khít cho chiếc to sẽ lỏng ~0,5/bên với chiếc nhỏ.

| Chi tiết | Số vẽ CAD |
|---|---|
| Hốc chung tháo được | **23,7 × 13,5** (max 23,0×12,9 + 0,35/0,30 mỗi bên) + 2–4 gờ ép dọc cao 0,4 (mục 5) để chiếc nhỏ không rơ |
| Hốc riêng sau khi đo (TowerPro chuẩn) | 23,6 × 12,9 nếu thân đo ≤23,0×12,2 |
| Sâu dưới gờ tai | **≥19,5** (bao cả số 16 của SG90 và 18,6 chưa rõ của MG90S; đáy chừa thoát dây) |
| Khe tai tổng | **33,5** |
| Lỗ vít | **rãnh rộng 2,4, dài 4,0**, tâm ±13,75 (27,5), vít M2 + đai ốc hoặc vít tự ren kèm servo vào lỗ mồi 1,8–1,9 trong trụ Ø≥4,5 |
| Chừa trên tai | ≥16 (trục + sừng + vít tâm) |
| Rãnh dây | ≥9 × 6 |
| Sừng | giữ sừng kèm chiếc (21T vs 20T); không in spline FDM |
| Tải làm việc | SG90 ≤0,6 kg·cm; MG90S ≤0,8 kg·cm liên tục |

---

## 3. Động cơ vàng TT

Phân biệt 2 họ hay lẫn ở VN: **(a) TT thẳng 2 trục** (trục thò 2 bên hộp, thân dài ~70) — loại trong bảng dưới; **(b) TT chữ L 1 trục** (động cơ vuông góc hộp, ~42×55×22 theo 1 nhà bán, trục D 5,5 dài 8,5) và **(c) TT thẳng 1 trục** (cùng khuôn a, chỉ thò 1 bên; người bán VN ghi kích thước bắt đầu "64×19×…" — không đủ tin). **Chưa xác nhận Lê có loại nào: phải chụp/đo trước khi vẽ đế.** Đừng dùng số "70×37×23" lan truyền trên sàn TMĐT: 37 là dài hộp giảm tốc dọc thân, không phải chiều cao.

### 3.1 TT thẳng 1:48 — số gốc

| Hạng mục | Số | Nguồn |
|---|---|---|
| Bao ngoài thân (không tính trục) | **70 × 22 × 18** (Adafruit); 70×22,5×18,5–18,8 (bản vẽ nhà cung cấp tổng hợp); bản sao lệch ±0,5 | Adafruit 3777; Xem Studio |
| Hộp giảm tốc vàng | ~37 (dọc thân) × 22,5 (cao) × 18,5–18,8 (dày); động cơ 130 còn lại ~33 dọc thân | Xem Studio (1 nguồn, đo lại) |
| Trục ra | nhựa trắng, **2 mặt phẳng (double-D): Ø5,4–5,5, khoảng 2 mặt phẳng 3,7** (VN ghi khuyết 3,66) | Adafruit drawing qua MakerHub; Xem |
| Trục thò ra mỗi bên | **8,5–9,5**; đầu–đầu suy ra ~35,5–37,8 (Xem ghi cả 37 và 41,5 trong cùng trang — **41,5 mâu thuẫn với 18,5+2×9,5=37,5, loại bỏ 41,5**) | nhà bán; tính lại |
| Lỗ bắt vít hộp | 2 lỗ xuyên dày hộp, Ø~3,2, cách nhau ~17,6 theo 1 nguồn CAD duy nhất và trang đó tự mâu thuẫn hướng lỗ — **không đủ tin để vẽ lỗ cố định** | Xem — phải đo |
| Tỉ số | **1:48** phổ biến; có 1:90/1:120/1:220 cùng dáng | Adafruit; DFRobot |
| Điện áp | **3–6 V** (người bán VN ghi 3–9/3–12 là quá áp) | Adafruit |
| Tốc độ không tải | định mức 90 rpm @3 V, 200 @6 V; Adafruit đo thật: 120 @3 V, 185 @4,5 V, **250 @6 V** | Adafruit |
| Mô-men kẹt | **0,4 kg·cm @3 V; 0,8 @6 V** | Adafruit |
| Dòng | không tải ~150–160 mA; **kẹt 1,1 A @3 V, 1,5 A @6 V** (đo thật) | Adafruit |
| Trọng lượng | 28–30,6 g | Adafruit 30,6 |
| Bánh kèm kit | **Ø65–66** (có bản 68), **rộng lốp 26–27**, lỗ double-D cho trục Ø~5,3–5,5 / phẳng ~3,5–3,7; lốp dày ~6,5 (VN) | nhà bán VN/quốc tế |

### 3.2 Số an toàn vẽ đế TT thẳng

| Chi tiết | Số vẽ |
|---|---|
| Nôi kẹp hộp giảm tốc (khuyến nghị thay vì dựa lỗ vít chưa đo) | lòng **dày 19,5** (18,8+0,35×2), cao chừa **23,5**, dài ôm hộp ≥30 + gờ ép 0,3–0,4 + đai/nắp kẹp vít M3; chặn dọc thân ở mặt hộp |
| Chừa bao ngoài mỗi động cơ | **72 dài × 24 cao × 20 dày**, cộng phía trục dùng: bánh rộng 27 + khe 2; phía trục không dùng: chừa ≥11 cho đầu trục (hoặc cắt trục — quyết định riêng) |
| Tâm trục | **không có số nguồn chắc** cho vị trí tâm trục dọc thân/cao độ (Xem ghi 25,8 từ đầu hộp phía động cơ — 1 nguồn). Đo chiếc thật rồi mới chốt chiều cao gầm; tạm tính gầm với dự phòng điều chỉnh ±3 (rãnh vít đế) |
| Moay-ơ in cho trục D (nếu không dùng bánh sẵn) | lỗ double-D vẽ **Ø5,6, phẳng 3,8** rồi in mẫu thử giảm dần 0,1; trục nhựa + lỗ in lỏng sẽ tròn góc phẳng — ưu tiên bánh sẵn hoặc moay-ơ có vít hãm |
| Siết vít xuyên hộp | nhẹ tay: ép mạnh 2 nửa vỏ vàng làm kẹt bánh răng (cảnh báo nhà bán) |
| Tải tính toán | kẹt 0,8 kg·cm @6 V; **làm việc ≤0,25–0,3 kg·cm/động cơ**; ở bánh Ø66 ≈ 0,08–0,09 kgf đẩy bền/bánh — xem cảnh báo 0.2 |

---

## 4. Pin 18650 và khay 2 viên

| Hạng mục | Số | Nguồn |
|---|---|---|
| Cell đầu phẳng, không mạch | **Ø max 18,4–18,5 × dài max 65,0–65,3**; Samsung ICR18650: Ø18,40 max × 65,00 max, 45–48 g; Panasonic NCR18650GA: Ø18,50 × 65,30 max (có vỏ bọc), 48 g | datasheet Samsung/Panasonic |
| Cell đầu lồi / có mạch bảo vệ | dài **65,8–68,4** (lồi) / **68,5–70,0** (có mạch), Ø tới 18,7 | bảng tổng hợp datasheet hãng |
| Khay 2 viên phổ biến (nối tiếp, có dây) | **75–76 × 40 × 18–20**; bản DFRobot có giắc DC: **77,9 × 40,11 × 21,41**, 15,5 g; bản đo khác 75,7×40,9×19,3 | DFRobot qua Core Electronics; nhà bán |
| Nặng cụm | khay ~15–20 g + 2 cell ~90–96 g ≈ **105–116 g** | cộng số trên |

Số an toàn: hốc khay **79 × 42 × sâu 22** (bao cả bản DFRobot) + dây đai Velcro hoặc nắp kẹp — **không kẹp cứng cell trần bằng nhựa in**, không để vít kim loại chạm vỏ cell; chừa đầu dây ≥15. Nếu dùng cell có mạch bảo vệ (dài tới 70) khay thường có thể không vừa — kiểm tra cell thật trước. 2S đầy 8,4 V: xem cảnh báo 0.1.

---

## 5. Dung sai hốc FDM, đầu phun 0,4

Nguồn: các bảng clearance FDM 0,4 mm (Makelab/Prusa/Bambu lab tổng hợp) — khe **mỗi bên**: ép chặt 0–0,1 (máy chỉnh tốt) tới 0,15; khít 0,15–0,2; trượt/tháo được 0,2–0,3; lỏng/chuyển động 0,3–0,4. Lỗ in ra nhỏ hơn vẽ 0,1–0,25 trên đường kính. Bản này dùng PLA. Đây là số khởi đầu — máy của Lê quyết định số cuối bằng mẫu thử.

| Áp dụng HG-1 | Khuyến nghị |
|---|---|
| Hốc servo/động cơ tháo được + vít giữ | **+0,30–0,35/bên** trên kích thước max (đã gồm trong mục 1.2/2.2/3.2) |
| Kẹp chặt không vít | +0,10–0,15/bên **chỉ sau khi đo chiếc thật** + mẫu thử |
| Gờ ép (crush rib) chống rơ | gờ dọc rộng 0,8–1,2, **cao 0,3–0,4** nhô vào hốc lỏng, 2–4 gờ/mặt dài, vát đầu 45°; gờ mòn/ép xẹp thay vì kẹt cả thân |
| Ngàm kẹp (snap) | chỉ giữ phụ, không giữ servo chịu mô-men; mô-men phải đi qua tai vít hoặc nắp kẹp vít |
| Lỗ thoát vít | **M3 → Ø3,4; M2 → Ø2,4; M4 → Ø4,5** |
| Lỗ mồi vít tự ren vào nhựa in | vít ST2.2 (SG90) → mồi **1,8–1,9**; vít cỡ M3 tự ren → mồi **2,5**; trụ Ø≥4,5 (M2) / ≥6 (M3), ≥3 đường thành |
| Đai ốc kẹp / insert | hốc đai ốc M3: lục giác đối diện 5,5 + 0,2; insert nhiệt M3 theo số nhà sản xuất insert +0,2 — đo insert thật, không đoán |
| Thành hốc | ≥2,4 (6 đường 0,4) chỗ chịu lực servo lớn; ≥1,6 chỗ nhẹ; bo góc trong R≥1,5 |
| Hướng in | lỗ vít dọc Z là tròn nhất; lỗ ngang dùng giọt nước (teardrop) hoặc +0,1–0,2 theo Z |
| Mẫu thử bắt buộc | in 1 tấm thử 30 phút: hốc MG996R + hốc 9g + nôi TT + thang lỗ M2/M3 + gờ 0,2/0,3/0,4, lắp chiếc thật rồi mới in khung cuối |

## 6. Phiếu đo chiếc thật bằng thước kẹp (Lê đo trước khi in cuối — 10 phút/chiếc)

Đo mỗi số 2 lần, ghi số lớn hơn. Đo thân ở giữa thân, tránh đường khuôn (mép nhựa thừa). Tâm lỗ: đo mép trong–mép trong và mép ngoài–mép ngoài rồi lấy trung bình, hoặc cắm 2 vít vừa lỗ rồi đo tâm vít.

**MG996R đen:** □ L thân □ W thân □ H đáy→đỉnh trục □ đáy→mặt dưới tai □ dày tai □ dài tổng tai □ tâm lỗ dọc (4 lỗ) □ tâm lỗ ngang □ Ø lỗ nhựa / Ø lòng ống đồng □ tâm trục→đầu thân gần nhất □ Ø gù trục □ cao gù trên tai □ đếm răng spline (25?) □ góc quét thật với xung sẽ dùng (đánh dấu sừng, quét chậm, dừng khi kêu) □ phía dây ra.
**9g (từng chiếc SG90/MG90S):** □ L×W×H □ đáy→dưới tai □ dày tai □ tai tổng □ tâm lỗ □ Ø lỗ □ tâm trục→đầu gần nhất □ răng spline (20/21) □ góc quét thật.
**TT vàng:** □ loại: thẳng 2 trục / thẳng 1 trục / chữ L □ dài tổng □ cao □ dày hộp □ dài hộp vàng □ Ø trục □ khoảng 2 mặt phẳng □ trục thò mỗi bên □ **tâm trục: cách đầu hộp và cách đáy hộp** □ vị trí + Ø 2 lỗ vít □ Ø bánh □ rộng bánh □ tỉ số ghi trên hộp (1:48?) — không ghi thì đếm vòng: cấp 6 V đếm rpm không tải (~200–250 = 1:48).
**Pin/khay:** □ Ø + dài cell (phẳng/lồi/có mạch) □ L×W×H khay □ nối tiếp hay song song (đo áp ra).

Chụp phiếu đã điền + ảnh chiếc thật cạnh thước gửi lại là chốt được số CAD cuối.

## Nguồn

- TowerPro MG996R (hãng): https://towerpro.com.tw/product/mg996r/
- TowerPro SG90 Analog (hãng): https://towerpro.com.tw/product/sg90-analog/
- MG996R datasheet lưu trữ + bản vẽ 53,6/26,6/36,6/47,6 (bảng đối chiếu): https://www.theengineeringprojects.com/component/mg996r/reference-tables
- SG90 bản vẽ lưu trữ 32,3/22,8/12,4: https://www.theengineeringprojects.com/component/sg90/reference-tables
- Đế servo: khoảng tâm lỗ, tai, spline, lỗ mồi (tổng hợp có dẫn datasheet): https://kapycad.com/en/academy/standards/motor-mounts
- MG996R góc ~120°, dòng kẹt 2,5 A bản cũ: https://hobidevre.com/en/library/mg996r-metal-gear-servo-motor-11-kgf-cm/ và https://bluegrays.com/en/blog/mg996r-servo-arduino
- MG90S vs SG90, số TowerPro/Adafruit: https://bluegrays.com/en/blog/mg90s-servo-arduino ; Adafruit MG90S (spline 20): https://static6.arrow.com/aropdfconversion/f2baab4137b14dbf68c73e71c74af30cec9d5036/pgurl_5140005076392500.pdf
- SG90 manual (90° @1000–2000 µs, bản vẽ 32,3): https://www.rotorama.de/assets/docs/06885665af14e1ba2766bad887d15921/47744-1/sg90-manual-en.pdf
- Adafruit TT 3777 (70×22×18, 0,8 kg·cm, dòng đo thật): https://www.mouser.com/datasheet/2/737/Adafruit_3777_Web-3326665.pdf
- TT trục 5,4/phẳng 3,7 từ bản vẽ Adafruit: https://makerhub.my/tutorials/tt-gear-motor-arduino-what-it-is-wiring-speed/
- TT bao ngoài/hộp 37×22,5×18,5 (1 nguồn CAD, có mâu thuẫn nội bộ đã nêu): https://www.xemstudio.com/objects/tt-gearmotor/
- Bánh TT Ø65–66 × 26–27: https://store.roboticsbd.com/robotics-parts/1183-yellow-plastic-mag-wheel-soft-tire-robotics-bangladesh.html và https://shopee.vn/product/1730340545/51162405722
- Samsung 18650 datasheet: https://aydinbattery.com/wp-content/uploads/2021/12/SAM-ICR18650-1.pdf ; Panasonic NCR18650GA: http://baterie18650.pl/wp-content/uploads/2018/07/NCR18650GA.pdf ; cell lồi/có mạch: https://calibr.pro/tables/lithium-battery-size-chart/
- Khay 2×18650 DFRobot 77,9×40,11×21,41: https://core-electronics.com.au/2-x-18650-battery-holder-with-dc2-1-power-jack.html
- Dung sai FDM 0,4: https://buildcad.ai/3d-print-tolerance và https://spoolab.com/3d-printing-tolerance-calculator/ và https://bnb3d.eu/en/blog/3d-printing-tolerances-and-clearances

**Chưa xác minh được bằng nguồn chắc (bắt buộc đo):** Ø lỗ tai + dày tai + tâm lỗ chính xác của MG996R bản sao; đáy→tai của MG90S; tâm trục TT và lỗ vít TT; loại TT Lê đang có; góc quét thật của từng servo.


---
# PHẦN B — Phân khối khổ 300–400 mm, PLA, khu mạch khuất và pin đúng trọng tâm

> Giữ nguyên chốt: khung 275×265, cao ~675, bóng Ø40, khay 8–10, máng 180, 4 DC + 5 servo (3 MG996R + 2 servo 9g), 2×18650, mở rộng ≤500, cắm cờ 494,5/500, con lăn Ø60 trục Y38 Z66 khe 36, băng 52° Y102 Z40 → Y216 Z186, khay Z163–189 dốc 7,2°, bánh Ø65 trục Y175 X±122, gầm Z12. Y0 mũi, dương về sau; Z0 thảm; X0 tâm. Chưa CAD chi tiết, chưa in thử.

## 1. Khổ 300–400 gộp được gì, vẫn tách gì

Bàn 300 mm: vùng dùng an toàn tính **292×292** (trừ mép/kẹp bàn nếu có), brim 8 mm mỗi bên cho khối lớn, tắt skirt. Khung 275 + 2×8 = **291 mm — vừa sát bàn 300**; nếu máy kẹp bàn ăn mất mép hoặc vùng in thật dưới 292 thì giảm brim xuống 6 mm + tai chuột (mouse ears) ở góc, hoặc dùng bàn 350–400. Bàn 350–400 thì brim 10 mm thoải mái. **Không khối nào bắt buộc 350/400**, nhưng gầm nguyên khối là mẻ rủi ro nhất trên bàn đúng 300.

| Khối hiện hành | Kích thước bao | Vừa 300 kể brim 8 | Gộp/tách và vì sao |
|---|---:|---|---|
| **G01 Gầm nguyên khối** | 275×265×~42 | 291×281 ✓ sát | Gộp thanh gầm trước + thanh gầm giữa Y175 + khung đáy giàn + boss caster + ray hộp mạch + ray trượt pin. Ống nhôm Ø10 vẫn xỏ xuyên thanh giữa sau khi in. Đây là khối nguyên khối lợi nhất: xe vuông ngay từ bàn in, bỏ 4 mối nối gầm |
| **G02/G03 Má sườn L/R nguyên mỗi bên** | 265×178×22 mỗi má | 281×194 ✓ | Bản 220 phải cắt má làm đôi + nẹp nhôm; nay mỗi bên một khối giàn, in nằm. Vẫn tách khỏi gầm để hạ cụm băng, trục con lăn, cassette TT và sửa hông |
| Thanh sau tháo nhanh P05 | 269×34×60 | ✓ thẳng | Vẫn tách: cửa rút hộp mạch/pin, mở không dụng cụ |
| **Hộp điện tử khuất E01 + khay mạch E02** | ~180×95×55 (đo mạch thật) | ✓ | Tách/trượt, xem mục 3 |
| **Khay pin trượt E03** | 90×60×32 | ✓ | Tách, trượt chỉnh trọng tâm rồi khóa, xem mục 4 |
| Cassette TT bánh L/R | 95×70×45 | ✓ | Vẫn tách từng bên: thay động cơ vàng cả cụm ~5 phút, không phá gầm |
| Má băng L/R + cụm băng | 212×62×18 mỗi má | ✓ | Vẫn tách hai má dù bàn đủ lớn: phải đưa trục, vòng bi, đai GT2 216 răng, cánh lược vào và căng đai. In khung băng kín là sai |
| Lõi con lăn | dài 240, Ø34 | ✓ nằm; đứng cần Z≥250 | Gộp một cây thay 2 nửa nếu in đứng được; nếu Z máy thấp thì in nằm có support nhẹ hoặc giữ 2 nửa ngàm. Trục thép Ø5 xỏ xuyên, lớp mềm silicone/mút ngoài Ø60 không in |
| **Khung khay bóng nguyên khối** | 234×206×68 | 250×222 ✓ | Bản 220 tách dọc tâm; nay nguyên khối, đáy/thành vẫn lót PET liền tấm. Tháo 4 vít mở toàn bộ bụng |
| Khung máng 180 nguyên khối + cổng cửa tách | 180×104×60 | ✓ | Máng nguyên khối; cửa S3 tách để thay servo 9g và lược silicone |
| Giá M3, má đỡ S1, gốc tay cờ, đầu kẹp, tời, móc, chân cột | ≤120 mỗi khối | ✓ | Tách theo cụm sửa chữa; cột/tay/trục nhôm-thép không in |
| Lõi bánh, puly, bánh răng, tang, cóc, kẹp cánh, chêm | nhỏ | ✓ in chung mẻ | PLA cứng, răng nét — nhóm này PLA tốt nhất |

**So với bản 220 cũ:** bỏ mối cắt đôi hai má sườn, mối dọc khay, 4 mối gầm/đáy, mối hai nửa con lăn (nếu Z đủ) — ước bớt **10–12 mối ghép, 32–40 vít/ren nhiệt, 50–80 g** nẹp/boss/chồng mép, và cứng hơn rõ ở gầm và má sườn vì lực đi liền giàn thay vì qua vít. Đổi lại: mẻ G01/G02/khay dài hơn, hỏng một mẻ mất nhiều giờ hơn; chi tiết lớn PLA dễ cong góc và sai kích thước tích lũy hơn chi tiết nhỏ. Vì vậy in khối lớn sau khi máy đã qua coupon và nguyên mẫu bóng, không in gầm đầu tiên.

## 2. PLA — dùng đúng nhựa Lê có, không bắt mua PETG

PLA cứng hơn PETG nên giàn 2 mm cứng tốt, răng/puly nét, in nhanh và ít cong hơn ABS; nhược điểm thật: **giòn khi va, mềm quanh 55–65 °C, rão (creep) dưới vít siết lâu và tải treo, lưỡi snap-fit mỏi/gãy sau nhiều lần bẻ.**

- **Bề dày giữ đúng ý Lê:** 1,5 mm = 4 wall (nắp, che, máng dây), **2,0 mm = 5 wall** (giàn, khay, máng, hộp mạch), **3,0 mm = 7 wall** (vành gầm, quanh bánh/TT, boss cột/tời/trục, tai máng). Không dưới 1,5 mm. Đầu phun 0,4, đường 0,42–0,45, layer 0,20; khối giàn lớn có thể 0,24 nếu máy ổn. Infill gyroid 12–18% giàn, 30–40% boss/cassette, 50% răng/puly; trần/sàn 5 lớp.
- **Chống giòn:** bo trong ≥R4, giàn R6–10, không góc vuông chịu lực, lỗ khoét cách mép ≥8, cách boss ≥10; gân chéo theo đường lực. Lực lớn qua nhôm/thép/vít xuyên + đai ốc, không treo xe bằng PLA/ren nhiệt.
- **Snap-fit PLA:** chỉ nắp hộp mạch/che dây; lưỡi dài ≥15 mm, dày 1,5 mm, hành trình bẻ ≤1,5 mm, bo gốc R2, có vít/chốt dự phòng. Không snap-fit giữ pin, servo, khay hay chi tiết chịu lực. Nắp mở thường xuyên dùng bản lề + chốt xoay bền hơn snap.
- **Vít/ren nhiệt:** ren nhiệt M3 trong PLA dùng được cho mối tháo lắp nhẹ, boss Ø≥9, không siết quá tay; mối chịu lực/rung dùng vít xuyên + đai ốc khóa + long đen Ø7–9. Không vít tự ren trực tiếp vào PLA ở chỗ tháo nhiều lần.
- **Nhiệt:** không để xe trong cốp xe nắng, không đặt gần nguồn nóng. Hốc TT/MG996R hở gió, không bọc kín động cơ; TT nóng lâu có thể làm mềm hốc PLA nếu ép chặt — hốc có gờ ép nhỏ + đai kẹp vít, khe gió, và kiểm nhiệt sau 10 phút chạy thử. Hộp mạch có khe gió, UBEC không dán sát thành PLA.
- **Chỗ PLA thật sự không nên dùng, thay rẻ:** lốp bánh = ống cao su/silicone hoặc dây đai răng úp quanh lõi PLA; đệm mũi/góc va chạm = EVA/cao su cắt dán, hy sinh; cánh lược con lăn/băng và lược cửa = PET/silicone mềm; đáy/thành đường bóng = PET 0,8–1,0 trơn; cột/tay/trục = nhôm/thép; dây tời = PE/Dyneema. Ngoài các chỗ này, PLA làm toàn bộ phần in.
- **Thông số in chung an toàn** (không phải số của máy cụ thể): PLA thường 200–215 °C đầu phun, bàn 55–60 °C theo cuộn nhựa; lớp đầu chậm, quạt đủ sau vài lớp đầu, tránh gió lùa điều hòa thổi thẳng khối lớn. Số cuối theo cuộn PLA và máy của Lê.
- **Chi tiết lớn chống cong:** brim 8–10 mm, tai chuột Ø20 ở góc nhọn, bàn sạch/cân kỹ, lớp đầu ép đúng; giàn khoét lỗ sẵn nên ít co hơn tấm đặc; không gỡ khi bàn còn nóng. Gầm 275 mm: PLA co khoảng 0,2–0,3% có thể làm sai **0,5–0,8 mm trên toàn chiều** — in thanh chuẩn 200 mm trong coupon, đo rồi bù tỉ lệ X/Y trong slicer trước khi in gầm/má sườn.
- **Dung sai PLA khởi đầu:** hốc MG996R/9g/TT +0,30–0,35 mm/bên + gờ ép 0,3–0,4; ngàm trượt hộp mạch/pin +0,30–0,40/bên; mặt ghép +0,20; chốt Ø5 → lỗ 5,3; bi 625 Ø16 → hốc 16,2–16,3 + nắp kẹp; M3 lọt 3,4; rãnh PET = dày +0,3. Coupon trên chính máy/cuộn PLA quyết định số cuối.

## 3. Khu mạch khuất — hộp điện tử mô-đun E01/E02

Đúng ý Lê: mạch gọn vào chỗ khuất, không ảnh hưởng hệ thống bóng/truyền động, đủ mạch ThingBot và các mạch còn lại trong hộp nhỏ có rãnh/ngăn.

**Vị trí cụ thể:** bụng đuôi **dưới khay bóng, sau cụm băng**, vùng dự kiến **Y198–262, X−92…+92, Z48–108** (khay bóng đáy Z163 nên còn khe gió/thao tác phía trên; phải kiểm CAD vùng cấm cánh băng về, tời và đường dây tời Y256 trước khi chốt — dây tời đi sát mặt sau/ngoài hộp, không xuyên hộp). Đây là chỗ khuất nhất còn rút ra sau được: bóng chạy trên khay phía trên, băng phía trước, đai M3 hông trước, nên hộp mạch không nằm trong đường bóng/đai.

- **E01 vỏ hộp cố định** PLA 2 mm, gắn ray vào G01, hở mặt sau và khe gió hai hông; **E02 khay trượt** rút ra phía sau qua thanh sau P05, không tháo khay bóng. Nắp trên E02 tháo chốt/vít, không kín.
- **Rãnh/ngăn mô-đun:** đáy khay có lưới rãnh bước 10 mm và vách ngăn cắm rời, nên đổi bố trí nhiều mạch không in lại hộp. Ngăn lớn giữa cho **mạch ThingBot** trên trụ nhựa/đệm cao su, đầu nối hướng sau/hông; ngăn nhỏ một bên cho **UBEC/hạ áp nếu cần** (hở gió, cách thành ≥5 mm); ngăn nhỏ còn lại cho **đầu thu PS2** (anten không bị nhôm/động cơ che, tránh sát dây tời kim loại); mép sau cho công tắc, cầu chì nếu có, đầu nối pin và đèn báo. Chừa 1 ngăn trống cho mạch phát sinh.
- **Kích thước hộp chỉ chốt sau khi đo mạch ThingBot thật + đầu nối + bán kính cong dây.** Bao dự kiến 180×95×55 là vùng chứa, không phải số mạch.
- **Dây:** máng dây hai hông hộp, khe luồn có gờ giữ, nhãn hai đầu, vòng chùng khi rút khay ≥60 mm, kẹp chống kéo tuột ở mép hộp; dây động cơ/servo đi hành lang hông |X|>106 và sát đáy, không dây trong đường bóng, cánh băng về hay đường dây tời. Đầu nối tháo nhanh từng cụm.
- **Thoát nhiệt/sửa:** khe gió 6×25 hai hông + sau, khe trên hộp tới đáy khay ≥15 mm; rút E02 ra sau là thấy toàn bộ mạch, thay UBEC/đầu thu không tháo khung. Công tắc mặt sau tới được một tay, nhãn BẬT/TẮT.

## 4. Pin đúng trọng tâm — xe không nghiêng

2×18650 + khay khoảng **105–116 g**, nhỏ so với xe ~2,7 kg, nhưng đặt sai vẫn làm lệch lái và nặng đuôi khi leo. Nguyên tắc chốt:

- **Thấp nhất và giữa trục dọc:** khay pin E03 nằm **X0** (tâm trái–phải), đáy sát gầm **Z16–40**, hai viên đối xứng hai bên tâm hoặc xếp ngang đối xứng — không đặt pin lệch một hông như bản cũ. Ray trượt dọc tâm dưới hộp mạch, **tâm pin chỉnh được Y190–238** rồi khóa bằng vít/chốt cơ khí (không snap, không Velcro một mình); nắp khóa giữ pin khi va chạm và khi xe treo leo thang.
- **Vì sao khoảng này:** trục bánh Y175; con lăn/băng/máng nặng phía trước, cột/tời/tay cờ nặng phía sau, khay bóng đầy thêm tối đa ~27 g bóng ở cao Z163–189. Tâm pin ngay sau trục bánh giúp bánh bám mà không nhấc mũi; trượt pin là cách cân xe thật rẻ nhất sau khi cân từng cụm.
- **Trọng tâm mục tiêu khi nghiệm thu** (đo bằng cân hai đầu/cạnh kê, không tin ước tính): ngang **X = 0 ±8 mm** ở mọi tư thế; dọc khi khay rỗng, tay thu: **Y165–190** (quanh trục bánh Y175, hơi sau để mũi không cắm thảm); khay đầy 10 bóng trọng tâm chỉ dịch vài mm nhưng cao hơn nên lái chậm khi đầy; tay cờ vươn 494,5/500 là tư thế dễ nghiêng nhất — chỉ vươn khi xe đứng, pin không được dùng để chữa một tay cờ quá nặng; khi leo, pin thấp/giữa giúp xe không xoay quanh dây tời, móc và dây vẫn phải thẳng tâm X0.
- **Cách cân thật cho học sinh:** lắp đủ xe → kê cạnh thước ngang tìm điểm cân dọc, kê dọc tìm điểm cân ngang → trượt pin từng nấc 8 mm, đổi bên UBEC/đầu thu trong hộp nếu lệch ngang → khóa pin, ghi nấc pin vào sổ. Nếu vẫn lệch >8 mm ngang thì sửa vị trí cụm nặng, không thêm tạ vội.
- Pin rút ra sau dưới hộp mạch, đầu nối chống cắm ngược, không vít kim loại chạm vỏ cell, không kẹp cứng cell trần.

## 5. Đường lắp, đường bóng, khối lượng/thời gian

Lắp: G01 gầm → cassette bánh/caster → tời đuôi → cụm băng hạ từ trên → con lăn/M3 → hai má sườn G02/G03 → cột/cần nhôm → khay nguyên khối từ trên → máng/cờ/móc → **hộp mạch và pin trượt vào sau cùng**. Không khối kín: trên (băng/khay), sau (mạch/pin/tời), hông (TT/trục/đai). Khay tháo 4 vít mở toàn bộ bụng.

Đường bóng giữ nguyên: PET liền tấm khay–cổ–lưỡi máng, không lỗ khoét/vít/snap thò vào đường bóng, khe một bóng 46–55, mối phẳng hoặc xuống bậc, chỗ PLA chạm bóng bo R≥10, lớp in dọc chiều lăn, chà hoặc dán PET 0,3. Hộp mạch/pin nằm dưới khay nên không chạm đường bóng.

**Ước tính:** nhựa PLA ~1,02–1,08 kg, xe ~2,70 kg (2,60–2,90; linh kiện phải cân thật). Thời gian in ~80–95 h máy thường kể hỏng, ~35–50 h máy nhanh; gầm/má/khay là các mẻ dài nhất. Mua/dự phòng khoảng 1,3 kg PLA cùng loại cho một xe + coupon + hỏng.

## 6. Cổng trước khi in bản cuối

1. Đo mạch ThingBot + đầu nối, TT vàng, MG996R đen (kể góc quét), servo 9g, pin/khay. 2. Coupon PLA: thanh chuẩn 200 mm, hốc MG996R/9g/TT, ngàm trượt hộp mạch/pin, snap nắp, ren nhiệt, bi, PET. 3. Nguyên mẫu băng–khay–máng đếm kẹt. 4. Núi/xà/luật 500 như phiếu đo. 5. CAD kiểm vùng cấm cánh băng về, hộp mạch Y198–262, dây tời Y256, ray pin, cờ 494,5/500. **Chưa CAD, chưa in, chưa thử — không cam kết chạy được.**

# Khối lệnh cập nhật Google AI Studio (khổ 300–400 + PLA + mạch khuất)
Cập nhật ứng dụng ThingBot HG-1 Thực Chiến hiện tại, giữ 5 tab, luật và mọi thông số chốt. Đổi kết cấu sang bản IN 3D PLA khổ 300-400mm: gầm nguyên khối 275x265 giàn PLA, hai má sườn nguyên mỗi bên, khay bóng nguyên khối lót PET trong suốt, máng 180 nguyên khối lót PET, thành 1,5/2/3mm theo tải, thanh gầm giữa có ống nhôm giữ 2 cassette động cơ vàng TT, bánh lõi PLA Ø65 rộng 20 lốp cao su đen, đệm mũi/góc EVA, cột/tay nhôm, trục thép, đai/puly/vòng bi hiện đủ. Hộp điện tử khuất dưới khay phía đuôi Y198-262: khay trượt rút sau, ngăn mạch ThingBot, UBEC, đầu thu PS2, công tắc, rãnh dây; pin 2x18650 thấp giữa tâm X0, trượt chỉnh trọng tâm Y190-238 rồi khóa. 3 servo MG996R đen S1/S4/S5 và 2 servo 9g S2/S3 trong hốc có tai vít đúng kích thước. Thêm chế độ tháo lắp tách gầm, má sườn, băng, khay, máng, hộp mạch, pin để học sinh thấy thứ tự lắp. Bóng không kẹt không vướng không xuyên, hút 3D phải bắt bóng lên khay rồi xả từng quả. Tự kiểm tra và báo thật chỗ chưa đạt.

# Số Lê còn phải đo/xác nhận
Vùng in thật và chiều cao Z của máy (khổ 30–40 cm đã rõ), đầu phun, cuộn PLA; mạch ThingBot + đầu nối + có hạ áp servo không; 996R đen thật + góc quét; 9g SG90 hay MG90S; TT vàng loại/tỉ số/tâm trục; núi/xà/luật 500 như phiếu đo 18/12.
